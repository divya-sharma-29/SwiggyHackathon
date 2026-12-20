import sqlite3
import os
import json
import secrets
import hashlib
import base64
import hmac
import time
from urllib.parse import urlencode
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional

import httpx
import numpy as np
import pandas as pd
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client
from pydantic import BaseModel, Field
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

load_dotenv(Path(__file__).resolve().parents[1] / ".env")
load_dotenv(Path(__file__).with_name(".env"))

DB_PATH = Path(__file__).with_name("swiggy_smart.db")
SWIGGY_MCP_URL = os.getenv("SWIGGY_MCP_URL", "https://mcp.swiggy.com/food")
SWIGGY_AUTHORIZATION_ENDPOINT = "https://mcp.swiggy.com/auth/authorize"
SWIGGY_TOKEN_ENDPOINT = "https://mcp.swiggy.com/auth/token"
SWIGGY_REGISTRATION_ENDPOINT = "https://mcp.swiggy.com/auth/register"
SWIGGY_OAUTH_REDIRECT_URI = os.getenv(
    "SWIGGY_OAUTH_REDIRECT_URI", "http://127.0.0.1:8000/swiggy/oauth/callback"
)
AUTH_SECRET = os.getenv("APP_AUTH_SECRET", "prototype-change-this-secret")
AUTH_TOKEN_TTL_MINUTES = 12 * 60


def base64url_sha256(value: str) -> str:
    digest = hashlib.sha256(value.encode("ascii")).digest()
    return base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")


def db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with db() as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                phone TEXT,
                role TEXT NOT NULL CHECK(role IN ('student', 'provider')),
                password_salt TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS menu_items (
                id TEXT PRIMARY KEY,
                provider_id TEXT NOT NULL,
                name TEXT NOT NULL,
                cuisine TEXT,
                meal_type TEXT,
                price_paise INTEGER NOT NULL,
                available INTEGER NOT NULL DEFAULT 1,
                is_active INTEGER NOT NULL DEFAULT 1,
                updated_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS carts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL UNIQUE,
                updated_at TEXT NOT NULL,
                FOREIGN KEY(student_id) REFERENCES users(id)
            );
            CREATE TABLE IF NOT EXISTS cart_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                cart_id INTEGER NOT NULL,
                menu_item_id TEXT NOT NULL,
                quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 20),
                UNIQUE(cart_id, menu_item_id),
                FOREIGN KEY(cart_id) REFERENCES carts(id),
                FOREIGN KEY(menu_item_id) REFERENCES menu_items(id)
            );
            CREATE TABLE IF NOT EXISTS student_preferences (
                student_id TEXT PRIMARY KEY,
                budget REAL,
                cuisines TEXT,
                diet TEXT,
                liked_dishes TEXT,
                disliked_dishes TEXT,
                updated_at TEXT
            );
            CREATE TABLE IF NOT EXISTS previous_orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT,
                dish TEXT,
                cuisine TEXT,
                restaurant TEXT,
                price REAL,
                ordered_at TEXT
            );
            CREATE TABLE IF NOT EXISTS provider_schedules (
                provider_id TEXT PRIMARY KEY,
                breakfast_preparation TEXT,
                lunch_preparation TEXT,
                dinner_preparation TEXT,
                breakfast_deadline TEXT,
                lunch_deadline TEXT,
                dinner_deadline TEXT,
                capacity_per_slot INTEGER DEFAULT 20,
                updated_at TEXT
            );
            CREATE TABLE IF NOT EXISTS scheduled_orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT,
                provider_id TEXT,
                dish TEXT,
                quantity INTEGER,
                meal_type TEXT,
                scheduled_for TEXT,
                status TEXT,
                total_price REAL,
                created_at TEXT
            );
            CREATE TABLE IF NOT EXISTS order_status_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                scheduled_order_id INTEGER,
                status TEXT,
                changed_at TEXT
            );
            CREATE TABLE IF NOT EXISTS swiggy_oauth_state (
                state TEXT PRIMARY KEY,
                code_verifier TEXT NOT NULL,
                client_id TEXT NOT NULL,
                redirect_uri TEXT NOT NULL,
                created_at REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS swiggy_oauth_tokens (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                access_token TEXT,
                refresh_token TEXT,
                expires_at REAL,
                updated_at TEXT
            );
            CREATE TABLE IF NOT EXISTS swiggy_oauth_client (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                client_id TEXT NOT NULL,
                updated_at TEXT
            );
            """
        )


init_db()


def hash_password(password: str, salt: str | None = None) -> tuple[str, str]:
    password_salt = salt or secrets.token_hex(16)
    password_hash = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), password_salt.encode("ascii"), 200_000
    )
    return base64.urlsafe_b64encode(password_hash).decode("ascii").rstrip("="), password_salt


def verify_password(password: str, password_salt: str, expected_hash: str) -> bool:
    candidate_hash, _ = hash_password(password, password_salt)
    return hmac.compare_digest(candidate_hash, expected_hash)


def encode_auth_token(user_id: int, role: str) -> str:
    payload = {
        "sub": str(user_id),
        "role": role,
        "exp": int((datetime.utcnow() + timedelta(minutes=AUTH_TOKEN_TTL_MINUTES)).timestamp()),
    }
    payload_bytes = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
    payload_segment = base64.urlsafe_b64encode(payload_bytes).decode("ascii").rstrip("=")
    signature = hmac.new(AUTH_SECRET.encode("utf-8"), payload_segment.encode("ascii"), hashlib.sha256)
    signature_segment = base64.urlsafe_b64encode(signature.digest()).decode("ascii").rstrip("=")
    return f"{payload_segment}.{signature_segment}"


def decode_auth_token(token: str) -> dict:
    try:
        payload_segment, signature_segment = token.split(".", 1)
        expected_signature = hmac.new(
            AUTH_SECRET.encode("utf-8"), payload_segment.encode("ascii"), hashlib.sha256
        )
        expected_segment = base64.urlsafe_b64encode(expected_signature.digest()).decode("ascii").rstrip("=")
        if not hmac.compare_digest(signature_segment, expected_segment):
            raise ValueError("invalid signature")
        padding = "=" * (-len(payload_segment) % 4)
        payload = json.loads(base64.urlsafe_b64decode(payload_segment + padding))
        if payload["exp"] <= int(time.time()):
            raise ValueError("expired")
        return payload
    except Exception as error:
        raise HTTPException(401, "Invalid or expired authentication token") from error


def current_user(authorization: str | None = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Authentication required")
    payload = decode_auth_token(authorization.removeprefix("Bearer ").strip())
    with db() as connection:
        user = connection.execute(
            "SELECT id, name, email, phone, role, is_active FROM users WHERE id = ?",
            (int(payload["sub"]),),
        ).fetchone()
    if not user or not user["is_active"]:
        raise HTTPException(401, "User account is unavailable")
    return dict(user)


def require_role(role: str):
    def role_dependency(user: dict = Depends(current_user)):
        if user["role"] != role:
            raise HTTPException(403, f"{role.title()} role required")
        return user
    return role_dependency


def oauth_tokens():
    with db() as connection:
        row = connection.execute(
            "SELECT access_token, refresh_token, expires_at FROM swiggy_oauth_tokens WHERE id = 1"
        ).fetchone()
    if row:
        return dict(row)
    token = os.getenv("SWIGGY_MCP_ACCESS_TOKEN", "").strip()
    return {"access_token": token or None, "refresh_token": None, "expires_at": None}


def save_oauth_tokens(access_token: str, refresh_token: str | None, expires_in: int | None):
    expires_at = time.time() + int(expires_in or 0) if expires_in else None
    with db() as connection:
        connection.execute(
            """
            INSERT INTO swiggy_oauth_tokens (id, access_token, refresh_token, expires_at, updated_at)
            VALUES (1, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                access_token=excluded.access_token,
                refresh_token=COALESCE(excluded.refresh_token, swiggy_oauth_tokens.refresh_token),
                expires_at=excluded.expires_at,
                updated_at=excluded.updated_at
            """,
            (access_token, refresh_token, expires_at, datetime.utcnow().isoformat()),
        )


def oauth_client_id():
    with db() as connection:
        row = connection.execute(
            "SELECT client_id FROM swiggy_oauth_client WHERE id = 1"
        ).fetchone()
    return (dict(row)["client_id"] if row else None) or os.getenv("SWIGGY_OAUTH_CLIENT_ID", "").strip() or None


def save_oauth_client_id(client_id: str):
    with db() as connection:
        connection.execute(
            """
            INSERT INTO swiggy_oauth_client (id, client_id, updated_at)
            VALUES (1, ?, ?)
            ON CONFLICT(id) DO UPDATE SET client_id=excluded.client_id, updated_at=excluded.updated_at
            """,
            (client_id, datetime.utcnow().isoformat()),
        )


async def register_oauth_client():
    client_id = oauth_client_id()
    if client_id:
        return client_id
    payload = {
        "client_name": os.getenv("SWIGGY_OAUTH_CLIENT_NAME", "Home Tiffin Hackathon"),
        "redirect_uris": [SWIGGY_OAUTH_REDIRECT_URI],
        "grant_types": ["authorization_code", "refresh_token"],
        "response_types": ["code"],
        "token_endpoint_auth_method": "none",
    }
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(SWIGGY_REGISTRATION_ENDPOINT, json=payload)
    if response.status_code >= 400:
        raise HTTPException(response.status_code, f"Swiggy dynamic registration failed: {response.text}")
    data = response.json()
    client_id = data.get("client_id")
    if not client_id:
        raise HTTPException(502, "Swiggy dynamic registration returned no client_id")
    save_oauth_client_id(client_id)
    return client_id


async def refresh_swiggy_token():
    tokens = oauth_tokens()
    refresh_token = tokens.get("refresh_token")
    if not refresh_token:
        return False
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            SWIGGY_TOKEN_ENDPOINT,
            json={"grant_type": "refresh_token", "refresh_token": refresh_token},
        )
    if response.status_code >= 400:
        return False
    data = response.json()
    save_oauth_tokens(
        data["access_token"],
        data.get("refresh_token"),
        data.get("expires_in"),
    )
    return True


def mcp_model_dump(value):
    if hasattr(value, "model_dump"):
        return value.model_dump(mode="json", exclude_none=True)
    if isinstance(value, dict):
        return value
    return json.loads(json.dumps(value, default=str))


async def call_swiggy_mcp(tool_name: str, arguments: dict):
    tokens = oauth_tokens()
    access_token = tokens.get("access_token")
    if not access_token:
        return {
            "mode": "demo",
            "configured": False,
            "message": "Swiggy MCP is not configured. Connect Swiggy or set SWIGGY_MCP_ACCESS_TOKEN.",
        }

    expires_at = tokens.get("expires_at")
    if expires_at and expires_at - time.time() <= 60:
        await refresh_swiggy_token()
        access_token = oauth_tokens().get("access_token")

    headers = {"Authorization": f"Bearer {access_token}"}

    async def execute():
        async with streamablehttp_client(SWIGGY_MCP_URL, headers=headers) as (read_stream, write_stream, _):
            async with ClientSession(read_stream, write_stream) as session:
                await session.initialize()
                if tool_name == "__tools_list__":
                    return mcp_model_dump(await session.list_tools())
                return mcp_model_dump(await session.call_tool(tool_name, arguments))

    try:
        result = await execute()
    except Exception as error:
        status = getattr(error, "status_code", None)
        text = str(error)
        if status in (401, 419) or "401" in text or "419" in text or "-32001" in text:
            if await refresh_swiggy_token():
                headers["Authorization"] = f"Bearer {oauth_tokens()['access_token']}"
                result = await execute()
            else:
                raise HTTPException(401, "Swiggy authorization expired. Reconnect your Swiggy account.")
        else:
            raise HTTPException(502, f"Swiggy MCP request failed: {text}") from error
    return {"mode": "live", "configured": True, "result": result}


app = FastAPI(title="Swiggy Smart Food API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:1234", "http://127.0.0.1:1234"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class RecommendationRequest(BaseModel):
    student_id: Optional[str] = "anonymous"
    budget: Optional[float] = None
    cuisines: list[str] = Field(default_factory=list)
    diet: Optional[str] = None
    liked_dishes: list[str] = Field(default_factory=list)
    disliked_dishes: list[str] = Field(default_factory=list)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    meal_type: Optional[str] = None
    items: list[dict] = Field(default_factory=list)


class ScheduleRequest(BaseModel):
    provider_id: str
    breakfast_preparation: Optional[str] = "07:00"
    lunch_preparation: Optional[str] = "11:00"
    dinner_preparation: Optional[str] = "19:00"
    breakfast_deadline: Optional[str] = "06:30"
    lunch_deadline: Optional[str] = "10:00"
    dinner_deadline: Optional[str] = "18:30"
    capacity_per_slot: int = 20


class ScheduledOrderRequest(BaseModel):
    student_id: str
    provider_id: str
    dish: str
    quantity: int = Field(1, ge=1)
    meal_type: str
    scheduled_for: str
    total_price: float = Field(..., ge=0)


class SwiggyRestaurantSearchRequest(BaseModel):
    query: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    address_id: Optional[str] = None


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=8, max_length=128)
    phone: Optional[str] = Field(default=None, max_length=20)
    role: str = Field(pattern="^(student|provider)$")


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=128)


class MenuItemUpsert(BaseModel):
    id: str = Field(min_length=1, max_length=200)
    provider_id: str = Field(min_length=1, max_length=200)
    name: str = Field(min_length=1, max_length=200)
    cuisine: Optional[str] = None
    meal_type: Optional[str] = None
    price_paise: int = Field(gt=0)
    available: bool = True


class CartItemRequest(BaseModel):
    menu_item_id: str = Field(min_length=1, max_length=200)
    quantity: int = Field(1, ge=1, le=20)


class CartReplaceRequest(BaseModel):
    items: list[CartItemRequest] = Field(default_factory=list)


@app.post("/auth/register", status_code=201)
def register(request: RegisterRequest):
    email = request.email.strip().lower()
    password_hash, password_salt = hash_password(request.password)
    try:
        with db() as connection:
            cursor = connection.execute(
                """
                INSERT INTO users (
                    name, email, phone, role, password_salt, password_hash, is_active, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, 1, ?)
                """,
                (request.name.strip(), email, request.phone, request.role,
                 password_salt, password_hash, datetime.utcnow().isoformat()),
            )
            user_id = cursor.lastrowid
    except sqlite3.IntegrityError as error:
        raise HTTPException(409, "An account with this email already exists") from error
    return {
        "access_token": encode_auth_token(user_id, request.role),
        "token_type": "bearer",
        "user": {"id": user_id, "name": request.name.strip(), "email": email,
                 "phone": request.phone, "role": request.role},
    }


@app.post("/auth/login")
def login(request: LoginRequest):
    email = request.email.strip().lower()
    with db() as connection:
        user = connection.execute(
            "SELECT * FROM users WHERE email = ?", (email,)
        ).fetchone()
    if not user or not user["is_active"] or not verify_password(
        request.password, user["password_salt"], user["password_hash"]
    ):
        raise HTTPException(401, "Invalid email or password")
    return {
        "access_token": encode_auth_token(user["id"], user["role"]),
        "token_type": "bearer",
        "user": {"id": user["id"], "name": user["name"], "email": user["email"],
                 "phone": user["phone"], "role": user["role"]},
    }


@app.get("/auth/me")
def auth_me(user: dict = Depends(current_user)):
    return user


@app.get("/provider/me")
def provider_me(user: dict = Depends(require_role("provider"))):
    return user


@app.get("/student/me")
def student_me(user: dict = Depends(require_role("student"))):
    return user


def recalculated_cart(connection, student_id: int):
    cart = connection.execute(
        "SELECT id FROM carts WHERE student_id = ?", (student_id,)
    ).fetchone()
    if not cart:
        return {"items": [], "item_count": 0, "subtotal_paise": 0}

    rows = connection.execute(
        """
        SELECT ci.quantity, mi.id, mi.provider_id, mi.name, mi.cuisine,
               mi.meal_type, mi.price_paise, mi.available, mi.is_active
        FROM cart_items ci
        JOIN menu_items mi ON mi.id = ci.menu_item_id
        WHERE ci.cart_id = ?
        """,
        (cart["id"],),
    ).fetchall()
    items = []
    subtotal = 0
    for row in rows:
        if not row["available"] or not row["is_active"]:
            continue
        line_total = row["price_paise"] * row["quantity"]
        subtotal += line_total
        items.append({
            "menu_item_id": row["id"],
            "provider_id": row["provider_id"],
            "name": row["name"],
            "cuisine": row["cuisine"],
            "meal_type": row["meal_type"],
            "quantity": row["quantity"],
            "unit_price_paise": row["price_paise"],
            "line_total_paise": line_total,
        })
    return {
        "items": items,
        "item_count": sum(item["quantity"] for item in items),
        "subtotal_paise": subtotal,
    }


@app.put("/menu-items/{menu_item_id}")
def upsert_menu_item(
    menu_item_id: str,
    item: MenuItemUpsert,
    user: dict = Depends(require_role("provider")),
):
    if item.id != menu_item_id:
        raise HTTPException(422, "Menu item ID in URL and body must match")
    now = datetime.utcnow().isoformat()
    with db() as connection:
        connection.execute(
            """
            INSERT INTO menu_items (
                id, provider_id, name, cuisine, meal_type, price_paise, available,
                is_active, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
            ON CONFLICT(id) DO UPDATE SET
                provider_id=excluded.provider_id,
                name=excluded.name,
                cuisine=excluded.cuisine,
                meal_type=excluded.meal_type,
                price_paise=excluded.price_paise,
                available=excluded.available,
                is_active=1,
                updated_at=excluded.updated_at
            """,
            (menu_item_id, item.provider_id, item.name, item.cuisine, item.meal_type,
             item.price_paise, int(item.available), now),
        )
    return {"id": menu_item_id, "price_paise": item.price_paise}


@app.get("/cart")
def get_cart(user: dict = Depends(require_role("student"))):
    with db() as connection:
        return recalculated_cart(connection, user["id"])


@app.put("/cart")
def replace_cart(request: CartReplaceRequest, user: dict = Depends(require_role("student"))):
    now = datetime.utcnow().isoformat()
    with db() as connection:
        cart = connection.execute(
            "SELECT id FROM carts WHERE student_id = ?", (user["id"],)
        ).fetchone()
        if cart:
            cart_id = cart["id"]
        else:
            cursor = connection.execute(
                "INSERT INTO carts (student_id, updated_at) VALUES (?, ?)",
                (user["id"], now),
            )
            cart_id = cursor.lastrowid

        connection.execute("DELETE FROM cart_items WHERE cart_id = ?", (cart_id,))
        providers = set()
        for item in request.items:
            menu_item = connection.execute(
                """
                SELECT id, provider_id, available, is_active
                FROM menu_items WHERE id = ?
                """,
                (item.menu_item_id,),
            ).fetchone()
            if not menu_item:
                raise HTTPException(404, f"Menu item not found: {item.menu_item_id}")
            if not menu_item["available"] or not menu_item["is_active"]:
                raise HTTPException(409, f"Menu item unavailable: {item.menu_item_id}")
            providers.add(menu_item["provider_id"])
            if len(providers) > 1:
                raise HTTPException(409, "Cart cannot combine meals from multiple providers")
            connection.execute(
                """
                INSERT INTO cart_items (cart_id, menu_item_id, quantity)
                VALUES (?, ?, ?)
                """,
                (cart_id, item.menu_item_id, item.quantity),
            )
        connection.execute(
            "UPDATE carts SET updated_at = ? WHERE id = ?", (now, cart_id)
        )
        return recalculated_cart(connection, user["id"])


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/swiggy/status")
def swiggy_status():
    tokens = oauth_tokens()
    configured = bool(tokens.get("access_token"))
    expired = bool(
        tokens.get("expires_at") and tokens["expires_at"] <= time.time()
    )
    return {
        "mode": "live" if configured and not expired else "demo",
        "configured": configured,
        "expired": expired,
        "message": (
            "Swiggy MCP is connected."
            if configured and not expired
            else "Swiggy MCP authorization is missing or expired. Connect Swiggy to enable live alternatives."
        ),
    }


@app.get("/swiggy/oauth/start")
async def swiggy_oauth_start():
    client_id = await register_oauth_client()
    state = secrets.token_urlsafe(32)
    code_verifier = secrets.token_urlsafe(32)
    code_challenge = base64url_sha256(code_verifier)
    with db() as connection:
        connection.execute("DELETE FROM swiggy_oauth_state WHERE created_at < ?", (time.time() - 900,))
        connection.execute(
            """
            INSERT INTO swiggy_oauth_state
                (state, code_verifier, client_id, redirect_uri, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (state, code_verifier, client_id, SWIGGY_OAUTH_REDIRECT_URI, time.time()),
        )
    query = urlencode({
        "response_type": "code",
        "client_id": client_id,
        "redirect_uri": SWIGGY_OAUTH_REDIRECT_URI,
        "code_challenge": code_challenge,
        "code_challenge_method": "S256",
        "state": state,
        "scope": "mcp:tools",
    })
    return RedirectResponse(f"{SWIGGY_AUTHORIZATION_ENDPOINT}?{query}")


@app.get("/swiggy/oauth/callback")
async def swiggy_oauth_callback(code: str | None = None, state: str | None = None,
                                error: str | None = None,
                                error_description: str | None = None):
    if error:
        detail = error_description or error
        frontend = os.getenv("SWIGGY_FRONTEND_URL", "http://localhost:1234")
        return RedirectResponse(f"{frontend}/home-tiffin?{urlencode({'swiggy': 'error', 'detail': detail})}")
    if not code or not state:
        raise HTTPException(400, "Missing OAuth code or state")
    with db() as connection:
        row = connection.execute(
            "SELECT * FROM swiggy_oauth_state WHERE state = ?", (state,)
        ).fetchone()
    if not row:
        raise HTTPException(400, "Invalid OAuth state")
    state_data = dict(row)
    if state_data["created_at"] < time.time() - 900:
        with db() as connection:
            connection.execute("DELETE FROM swiggy_oauth_state WHERE state = ?", (state,))
        raise HTTPException(400, "OAuth state expired")

    payload = {
        "grant_type": "authorization_code",
        "code": code,
        "code_verifier": state_data["code_verifier"],
        "redirect_uri": state_data["redirect_uri"],
    }
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(SWIGGY_TOKEN_ENDPOINT, json=payload)
    if response.status_code >= 400:
        detail = response.text
        frontend = os.getenv("SWIGGY_FRONTEND_URL", "http://localhost:1234")
        return RedirectResponse(f"{frontend}/home-tiffin?{urlencode({'swiggy': 'error', 'detail': detail})}")
    token_data = response.json()
    save_oauth_tokens(
        token_data["access_token"],
        token_data.get("refresh_token"),
        token_data.get("expires_in"),
    )
    with db() as connection:
        connection.execute("DELETE FROM swiggy_oauth_state WHERE state = ?", (state,))
    frontend = os.getenv("SWIGGY_FRONTEND_URL", "http://localhost:1234")
    return RedirectResponse(f"{frontend}/home-tiffin?swiggy=connected")


@app.post("/swiggy/oauth/refresh")
async def swiggy_oauth_refresh():
    if not await refresh_swiggy_token():
        raise HTTPException(401, "Swiggy refresh failed. Reconnect your Swiggy account.")
    return {"status": "refreshed"}


def tool_count(tools_result):
    if not isinstance(tools_result, dict):
        return 0
    tools = tools_result.get("tools")
    if isinstance(tools, list):
        return len(tools)
    result = tools_result.get("result")
    if isinstance(result, dict) and isinstance(result.get("tools"), list):
        return len(result["tools"])
    return 0


@app.get("/swiggy/health")
async def swiggy_health():
    tokens = oauth_tokens()
    configured = bool(tokens.get("access_token"))
    expires_at = tokens.get("expires_at")
    expired = bool(expires_at and expires_at <= time.time())
    mcp_status = "not_configured"
    available_tool_count = 0
    if configured:
        try:
            tools_response = await call_swiggy_mcp("__tools_list__", {})
            available_tool_count = tool_count(tools_response.get("result", {}))
            mcp_status = "connected" if tools_response.get("mode") == "live" else "demo"
        except HTTPException as error:
            mcp_status = "error"
    return {
        "backend_status": "ok",
        "oauth_status": "connected" if configured and not expired else ("expired" if expired else "disconnected"),
        "token_expiry_status": (
            "expired" if expired else ("expires_at_available" if expires_at else "unknown")
        ),
        "token_expires_at": expires_at,
        "mcp_status": mcp_status,
        "available_tool_count": available_tool_count,
    }


@app.get("/swiggy/tools")
async def swiggy_tools():
    return await call_swiggy_mcp("__tools_list__", {})


@app.post("/swiggy/addresses")
async def swiggy_addresses():
    return await call_swiggy_mcp("get_addresses", {})


@app.post("/swiggy/restaurants")
async def swiggy_restaurants(search: SwiggyRestaurantSearchRequest):
    arguments = {"query": search.query}
    if search.address_id:
        arguments["addressId"] = search.address_id
    elif search.latitude is not None and search.longitude is not None:
        arguments["latitude"] = search.latitude
        arguments["longitude"] = search.longitude
    else:
        raise HTTPException(422, "Provide address_id or both latitude and longitude")
    return await call_swiggy_mcp("search_restaurants", arguments)


@app.post("/recommendations")
def recommendations(request: RecommendationRequest):
    if not request.items:
        return {"recommendations": [], "source": "No available menu items provided"}

    frame = pd.DataFrame(request.items)
    for column in ("dish", "cuisine", "provider", "price", "latitude", "longitude", "meal_type"):
        if column not in frame.columns:
            frame[column] = "" if column not in ("price", "latitude", "longitude") else np.nan

    frame["price"] = pd.to_numeric(frame["price"], errors="coerce").fillna(10_000)
    meal_type = (request.meal_type or "").lower()
    if meal_type:
        frame = frame[
            frame["meal_type"].fillna("").astype(str).str.lower().str.contains(meal_type, regex=False)
            | frame["meal_type"].fillna("").astype(str).eq("")
        ].copy()

    if request.budget is not None:
        frame["within_budget"] = frame["price"] <= request.budget
    else:
        frame["within_budget"] = True

    diet = (request.diet or "").lower()
    if diet == "vegetarian":
        frame = frame[
            frame["diet"].fillna("").astype(str).str.lower().eq("vegetarian")
            | frame["diet"].fillna("").astype(str).eq("")
        ].copy()

    disliked = {name.lower() for name in request.disliked_dishes}
    if disliked:
        frame = frame[
            ~frame["dish"].fillna("").astype(str).str.lower().isin(disliked)
        ].copy()

    if frame.empty:
        return {"recommendations": [], "source": "No items match the current preferences"}

    text = (
        frame["dish"].fillna("").astype(str)
        + " "
        + frame["cuisine"].fillna("").astype(str)
        + " "
        + frame["provider"].fillna("").astype(str)
    )
    vectorizer = TfidfVectorizer(lowercase=True)
    matrix = vectorizer.fit_transform(text)

    preferences = " ".join(request.cuisines + request.liked_dishes)
    profile = vectorizer.transform([preferences]) if preferences else np.zeros((1, matrix.shape[1]))
    if preferences:
        content = cosine_similarity(profile, matrix).ravel()
    else:
        content = np.zeros(len(frame))

    frame["budget_score"] = np.where(frame["within_budget"], 1.0, 0.0)
    frame["distance_score"] = 1.0
    if request.latitude is not None and request.longitude is not None:
        def distance(item):
            if pd.isna(item.get("latitude")) or pd.isna(item.get("longitude")):
                return 10.0
            return ((float(item["latitude"]) - request.latitude) ** 2 +
                    (float(item["longitude"]) - request.longitude) ** 2) ** 0.5
        distances = frame.apply(distance, axis=1)
        frame["distance_score"] = 1 / (1 + distances * 111)

    frame["score"] = 0.45 * content + 0.30 * frame["budget_score"] + 0.25 * frame["distance_score"]
    frame = frame.sort_values(["score", "price"], ascending=[False, True]).head(12)

    recommendations = []
    for _, row in frame.iterrows():
        reasons = []
        if row["within_budget"]:
            reasons.append("Within your budget")
        if request.cuisines and any(
            cuisine.lower() in str(row["cuisine"]).lower() for cuisine in request.cuisines
        ):
            reasons.append("Matches preferred cuisine")
        if not reasons:
            reasons.append("Available for your current meal time")
        recommendations.append({
            **row.where(pd.notna(row), None).to_dict(),
            "reason": " · ".join(reasons),
        })
    return {"recommendations": recommendations, "source": "content/context signals"}


@app.put("/providers/{provider_id}/schedule")
def update_schedule(provider_id: str, schedule: ScheduleRequest):
    if schedule.provider_id != provider_id:
        raise HTTPException(422, "Provider ID in URL and body must match")
    with db() as connection:
        connection.execute(
            """
            INSERT INTO provider_schedules (
                provider_id, breakfast_preparation, lunch_preparation, dinner_preparation,
                breakfast_deadline, lunch_deadline, dinner_deadline, capacity_per_slot, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(provider_id) DO UPDATE SET
                breakfast_preparation=excluded.breakfast_preparation,
                lunch_preparation=excluded.lunch_preparation,
                dinner_preparation=excluded.dinner_preparation,
                breakfast_deadline=excluded.breakfast_deadline,
                lunch_deadline=excluded.lunch_deadline,
                dinner_deadline=excluded.dinner_deadline,
                capacity_per_slot=excluded.capacity_per_slot,
                updated_at=excluded.updated_at
            """,
            (provider_id, schedule.breakfast_preparation, schedule.lunch_preparation,
             schedule.dinner_preparation, schedule.breakfast_deadline, schedule.lunch_deadline,
             schedule.dinner_deadline, schedule.capacity_per_slot, datetime.utcnow().isoformat()),
        )
    return {"provider_id": provider_id, "schedule": schedule.model_dump()}


@app.get("/providers/{provider_id}/schedule")
def get_schedule(provider_id: str):
    with db() as connection:
        row = connection.execute(
            "SELECT * FROM provider_schedules WHERE provider_id = ?", (provider_id,)
        ).fetchone()
    return dict(row) if row else {}


@app.post("/scheduled-orders")
def create_scheduled_order(order: ScheduledOrderRequest):
    scheduled_for = datetime.fromisoformat(order.scheduled_for.replace("Z", "+00:00"))
    if scheduled_for <= datetime.now(scheduled_for.tzinfo):
        raise HTTPException(400, "Scheduled delivery time must be in the future")

    now = datetime.utcnow().isoformat()
    with db() as connection:
        schedule = connection.execute(
            "SELECT * FROM provider_schedules WHERE provider_id = ?", (order.provider_id,)
        ).fetchone()
        if schedule:
            deadline_column = f"{order.meal_type.lower()}_deadline"
            deadline = schedule[deadline_column]
            scheduled_date = scheduled_for.date().isoformat()
            deadline_at = datetime.fromisoformat(f"{scheduled_date}T{deadline}")
            if datetime.now() >= deadline_at:
                raise HTTPException(400, "The order deadline for this slot has passed")
            booked = connection.execute(
                """
                SELECT COALESCE(SUM(quantity), 0) FROM scheduled_orders
                WHERE provider_id = ? AND meal_type = ? AND scheduled_for = ? AND status != 'Cancelled'
                """,
                (order.provider_id, order.meal_type, order.scheduled_for),
            ).fetchone()[0]
            if booked + order.quantity > schedule["capacity_per_slot"]:
                raise HTTPException(409, "This slot is full")

        cursor = connection.execute(
            """
            INSERT INTO scheduled_orders (
                student_id, provider_id, dish, quantity, meal_type,
                scheduled_for, status, total_price, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, 'Scheduled', ?, ?)
            """,
            (order.student_id, order.provider_id, order.dish, order.quantity,
             order.meal_type, order.scheduled_for, order.total_price, now),
        )
        scheduled_order_id = cursor.lastrowid
        connection.execute(
            "INSERT INTO order_status_history (scheduled_order_id, status, changed_at) VALUES (?, 'Scheduled', ?)",
            (scheduled_order_id, now),
        )
    return {"id": scheduled_order_id, "status": "Scheduled"}


@app.get("/students/{student_id}/scheduled-orders")
def student_scheduled_orders(student_id: str):
    with db() as connection:
        rows = connection.execute(
            "SELECT * FROM scheduled_orders WHERE student_id = ? ORDER BY scheduled_for",
            (student_id,),
        ).fetchall()
    return [dict(row) for row in rows]


@app.get("/providers/{provider_id}/scheduled-orders")
def provider_scheduled_orders(provider_id: str):
    with db() as connection:
        rows = connection.execute(
            "SELECT * FROM scheduled_orders WHERE provider_id = ? ORDER BY scheduled_for",
            (provider_id,),
        ).fetchall()
    return [dict(row) for row in rows]

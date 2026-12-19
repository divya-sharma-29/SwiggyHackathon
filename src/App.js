import React, { useState, lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import Header from "./components/Header";
import Body from "./components/Body";
import UserContext from "./context/UserContext";

const Footer = lazy(() => import("./components/Footer"));
const Search = lazy(() => import("./pages/Search"));
const Offers = lazy(() => import("./pages/Offers"));
const SignIn = lazy(() => import("./pages/SignIn"));
const HomeTiffin = lazy(() => import("./pages/HomeTiffin"));
const HomeTiffinProvider = lazy(() => import("./pages/HomeTiffinProvider"));
const Dineout = lazy(() => import("./pages/Dineout"));

import { createBrowserRouter, Outlet, RouterProvider, useLocation } from "react-router-dom";
import { Error } from "./pages/Error";
import ResMenu from "./pages/ResMenu";
import Help from "./pages/Help";
import Cart from "./pages/Cart";
import Loader from "./shimmers/LoaderShimmer";
import { Provider } from "react-redux";
import store from "./store/store";
import CartPage from "./pages/CartPage";
import ThankYou from "./pages/ThankYou";

const AppLayout = () => {
  const { pathname } = useLocation();
  const isDineout = pathname.endsWith("/dineout");
  const [userName, setUserNameState] = useState(
    () =>
      window.localStorage.getItem("swiggy:user") ||
      window.localStorage.getItem("bitebox:user") ||
      "",
  );
  const setUserName = (name) => {
    setUserNameState(name);
    if (name.trim()) {
      window.localStorage.setItem("swiggy:user", name.trim());
      window.localStorage.removeItem("bitebox:user");
    } else {
      window.localStorage.removeItem("swiggy:user");
      window.localStorage.removeItem("bitebox:user");
    }
  };

  return (
    <Provider store={store}>
      <UserContext.Provider value={{ loggedInUser: userName, setUserName }}>
        <div className="app-shell">
          {!isDineout && <Header />}
          <Outlet />
          {!isDineout && <Footer />}
        </div>
      </UserContext.Provider>
    </Provider>
  );
};

const repositoryBasePath =
  window.location.hostname.endsWith(".github.io") ||
  window.location.pathname.startsWith("/SwiggyHackathon")
    ? "/SwiggyHackathon"
    : "/";

const redirectPath = new URLSearchParams(window.location.search).get("redirect");
if (redirectPath) {
  window.history.replaceState(
    null,
    "",
    `${repositoryBasePath}${redirectPath}`.replace(/\/+/g, "/"),
  );
}

const appRouter = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        path: "/",
        element: <Body />,
      },
      {
        path: "/search",
        element: (
          <Suspense fallback={<Loader />}>
            <Search />
          </Suspense>
        ),
      },
      {
        path: "/offers",
        element: (
          <Suspense fallback={<Loader />}>
            <Offers />
          </Suspense>
        ),
      },
      {
        path: "/dineout",
        element: (
          <Suspense fallback={<Loader />}>
            <Dineout />
          </Suspense>
        ),
      },
      {
        path: "/help",
        element: (
          <Suspense fallback={<Loader />}>
            <Help />
          </Suspense>
        ),
      },
      {
        path: "/sign-in",
        element: (
          <Suspense fallback={<Loader />}>
            <SignIn />
          </Suspense>
        ),
      },
      {
        path: "/home-tiffin",
        element: (
          <Suspense fallback={<Loader />}>
            <HomeTiffin />
          </Suspense>
        ),
      },
      {
        path: "/home-tiffin/cuisine/:categoryId",
        element: (
          <Suspense fallback={<Loader />}>
            <HomeTiffin />
          </Suspense>
        ),
      },
      {
        path: "/home-tiffin/:providerId",
        element: (
          <Suspense fallback={<Loader />}>
            <HomeTiffinProvider />
          </Suspense>
        ),
      },
      {
        path: "/cart",
        element: (
          <Suspense fallback={<Loader />}>
            <Cart />
          </Suspense>
        ),
      },
      {
        path: "/thankyou",
        element: <ThankYou />,
      },
      {
        path: "/restaurants/:resId",
        element: <ResMenu />,
      },
    ],
    errorElement: <Error />,
  },
], {
  basename: repositoryBasePath,
});

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(<RouterProvider router={appRouter} />);

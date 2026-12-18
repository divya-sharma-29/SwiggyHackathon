import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import UserContext from "../context/UserContext";
import loginImage from "../images/LOGIN-ICON.avif";

export default function SignIn() {
  const { loggedInUser, setUserName } = useContext(UserContext);
  const navigate = useNavigate();

  const handleLogin = (event) => {
    event.preventDefault();
    if (loggedInUser.trim()) navigate("/");
  };

  return (
    <main className="page-shell content-page">
      <section className="form-card">
        <div className="profile-heading">
          <div>
            <p className="eyebrow">Welcome to Swiggy</p>
            <h1 className="page-title">Your profile</h1>
          </div>
          <img src={loginImage} alt="" />
        </div>
        <p className="page-description">
          Enter your name to personalize this local demo.
        </p>
        <form onSubmit={handleLogin}>
          <label htmlFor="profile-name">Name</label>
          <input
            id="profile-name"
            autoComplete="name"
            value={loggedInUser}
            onChange={(event) => setUserName(event.target.value)}
            placeholder="Your name"
            required
          />
          <button className="primary-button full-width profile-submit" type="submit">
            Continue
          </button>
        </form>
        <p className="form-note">
          This demo does not create an account or collect payment details.
        </p>
      </section>
    </main>
  );
}

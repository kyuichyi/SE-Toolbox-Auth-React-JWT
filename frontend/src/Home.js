import React, { useState, useEffect } from "react";
import { Link, Outlet } from "react-router-dom";
import axios from "axios";

const Home = () => {
  const isLoginTrue = JSON.parse(localStorage.getItem("login"));
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLoginTrue && isLoginTrue.userLogin && isLoginTrue.token) {
      axios
        .get("http://localhost:8080/api/user", {
          headers: {
            Authorization: `Bearer ${isLoginTrue.token}`,
          },
        })
        .then((response) => {
          setUserData(response.data);
          setError("");
        })
        .catch((err) => {
          console.error("Failed to fetch user data:", err);
          setError("Failed to load user data.");
        });
    }
  }, []);

  const userNotLogin = () => (
    <div style={welcomeContainerStyle}>
      <h2 style={welcomeHeaderStyle}>Welcome to the JWT Auth Test Website</h2>
      <p>
        It seems like you are not logged in. If you have an account, please{" "}
        <Link to="/login" style={linkStyle}>
          Log In
        </Link>
        . Don't have an account yet?{" "}
        <Link to="/register" style={linkStyle}>
          Register
        </Link>
        .
      </p>
    </div>
  );

  const userLoggedIn = () => (
    <div style={welcomeContainerStyle}>
      <h2 style={welcomeHeaderStyle}>Welcome Back!</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {userData ? (
        <div style={userDataStyle}>
          <h3>Your Profile</h3>
          <p><strong>User ID:</strong> {userData.id}</p>
          <p><strong>Username:</strong> {userData.username}</p>
        </div>
      ) : (
        !error && <p>Loading user data...</p>
      )}
      <Outlet />
    </div>
  );

  return (
    <div style={containerStyle}>
      {isLoginTrue && isLoginTrue.userLogin ? (
        <>{userLoggedIn()}</>
      ) : (
        <>{userNotLogin()}</>
      )}
    </div>
  );
};

const welcomeContainerStyle = {
  border: "1px solid #ccc",
  padding: "20px",
  borderRadius: "8px",
  backgroundColor: "#f9f9f9",
  boxShadow: "0px 0px 10px rgba(0, 0, 0, 0.2)",
};

const welcomeHeaderStyle = {
  fontSize: "24px",
  marginBottom: "10px",
  color: "#333",
};

const linkStyle = {
  color: "#007bff",
  textDecoration: "none",
};

const containerStyle = {
  marginTop: "100px",
  textAlign: "center",
  fontFamily: "Arial, sans-serif",
};

const userDataStyle = {
  marginTop: "15px",
  padding: "15px",
  border: "1px solid #ddd",
  borderRadius: "6px",
  backgroundColor: "#fff",
  textAlign: "left",
  display: "inline-block",
};

export default Home;
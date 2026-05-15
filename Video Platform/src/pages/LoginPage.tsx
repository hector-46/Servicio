import { useState } from "react";
import { loginUser, registerUser } from "../services/auth";
import { useNavigate } from "react-router-dom";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
      const user = await registerUser(email, password);
      console.log("REGISTER:", user);
      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      alert("Error creating user");
    }
  };

  const handleLogin = async () => {
    try {
      const user = await loginUser(email, password);
      console.log("LOGIN:", user);
      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      alert("Login failed");
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="bg-zinc-900 p-10 rounded-2xl w-[400px]">
        <h1 className="text-white text-3xl font-bold mb-6">
          Login
        </h1>

        <div className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email"
            className="p-3 rounded-lg bg-zinc-800 text-white"
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="p-3 rounded-lg bg-zinc-800 text-white"
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={handleLogin}
            className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg"
          >
            Sign In
          </button>

          <button
            onClick={handleRegister}
            className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-lg"
          >
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
import { useState } from "react";
import axios from "axios";

const API_BASE = "http://127.0.0.1:8000";

export default function App() {
  const [email, setEmail] = useState("adaika@email.com");
  const [password, setPassword] = useState("123456");
  const [token, setToken] = useState("");
  const [loginMessage, setLoginMessage] = useState("");
  const [protectedMessage, setProtectedMessage] = useState("");
  const [alerts, setAlerts] = useState([]);
  const [logMessage, setLogMessage] = useState("");

  const login = async () => {
    try {
      const response = await axios.post(`${API_BASE}/login`, {
        email,
        password,
      });
      setToken(response.data.access_token);
      setLoginMessage("Login successful");
    } catch (error) {
      setLoginMessage("Login failed");
      console.error(error);
    }
  };

  const getProtected = async () => {
    try {
      const response = await axios.get(`${API_BASE}/protected`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setProtectedMessage(JSON.stringify(response.data));
    } catch (error) {
      setProtectedMessage("Protected request failed");
      console.error(error);
    }
  };

  const getAlerts = async () => {
    try {
      const response = await axios.get(`${API_BASE}/alerts`);
      setAlerts(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const sendFailedLog = async () => {
    try {
      const response = await axios.post(`${API_BASE}/logs`, {
        source_ip: "192.168.1.50",
        event_type: "failed_login",
        message: "Failed login attempt from frontend",
      });
      setLogMessage(response.data.message);
    } catch (error) {
      setLogMessage("Failed to create log");
      console.error(error);
    }
  };

  return (
    <div style={{ fontFamily: "Arial, sans-serif", padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      <h1>SOC Dashboard Frontend</h1>

      <div style={{ border: "1px solid #ccc", padding: "16px", marginBottom: "20px", borderRadius: "8px" }}>
        <h2>Login</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ display: "block", marginBottom: "10px", width: "100%", padding: "8px" }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ display: "block", marginBottom: "10px", width: "100%", padding: "8px" }}
        />
        <button onClick={login} style={{ marginRight: "10px" }}>Login</button>
        <p>{loginMessage}</p>
      </div>

      <div style={{ border: "1px solid #ccc", padding: "16px", marginBottom: "20px", borderRadius: "8px" }}>
        <h2>Protected Route</h2>
        <button onClick={getProtected}>Call Protected Endpoint</button>
        <p style={{ wordBreak: "break-word" }}>{protectedMessage}</p>
      </div>

      <div style={{ border: "1px solid #ccc", padding: "16px", marginBottom: "20px", borderRadius: "8px" }}>
        <h2>Send Failed Login Log</h2>
        <button onClick={sendFailedLog}>Send Failed Log</button>
        <p>{logMessage}</p>
      </div>

      <div style={{ border: "1px solid #ccc", padding: "16px", borderRadius: "8px" }}>
        <h2>Alerts</h2>
        <button onClick={getAlerts} style={{ marginBottom: "12px" }}>Load Alerts</button>

        {alerts.length === 0 ? (
          <p>No alerts loaded</p>
        ) : (
          <table width="100%" border="1" cellPadding="8" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Source IP</th>
                <th>Type</th>
                <th>Severity</th>
                <th>Description</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((alert) => (
                <tr key={alert.id}>
                  <td>{alert.id}</td>
                  <td>{alert.source_ip}</td>
                  <td>{alert.alert_type}</td>
                  <td>{alert.severity}</td>
                  <td>{alert.description}</td>
                  <td>{alert.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
import React, { useEffect, useState } from "react";
import axios from "axios";
import io from "socket.io-client";
import { FaLock, FaUnlock, FaLightbulb, FaBell, FaWifi } from "react-icons/fa";
import "./index.css";

const BASE_URL = "https://smart-home-iot-backend-xv02.onrender.com";

const socket = io(BASE_URL, {
  transports: ["websocket"],
});

function App() {
  const [state, setState] = useState({
    homeLock: false,
    insideLight: false,
    buzzer: false,
  });

  const [alerts, setAlerts] = useState([]);
  const [liveAlert, setLiveAlert] = useState("No alerts");
  // const [deviceStatus, setDeviceStatus] = useState("OFFLINE");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchState();
    fetchAlerts();

    socket.on("init", (data) => setState(data));

    socket.on("alert", (alert) => {
      setLiveAlert(alert.message);
      setAlerts((prev) => [alert, ...prev]);
    });

    // socket.on("device", (status) => setDeviceStatus(status));

    return () => socket.disconnect();
  }, []);

  const fetchState = async () => {
    try {
      const res = await axios.get(
        "https://smart-home-iot-backend-xv02.onrender.com/state",
      );
      setState(res.data);
    } catch (err) {
      console.error("State fetch failed", err);
    }
  };

  const fetchAlerts = async () => {
    try {
      const res = await axios.get(
        "https://smart-home-iot-backend-xv02.onrender.com/alerts",
      );
      setAlerts(res.data);
    } catch (err) {
      console.error("Alerts fetch failed", err);
    }
  };

  const handleAction = async (url) => {
    try {
      setLoading(true);
      await axios.post(url);
      await fetchState();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <h1 className="text-3xl font-bold mb-6 text-center">
          🏠 Smart Home Dashboard
        </h1>

        {/* STATUS BAR */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* <StatusCard
            icon={<FaWifi />}
            label="Device"
            value={deviceStatus}
            color={deviceStatus === "ONLINE" ? "green" : "red"}
          /> */}
          <StatusCard
            icon={<FaLock />}
            label="Security"
            value={state.homeLock ? "LOCKED" : "UNLOCKED"}
            color={state.homeLock ? "red" : "green"}
          />
          <StatusCard
            icon={<FaBell />}
            label="Buzzer"
            value={state.buzzer ? "ON" : "OFF"}
            color={state.buzzer ? "red" : "green"}
          />
        </div>

        {/* CONTROLS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* LOCK */}
          <Card title="Security">
            <button
              disabled={loading}
              onClick={() =>
                handleAction(
                  state.homeLock
                    ? "https://smart-home-iot-backend-xv02.onrender.com/unlock"
                    : "https://smart-home-iot-backend-xv02.onrender.com/lock",
                )
              }
              className="btn-primary"
            >
              {state.homeLock ? (
                <>
                  <FaUnlock /> Unlock Home
                </>
              ) : (
                <>
                  <FaLock /> Lock Home
                </>
              )}
            </button>
          </Card>

          {/* LIGHT */}
          <Card title="Inside Light">
            <button
              disabled={loading}
              onClick={() =>
                handleAction(
                  state.insideLight
                    ? "https://smart-home-iot-backend-xv02.onrender.com/light/off"
                    : "https://smart-home-iot-backend-xv02.onrender.com/light/on",
                )
              }
              className="btn-primary"
            >
              <FaLightbulb />
              {state.insideLight ? " Turn OFF" : " Turn ON"}
            </button>
          </Card>

          {/* BUZZER */}
          <Card title="Buzzer">
            <button
              disabled={loading}
              onClick={() =>
                handleAction(
                  "https://smart-home-iot-backend-xv02.onrender.com/buzzer/off",
                )
              }
              className="btn-danger"
            >
              <FaBell /> Stop Buzzer
            </button>
          </Card>
        </div>

        {/* LIVE ALERT */}
        <Card title="🚨 Live Alert">
          <div className="bg-black text-white p-4 rounded-lg text-center">
            {liveAlert}
          </div>
        </Card>

        {/* ALERT HISTORY */}
        <Card title="📜 Alert History">
          <div className="max-h-80 overflow-y-auto space-y-2">
            {alerts.length === 0 ? (
              <p>No alerts</p>
            ) : (
              alerts.map((a, i) => (
                <div key={i} className="p-3 bg-white rounded shadow border">
                  <div className="font-semibold">{a.type}</div>
                  <div className="text-sm text-gray-500">
                    {new Date(a.createdAt).toLocaleString()}
                  </div>
                  <div
                    className={`text-sm font-bold ${
                      a.resolved ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {a.resolved ? "Resolved" : "Active"}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ================= COMPONENTS =================

const Card = ({ title, children }) => (
  <div className="bg-white p-5 rounded-xl shadow-md">
    <h2 className="text-lg font-semibold mb-4">{title}</h2>
    {children}
  </div>
);

const StatusCard = ({ icon, label, value, color }) => (
  <div className="bg-white p-4 rounded-xl shadow flex items-center gap-3">
    <div className={`text-xl text-${color}-500`}>{icon}</div>
    <div>
      <div className="text-sm text-gray-500">{label}</div>
      <div className={`font-bold text-${color}-600`}>{value}</div>
    </div>
  </div>
);

export default App;

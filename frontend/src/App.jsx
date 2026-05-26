import { useState, useEffect } from "react";

const CONTRACT_ADDRESS = "erd1qqqqqqqqqqqqqpgq6v7j8a3hv0qw8tlr8slw76gpccqutkdv6ddq3tfcrr";
const PROXY = "https://devnet-gateway.multiversx.com";

function decodeReturnValue(b64) {
  try {
    const binary = atob(b64);
    if (!binary) return 0;
    const hex = [...binary].map(c => c.charCodeAt(0).toString(16).padStart(2, "0")).join("");
    return hex ? parseInt(hex, 16) : 0;
  } catch {
    return 0;
  }
}

async function queryContract(funcName) {
  const res = await fetch(`${PROXY}/vm-values/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scAddress: CONTRACT_ADDRESS, funcName, args: [] }),
  });
  const data = await res.json();
  return data?.data?.data?.returnData?.[0] ?? null;
}

function App() {
  const [balance, setBalance] = useState("...");
  const [target, setTarget] = useState("...");
  const [deadline, setDeadline] = useState("...");
  const [status, setStatus] = useState("...");
  const [amount, setAmount] = useState("");
  const [txMsg, setTxMsg] = useState("");

  useEffect(() => { fetchData(); }, []);

  async function fetchData() {
    try {
      const balRaw = await queryContract("getBalance");
      setBalance((decodeReturnValue(balRaw) / 1e18).toFixed(4) + " EGLD");

      const tgtRaw = await queryContract("getTarget");
      setTarget((decodeReturnValue(tgtRaw) / 1e18).toFixed(4) + " EGLD");

      const dlRaw = await queryContract("getDeadline");
      setDeadline(new Date(decodeReturnValue(dlRaw) * 1000).toLocaleDateString());

      const stRaw = await queryContract("getStatus");
      const st = decodeReturnValue(stRaw);
      setStatus(st === 0 ? "🟢 Active" : st === 1 ? "✅ Successful" : "❌ Failed");
    } catch (e) {
      setStatus("Error loading");
    }
  }

  function fund() {
    if (!amount || Number(amount) <= 0) {
      setTxMsg("Enter a valid amount.");
      return;
    }
    const value = BigInt(Math.floor(Number(amount) * 1e18)).toString();
    const url = `https://devnet-wallet.multiversx.com/hook/transaction?receiver=${CONTRACT_ADDRESS}&value=${value}&gasLimit=10000000&data=fund&callbackUrl=${encodeURIComponent(window.location.href)}`;
    window.open(url, "_blank");
    setTxMsg("Redirecting to wallet to sign...");
  }

  return (
    <div style={{ fontFamily: "sans-serif", maxWidth: 600, margin: "40px auto", padding: "0 20px" }}>
      <h1>🚀 Crowdfunding DApp</h1>
      <p style={{ color: "#666", fontSize: 12 }}>Contract: {CONTRACT_ADDRESS}</p>

      <div style={{ background: "#f5f5f5", borderRadius: 8, padding: 20, marginBottom: 20 }}>
        <h2>Campaign Info</h2>
        <p>Status: <b>{status}</b></p>
        <p>Raised: <b>{balance}</b></p>
        <p>Target: <b>{target}</b></p>
        <p>Deadline: <b>{deadline}</b></p>
        <button onClick={fetchData}>🔄 Refresh</button>
      </div>

      <div style={{ background: "#f5f5f5", borderRadius: 8, padding: 20 }}>
        <h2>Fund Campaign</h2>
        <input
          type="number"
          placeholder="Amount in EGLD (e.g. 0.1)"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          style={{ padding: 8, width: "100%", marginBottom: 10, boxSizing: "border-box", borderRadius: 4, border: "1px solid #ccc" }}
        />
        <button
          onClick={fund}
          style={{ padding: "10px 20px", background: "#23f7dd", border: "none", borderRadius: 4, cursor: "pointer", fontWeight: "bold" }}
        >
          Fund via Web Wallet
        </button>
        {txMsg && <p>{txMsg}</p>}
      </div>
    </div>
  );
}

export default App;
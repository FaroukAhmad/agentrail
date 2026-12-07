import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  Compass,
  ShieldCheck,
  Code2,
  Settings,
  Bell,
  Plus,
  ArrowUpRight,
  Bot,
  Users,
  BadgeCheck,
  Activity,
  ChevronRight,
  Sparkles,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { getDashboardData } from "./gno";
import "./App.css";

function App() {
  const [agents, setAgents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [stats, setStats] = useState({
    totalAgents: 0,
    verifiedAgents: 0,
    totalEndorsements: 0,
    developers: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [walletConnecting, setWalletConnecting] = useState(false);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [verifyingAgentId, setVerifyingAgentId] = useState(null);
  const [endorsingAgentId, setEndorsingAgentId] = useState(null);
  const [publishingAgentId, setPublishingAgentId] = useState(null);
  const [publishingVersion, setPublishingVersion] = useState(false);
  const [versionForm, setVersionForm] = useState({
    version: "",
    changeLog: "",
  });

  const [registrationMessage, setRegistrationMessage] = useState("");
  const [registerForm, setRegisterForm] = useState({
    name: "",
    description: "",
    category: "AI Assistant",
    capabilities: "",
  });

  const filteredAgents = agents.filter((agent) => {
    const query = searchQuery.trim().toLowerCase();

    const matchesSearch =
      !query ||
      agent.name.toLowerCase().includes(query) ||
      agent.description.toLowerCase().includes(query) ||
      agent.capabilities.toLowerCase().includes(query);

    const matchesCategory =
      selectedCategory === "All Categories" ||
      agent.category === selectedCategory;

    const matchesVerification =
      !verifiedOnly ||
      agent.verificationStatus === "Verified";

    return matchesSearch && matchesCategory && matchesVerification;
  });

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const data = await getDashboardData();

      setAgents(data.agents);
      setStats(data.stats);
    } catch (err) {
      console.error("Dashboard loading failed:", err);
      setError(err.message || "Unable to connect to the Gno registry.");
    } finally {
      setLoading(false);
    }
  }

  async function connectWallet() {
    try {
      if (!window.adena) {
        throw new Error("Adena wallet is not installed.");
      }

      setWalletConnecting(true);

      const connection = await window.adena.AddEstablish("AgenTrail");

      if (connection.status !== "success") {
        throw new Error(connection.message || "Wallet connection failed.");
      }

      const network = await window.adena.GetNetwork();

      if (network.data?.chainId !== "onyx-1") {
        throw new Error("Please switch Adena to Onyx Testnet.");
      }

      const account = await window.adena.GetAccount();

      if (account.status !== "success" || !account.data?.address) {
        throw new Error("Unable to retrieve wallet address.");
      }

      setWalletAddress(account.data.address);

      console.log("AgenTrail wallet connected:", account.data.address);
    } catch (err) {
      console.error("Wallet connection failed:", err);
      window.alert(err.message || "Unable to connect wallet.");
    } finally {
      setWalletConnecting(false);
    }
  }

  async function registerAgent(event) {
    event.preventDefault();

    try {
      if (!window.adena || !walletAddress) {
        throw new Error("Connect your Adena wallet first.");
      }

      if (!registerForm.name.trim() || !registerForm.description.trim()) {
        throw new Error("Agent name and description are required.");
      }

      setRegistering(true);
      setRegistrationMessage("");

      const network = await window.adena.GetNetwork();

      if (network.data?.chainId !== "onyx-1") {
        throw new Error("Please switch your Adena wallet to Onyx Testnet.");
      }

      const account = await window.adena.GetAccount();

      if (account.data?.address !== walletAddress) {
        throw new Error("Wallet account changed. Reconnect your wallet.");
      }

      const response = await window.adena.DoContract({
        messages: [{
          type: "/vm.m_call",
          value: {
            caller: walletAddress,
            send: "",
            pkg_path: "gno.land/r/g17feq6k8h4w82ad9h7gjle59uv7m9q9qemrf4gy/agentrail",
            func: "RegisterAgent",
            args: [
              registerForm.name.trim(),
              registerForm.description.trim(),
              registerForm.category.trim(),
              registerForm.capabilities.trim()
            ]
          }
        }],
        memo: "Register AI agent on AgenTrail"
      });

      if (response.status !== "success") {
        throw new Error(response.message || "Registration transaction failed.");
      }

      const hash = response.data?.hash || "Submitted";

      setRegistrationMessage(
        `Transaction submitted successfully. Hash: ${hash}`
      );

      setRegisterForm({
        name: "",
        description: "",
        category: "AI Assistant",
        capabilities: "",
      });

      window.alert(
        `Registration transaction submitted successfully!\n\nTransaction: ${hash}\n\nThe dashboard will refresh shortly.`
      );

      setShowRegisterForm(false);

      await new Promise(resolve => setTimeout(resolve, 3000));
      await loadDashboard();

    } catch (err) {
      console.error("Agent registration failed:", err);
      window.alert(err.message || "Unable to register agent.");
    } finally {
      setRegistering(false);
    }
  }


  async function submitEndorsement(agent) {
    try {
      if (!window.adena || !walletAddress) {
        throw new Error("Connect your Adena wallet first.");
      }

      if (agent.owner === walletAddress) {
        throw new Error("You cannot endorse your own agent.");
      }

      const network = await window.adena.GetNetwork();

      if (network.data?.chainId !== "onyx-1") {
        throw new Error("Please switch your Adena wallet to Onyx Testnet.");
      }

      const account = await window.adena.GetAccount();

      if (account.data?.address !== walletAddress) {
        throw new Error("Wallet account changed. Reconnect your wallet.");
      }

      setEndorsingAgentId(agent.id);

      const response = await window.adena.DoContract({
        messages: [{
          type: "/vm.m_call",
          value: {
            caller: walletAddress,
            send: "",
            pkg_path: "gno.land/r/g17feq6k8h4w82ad9h7gjle59uv7m9q9qemrf4gy/agentrail",
            func: "EndorseAgent",
            args: [String(agent.id)]
          }
        }],
        memo: "Endorse AI agent on AgenTrail"
      });

      if (
        response.status !== "success" ||
        (response.code !== undefined && Number(response.code) !== 0)
      ) {
        throw new Error(response.message || "Endorsement transaction failed.");
      }

      const hash = response.data?.hash || "Submitted";

      window.alert(
        `Endorsement transaction submitted successfully!\n\nTransaction: ${hash}`
      );

      await new Promise(resolve => setTimeout(resolve, 3000));
      await loadDashboard();

    } catch (err) {
      console.error("Agent endorsement failed:", err);
      window.alert(err.message || "Unable to endorse agent.");
    } finally {
      setEndorsingAgentId(null);
    }
  }

  async function submitVersion(agent) {
    try {
      if (!window.adena || !walletAddress) {
        throw new Error("Connect your Adena wallet first.");
      }

      if (agent.owner !== walletAddress) {
        throw new Error("Only the agent owner can publish a new version.");
      }

      const version = versionForm.version.trim();
      const changeLog = versionForm.changeLog.trim();

      if (!version || !changeLog) {
        throw new Error("Version number and changelog are required.");
      }

      const network = await window.adena.GetNetwork();

      if (network.data?.chainId !== "onyx-1") {
        throw new Error("Please switch your Adena wallet to Onyx Testnet.");
      }

      const account = await window.adena.GetAccount();

      if (account.data?.address !== walletAddress) {
        throw new Error("Wallet account changed. Reconnect your wallet.");
      }

      setPublishingVersion(true);

      const response = await window.adena.DoContract({
        messages: [{
          type: "/vm.m_call",
          value: {
            caller: walletAddress,
            send: "",
            pkg_path: "gno.land/r/g17feq6k8h4w82ad9h7gjle59uv7m9q9qemrf4gy/agentrail",
            func: "PublishVersion",
            args: [String(agent.id), version, changeLog]
          }
        }],
        memo: "Publish agent version on AgenTrail"
      });

      if (
        response.status !== "success" ||
        (response.code !== undefined && Number(response.code) !== 0)
      ) {
        throw new Error(response.message || "Version publishing transaction failed.");
      }

      const hash = response.data?.hash || "Submitted";

      window.alert(
        `Version publishing transaction submitted!\\n\\nVersion: ${version}\\nTransaction: ${hash}`
      );

      setPublishingAgentId(null);
      setVersionForm({ version: "", changeLog: "" });

      await new Promise(resolve => setTimeout(resolve, 3000));
      await loadDashboard();

    } catch (err) {
      console.error("Version publishing failed:", err);
      window.alert(err.message || "Unable to publish agent version.");
    } finally {
      setPublishingVersion(false);
    }
  }

  async function submitVerification(agent, action) {
    const isRevocation = action === "RevokeVerification";

    const note = window.prompt(
      isRevocation
        ? `Enter the reason for revoking verification of ${agent.name}:`
        : `Enter a verification note for ${agent.name}:`
    );

    if (note === null) return;

    if (!note.trim()) {
      window.alert("A verification note or revocation reason is required.");
      return;
    }

    try {
      if (!window.adena || !walletAddress) {
        throw new Error("Connect your Adena wallet first.");
      }

      if (
        walletAddress !==
        "g1lxyxpagst86j2ds8nheuknqanqs2ezyvahaytu"
      ) {
        throw new Error("This wallet is not the appointed AgenTrail verifier.");
      }

      const network = await window.adena.GetNetwork();

      if (network.data?.chainId !== "onyx-1") {
        throw new Error("Please switch your Adena wallet to Onyx Testnet.");
      }

      const account = await window.adena.GetAccount();

      if (account.data?.address !== walletAddress) {
        throw new Error("Wallet account changed. Reconnect your wallet.");
      }

      setVerifyingAgentId(agent.id);

      const response = await window.adena.DoContract({
        messages: [{
          type: "/vm.m_call",
          value: {
            caller: walletAddress,
            send: "",
            pkg_path: "gno.land/r/g17feq6k8h4w82ad9h7gjle59uv7m9q9qemrf4gy/agentrail",
            func: action,
            args: [String(agent.id), note.trim()]
          }
        }],
        memo: isRevocation
          ? "Revoke AI agent verification on AgenTrail"
          : "Verify AI agent on AgenTrail"
      });

      if (
        response.status !== "success" ||
        (response.code !== undefined && Number(response.code) !== 0)
      ) {
        throw new Error(
          response.message || "Verification transaction failed."
        );
      }

      const hash = response.data?.hash || "Submitted";

      window.alert(
        `${isRevocation ? "Revocation" : "Verification"} transaction submitted.\n\nTransaction: ${hash}`
      );

      await new Promise(resolve => setTimeout(resolve, 3000));
      await loadDashboard();

    } catch (err) {
      console.error("Agent verification failed:", err);
      window.alert(err.message || "Unable to update agent verification.");
    } finally {
      setVerifyingAgentId(null);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Bot size={25} />
          </div>

          <div>
            <h2>AgenTrail</h2>
            <span>AI AGENT DIRECTORY</span>
          </div>
        </div>

        <div className="menu-label">WORKSPACE</div>

        <nav className="navigation">
          <a className="nav-item active" href="#">
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a className="nav-item" href="#">
            <Compass size={19} />
            Explore Agents
          </a>

          <a className="nav-item" href="#">
            <ShieldCheck size={19} />
            Verification
          </a>

          <a className="nav-item" href="#">
            <Code2 size={19} />
            Developer Hub
          </a>
        </nav>

        <div className="sidebar-bottom">
          <a className="nav-item" href="#">
            <Settings size={19} />
            Settings
          </a>

          <div className="network-card">
            <span className="online-dot"></span>

            <div>
              <strong>Onyx Testnet</strong>
              <small>Connected network</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">
              Workspace / Dashboard
            </span>

            <h1>Dashboard</h1>
          </div>

          <div className="topbar-actions">
            <button
              className="icon-button"
              onClick={loadDashboard}
              title="Refresh dashboard"
              disabled={loading}
            >
              <RefreshCw size={18} />
            </button>

            <button
              className="wallet-button"
              onClick={connectWallet}
              disabled={walletConnecting}
              title={walletAddress || "Connect your Adena wallet"}
            >
              {walletConnecting
                ? "Connecting..."
                : walletAddress
                  ? `${walletAddress.slice(0, 8)}...${walletAddress.slice(-6)}`
                  : "Connect Wallet"}
            </button>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <div className="eyebrow">
              <Sparkles size={15} />
              DECENTRALIZED AI DISCOVERY
            </div>

            <h2>Discover. Verify. Trust AI Agents.</h2>

            <p>
              Explore AI agents, evaluate their capabilities,
              and build trust through decentralized verification.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={() => {
              setRegistrationMessage("");
              setShowRegisterForm(true);
            }}
          >
            <Plus size={18} />
            Register Agent
          </button>
        </section>

        <section className="stats-grid">
          <StatCard
            title="Total Agents"
            value={loading ? "..." : stats.totalAgents}
            description="Registered on-chain"
            icon={Bot}
          />

          <StatCard
            title="Verified Agents"
            value={loading ? "..." : stats.verifiedAgents}
            description="Successfully verified"
            icon={BadgeCheck}
          />

          <StatCard
            title="Total Endorsements"
            value={loading ? "..." : stats.totalEndorsements}
            description="Community endorsements"
            icon={Users}
          />

          <StatCard
            title="Developers"
            value={loading ? "..." : stats.developers}
            description="Unique agent owners"
            icon={Activity}
          />
        </section>

        <section className="content-grid">
          <div className="panel agents-panel">
            <div className="panel-heading">
              <div>
                <h3>Recently Registered Agents</h3>
                <p>
                  Explore agents registered in AgenTrail.
                </p>
              </div>

              <button
                className="text-button"
                onClick={loadDashboard}
              >
                Refresh <RefreshCw size={14} />
              </button>
            </div>

            <div className="discovery-toolbar">
              <div className="search-box">
                <input
                  type="search"
                  placeholder="Search agents by name, description or capability..."
                  value={searchQuery}
                  onChange={event => setSearchQuery(event.target.value)}
                />
              </div>

              <div className="discovery-filters">
                <select
                  value={selectedCategory}
                  onChange={event => setSelectedCategory(event.target.value)}
                >
                  <option value="All Categories">All Categories</option>
                  {[...new Set(agents.map(agent => agent.category))]
                    .filter(Boolean)
                    .sort()
                    .map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                </select>

                <label className="verified-filter">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={event => setVerifiedOnly(event.target.checked)}
                  />
                  Verified only
                </label>

                <button
                  type="button"
                  className="clear-filters-button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("All Categories");
                    setVerifiedOnly(false);
                  }}
                >
                  Clear Filters
                </button>
              </div>
            </div>

            <div className="agent-list">
              {loading && (
                <div className="agent-row">
                  <RefreshCw size={20} />
                  <div className="agent-info">
                    <h4>Loading agents...</h4>
                    <p>Retrieving data from Gno Onyx Testnet.</p>
                  </div>
                </div>
              )}

              {!loading && error && (
                <div className="agent-row">
                  <AlertCircle size={22} />

                  <div className="agent-info">
                    <h4>Unable to load agents</h4>
                    <p>{error}</p>
                  </div>
                </div>
              )}

              {!loading && !error && agents.length === 0 && (
                <div className="agent-row">
                  <Bot size={22} />

                  <div className="agent-info">
                    <h4>No agents registered yet</h4>
                    <p>
                      Be the first to register an AI agent.
                    </p>
                  </div>
                </div>
              )}

              {!loading &&
                !error &&
                agents.length > 0 &&
                filteredAgents.length === 0 && (
                  <div className="agent-row">
                    <Bot size={22} />
                    <div className="agent-info">
                      <h4>No matching agents found</h4>
                      <p>Try another search term or adjust your filters.</p>
                    </div>
                  </div>
                )}

              {!loading &&
                !error &&
                filteredAgents.map((agent) => (
                  <div className="agent-row" key={agent.id}>
                    <div className="agent-icon">
                      <Bot size={23} />
                    </div>

                    <div className="agent-info">
                      <h4>{agent.name}</h4>

                      <span className="category-badge">
                        {agent.category}
                      </span>

                      <p>{agent.description}</p>

                      <div className="agent-owner">
                        <span>Developer:</span>
                        <code title={agent.owner}>
                          {agent.owner
                            ? `${agent.owner.slice(0, 8)}...${agent.owner.slice(-6)}`
                            : "Unknown"}
                        </code>
                      </div>

                      {agent.versions?.length > 0 && (
                        <div className="version-history">
                          <strong>Version History</strong>

                          {agent.versions.map((item, index) => (
                            <div
                              className="version-entry"
                              key={`${agent.id}-${item.version}-${index}`}
                            >
                              <span>v{item.version}</span>
                              <p>{item.changeLog}</p>
                              <small>Published by: {item.publisher}</small>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="agent-meta">
                      <span
                        className={`status ${
                          agent.verificationStatus === "Verified"
                            ? "verified"
                            : "unverified"
                        }`}
                      >
                        {agent.verificationStatus === "Verified" && (
                          <ShieldCheck size={13} />
                        )}

                        {agent.verificationStatus}
                      </span>

                      <small>
                        {agent.endorsements} endorsements
                      </small>

                      {walletAddress && agent.owner === walletAddress && (
                        <div className="version-actions">
                          <button
                            className="publish-version-button"
                            onClick={() => {
                              setVersionForm({ version: "", changeLog: "" });
                              setPublishingAgentId(agent.id);
                            }}
                          >
                            Publish Version
                          </button>
                        </div>
                      )}

                      {walletAddress && agent.owner !== walletAddress && (
                        <div className="endorsement-actions">
                          <button
                            className="endorse-button"
                            disabled={endorsingAgentId === agent.id}
                            onClick={() => submitEndorsement(agent)}
                          >
                            {endorsingAgentId === agent.id
                              ? "Processing..."
                              : "Endorse Agent"}
                          </button>
                        </div>
                      )}

                      {walletAddress ===
                        "g1lxyxpagst86j2ds8nheuknqanqs2ezyvahaytu" && (
                        <div className="verification-actions">
                          {agent.verificationStatus === "Verified" ? (
                            <button
                              className="revoke-button"
                              disabled={verifyingAgentId === agent.id}
                              onClick={() =>
                                submitVerification(agent, "RevokeVerification")
                              }
                            >
                              {verifyingAgentId === agent.id
                                ? "Processing..."
                                : "Revoke"}
                            </button>
                          ) : (
                            <button
                              className="verify-button"
                              disabled={verifyingAgentId === agent.id}
                              onClick={() =>
                                submitVerification(agent, "VerifyAgent")
                              }
                            >
                              {verifyingAgentId === agent.id
                                ? "Processing..."
                                : "Verify Agent"}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <ChevronRight
                      className="row-arrow"
                      size={18}
                    />
                  </div>
                ))}
            </div>
          </div>

          <div className="right-column">
            <div className="panel activity-panel">
              <div className="panel-heading">
                <div>
                  <h3>Network Activity</h3>
                  <p>Registry overview</p>
                </div>

                <Activity size={19} />
              </div>

              {loading ? (
                <div className="activity-item">
                  <span className="activity-dot"></span>

                  <div>
                    <strong>Checking registry...</strong>
                    <p>Connecting to Onyx Testnet</p>
                  </div>
                </div>
              ) : error ? (
                <div className="activity-item">
                  <AlertCircle size={18} />

                  <div>
                    <strong>Connection error</strong>
                    <p>Registry data unavailable</p>
                  </div>
                </div>
              ) : agents.length > 0 ? (
                <div className="activity-item">
                  <span className="activity-dot"></span>

                  <div>
                    <strong>Registered agent</strong>
                    <p>{agents[agents.length - 1].name}</p>
                    <small>Retrieved from Gno registry</small>
                  </div>
                </div>
              ) : (
                <div className="activity-item">
                  <span className="activity-dot"></span>

                  <div>
                    <strong>Registry is empty</strong>
                    <p>No registered agents found.</p>
                  </div>
                </div>
              )}

              <div className="activity-footer">
                <span>Network status</span>

                <strong>
                  <span className="online-dot"></span>

                  {loading
                    ? "Connecting"
                    : error
                      ? "Unavailable"
                      : "Operational"}
                </strong>
              </div>
            </div>

            <div className="developer-card">
              <div className="developer-icon">
                <Code2 size={23} />
              </div>

              <h3>Build with AgenTrail</h3>

              <p>
                Register your AI agent and make it discoverable
                to the community.
              </p>

              <button>
                Developer Hub <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </section>

        <footer>
          <span>AgenTrail © 2026</span>
          <span>Powered by Gno.land</span>
        </footer>
      {showRegisterForm && (
        <div className="modal-overlay" onClick={() => !registering && setShowRegisterForm(false)}>
          <div className="register-modal" onClick={event => event.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">AGENT DIRECTORY</span>
                <h2>Register an AI Agent</h2>
                <p>Add your AI agent to the AgenTrail registry.</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowRegisterForm(false)}
                disabled={registering}
              >
                ×
              </button>
            </div>

            <form onSubmit={registerAgent}>
              <label>Agent Name *</label>
              <input
                type="text"
                placeholder="e.g. AgenTrail Assistant"
                value={registerForm.name}
                maxLength={80}
                required
                onChange={event => setRegisterForm({
                  ...registerForm,
                  name: event.target.value
                })}
              />

              <label>Description *</label>
              <textarea
                placeholder="Describe what your AI agent does..."
                value={registerForm.description}
                maxLength={500}
                rows={3}
                required
                onChange={event => setRegisterForm({
                  ...registerForm,
                  description: event.target.value
                })}
              />

              <label>Category *</label>
              <select
                value={registerForm.category}
                onChange={event => setRegisterForm({
                  ...registerForm,
                  category: event.target.value
                })}
              >
                <option>AI Assistant</option>
                <option>Developer Tools</option>
                <option>Research</option>
                <option>Data Analysis</option>
                <option>Automation</option>
                <option>Creative AI</option>
                <option>Other</option>
              </select>

              <label>Capabilities</label>
              <textarea
                placeholder="e.g. Research, coding, data analysis..."
                value={registerForm.capabilities}
                maxLength={500}
                rows={3}
                onChange={event => setRegisterForm({
                  ...registerForm,
                  capabilities: event.target.value
                })}
              />

              <div className="registration-notice">
                Your wallet will ask you to approve this on-chain transaction.
              </div>

              <button
                type="submit"
                className="primary-button register-submit"
                disabled={registering || !walletAddress}
              >
                {registering ? "Submitting transaction..." : "Register Agent"}
              </button>
            </form>
          </div>
        </div>
      )}

      {publishingAgentId !== null && (
        <div
          className="modal-overlay"
          onClick={() => !publishingVersion && setPublishingAgentId(null)}
        >
          <div
            className="register-modal"
            onClick={event => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">AGENT VERSION CONTROL</span>
                <h2>Publish Agent Version</h2>
                <p>Record a new version and its changes on Gno.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setPublishingAgentId(null)}
                disabled={publishingVersion}
              >
                ×
              </button>
            </div>

            <form
              onSubmit={event => {
                event.preventDefault();
                const agent = agents.find(
                  item => item.id === publishingAgentId
                );
                if (agent) submitVersion(agent);
              }}
            >
              <label>Version Number *</label>
              <input
                type="text"
                placeholder="e.g. 1.0.0"
                value={versionForm.version}
                maxLength={30}
                required
                disabled={publishingVersion}
                onChange={event => setVersionForm({
                  ...versionForm,
                  version: event.target.value
                })}
              />

              <label>Changelog *</label>
              <textarea
                placeholder="Describe the improvements and changes in this version..."
                value={versionForm.changeLog}
                maxLength={1000}
                rows={4}
                required
                disabled={publishingVersion}
                onChange={event => setVersionForm({
                  ...versionForm,
                  changeLog: event.target.value
                })}
              />

              <div className="registration-notice">
                Your Adena wallet will ask you to approve this on-chain transaction.
              </div>

              <button
                type="submit"
                className="primary-button register-submit"
                disabled={
                  publishingVersion ||
                  !walletAddress ||
                  !versionForm.version.trim() ||
                  !versionForm.changeLog.trim()
                }
              >
                {publishingVersion
                  ? "Publishing version..."
                  : "Publish Version"}
              </button>
            </form>
          </div>
        </div>
      )}
      </main>
    </div>
  );
}

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>

        <div className="stat-icon">
          <Icon size={20} />
        </div>
      </div>

      <h2>{value}</h2>

      <p>{description}</p>
    </div>
  );
}

export default App;

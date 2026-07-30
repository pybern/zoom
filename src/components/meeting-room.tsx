"use client";

import {
  AudioLines,
  Check,
  ChevronDown,
  ChevronUp,
  Circle,
  Copy,
  Hand,
  LayoutGrid,
  LockKeyhole,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  Minus,
  MoreHorizontal,
  PhoneOff,
  Pin,
  Plus,
  ScreenShare,
  Search,
  Send,
  Settings,
  ShieldCheck,
  SmilePlus,
  UserPlus,
  Users,
  Video,
  VideoOff,
  Volume2,
  X,
} from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type Panel = "participants" | "chat" | null;

type Participant = {
  id: number;
  name: string;
  initials: string;
  role?: string;
  muted: boolean;
  cameraOn: boolean;
  palette: [string, string, string];
};

type ChatMessage = {
  id: number;
  sender: string;
  text: string;
  time: string;
  mine?: boolean;
};

const participants: Participant[] = [
  {
    id: 1,
    name: "You",
    initials: "YN",
    role: "Host",
    muted: false,
    cameraOn: false,
    palette: ["#2d5378", "#3a7ebf", "#85b5df"],
  },
  {
    id: 2,
    name: "Maya Chen",
    initials: "MC",
    role: "Co-host",
    muted: false,
    cameraOn: false,
    palette: ["#4f3e67", "#7b5ea7", "#b9a5d5"],
  },
  {
    id: 3,
    name: "Noah Williams",
    initials: "NW",
    muted: true,
    cameraOn: false,
    palette: ["#285d59", "#3f8e8a", "#9bc4c2"],
  },
  {
    id: 4,
    name: "Priya Shah",
    initials: "PS",
    muted: true,
    cameraOn: false,
    palette: ["#723b50", "#b05b78", "#dca3b6"],
  },
  {
    id: 5,
    name: "Liam Brooks",
    initials: "LB",
    muted: true,
    cameraOn: false,
    palette: ["#304c6b", "#4e78a8", "#98b3d2"],
  },
  {
    id: 6,
    name: "Sofia Reyes",
    initials: "SR",
    muted: false,
    cameraOn: false,
    palette: ["#68452f", "#a26a43", "#d5ae91"],
  },
  {
    id: 7,
    name: "James Kim",
    initials: "JK",
    muted: true,
    cameraOn: false,
    palette: ["#3f527b", "#5e78b0", "#9eacd1"],
  },
  {
    id: 8,
    name: "Amara Okafor",
    initials: "AO",
    muted: true,
    cameraOn: false,
    palette: ["#3b5d49", "#5b8b6d", "#a2c1aa"],
  },
  {
    id: 9,
    name: "Ethan Walker",
    initials: "EW",
    muted: true,
    cameraOn: false,
    palette: ["#5b4636", "#8b6b4f", "#c6ab94"],
  },
  {
    id: 10,
    name: "Olivia Martin",
    initials: "OM",
    muted: true,
    cameraOn: false,
    palette: ["#5b4167", "#8b5f9c", "#c1a2cb"],
  },
  {
    id: 11,
    name: "Lucas Silva",
    initials: "LS",
    muted: true,
    cameraOn: false,
    palette: ["#345966", "#4d7f92", "#98b6c1"],
  },
  {
    id: 12,
    name: "Ava Thompson",
    initials: "AT",
    muted: true,
    cameraOn: false,
    palette: ["#67464e", "#9a6670", "#c7a2aa"],
  },
];

const initialMessages: ChatMessage[] = [
  {
    id: 1,
    sender: "Maya Chen",
    text: "I dropped the updated launch deck in the channel.",
    time: "10:34 AM",
  },
  {
    id: 2,
    sender: "Noah Williams",
    text: "Got it — slide 8 looks great!",
    time: "10:35 AM",
  },
  {
    id: 3,
    sender: "Sofia Reyes",
    text: "Can we circle back to the timeline before we wrap?",
    time: "10:36 AM",
  },
];

const reactionOptions = ["👏", "👍", "❤️", "😂", "🎉", "🤔"];

function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

function gridClass(count: number) {
  if (count === 1) return "grid-one";
  if (count === 2) return "grid-two";
  if (count <= 4) return "grid-four";
  if (count <= 6) return "grid-six";
  if (count <= 9) return "grid-nine";
  return "grid-twelve";
}

function ParticipantVisual({ participant }: { participant: Participant }) {
  const style = {
    "--scene-a": participant.palette[0],
    "--scene-b": participant.palette[1],
  } as CSSProperties;

  return (
    <div
      className="camera-off"
      style={style}
      aria-label={`${participant.name} initials`}
    >
      <div className="avatar-fallback">
        <span>{participant.initials}</span>
      </div>
    </div>
  );
}

function ToolButton({
  icon,
  activeIcon,
  label,
  active = false,
  accent = false,
  badge,
  onClick,
  hasMenu = false,
}: {
  icon: React.ReactNode;
  activeIcon?: React.ReactNode;
  label: string;
  active?: boolean;
  accent?: boolean;
  badge?: number;
  onClick: () => void;
  hasMenu?: boolean;
}) {
  return (
    <button
      className={`tool-button ${active ? "is-active" : ""} ${
        accent ? "is-accent" : ""
      }`}
      onClick={onClick}
      type="button"
      aria-pressed={active}
      aria-label={label}
    >
      <span className="tool-icon">
        {active && activeIcon ? activeIcon : icon}
        {badge !== undefined && <span className="tool-badge">{badge}</span>}
        {hasMenu && <ChevronUp className="tool-chevron" aria-hidden="true" />}
      </span>
      <span className="tool-label">{label}</span>
    </button>
  );
}

export function MeetingRoom() {
  const [partyCount, setPartyCount] = useState(6);
  const [muted, setMuted] = useState(false);
  const [videoOn, setVideoOn] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [elapsed, setElapsed] = useState(42 * 60 + 18);
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [showReactions, setShowReactions] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);
  const [meetingEnded, setMeetingEnded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [floatingReaction, setFloatingReaction] = useState<string | null>(null);
  const [raisedHand, setRaisedHand] = useState(false);
  const [participantSearch, setParticipantSearch] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  const visibleParticipants = useMemo(
    () =>
      participants.slice(0, partyCount).map((participant, index) =>
        index === 0
          ? { ...participant, muted, cameraOn: videoOn }
          : participant,
      ),
    [muted, partyCount, videoOn],
  );

  const filteredParticipants = useMemo(
    () =>
      visibleParticipants.filter((participant) =>
        participant.name
          .toLowerCase()
          .includes(participantSearch.trim().toLowerCase()),
      ),
    [participantSearch, visibleParticipants],
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsed((current) => current + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, panel]);

  const adjustPartyCount = (next: number) => {
    setPartyCount(Math.min(12, Math.max(1, next)));
  };

  const togglePanel = (nextPanel: Exclude<Panel, null>) => {
    setPanel((current) => (current === nextPanel ? null : nextPanel));
  };

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = draft.trim();
    if (!message) return;
    setMessages((current) => [
      ...current,
      {
        id: current.length + 1,
        sender: "You",
        text: message,
        time: new Intl.DateTimeFormat("en", {
          hour: "numeric",
          minute: "2-digit",
        }).format(new Date()),
        mine: true,
      },
    ]);
    setDraft("");
  };

  const sendReaction = (reaction: string) => {
    setFloatingReaction(reaction);
    setShowReactions(false);
    window.setTimeout(() => setFloatingReaction(null), 2600);
  };

  const copyInvite = async () => {
    await navigator.clipboard
      .writeText("https://zoom.mock/j/842-910-3671")
      .catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const toggleFullscreen = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    await document.documentElement.requestFullscreen();
  };

  if (meetingEnded) {
    return (
      <main className="ended-screen">
        <div className="ended-card">
          <div className="ended-icon">
            <Video aria-hidden="true" />
          </div>
          <p className="eyebrow">Product &amp; Design Weekly</p>
          <h1>You left the meeting</h1>
          <p>The meeting is still in progress. You can rejoin at any time.</p>
          <button
            className="primary-button"
            type="button"
            onClick={() => setMeetingEnded(false)}
          >
            Rejoin meeting
          </button>
          <button className="text-button" type="button">
            Return to home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className={`meeting-app ${sharing ? "is-sharing" : ""}`}>
      <header className="meeting-header">
        <div className="meeting-identity">
          <button
            className="security-pill"
            type="button"
            aria-label="Meeting security"
          >
            <ShieldCheck aria-hidden="true" />
          </button>
          <div>
            <div className="meeting-title-row">
              <h1>Product &amp; Design Weekly</h1>
              <LockKeyhole aria-label="Meeting locked" />
            </div>
            <div className="meeting-meta">
              <span className="live-dot" />
              <span>{formatDuration(elapsed)}</span>
              <span className="meta-divider">•</span>
              <span>Meeting ID: 842 910 3671</span>
            </div>
          </div>
        </div>

        <div className="header-actions">
          <div className="party-stepper" aria-label="Number of parties">
            <LayoutGrid aria-hidden="true" />
            <span>
              <strong>{partyCount}</strong>{" "}
              {partyCount === 1 ? "party" : "parties"}
            </span>
            <button
              type="button"
              onClick={() => adjustPartyCount(partyCount - 1)}
              disabled={partyCount === 1}
              aria-label="Remove a party"
            >
              <Minus aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => adjustPartyCount(partyCount + 1)}
              disabled={partyCount === 12}
              aria-label="Add a party"
            >
              <Plus aria-hidden="true" />
            </button>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={() => void toggleFullscreen()}
            aria-label="Enter full screen"
          >
            <Maximize2 aria-hidden="true" />
          </button>
          <button className="view-button" type="button">
            <LayoutGrid aria-hidden="true" />
            <span>View</span>
            <ChevronDown aria-hidden="true" />
          </button>
        </div>
      </header>

      {sharing && (
        <div className="sharing-banner">
          <span>
            <ScreenShare aria-hidden="true" />
            You are sharing your screen
          </span>
          <button type="button" onClick={() => setSharing(false)}>
            Stop share
          </button>
        </div>
      )}

      <div className={`meeting-stage ${panel ? "with-panel" : ""}`}>
        <section
          className={`video-grid ${gridClass(partyCount)}`}
          aria-label={`${partyCount} meeting participants`}
        >
          {visibleParticipants.map((participant, index) => (
            <article
              className={`video-tile ${
                index === 1 ? "active-speaker" : ""
              } ${!participant.cameraOn ? "video-disabled" : ""}`}
              key={participant.id}
            >
              <ParticipantVisual participant={participant} />

              {index === 1 && (
                <div className="speaker-label">
                  <AudioLines aria-hidden="true" />
                  Speaking
                </div>
              )}

              <div className="tile-hover-actions">
                <button type="button" aria-label={`Pin ${participant.name}`}>
                  <Pin aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`More options for ${participant.name}`}
                >
                  <MoreHorizontal aria-hidden="true" />
                </button>
              </div>

              <div className="participant-label">
                {participant.muted ? (
                  <MicOff className="muted-icon" aria-label="Muted" />
                ) : (
                  <AudioLines className="speaking-icon" aria-label="Unmuted" />
                )}
                <span>{participant.name}</span>
                {participant.role && (
                  <span className="role-label">{participant.role}</span>
                )}
              </div>
            </article>
          ))}

          {floatingReaction && (
            <div className="floating-reaction" aria-live="polite">
              <span>{floatingReaction}</span>
              <small>You</small>
            </div>
          )}
        </section>

        {panel && (
          <aside className="side-panel">
            <div className="panel-header">
              <div>
                <h2>
                  {panel === "participants" ? "Participants" : "Meeting chat"}
                </h2>
                {panel === "participants" && (
                  <span>{partyCount} in this meeting</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPanel(null)}
                aria-label="Close panel"
              >
                <X aria-hidden="true" />
              </button>
            </div>

            {panel === "participants" ? (
              <>
                <label className="panel-search">
                  <Search aria-hidden="true" />
                  <span className="sr-only">Search participants</span>
                  <input
                    type="search"
                    value={participantSearch}
                    onChange={(event) =>
                      setParticipantSearch(event.target.value)
                    }
                    placeholder="Search participants"
                  />
                </label>

                <div className="participant-list">
                  {filteredParticipants.map((participant) => (
                    <div className="participant-row" key={participant.id}>
                      <div
                        className="mini-avatar"
                        style={
                          {
                            "--mini-a": participant.palette[0],
                            "--mini-b": participant.palette[1],
                          } as CSSProperties
                        }
                      >
                        {participant.initials}
                      </div>
                      <div className="participant-copy">
                        <span>
                          {participant.name}
                          {participant.role && (
                            <small>{participant.role}</small>
                          )}
                        </span>
                      </div>
                      <div className="participant-status">
                        {participant.muted ? (
                          <MicOff aria-label="Muted" />
                        ) : (
                          <Mic aria-label="Unmuted" />
                        )}
                        {participant.cameraOn ? (
                          <Video aria-label="Video on" />
                        ) : (
                          <VideoOff aria-label="Video off" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="panel-footer">
                  <button className="secondary-button" type="button">
                    <UserPlus aria-hidden="true" />
                    Invite
                  </button>
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => adjustPartyCount(partyCount + 1)}
                    disabled={partyCount === 12}
                  >
                    <Plus aria-hidden="true" />
                    Add party
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="chat-audience">
                  <span>To:</span>
                  <button type="button">
                    Everyone <ChevronDown aria-hidden="true" />
                  </button>
                </div>
                <div className="chat-messages" aria-live="polite">
                  <div className="chat-notice">
                    Messages can only be seen by people in the meeting.
                  </div>
                  {messages.map((message) => (
                    <div
                      className={`chat-message ${message.mine ? "mine" : ""}`}
                      key={message.id}
                    >
                      <div className="chat-message-meta">
                        <strong>{message.sender}</strong>
                        <time>{message.time}</time>
                      </div>
                      <p>{message.text}</p>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
                <form className="chat-composer" onSubmit={sendMessage}>
                  <textarea
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        event.currentTarget.form?.requestSubmit();
                      }
                    }}
                    placeholder="Message everyone"
                    rows={2}
                    aria-label="Message everyone"
                  />
                  <div className="composer-actions">
                    <button type="button" aria-label="Add emoji">
                      <SmilePlus aria-hidden="true" />
                    </button>
                    <button
                      className="send-button"
                      type="submit"
                      disabled={!draft.trim()}
                      aria-label="Send message"
                    >
                      <Send aria-hidden="true" />
                    </button>
                  </div>
                </form>
              </>
            )}
          </aside>
        )}
      </div>

      <footer className="meeting-controls">
        <div className="controls-left">
          <div className="audio-control">
            <ToolButton
              icon={<Mic aria-hidden="true" />}
              activeIcon={<MicOff aria-hidden="true" />}
              label={muted ? "Unmute" : "Mute"}
              active={muted}
              onClick={() => setMuted((current) => !current)}
              hasMenu
            />
            <span className="audio-level" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </div>
          <ToolButton
            icon={<Video aria-hidden="true" />}
            activeIcon={<VideoOff aria-hidden="true" />}
            label={videoOn ? "Stop video" : "Start video"}
            active={!videoOn}
            onClick={() => setVideoOn((current) => !current)}
            hasMenu
          />
        </div>

        <div className="controls-center">
          <ToolButton
            icon={<ShieldCheck aria-hidden="true" />}
            label="Security"
            onClick={() => undefined}
          />
          <ToolButton
            icon={<Users aria-hidden="true" />}
            label="Participants"
            badge={partyCount}
            active={panel === "participants"}
            onClick={() => togglePanel("participants")}
          />
          <ToolButton
            icon={<MessageSquare aria-hidden="true" />}
            label="Chat"
            badge={messages.length}
            active={panel === "chat"}
            onClick={() => togglePanel("chat")}
          />
          <ToolButton
            icon={<ScreenShare aria-hidden="true" />}
            label={sharing ? "Stop share" : "Share"}
            active={sharing}
            accent
            onClick={() => setSharing((current) => !current)}
            hasMenu
          />
          <div className="menu-anchor">
            <ToolButton
              icon={<SmilePlus aria-hidden="true" />}
              label="React"
              active={showReactions}
              onClick={() => {
                setShowReactions((current) => !current);
                setShowMore(false);
              }}
            />
            {showReactions && (
              <div className="reaction-menu">
                {reactionOptions.map((reaction) => (
                  <button
                    type="button"
                    key={reaction}
                    onClick={() => sendReaction(reaction)}
                  >
                    {reaction}
                  </button>
                ))}
                <span className="menu-separator" />
                <button
                  className={raisedHand ? "selected" : ""}
                  type="button"
                  onClick={() => setRaisedHand((current) => !current)}
                  aria-label={raisedHand ? "Lower hand" : "Raise hand"}
                >
                  ✋
                </button>
              </div>
            )}
          </div>
          <div className="menu-anchor">
            <ToolButton
              icon={<MoreHorizontal aria-hidden="true" />}
              label="More"
              active={showMore}
              onClick={() => {
                setShowMore((current) => !current);
                setShowReactions(false);
              }}
            />
            {showMore && (
              <div className="more-menu">
                <button type="button">
                  <Circle aria-hidden="true" />
                  Record on this computer
                </button>
                <button type="button">
                  <Settings aria-hidden="true" />
                  Meeting settings
                </button>
                <button type="button" onClick={() => void copyInvite()}>
                  {copied ? (
                    <Check aria-hidden="true" />
                  ) : (
                    <Copy aria-hidden="true" />
                  )}
                  {copied ? "Invite link copied" : "Copy invite link"}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="controls-right">
          {raisedHand && (
            <button
              className="hand-indicator"
              type="button"
              onClick={() => setRaisedHand(false)}
            >
              <Hand aria-hidden="true" />
              <span>Lower hand</span>
            </button>
          )}
          <button
            className="leave-button"
            type="button"
            onClick={() => setShowLeaveDialog(true)}
          >
            Leave
          </button>
        </div>
      </footer>

      {showLeaveDialog && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) {
              setShowLeaveDialog(false);
            }
          }}
        >
          <div
            className="leave-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-title"
          >
            <button
              className="dialog-close"
              type="button"
              onClick={() => setShowLeaveDialog(false)}
              aria-label="Close dialog"
            >
              <X aria-hidden="true" />
            </button>
            <div className="dialog-icon">
              <PhoneOff aria-hidden="true" />
            </div>
            <h2 id="leave-title">Leave meeting?</h2>
            <p>
              The meeting will continue without you. As host, you can also end
              it for everyone.
            </p>
            <button
              className="danger-button"
              type="button"
              onClick={() => setMeetingEnded(true)}
            >
              End meeting for all
            </button>
            <button
              className="secondary-button full-width"
              type="button"
              onClick={() => setMeetingEnded(true)}
            >
              Leave meeting
            </button>
            <button
              className="text-button"
              type="button"
              onClick={() => setShowLeaveDialog(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="meeting-status" aria-hidden="true">
        <Volume2 />
        Original sound for musicians: Off
      </div>
    </main>
  );
}

"use strict";
var tmi = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/index.ts
  var src_exports = {};
  __export(src_exports, {
    AuthenticationError: () => AuthenticationError,
    Channel: () => Channel,
    ChannelPlaceholder: () => ChannelPlaceholder,
    Client: () => Client,
    CommandTimeoutError: () => CommandTimeoutError,
    ConnectionClosedError: () => ConnectionClosedError,
    ProtocolError: () => ProtocolError,
    default: () => src_default,
    parseTag: () => parseTag2
  });

  // node_modules/@tmi.js/irc-parser/dist/index.mjs
  var ircEscapedChars = {
    "s": " ",
    "n": "\n",
    "r": "\r",
    ":": ";",
    "\\": "\\"
  };
  var ircUnescapedChars = {
    " ": "s",
    "\n": "n",
    "\r": "r",
    ";": ":",
    "\\": "\\"
  };
  function unescapeIrc(value) {
    if (!value || !value.includes("\\")) {
      return value;
    }
    return value.replace(/\\[snr:\\]/g, (match) => ircEscapedChars[match[1]]);
  }
  function escapeIrc(value) {
    if (typeof value === "number") {
      value = value.toString();
    }
    return value.replace(/[\s\n\r;\\]/g, (match) => "\\" + ircUnescapedChars[match] || match);
  }
  function parse(line, parseTagCb) {
    if (!line) {
      return { raw: "", prefix: {}, command: "", channel: "", params: [], rawTags: {}, tags: {} };
    }
    let offset = 0;
    const getNextSpace = () => line.indexOf(" ", offset);
    const advanceToNextSpace = (start) => {
      if (start === void 0) {
        start = getNextSpace();
        if (start === -1) {
          offset = line.length;
          return;
        }
      } else if (start === -1) {
        offset = line.length;
        return;
      }
      offset = start + 1;
    };
    const charIs = (char, start = offset) => line[start] === char;
    const raw = line;
    let tagsRawString = "";
    if (charIs("@")) {
      const tagsEnd = getNextSpace();
      tagsRawString = line.slice(1, tagsEnd);
      advanceToNextSpace(tagsEnd);
    }
    let prefix = {};
    if (charIs(":")) {
      const prefixEnd = getNextSpace();
      const prefixRaw = line.slice(offset + 1, prefixEnd);
      prefix = parsePrefix(prefixRaw);
      advanceToNextSpace(prefixEnd);
    }
    const commandEnd = getNextSpace();
    const command = line.slice(offset, commandEnd === -1 ? void 0 : commandEnd);
    advanceToNextSpace(commandEnd);
    let channel = "";
    if (charIs("#")) {
      const channelEnd = getNextSpace();
      if (channelEnd === -1) {
        channel = line.slice(offset);
        advanceToNextSpace();
      } else {
        channel = line.slice(offset, channelEnd);
        advanceToNextSpace(channelEnd);
      }
    }
    const params = [];
    while (offset < line.length) {
      if (charIs(":")) {
        params.push(line.slice(offset + 1));
        break;
      }
      const nextSpace = getNextSpace();
      params.push(line.slice(offset, nextSpace));
      advanceToNextSpace(nextSpace);
    }
    const { rawTags, tags } = parseTagsFromString(tagsRawString, params, parseTagCb);
    const ircMessage = { raw, rawTags, tags, prefix, command, channel, params };
    return ircMessage;
  }
  function format(ircMessage) {
    const { tags, prefix: p, command, channel, params } = ircMessage;
    const prefixWith = (n, c = " ") => n ? `${c}${n}` : null;
    const tagsStr = tags ? prefixWith(formatTags(tags), "@") : null;
    const prefixStr = p ? prefixWith(formatPrefix(p), ":") : null;
    const channelStr = channel ? formatChannel(channel) : null;
    const paramsStr = params && params.length ? prefixWith(params.join(" "), ":") : null;
    return [tagsStr, prefixStr, command, channelStr, paramsStr].filter(Boolean).join(" ");
  }
  function parseTag(rawKey, rawValue, messageParams, cb) {
    const unescapedKey = unescapeIrc(rawKey);
    let key = unescapedKey;
    const unescapedValue = unescapeIrc(rawValue);
    let value = unescapedValue;
    if (cb) {
      [key, value] = cb(key, unescapedValue, messageParams ?? []);
    }
    return { unescapedKey, unescapedValue, key, value };
  }
  function parseTagsFromString(tagsRawString, messageParams, cb) {
    const rawTags = {};
    const tags = {};
    if (!tagsRawString) {
      return { rawTags, tags };
    }
    tagsRawString.split(";").forEach((str) => {
      const [rawKey, rawValue] = str.split("=");
      const { unescapedKey, unescapedValue, key, value } = parseTag(rawKey, rawValue, messageParams, cb);
      rawTags[unescapedKey] = unescapedValue;
      tags[key] = value;
    });
    return { rawTags, tags };
  }
  function parsePrefix(prefixRaw) {
    const prefix = {};
    if (!prefixRaw) {
      return prefix;
    }
    if (prefixRaw.includes("!")) {
      const [nick, userHost] = prefixRaw.split("!");
      prefix.nick = nick;
      [prefix.user, prefix.host] = userHost.includes("@") ? userHost.split("@") : [userHost, void 0];
    } else if (prefixRaw.includes("@")) {
      [prefix.user, prefix.host] = prefixRaw.split("@");
    } else {
      prefix.host = prefixRaw;
    }
    return prefix;
  }
  function formatTags(tags) {
    const entries = Array.isArray(tags) ? tags : Object.entries(tags);
    return entries.map(
      ([key, value]) => `${escapeIrc(key)}=${escapeIrc(value.toString())}`
    ).join(";");
  }
  function formatPrefix(prefix) {
    if (!prefix) {
      return "";
    }
    const { nick, user, host } = prefix;
    if (!nick) {
      return "";
    }
    return `${nick}${user ? `!${user}` : ""}${host ? `@${host}` : ""}`;
  }
  function formatChannel(channel) {
    if (Array.isArray(channel)) {
      return channel.map(formatChannel).join(",");
    }
    return channel ? `${channel.startsWith("#") ? channel : `#${channel}`}` : "";
  }

  // src/lib/EventEmitter.ts
  var EventEmitter = class {
    listeners = /* @__PURE__ */ new Map();
    on(event, listener) {
      if (!this.listeners.has(event)) {
        this.listeners.set(event, /* @__PURE__ */ new Set());
      }
      this.listeners.get(event).add(listener);
      return this;
    }
    off(event, listener) {
      this.listeners.get(event)?.delete(listener);
      return this;
    }
    emit(event, ...args) {
      if (!this.listeners.has(event)) {
        if (event === "error") {
          if (args[0] instanceof Error) {
            throw args[0];
          } else {
            const uncaughtError = new Error("Uncaught error emitted", { cause: args[0] });
            throw uncaughtError;
          }
        }
        return false;
      }
      for (const listener of this.listeners.get(event)) {
        listener(...args);
      }
      return true;
    }
  };

  // src/lib/Identity.ts
  var Identity = class _Identity {
    name;
    id;
    token;
    static normalizeToken(value) {
      if (typeof value === "string" && value.toLowerCase().startsWith("oauth:")) {
        value = value.slice("oauth:".length);
      }
      return value;
    }
    isAnonymous() {
      return !this.token || typeof this.token === "string" && this.token.trim() === "";
    }
    setToken(value) {
      this.token = typeof value === "string" ? _Identity.normalizeToken(value) : value;
    }
    async getToken() {
      if (typeof this.token === "string") {
        return this.token;
      } else if (typeof this.token === "function") {
        const value = await this.token();
        return _Identity.normalizeToken(value);
      } else {
        throw new Error("Invalid token");
      }
    }
    [/* @__PURE__ */ Symbol.for("nodejs.util.inspect.custom")]() {
      const name = this.name ? `"${this.name}"` : "undefined";
      const id = this.id ? `"${this.id}"` : this.id === "" ? '""' : "undefined";
      let token = "undefined";
      if (typeof this.token === "string") {
        token = this.token === "" ? '""' : "[hidden]";
      } else if (this.token) {
        token = "[hidden function]";
      }
      return `Identity { name: ${name}, id: ${id}, token: ${token} }`;
    }
  };

  // src/lib/Channel.ts
  var Channel = class _Channel {
    constructor(_id, _login) {
      this._id = _id;
      this._login = _login;
      this.id = _id;
      this.login = _login;
    }
    _id;
    _login;
    static toLogin(channelName) {
      const name = channelName.trim().toLowerCase();
      return name.startsWith("#") ? name.slice(1) : name;
    }
    static toIrc(channelName) {
      if (channelName instanceof _Channel) {
        return `#${channelName.login}`;
      }
      return `#${_Channel.toLogin(channelName)}`;
    }
    lastUserstate = null;
    set id(value) {
      if (typeof value !== "string") {
        throw new TypeError("Channel#id must be a string");
      }
      this._id = value;
    }
    get id() {
      return this._id;
    }
    set login(value) {
      if (typeof value !== "string") {
        throw new TypeError("Channel#login must be a string");
      }
      this._login = _Channel.toLogin(value);
    }
    get login() {
      return this._login;
    }
    toString() {
      return _Channel.toIrc(this._login);
    }
  };
  var ChannelPlaceholder = class extends Channel {
    constructor(id, login) {
      if (id === void 0 && login) {
        id = `unknownId:login(${Channel.toLogin(login)})`;
      } else if (login === void 0 && id) {
        login = `unknownLogin:id(${id})`;
      } else if (id === void 0 && login === void 0) {
        throw new Error("ChannelPlaceholder must have either id or login");
      }
      super(id, login);
    }
  };

  // src/lib/util.ts
  var ACTION_MESSAGE_PREFIX = "ACTION ";
  var ACTION_MESSAGE_SUFFIX = "";
  var ACTION_MESSAGE_PREFIX_LENGTH = ACTION_MESSAGE_PREFIX.length;
  var ACTION_MESSAGE_SUFFIX_LENGTH = ACTION_MESSAGE_SUFFIX.length;
  function isActionMessage(text) {
    return text.startsWith(ACTION_MESSAGE_PREFIX) && text.endsWith(ACTION_MESSAGE_SUFFIX);
  }
  function trimActionMessage(text) {
    return text.slice(ACTION_MESSAGE_PREFIX_LENGTH, -ACTION_MESSAGE_SUFFIX_LENGTH);
  }

  // src/lib/Collection.ts
  var Collection = class extends Map {
    toJSON() {
      return [...this.entries()];
    }
  };

  // src/irc.ts
  var regexKebabToCamel = /-(\w)/g;
  function kebabToCamel(str) {
    return str.replace(regexKebabToCamel, (_, match) => match.toUpperCase());
  }
  function parseTag2(key, value, params) {
    key = kebabToCamel(key);
    switch (key) {
      // Integer
      case "banDuration":
      case "bits":
      case "msgParamCopoReward":
      // "msg-param-copoReward"
      case "msgParamCumulativeMonths":
      case "msgParamCurrentBadgeLevel":
      case "msgParamGiftMatchBonusCount":
      case "msgParamGiftMatchExtraCount":
      case "msgParamGiftMonthBeingRedeemed":
      case "msgParamGiftMonths":
      case "msgParamGoalCurrentContributions":
      case "msgParamGoalTargetContributions":
      case "msgParamGoalUserContributions":
      case "msgParamMassGiftCount":
      case "msgParamMonths":
      case "msgParamMultimonthDuration":
      case "msgParamMultimonthTenure":
      case "msgParamRecipientCount":
      case "msgParamSenderCount":
      case "msgParamStreakMonths":
      case "msgParamThreshold":
      case "msgParamValue":
      case "msgParamViewerCount":
      // "msg-param-viewerCount"
      case "sentTs":
      case "slow":
      case "tmiSentTs": {
        return [key, parseInt(value, 10)];
      }
      // Literal boolean
      case "msgParamAnonGift":
      case "msgParamPriorGifterAnonymous":
      case "msgParamWasGifted": {
        return [key, value === "true"];
      }
      // Boolean number
      case "emoteOnly":
      // Occurs in ROOMSTATE and PRIVMSG
      case "firstMsg":
      case "mod":
      case "msgParamShouldShareStreak":
      case "returningChatter":
      case "sourceOnly":
      case "subsOnly":
      case "subscriber":
      case "turbo":
      case "vip": {
        return [key, value === "1"];
      }
      case "r9k": {
        return ["unique", value === "1"];
      }
      // Followers only
      case "followersOnly": {
        return [key, { enabled: value !== "-1", durationMinutes: parseInt(value, 10) }];
      }
      // Badges
      case "badgeInfo":
      case "badges":
      case "sourceBadgeInfo":
      case "sourceBadges": {
        if (!value) {
          return [key, new Collection()];
        }
        return [key, value.split(",").reduce((p, badge) => {
          const [badgeKey, version] = badge.split("/");
          p.set(badgeKey, version);
          return p;
        }, new Collection())];
      }
      // Emotes
      case "emotes": {
        if (!value) {
          return [key, []];
        }
        return [key, value.split("/").map((n) => {
          const [id, raw] = n.split(":");
          const indices = raw.split(",").map((pos) => {
            const [start, end] = pos.split("-");
            return [Number(start), Number(end) + 1];
          });
          return { type: "emote", id, indices };
        })];
      }
      // GIFs
      case "gifs": {
        if (!value) {
          return [key, []];
        }
        return [key, value.split(",").map((n) => {
          const [pos, id, url] = n.split("|");
          const [start, end] = pos.split("-");
          const indices = [[Number(start), Number(end) + 1]];
          return { type: "gif", id, url, indices };
        })];
      }
      // Comma-separated lists
      case "emoteSets": {
        return [key, value.split(",")];
      }
      // Thread ID
      case "threadId": {
        return [key, value.split("_")];
      }
      // Flags
      case "flags": {
        const flags = [];
        if (!value) {
          return [key, flags];
        }
        const messageSplit = [...params[0]];
        for (const flag of value.split(",")) {
          const [indices, flagType] = flag.split(":");
          const [start, end] = indices.split("-");
          const index = [Number(start), Number(end) + 1];
          const flagTypeSplit = flagType.split("/");
          flags.push({
            index,
            flags: flagTypeSplit.reduce((p, [type, , level]) => {
              p[type] = Number(level);
              return p;
            }, {}),
            text: messageSplit.slice(...index).join("")
          });
        }
        return [key, flags];
      }
      // Strings
      case "animationId":
      case "clientNonce":
      case "color":
      case "customRewardId":
      case "displayName":
      case "id":
      case "login":
      case "messageId":
      case "msgId":
      case "msgParamCategory":
      case "msgParamColor":
      case "msgParamCommunityGiftId":
      case "msgParamDisplayName":
      // "msg-param-displayName"
      case "msgParamFunString":
      case "msgParamGiftMatch":
      case "msgParamGiftMatchGifterDisplayName":
      case "msgParamGiftTheme":
      case "msgParamGifterId":
      case "msgParamGifterLogin":
      case "msgParamGifterName":
      case "msgParamGoalContributionType":
      case "msgParamGoalDescription":
      case "msgParamId":
      case "msgParamLogin":
      case "msgParamOriginId":
      case "msgParamPriorGifterDisplayName":
      case "msgParamPriorGifterId":
      case "msgParamPriorGifterUserName":
      case "msgParamRecipientDisplayName":
      case "msgParamRecipientId":
      case "msgParamRecipientUserName":
      case "msgParamSenderLogin":
      case "msgParamSenderName":
      case "msgParamSubPlanName":
      case "msgParamSubPlan":
      case "msgParamViewerCustomizationId":
      case "replyParentDisplayName":
      case "replyParentMsgBody":
      case "replyParentMsgId":
      case "replyParentUserId":
      case "replyParentUserLogin":
      case "replyThreadParentDisplayName":
      case "replyThreadParentMsgId":
      case "replyThreadParentUserId":
      case "replyThreadParentUserLogin":
      case "roomId":
      case "sourceId":
      case "sourceMsgId":
      case "sourceRoomId":
      case "systemMsg":
      case "targetMsgId":
      case "targetUserId":
      case "userId":
      case "userType": {
        return [key, value];
      }
      case "msgParamProfileImageURL": {
        return ["msgParamProfileImageUrl", value];
      }
    }
    return [key, value];
  }

  // src/Client.ts
  var ANONYMOUS_GIFTER_LOGIN = "ananonymousgifter";
  function getUser(tags) {
    const { badges } = tags;
    return {
      id: tags.userId,
      color: tags.color,
      display: tags.displayName,
      badges,
      badgeInfo: tags.badgeInfo,
      isBot: badges.has("bot-badge"),
      isBroadcaster: badges.has("broadcaster") || tags.roomId === tags.userId,
      // The "mod" tag is understood to be deprecated, though not marked that way in documentation.
      isMod: badges.has("moderator") || badges.has("lead_moderator") || tags.mod,
      isLeadMod: badges.has("lead_moderator"),
      isSubscriber: tags.subscriber || badges.has("subscriber") || badges.has("founder"),
      isFounder: badges.has("founder"),
      isVip: "vip" in tags && tags.vip === true || badges.has("vip"),
      type: tags.userType
    };
  }
  var ConnectionClosedError = class extends Error {
    constructor(code, reason, generation) {
      super(`Connection closed${reason ? `: ${reason}` : ""} (code ${code})`);
      this.code = code;
      this.reason = reason;
      this.generation = generation;
      this.name = "ConnectionClosedError";
    }
    code;
    reason;
    generation;
  };
  var AuthenticationError = class extends Error {
    constructor(message, transient, options) {
      super(message, options);
      this.transient = transient;
      this.name = "AuthenticationError";
    }
    transient;
  };
  var CommandTimeoutError = class extends Error {
    constructor(command, channel, generation, timeoutMs) {
      super(`Did not receive command in time (Command: ${command}, Waited: ${timeoutMs}ms)`);
      this.command = command;
      this.channel = channel;
      this.generation = generation;
      this.timeoutMs = timeoutMs;
      this.name = "CommandTimeoutError";
    }
    command;
    channel;
    generation;
    timeoutMs;
  };
  var ProtocolError = class extends Error {
    line;
    constructor(message, line, options) {
      super(message, options);
      this.name = "ProtocolError";
      this.line = line.slice(0, 200);
    }
  };
  var Client = class extends EventEmitter {
    socket = void 0;
    keepalive = {
      maxWaitTimeoutMs: 15e3,
      pingIntervalSeconds: 15,
      pingTimeoutSeconds: 10,
      reconnectAttempts: 0
    };
    channelsPendingJoin;
    pendingChannelJoinDelayMs = 1e4 / 20;
    channels = /* @__PURE__ */ new Set();
    channelsById = /* @__PURE__ */ new Map();
    channelsByLogin = /* @__PURE__ */ new Map();
    identity = new Identity();
    didConnectAnonymously;
    wasCloseCalled = false;
    reconnectPromise;
    failAttempt;
    state = "disconnected";
    generation = 0;
    socketOpenTimeout;
    authenticationTimeout;
    tokenTimeoutMs = 15e3;
    socketOpenTimeoutMs = 15e3;
    authenticationTimeoutMs = 15e3;
    joinTimeoutMs = 15e3;
    reconnectBaseDelayMs = 1e3;
    reconnectMultiplier = 1.23;
    reconnectMaxDelayMs = 6e4;
    reconnectStableResetMs = 3e4;
    random = Math.random;
    reconnectStableTimer;
    commandTimeoutDefaultMs = 5e3;
    commandTimeoutMinMs = 3e3;
    commandTimeoutMaxMs = 15e3;
    commandTimeoutMarginMs = 1e3;
    smoothedRttMs;
    stateChangedAt = Date.now();
    connectedAt;
    lastInboundAt;
    pendingWaitCancellations = /* @__PURE__ */ new Set();
    terminalAuthenticationFailure = false;
    constructor(opts) {
      super();
      this.channelsPendingJoin = (opts?.channels ?? []).reduce((p, n) => {
        p.add(Channel.toLogin(n));
        return p;
      }, /* @__PURE__ */ new Set());
      if (opts?.token) {
        this.identity.setToken(opts.token);
      }
      if (opts?.joinDelayMs !== void 0) {
        this.pendingChannelJoinDelayMs = opts.joinDelayMs;
      }
      if (opts?.pingIntervalMs !== void 0) {
        this.keepalive.pingIntervalSeconds = opts.pingIntervalMs / 1e3;
      }
      if (opts?.pingTimeoutMs !== void 0) {
        this.keepalive.pingTimeoutSeconds = opts.pingTimeoutMs / 1e3;
      }
      this.socketOpenTimeoutMs = opts?.socketOpenTimeoutMs ?? this.socketOpenTimeoutMs;
      this.tokenTimeoutMs = opts?.tokenTimeoutMs ?? this.tokenTimeoutMs;
      this.authenticationTimeoutMs = opts?.authenticationTimeoutMs ?? this.authenticationTimeoutMs;
      this.joinTimeoutMs = opts?.joinTimeoutMs ?? this.joinTimeoutMs;
      this.reconnectBaseDelayMs = opts?.reconnectBaseDelayMs ?? this.reconnectBaseDelayMs;
      this.reconnectMultiplier = opts?.reconnectMultiplier ?? this.reconnectMultiplier;
      this.reconnectMaxDelayMs = opts?.reconnectMaxDelayMs ?? this.reconnectMaxDelayMs;
      this.reconnectStableResetMs = opts?.reconnectStableResetMs ?? this.reconnectStableResetMs;
      this.random = opts?.random ?? this.random;
      this.commandTimeoutDefaultMs = opts?.commandTimeoutDefaultMs ?? this.commandTimeoutDefaultMs;
      this.commandTimeoutMinMs = opts?.commandTimeoutMinMs ?? this.commandTimeoutMinMs;
      this.commandTimeoutMaxMs = opts?.commandTimeoutMaxMs ?? this.commandTimeoutMaxMs;
      this.commandTimeoutMarginMs = opts?.commandTimeoutMarginMs ?? this.commandTimeoutMarginMs;
    }
    setState(current) {
      if (this.state === current) return;
      const previous = this.state;
      this.state = current;
      this.stateChangedAt = Date.now();
      this.emit("stateChange", { previous, current, generation: this.generation });
      clearTimeout(this.reconnectStableTimer);
      if (current === "ready") {
        this.reconnectStableTimer = setTimeout(() => {
          if (this.state === "ready") this.keepalive.reconnectAttempts = 0;
        }, this.reconnectStableResetMs);
        this.reconnectStableTimer.unref?.();
      }
    }
    get connectionStatus() {
      return Object.freeze({
        generation: this.generation,
        state: this.state,
        stateChangedAt: this.stateChangedAt,
        connectedAt: this.connectedAt,
        lastInboundAt: this.lastInboundAt,
        lastPingSentAt: this.keepalive.lastPingSent,
        lastPongReceivedAt: this.keepalive.lastPongReceivedAt,
        latencyMs: this.keepalive.latencyMs,
        reconnectAttempts: this.keepalive.reconnectAttempts
      });
    }
    connect() {
      if (this.isConnected()) {
        throw new Error("Client is already connected");
      }
      this.wasCloseCalled = false;
      this.terminalAuthenticationFailure = false;
      this.didConnectAnonymously = void 0;
      this.generation++;
      this.setState("connecting");
      const socket = new WebSocket("wss://irc-ws.chat.twitch.tv:443");
      this.socket = socket;
      socket.onmessage = (e) => {
        if (this.socket === socket) this.onSocketMessage(e);
      };
      socket.onclose = (e) => {
        if (this.socket === socket) this.onSocketClose(e);
      };
      socket.onopen = (e) => {
        if (this.socket === socket) {
          void this.onSocketOpen(socket, e).catch((error) => {
            if (this.socket === socket) {
              const authenticationError = error instanceof AuthenticationError ? error : new AuthenticationError("Failed to obtain an IRC authentication token", true, { cause: error });
              this.emit("error", authenticationError);
              this.requestReconnect("Connection setup failed");
            }
          });
        }
      };
      socket.onerror = (e) => {
        if (this.socket === socket) this.onSocketError(e);
      };
      this.socketOpenTimeout = setTimeout(() => {
        if (this.socket === socket && socket.readyState !== WebSocket.OPEN) {
          this.requestReconnect("WebSocket open timeout exceeded");
        }
      }, this.socketOpenTimeoutMs);
      this.socketOpenTimeout.unref?.();
    }
    close() {
      this.wasCloseCalled = true;
      this.setState("closing");
      this.keepalive.cancelReconnect?.();
      this.closeSocket();
    }
    reconnect(reason = "reconnect called") {
      if (this.reconnectPromise) return this.reconnectPromise;
      this.reconnectPromise = this.performReconnect(reason).finally(() => {
        this.reconnectPromise = void 0;
      });
      return this.reconnectPromise;
    }
    async performReconnect(reason) {
      if (this.keepalive.reconnectTimeout) {
        throw new Error("Cannot reconnect while already reconnecting");
      }
      let cancel;
      const cancellation = new Promise((_, reject) => {
        cancel = () => {
          clearTimeout(this.keepalive.reconnectTimeout);
          this.keepalive.reconnectTimeout = void 0;
          reject(new Error("Reconnect cancelled"));
        };
      });
      this.keepalive.cancelReconnect = cancel;
      try {
        let retryReason = reason;
        while (retryReason !== void 0) {
          retryReason = await Promise.race([this.attemptReconnect(retryReason), cancellation]);
        }
      } finally {
        this.failAttempt = void 0;
        this.keepalive.cancelReconnect = void 0;
      }
    }
    /** Resolves with `undefined` once authenticated, or with the reason the attempt failed and has to be retried. */
    attemptReconnect(reason) {
      this.closeSocket();
      this.setState("reconnecting");
      const exponentialDelay = Math.min(
        this.reconnectBaseDelayMs * this.reconnectMultiplier ** this.keepalive.reconnectAttempts++,
        this.reconnectMaxDelayMs
      );
      const reconnectWaitTime = exponentialDelay / 2 + this.random() * exponentialDelay / 2;
      return new Promise((resolve, reject) => {
        this.keepalive.reconnectTimeout = setTimeout(() => {
          this.keepalive.reconnectTimeout = void 0;
          const settle = (failure) => {
            this.off("stateChange", listener);
            this.failAttempt = void 0;
            if (this.terminalAuthenticationFailure) {
              reject(new AuthenticationError("Reconnect stopped: authentication failed", false));
            } else {
              resolve(failure);
            }
          };
          const listener = ({ current }) => {
            if (current === "connected") settle();
          };
          this.on("stateChange", listener);
          this.failAttempt = settle;
          this.connect();
        }, reconnectWaitTime);
        this.emit("reconnecting", {
          attempts: this.keepalive.reconnectAttempts,
          waitTime: reconnectWaitTime,
          reason,
          generation: this.generation,
          state: this.state,
          scheduledAt: Date.now() + reconnectWaitTime
        });
      });
    }
    waitForState(target) {
      if (this.state === target || target === "connected" && (this.state === "joining" || this.state === "ready")) {
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        const listener = ({ current }) => {
          if (current === target || target === "connected" && (current === "joining" || current === "ready")) {
            this.off("stateChange", listener);
            resolve();
          }
        };
        this.on("stateChange", listener);
      });
    }
    waitUntilReady() {
      return this.waitForState("ready");
    }
    closeSocket() {
      this.stopKeepalive();
      clearTimeout(this.socketOpenTimeout);
      clearTimeout(this.authenticationTimeout);
      clearTimeout(this.reconnectStableTimer);
      if (this.socket && this.socket.readyState !== WebSocket.CLOSING && this.socket.readyState !== WebSocket.CLOSED) {
        this.socket.close();
      }
    }
    requestReconnect(reason) {
      if (this.failAttempt) {
        this.failAttempt(reason);
        return;
      }
      void this.reconnect(reason).catch((err) => {
        if (!this.terminalAuthenticationFailure) this.emit("error", err);
      });
    }
    onSocketMessage(event) {
      this.lastInboundAt = Date.now();
      event.data.trim().split("\r\n").forEach((line) => {
        try {
          if (!this.onIrcLine(line)) {
            this.emit("error", new ProtocolError("Unable to parse IRC line", line));
          }
        } catch (error) {
          this.emit("error", error instanceof ProtocolError ? error : new ProtocolError("IRC message handler failed", line, { cause: error }));
        }
      });
    }
    onSocketClose(event) {
      clearInterval(this.keepalive.pingInterval);
      clearTimeout(this.keepalive.pingTimeout);
      this.clearChannels();
      this.cancelPendingWaits(new ConnectionClosedError(event.code, event.reason, this.generation));
      if (this.wasCloseCalled) this.setState("disconnected");
      if (!this.wasCloseCalled && !this.terminalAuthenticationFailure && !this.keepalive.cancelReconnect) {
        this.requestReconnect("Socket was closed unexpectedly");
      } else if (!this.wasCloseCalled) {
        this.failAttempt?.("Socket was closed unexpectedly");
      }
      this.emit("close", {
        reason: event.reason,
        code: event.code,
        wasCloseCalled: this.wasCloseCalled,
        wasClean: event.wasClean,
        generation: this.generation,
        state: this.state,
        lastInboundAt: this.lastInboundAt
      });
    }
    cancelPendingWaits(error) {
      for (const cancel of [...this.pendingWaitCancellations]) cancel(error);
    }
    async onSocketOpen(socket, event) {
      clearTimeout(this.socketOpenTimeout);
      this.setState("authenticating");
      let token = "schmoopiie";
      let isAnon = this.identity.isAnonymous();
      if (!isAnon) {
        const tokenValue = await this.withTimeout(
          this.identity.getToken(),
          this.tokenTimeoutMs,
          new AuthenticationError("IRC authentication token resolution timed out", true)
        );
        if (this.socket !== socket) return;
        if (tokenValue) {
          token = `oauth:${tokenValue}`;
        } else {
          isAnon = true;
        }
      }
      if (this.socket !== socket) return;
      this.didConnectAnonymously = isAnon;
      this.sendIrc({ command: "CAP REQ", params: ["twitch.tv/commands", "twitch.tv/tags"] });
      this.sendIrc({ command: "PASS", params: [token] });
      this.sendIrc({ command: "NICK", params: [isAnon ? "justinfan123456" : "justinfan"] });
      this.authenticationTimeout = setTimeout(() => {
        this.requestReconnect("IRC authentication timeout exceeded");
      }, this.authenticationTimeoutMs);
      this.authenticationTimeout.unref?.();
    }
    withTimeout(promise, timeoutMs, error) {
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(error), timeoutMs);
        timeout.unref?.();
        promise.then((value) => {
          clearTimeout(timeout);
          resolve(value);
        }, (error2) => {
          clearTimeout(timeout);
          reject(error2);
        });
      });
    }
    onSocketError(event) {
      this.emit("socketError", event);
    }
    getChannelById(id) {
      return this.channelsById.get(id);
    }
    getChannelByLogin(login) {
      return this.channelsByLogin.get(Channel.toLogin(login));
    }
    removeChannel(channel) {
      const successA = this.channels.delete(channel);
      const successB = this.channelsById.delete(channel.id);
      const successC = this.channelsByLogin.delete(channel.login);
      return successA && successB && successC;
    }
    clearChannels() {
      this.channels.clear();
      this.channelsById.clear();
      this.channelsByLogin.clear();
    }
    getChannelPlaceholder(id, login) {
      const channel = new ChannelPlaceholder(id, login);
      return channel;
    }
    onIrcLine(line) {
      const ircMessage = parse(line, parseTag2);
      if (!ircMessage) {
        return false;
      }
      this.onIrcMessage(ircMessage);
      return true;
    }
    onIrcMessage(ircMessage) {
      this.emit("ircMessage", ircMessage);
      switch (ircMessage.command) {
        case "PING":
          return this.handlePING(ircMessage);
        case "PONG":
          return this.handlePONG(ircMessage);
        case "PRIVMSG":
          return this.handlePRIVMSG(ircMessage);
        case "USERSTATE":
          return this.handleUSERSTATE(ircMessage);
        case "GLOBALUSERSTATE":
          return this.handleGLOBALUSERSTATE(ircMessage);
        case "USERNOTICE":
          return this.handleUSERNOTICE(ircMessage);
        case "NOTICE":
          return this.handleNOTICE(ircMessage);
        case "CLEARCHAT":
          return this.handleCLEARCHAT(ircMessage);
        case "CLEARMSG":
          return this.handleCLEARMSG(ircMessage);
        case "ROOMSTATE":
          return this.handleROOMSTATE(ircMessage);
        case "PART":
          return this.handlePART(ircMessage);
        case "WHISPER":
          return this.handleWHISPER(ircMessage);
        case "RECONNECT":
          return this.handleRECONNECT(ircMessage);
        case "376":
          return this.handle376(ircMessage);
        // Ignore these messages
        case "CAP":
        case "JOIN":
        case "001":
        case "002":
        case "003":
        case "004":
        case "353":
        case "366":
        case "375":
        case "372": {
          break;
        }
        default: {
          break;
        }
      }
    }
    handlePING(ircMessage) {
      this.keepalive.lastPingReceivedAt = Date.now();
      this.sendIrc({ command: "PONG", params: ircMessage.params });
    }
    handlePONG(ircMessage) {
      clearTimeout(this.keepalive.pingTimeout);
      this.keepalive.pingTimeout = void 0;
      this.keepalive.lastPongReceivedAt = Date.now();
      if (this.keepalive.lastPingSent === void 0) {
        throw new Error("Received PONG without having sent a PING");
      }
      this.keepalive.latencyMs = this.keepalive.lastPongReceivedAt - this.keepalive.lastPingSent;
      this.smoothedRttMs = this.smoothedRttMs === void 0 ? this.keepalive.latencyMs : this.smoothedRttMs * 0.8 + this.keepalive.latencyMs * 0.2;
      this.emit("pong", {
        generation: this.generation,
        latencyMs: this.keepalive.latencyMs,
        receivedAt: this.keepalive.lastPongReceivedAt
      });
    }
    handlePRIVMSG({ tags, prefix, channel: channelString, params }) {
      const channel = this.getChannelById(tags.roomId) ?? this.getChannelPlaceholder(tags.roomId, channelString);
      let text = params[0];
      const isAction = isActionMessage(text);
      if (isAction) {
        text = trimActionMessage(text);
      }
      let sharedChat;
      let cheer;
      let parent;
      let reward;
      if ("sourceRoomId" in tags) {
        const sharedChannel = this.getChannelById(tags.sourceRoomId) ?? this.getChannelPlaceholder(tags.sourceRoomId, void 0);
        sharedChat = {
          channel: sharedChannel,
          user: {
            badges: tags.sourceBadges,
            badgeInfo: tags.sourceBadgeInfo
          },
          message: {
            id: tags.sourceId
          },
          sourceOnly: tags.sourceOnly
        };
      }
      if ("bits" in tags) {
        cheer = {
          bits: tags.bits
        };
      }
      if ("replyParentMsgId" in tags) {
        parent = {
          id: tags.replyParentMsgId,
          text: tags.replyParentMsgBody,
          user: {
            id: tags.replyParentUserId,
            login: tags.replyParentUserLogin,
            display: tags.replyParentDisplayName
          },
          thread: {
            id: tags.replyThreadParentMsgId,
            user: {
              id: tags.replyThreadParentUserId,
              login: tags.replyThreadParentUserLogin,
              display: tags.replyThreadParentDisplayName
            }
          }
        };
      }
      if ("customRewardId" in tags && tags.customRewardId) {
        reward = {
          type: "custom",
          rewardId: tags.customRewardId
        };
      } else if ("msgId" in tags && tags.msgId) {
        switch (tags.msgId) {
          case "highlighted-message": {
            reward = { type: "highlighted" };
            break;
          }
          case "skip-subs-mode-message": {
            reward = { type: "skipSubs" };
            break;
          }
          case "gigantified-emote-message": {
            let finalEmote;
            const getEmote = () => {
              if (finalEmote) {
                return finalEmote;
              }
              if (!tags.emotes.length) {
                throw new Error("No emotes found in gigantified emote message");
              }
              let _finalEmote = tags.emotes[0];
              let finalIndex = _finalEmote.indices.at(-1)[1];
              for (let i = 1; i < tags.emotes.length; i++) {
                const emote = tags.emotes[i];
                const emoteIndex = emote.indices.at(-1)[1];
                if (emoteIndex > finalIndex) {
                  finalEmote = emote;
                  finalIndex = emoteIndex;
                }
              }
              finalEmote = _finalEmote;
              return finalEmote;
            };
            reward = {
              type: "gigantifiedEmote",
              get emote() {
                return getEmote();
              },
              get emoteId() {
                return getEmote().id;
              }
            };
            break;
          }
          case "animated-message": {
            reward = {
              type: "messageEffects",
              animation: tags.animationId
            };
            break;
          }
          default: {
            reward = {
              type: "unknown",
              msgId: tags.msgId
            };
            break;
          }
        }
      }
      this.emit("message", {
        channel,
        user: {
          ...getUser(tags),
          login: prefix.nick,
          isTurbo: tags.turbo,
          isReturningChatter: tags.returningChatter
        },
        message: {
          id: tags.id,
          text,
          flags: tags.flags,
          emotes: tags.emotes,
          gifs: tags.gifs ?? [],
          isAction,
          isFirst: tags.firstMsg
        },
        sharedChat,
        announcement: void 0,
        cheer,
        parent,
        reward,
        tags
      });
    }
    handleUSERSTATE({ tags, channel: channelName }) {
      const channel = this.getChannelByLogin(channelName) ?? this.getChannelPlaceholder(void 0, channelName);
      const { badges } = tags;
      const user = {
        id: this.identity.id,
        color: tags.color,
        login: this.identity.name,
        display: tags.displayName,
        badges,
        badgeInfo: tags.badgeInfo,
        isBot: badges.has("bot-badge"),
        isBroadcaster: badges.has("broadcaster"),
        isMod: badges.has("moderator") || badges.has("lead_moderator") || tags.mod,
        /**
         * The USERSTATE does not seem to receive this badge as of writing, so expect this to be false. It has been
         * included in case that changes.
         */
        isLeadMod: badges.has("lead_moderator"),
        isSubscriber: tags.subscriber || badges.has("subscriber") || badges.has("founder"),
        isFounder: badges.has("founder"),
        isTurbo: badges.has("turbo"),
        isVip: badges.has("vip"),
        type: tags.userType
      };
      channel.lastUserstate = {
        user
      };
      this.emit("userState", {
        channel,
        user
      });
    }
    handleGLOBALUSERSTATE({ tags }) {
      this.identity.id = tags.userId;
      this.emit("globalUserState", {
        user: {
          id: tags.userId,
          display: tags.displayName,
          color: tags.color,
          badges: tags.badges,
          badgeInfo: tags.badgeInfo,
          isTurbo: tags.badges.has("turbo"),
          type: tags.userType
        },
        emoteSets: tags.emoteSets,
        tags
      });
    }
    handleUSERNOTICE({ tags, channel: channelString, params }) {
      const channel = this.getChannelById(tags.roomId) ?? this.getChannelPlaceholder(tags.roomId, channelString);
      let text = params[0] ?? "";
      const isAction = isActionMessage(text);
      if (isAction) {
        text = trimActionMessage(text);
      }
      const user = {
        ...getUser(tags),
        login: tags.login,
        isTurbo: "turbo" in tags && tags.turbo === true,
        isReturningChatter: "returningChatter" in tags && tags.returningChatter === true
      };
      let goal;
      if ("msgParamGoalContributionType" in tags && tags.msgParamGoalContributionType) {
        goal = {
          type: tags.msgParamGoalContributionType,
          description: tags.msgParamGoalDescription ?? "",
          current: tags.msgParamGoalCurrentContributions,
          target: tags.msgParamGoalTargetContributions,
          userContributions: tags.msgParamGoalUserContributions
        };
      }
      const PRIME = "Prime";
      const getTier = (plan) => {
        if (typeof plan !== "string" || plan === PRIME) {
          return 1;
        }
        return parseInt(plan[0], 10);
      };
      const getSubPlan = (tags2) => {
        return {
          name: tags2.msgParamSubPlanName,
          plan: tags2.msgParamSubPlan,
          tier: getTier(tags2.msgParamSubPlan),
          isPrime: tags2.msgParamSubPlan === PRIME
        };
      };
      switch (tags.msgId) {
        case "announcement": {
          this.emit("message", {
            channel,
            user,
            message: {
              id: tags.id,
              text,
              flags: tags.flags,
              emotes: tags.emotes,
              gifs: [],
              isAction,
              isFirst: "firstMsg" in tags && tags.firstMsg === true
            },
            sharedChat: void 0,
            announcement: {
              color: tags.msgParamColor
            },
            cheer: void 0,
            parent: void 0,
            reward: void 0,
            tags
          });
          break;
        }
        case "sub": {
          this.emit("sub", {
            type: "sub",
            channel,
            user,
            plan: getSubPlan(tags),
            multiMonth: {
              duration: tags.msgParamMultimonthDuration ?? 0
            },
            goal,
            tags
          });
          break;
        }
        case "resub": {
          let streak;
          let gift;
          if (tags.msgParamShouldShareStreak) {
            streak = {
              months: tags.msgParamStreakMonths
            };
          }
          if (tags.msgParamWasGifted) {
            gift = {
              monthBeingRedeemed: tags.msgParamGiftMonthBeingRedeemed,
              months: tags.msgParamGiftMonths,
              gifter: {
                isAnon: tags.msgParamAnonGift,
                id: tags.msgParamGifterId,
                login: tags.msgParamGifterLogin,
                display: tags.msgParamGifterName
              }
            };
          }
          this.emit("sub", {
            type: "resub",
            channel,
            user,
            message: {
              id: tags.id,
              text,
              flags: tags.flags,
              emotes: tags.emotes,
              isAction
            },
            cumulativeMonths: tags.msgParamCumulativeMonths,
            multiMonth: {
              duration: tags.msgParamMultimonthDuration ?? 0,
              tenure: tags.msgParamMultimonthTenure ?? 0
            },
            streak,
            plan: getSubPlan(tags),
            gift,
            tags
          });
          break;
        }
        case "subgift": {
          let mystery;
          if (tags.msgParamCommunityGiftId) {
            mystery = {
              id: tags.msgParamCommunityGiftId
            };
          }
          this.emit("sub", {
            type: "subGift",
            channel,
            user,
            recipient: {
              id: tags.msgParamRecipientId,
              login: tags.msgParamRecipientUserName,
              display: tags.msgParamRecipientDisplayName
            },
            cumulativeMonths: tags.msgParamMonths,
            plan: getSubPlan(tags),
            gift: {
              months: tags.msgParamGiftMonths,
              theme: tags.msgParamGiftTheme,
              originId: tags.msgParamOriginId
            },
            mystery,
            goal,
            tags
          });
          break;
        }
        case "submysterygift": {
          let giftMatch;
          if ("msgParamGiftMatch" in tags) {
            giftMatch = {
              type: tags.msgParamGiftMatch,
              bonusCount: tags.msgParamGiftMatchBonusCount,
              extraCount: tags.msgParamGiftMatchExtraCount,
              originalGifter: tags.msgParamGiftMatchGifterDisplayName
            };
          }
          this.emit("sub", {
            type: "subMysteryGift",
            channel,
            user,
            plan: { ...getSubPlan(tags), name: void 0 },
            mystery: {
              id: tags.msgParamCommunityGiftId,
              count: tags.msgParamMassGiftCount,
              theme: tags.msgParamGiftTheme,
              gifterLifetimeCount: tags.msgParamSenderCount
            },
            giftMatch,
            goal,
            tags
          });
          break;
        }
        case "standardpayforward": {
          this.emit("sub", {
            type: "standardPayForward",
            channel,
            user,
            recipient: {
              id: tags.msgParamRecipientId,
              login: tags.msgParamRecipientUserName,
              display: tags.msgParamRecipientDisplayName
            },
            tags
          });
          break;
        }
        case "communitypayforward": {
          this.emit("sub", {
            type: "communityPayForward",
            channel,
            user,
            priorGifter: {
              isAnon: tags.msgParamPriorGifterAnonymous,
              id: tags.msgParamPriorGifterId,
              login: tags.msgParamPriorGifterUserName,
              display: tags.msgParamPriorGifterDisplayName
            },
            tags
          });
          break;
        }
        case "giftpaidupgrade": {
          this.emit("sub", {
            type: "giftPaidUpgrade",
            channel,
            user,
            gifter: {
              isAnon: tags.msgParamSenderLogin === ANONYMOUS_GIFTER_LOGIN,
              login: tags.msgParamSenderLogin,
              display: tags.msgParamSenderName
            },
            goal,
            tags
          });
          break;
        }
        case "primepaidupgrade": {
          this.emit("sub", {
            type: "primePaidUpgrade",
            channel,
            user,
            plan: {
              name: void 0,
              plan: tags.msgParamSubPlan,
              tier: getTier(tags.msgParamSubPlan),
              isPrime: false
            },
            tags
          });
          break;
        }
        case "gifteddropssummary": {
          this.emit("drops", {
            type: "giftedDropsSummary",
            channel,
            user,
            recipientCount: tags.msgParamRecipientCount,
            tags
          });
          break;
        }
        case "raid": {
          this.emit("raid", {
            channel,
            user: {
              ...getUser(tags),
              login: tags.msgParamLogin
            },
            viewers: tags.msgParamViewerCount,
            tags
          });
          break;
        }
        case "unraid": {
          this.emit("unraid", {
            channel,
            tags
          });
          break;
        }
        case "bitsbadgetier": {
          this.emit("badgeUpgrade", {
            type: "bits",
            channel,
            user,
            threshold: tags.msgParamThreshold,
            tags,
            message: {
              id: tags.id,
              text,
              flags: tags.flags,
              emotes: tags.emotes,
              gifs: [],
              isAction,
              isFirst: "firstMsg" in tags && tags.firstMsg === true
            }
          });
          break;
        }
        case "socialsharingbadge": {
          this.emit("badgeUpgrade", {
            type: "socialSharing",
            channel,
            user,
            threshold: tags.msgParamCurrentBadgeLevel,
            tags,
            message: {
              id: tags.id,
              text,
              flags: tags.flags,
              emotes: tags.emotes,
              gifs: [],
              isAction,
              isFirst: "firstMsg" in tags && tags.firstMsg === true
            }
          });
          break;
        }
        case "viewermilestone": {
          const isValidMilestoneType = (category) => {
            return category !== "" && category !== "modiversary";
          };
          this.emit("viewerMilestone", {
            type: isValidMilestoneType(tags.msgParamCategory) ? tags.msgParamCategory : "watch-streak",
            channel,
            user,
            milestone: {
              id: tags.msgParamId,
              value: tags.msgParamValue,
              reward: tags.msgParamCopoReward
            },
            message: {
              id: tags.id,
              text,
              flags: tags.flags,
              emotes: tags.emotes,
              isAction
            },
            tags
          });
          break;
        }
        case "modiversary": {
          this.emit("viewerMilestone", {
            type: "modiversary",
            channel,
            user,
            milestone: {
              id: "",
              value: tags.msgParamMonths,
              reward: 0
            },
            message: {
              id: tags.id,
              text,
              flags: tags.flags,
              emotes: tags.emotes,
              isAction
            },
            tags
          });
          break;
        }
        case "sharedchatnotice": {
          const sharedChannel = this.getChannelById(tags.sourceRoomId) ?? this.getChannelPlaceholder(tags.sourceRoomId, void 0);
          const sharedChat = {
            channel: sharedChannel,
            user: {
              badges: tags.sourceBadges,
              badgeInfo: tags.sourceBadgeInfo
            },
            message: {
              id: tags.sourceId
            },
            sourceOnly: tags.sourceOnly ?? false
          };
          this.emit("sharedChatNotice", {
            type: tags.sourceMsgId,
            channel,
            sharedChat,
            timestamp: tags.tmiSentTs,
            tags
          });
          break;
        }
      }
    }
    handleNOTICE({ channel: channelName, tags, params }) {
      const { msgId } = tags;
      if (!msgId) {
        const message = params[1];
        switch (message) {
          case "Login authentication failed":
            this.terminalAuthenticationFailure = true;
            this.emit("error", new AuthenticationError(message, false));
            this.closeSocket();
            this.failAttempt?.(message);
            break;
          case "Improperly formatted auth":
            this.terminalAuthenticationFailure = true;
            const error = new AuthenticationError(message, false);
            this.emit("error", error);
            this.closeSocket();
            this.failAttempt?.(message);
            break;
        }
        return;
      }
      const channel = this.getChannelByLogin(channelName) ?? this.getChannelPlaceholder(void 0, channelName);
      switch (msgId) {
        // Ignored messages
        case "emote_only_on":
        case "emote_only_off":
        case "followers_on_zero":
        case "followers_on":
        case "followers_off":
        case "r9k_on":
        case "r9k_off":
        case "slow_on":
        case "slow_off":
        case "subs_on":
        case "subs_off":
          break;
        // Messages that mean a sent message was dropped
        case "msg_channel_suspended":
        case "msg_banned_phone_number_alias":
        case "msg_duplicate":
        case "msg_timedout":
        case "msg_warned":
        case "unrecognized_cmd":
          this.emit("messageDropped", {
            channel,
            reason: msgId,
            systemMessage: params[0] ?? "",
            tags
          });
          break;
      }
    }
    handleCLEARCHAT({ channel: channelName, tags, params }) {
      const channel = this.getChannelById(tags.roomId) ?? this.getChannelPlaceholder(tags.roomId, channelName);
      const timestamp = tags.tmiSentTs;
      if ("banDuration" in tags) {
        this.emit("moderation", {
          type: "timeout",
          channel,
          duration: tags.banDuration,
          user: {
            id: tags.targetUserId,
            login: params[0]
          },
          timestamp,
          tags
        });
      } else if ("targetUserId" in tags) {
        this.emit("moderation", {
          type: "ban",
          channel,
          user: {
            id: tags.targetUserId,
            login: params[0]
          },
          timestamp,
          tags
        });
      } else {
        this.emit("moderation", {
          type: "clearChat",
          channel,
          timestamp,
          tags
        });
      }
    }
    handleCLEARMSG({ tags, channel: channelName, params }) {
      const channel = this.getChannelById(tags.roomId) ?? this.getChannelPlaceholder(tags.roomId, channelName);
      this.emit("moderation", {
        type: "deleteMessage",
        channel,
        user: {
          login: tags.login
        },
        message: {
          id: tags.targetMsgId,
          text: params[0]
        },
        timestamp: tags.tmiSentTs,
        tags
      });
    }
    handleROOMSTATE({ tags, channel: channelName }) {
      let channel = this.getChannelById(tags.roomId);
      if (!channel) {
        channel = new Channel(tags.roomId, channelName);
        this.channels.add(channel);
        this.channelsById.set(channel.id, channel);
        this.channelsByLogin.set(channel.login, channel);
        this.emit("join", { channel });
      }
      this.emit("roomState", {
        channel,
        emoteOnly: tags.emoteOnly,
        followersOnly: tags.followersOnly,
        unique: tags.unique,
        slow: tags.slow,
        subsOnly: tags.subsOnly,
        tags
      });
    }
    handlePART({ channel: channelName }) {
      const channel = this.getChannelByLogin(channelName) ?? this.getChannelPlaceholder(void 0, channelName);
      this.removeChannel(channel);
      this.emit("part", {
        channel
      });
    }
    handleWHISPER({ tags, prefix, params }) {
      let text = params[1];
      const isAction = text.startsWith("/me ");
      if (isAction) {
        text = text.slice(4);
      }
      this.emit("whisper", {
        user: {
          id: tags.userId,
          login: prefix.nick,
          display: tags.displayName,
          color: tags.color,
          badges: tags.badges,
          isTurbo: tags.turbo,
          type: tags.userType
        },
        thread: {
          id: tags.threadId
        },
        message: {
          id: tags.messageId,
          text,
          emotes: tags.emotes,
          isAction
        }
      });
    }
    async handleRECONNECT(ircMessage) {
      if (!this.keepalive.cancelReconnect) {
        try {
          await this.reconnect("RECONNECT command received");
        } catch (err) {
          this.emit("error", err);
        }
      }
    }
    handle376(ircMessage) {
      clearTimeout(this.authenticationTimeout);
      this.identity.name = ircMessage.params[0];
      this.connectedAt = Date.now();
      this.setState("connected");
      this.startKeepalive();
      this.emit("connect", { generation: this.generation, state: this.state, connectedAt: this.connectedAt });
      this.joinPendingChannels();
    }
    isConnected() {
      return !!this.socket && this.socket.readyState === WebSocket.OPEN;
    }
    send(message) {
      if (!this.isConnected()) {
        throw new Error("Not connected");
      }
      this.socket.send(message);
    }
    sendIrc(opts) {
      const result = format({
        ...opts,
        channel: Array.isArray(opts.channel) ? opts.channel.map((n) => n.toString()) : opts.channel?.toString()
      });
      if (!result) {
        throw new Error("Result message is empty");
      }
      this.send(result);
      return result;
    }
    async join(channelName) {
      this.setState("joining");
      const channel = typeof channelName === "string" ? Channel.toIrc(channelName) : channelName.toString();
      const responder = this.waitForCommand(
        this.didConnectAnonymously ? "JOIN" : "USERSTATE",
        (m) => m.prefix.nick ? m.prefix.nick === this.identity.name : true,
        { channelHint: channel, timeoutMs: this.joinTimeoutMs }
      );
      this.sendIrc({ command: "JOIN", channel });
      await responder;
    }
    async part(channelName) {
      const channel = typeof channelName === "string" ? Channel.toIrc(channelName) : channelName.toString();
      const responder = this.waitForCommand(
        "PART",
        (m) => m.prefix.nick === this.identity.name,
        { channelHint: channel }
      );
      this.sendIrc({ command: "PART", channel });
      await responder;
    }
    async say(channelName, message, tags = {}) {
      if (message.length === 0) {
        throw new Error("Message cannot be empty");
      } else if (message.length > 500) {
        throw new Error("Message is too long (max 500 characters)");
      }
      const finalTags = {
        "client-nonce": this.generateClientNonce(),
        ...tags
      };
      const clientNonce = finalTags["client-nonce"];
      const responder = this.waitForCommand(
        "USERSTATE",
        (m) => m.tags.clientNonce === clientNonce,
        { channelHint: Channel.toIrc(channelName) }
      );
      this.sendIrc({
        command: "PRIVMSG",
        channel: channelName,
        params: [message],
        tags: finalTags
      });
      return await responder;
    }
    async reply(channelName, message, replyParentMsgId, tags = {}) {
      return this.say(channelName, message, {
        "reply-parent-msg-id": replyParentMsgId,
        ...tags
      });
    }
    generateClientNonce() {
      const nonce = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2);
      return `tmi.js-${nonce}`;
    }
    ping() {
      if (this.keepalive.pingTimeout || !this.isConnected()) {
        return;
      }
      this.keepalive.lastPingSent = Date.now();
      this.sendIrc({ command: "PING" });
      this.keepalive.pingTimeout = setTimeout(() => {
        this.requestReconnect("Ping timeout exceeded");
      }, this.keepalive.pingTimeoutSeconds * 1e3);
    }
    startKeepalive() {
      this.stopKeepalive();
      this.keepalive.pingInterval = setInterval(() => this.ping(), this.keepalive.pingIntervalSeconds * 1e3);
      this.keepalive.pingInterval.unref?.();
    }
    stopKeepalive() {
      clearInterval(this.keepalive.pingInterval);
      clearTimeout(this.keepalive.pingTimeout);
      this.keepalive.pingInterval = void 0;
      this.keepalive.pingTimeout = void 0;
    }
    async joinPendingChannels() {
      for (const channel of this.channelsPendingJoin) {
        try {
          await Promise.all([
            this.join(channel),
            new Promise((res) => setTimeout(res, Math.max(1, this.pendingChannelJoinDelayMs)))
          ]);
        } catch (err) {
          const newError = new Error("Failed to join channel", { cause: err });
          this.emit("error", newError);
        }
      }
      if (this.isConnected()) this.setState("ready");
    }
    waitForCommand(command, filterCallback, opts) {
      return new Promise((resolve, reject) => {
        const generation = this.generation;
        const failOnDrop = opts?.failOnDrop ?? true;
        const adaptiveTimeout = this.smoothedRttMs === void 0 ? this.commandTimeoutDefaultMs : this.smoothedRttMs * 2 + this.commandTimeoutMarginMs;
        const timeoutMs = opts?.timeoutMs ?? Math.max(
          this.commandTimeoutMinMs,
          Math.min(this.commandTimeoutMaxMs, adaptiveTimeout)
        );
        const channelHint = opts?.channelHint;
        const commandListener = (ircMessage) => {
          if (ircMessage.command === command && (!channelHint || ircMessage.channel === channelHint) && (!filterCallback || filterCallback(ircMessage))) {
            stop();
            clearTimeout(timeout);
            resolve(ircMessage);
          }
        };
        const dropListener = (event) => {
          if (channelHint && event.channel.toString() !== channelHint) {
            return;
          }
          stop();
          reject(new Error(`Message dropped: ${event.reason}`, { cause: event }));
        };
        const stop = () => {
          this.off("ircMessage", commandListener);
          if (failOnDrop) {
            this.off("messageDropped", dropListener);
          }
          this.pendingWaitCancellations.delete(cancelOnClose);
        };
        const cancelOnClose = (error) => {
          if (error.generation !== generation) return;
          stop();
          clearTimeout(timeout);
          reject(error);
        };
        const timeout = setTimeout(() => {
          stop();
          const err = new CommandTimeoutError(command, channelHint, generation, timeoutMs);
          reject(err);
        }, timeoutMs);
        if (typeof timeout !== "number" && timeout) {
          timeout.unref?.();
        }
        this.on("ircMessage", commandListener);
        this.pendingWaitCancellations.add(cancelOnClose);
        if (failOnDrop) {
          this.on("messageDropped", dropListener);
        }
      });
    }
  };

  // src/index.ts
  var src_default = {
    Client,
    parseTag: parseTag2
  };
  return __toCommonJS(src_exports);
})();
//# sourceMappingURL=tmi.browser-global.js.map

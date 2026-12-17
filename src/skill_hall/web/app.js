// \0rolldown/runtime.js
var e = Object.create, t = Object.defineProperty, n = Object.getOwnPropertyDescriptor, r = Object.getOwnPropertyNames, i = Object.getPrototypeOf, a = Object.prototype.hasOwnProperty, o = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), s = (e, n) => {
	let r = Object.setPrototypeOf({}, null);
	for (var i in e) t(r, i, {
		get: e[i],
		enumerable: !0
	});
	return n & 1 || t(r, Symbol.toStringTag, { value: "Module" }), n & 2 ? r : Object.preventExtensions(r);
}, c = (e, i, o, s) => {
	if (i && typeof i == "object" || typeof i == "function") for (let c of r(i)) !a.call(e, c) && c !== o && (s = n(i, c), t(e, c, {
		get: s && s.get && !s.configurable ? s.get : () => i[c],
		enumerable: !s || s.enumerable
	}));
	return e;
}, l = (n, r, o) => (o = n == null ? {} : e(i(n)), c(r || !n || !n.__esModule || !a.call(n, "default") ? t(o, "default", {
	value: n,
	enumerable: !0
}) : o, n)), u = o(((e) => {
	var t = Symbol.for("react.transitional.element"), n = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), i = Symbol.for("react.strict_mode"), a = Symbol.for("react.profiler"), o = Symbol.for("react.consumer"), s = Symbol.for("react.context"), c = Symbol.for("react.forward_ref"), l = Symbol.for("react.suspense"), u = Symbol.for("react.memo"), d = Symbol.for("react.lazy"), f = Symbol.for("react.activity"), p = Symbol.for("react.view_transition"), m = Symbol.iterator;
	function h(e) {
		return typeof e != "object" || !e ? null : (e = m && e[m] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var g = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, _ = Object.assign, v = {};
	function y(e, t, n) {
		this.props = e, this.context = t, this.refs = v, this.updater = n || g;
	}
	y.prototype.isReactComponent = {}, y.prototype.setState = function(e, t) {
		if (typeof e != "object" && typeof e != "function" && e != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, e, t, "setState");
	}, y.prototype.forceUpdate = function(e) {
		this.updater.enqueueForceUpdate(this, e, "forceUpdate");
	};
	function b() {}
	b.prototype = y.prototype;
	function x(e, t, n) {
		this.props = e, this.context = t, this.refs = v, this.updater = n || g;
	}
	var S = x.prototype = new b();
	S.constructor = x, _(S, y.prototype), S.isPureReactComponent = !0;
	var C = Array.isArray;
	function w() {}
	var T = {
		H: null,
		A: null,
		T: null,
		S: null
	}, E = Object.prototype.hasOwnProperty;
	function D(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	function O(e, t) {
		return D(e.type, t, e.props);
	}
	function k(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	function A(e) {
		var t = {
			"=": "=0",
			":": "=2"
		};
		return "$" + e.replace(/[=:]/g, function(e) {
			return t[e];
		});
	}
	var j = /\/+/g;
	function M(e, t) {
		return typeof e == "object" && e && e.key != null ? A("" + e.key) : t.toString(36);
	}
	function N(e) {
		switch (e.status) {
			case "fulfilled": return e.value;
			case "rejected": throw e.reason;
			default: switch (typeof e.status == "string" ? e.then(w, w) : (e.status = "pending", e.then(function(t) {
				e.status === "pending" && (e.status = "fulfilled", e.value = t);
			}, function(t) {
				e.status === "pending" && (e.status = "rejected", e.reason = t);
			})), e.status) {
				case "fulfilled": return e.value;
				case "rejected": throw e.reason;
			}
		}
		throw e;
	}
	function ee(e, r, i, a, o) {
		var s = typeof e;
		(s === "undefined" || s === "boolean") && (e = null);
		var c = !1;
		if (e === null) c = !0;
		else switch (s) {
			case "bigint":
			case "string":
			case "number":
				c = !0;
				break;
			case "object": switch (e.$$typeof) {
				case t:
				case n:
					c = !0;
					break;
				case d: return c = e._init, ee(c(e._payload), r, i, a, o);
			}
		}
		if (c) return o = o(e), c = a === "" ? "." + M(e, 0) : a, C(o) ? (i = "", c != null && (i = c.replace(j, "$&/") + "/"), ee(o, r, i, "", function(e) {
			return e;
		})) : o != null && (k(o) && (o = O(o, i + (o.key == null || e && e.key === o.key ? "" : ("" + o.key).replace(j, "$&/") + "/") + c)), r.push(o)), 1;
		c = 0;
		var l = a === "" ? "." : a + ":";
		if (C(e)) for (var u = 0; u < e.length; u++) a = e[u], s = l + M(a, u), c += ee(a, r, i, s, o);
		else if (u = h(e), typeof u == "function") for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + M(a, u++), c += ee(a, r, i, s, o);
		else if (s === "object") {
			if (typeof e.then == "function") return ee(N(e), r, i, a, o);
			throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		}
		return c;
	}
	function P(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return ee(e, r, "", "", function(e) {
			return t.call(n, e, i++);
		}), r;
	}
	function F(e) {
		if (e._status === -1) {
			var t = (0, e._result)();
			t.then(function(n) {
				(e._status === 0 || e._status === -1) && (e._status = 1, e._result = n, t.status === void 0 && (t.status = "fulfilled", t.value = n));
			}, function(n) {
				(e._status === 0 || e._status === -1) && (e._status = 2, e._result = n, t.status === void 0 && (t.status = "rejected", t.reason = n));
			}), e._status === -1 && (e._status = 0, e._result = t);
		}
		if (e._status === 1) return e._result.default;
		throw e._result;
	}
	var te = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	};
	function ne(e) {
		var t = T.T, n = {};
		n.types = t === null ? null : t.types, T.T = n;
		try {
			var r = e(), i = T.S;
			i !== null && i(n, r), typeof r == "object" && r && typeof r.then == "function" && r.then(w, te);
		} catch (e) {
			te(e);
		} finally {
			t !== null && n.types !== null && (t.types = n.types), T.T = t;
		}
	}
	function re(e) {
		var t = T.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else ne(re.bind(null, e));
	}
	var ie = {
		map: P,
		forEach: function(e, t, n) {
			P(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return P(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return P(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!k(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	};
	e.Activity = f, e.Children = ie, e.Component = y, e.Fragment = r, e.Profiler = a, e.PureComponent = x, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = T, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return T.H.useMemoCache(e);
		}
	}, e.addTransitionType = re, e.cache = function(e) {
		return function() {
			return e.apply(null, arguments);
		};
	}, e.cacheSignal = function() {
		return null;
	}, e.cloneElement = function(e, t, n) {
		if (e == null) throw Error("The argument must be a React element, but you passed " + e + ".");
		var r = _({}, e.props), i = e.key;
		if (t != null) for (a in t.key !== void 0 && (i = "" + t.key), t) !E.call(t, a) || a === "key" || a === "__self" || a === "__source" || a === "ref" && t.ref === void 0 || (r[a] = t[a]);
		var a = arguments.length - 2;
		if (a === 1) r.children = n;
		else if (1 < a) {
			for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
			r.children = o;
		}
		return D(e.type, i, r);
	}, e.createContext = function(e) {
		return e = {
			$$typeof: s,
			_currentValue: e,
			_currentValue2: e,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		}, e.Provider = e, e.Consumer = {
			$$typeof: o,
			_context: e
		}, e;
	}, e.createElement = function(e, t, n) {
		var r, i = {}, a = null;
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) E.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps, o) i[r] === void 0 && (i[r] = o[r]);
		return D(e, a, i);
	}, e.createRef = function() {
		return { current: null };
	}, e.forwardRef = function(e) {
		return {
			$$typeof: c,
			render: e
		};
	}, e.isValidElement = k, e.lazy = function(e) {
		return {
			$$typeof: d,
			_payload: {
				_status: -1,
				_result: e
			},
			_init: F
		};
	}, e.memo = function(e, t) {
		return {
			$$typeof: u,
			type: e,
			compare: t === void 0 ? null : t
		};
	}, e.startTransition = ne, e.unstable_useCacheRefresh = function() {
		return T.H.useCacheRefresh();
	}, e.use = function(e) {
		return T.H.use(e);
	}, e.useActionState = function(e, t, n) {
		return T.H.useActionState(e, t, n);
	}, e.useCallback = function(e, t) {
		return T.H.useCallback(e, t);
	}, e.useContext = function(e) {
		return T.H.useContext(e);
	}, e.useDebugValue = function() {}, e.useDeferredValue = function(e, t) {
		return T.H.useDeferredValue(e, t);
	}, e.useEffect = function(e, t) {
		return T.H.useEffect(e, t);
	}, e.useEffectEvent = function(e) {
		return T.H.useEffectEvent(e);
	}, e.useId = function() {
		return T.H.useId();
	}, e.useImperativeHandle = function(e, t, n) {
		return T.H.useImperativeHandle(e, t, n);
	}, e.useInsertionEffect = function(e, t) {
		return T.H.useInsertionEffect(e, t);
	}, e.useLayoutEffect = function(e, t) {
		return T.H.useLayoutEffect(e, t);
	}, e.useMemo = function(e, t) {
		return T.H.useMemo(e, t);
	}, e.useOptimistic = function(e, t) {
		return T.H.useOptimistic(e, t);
	}, e.useReducer = function(e, t, n) {
		return T.H.useReducer(e, t, n);
	}, e.useRef = function(e) {
		return T.H.useRef(e);
	}, e.useState = function(e) {
		return T.H.useState(e);
	}, e.useSyncExternalStore = function(e, t, n) {
		return T.H.useSyncExternalStore(e, t, n);
	}, e.useTransition = function() {
		return T.H.useTransition();
	}, e.version = "19.3.1";
})), d = o(((e, t) => {
	t.exports = u();
})), f = o(((e) => {
	function t(e, t) {
		var n = e.length;
		for (e.push(t); 0 < n;) {
			var r = n - 1 >>> 1, a = e[r];
			if (0 < i(a, t)) e[r] = t, e[n] = a, n = r;
			else break;
		}
	}
	function n(e) {
		return e.length === 0 ? null : e[0];
	}
	function r(e) {
		if (e.length === 0) return null;
		var t = e[0], n = e.pop();
		if (n !== t) {
			e[0] = n;
			for (var r = 0, a = e.length, o = a >>> 1; r < o;) {
				var s = 2 * (r + 1) - 1, c = e[s], l = s + 1, u = e[l];
				if (0 > i(c, n)) l < a && 0 > i(u, c) ? (e[r] = u, e[l] = n, r = l) : (e[r] = c, e[s] = n, r = s);
				else if (l < a && 0 > i(u, n)) e[r] = u, e[l] = n, r = l;
				else break;
			}
		}
		return t;
	}
	function i(e, t) {
		var n = e.sortIndex - t.sortIndex;
		return n === 0 ? e.id - t.id : n;
	}
	if (e.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
		var a = performance;
		e.unstable_now = function() {
			return a.now();
		};
	} else {
		var o = Date, s = o.now();
		e.unstable_now = function() {
			return o.now() - s;
		};
	}
	var c = [], l = [], u = 1, d = null, f = 3, p = !1, m = !1, h = !1, g = !1, _ = typeof setTimeout == "function" ? setTimeout : null, v = typeof clearTimeout == "function" ? clearTimeout : null, y = typeof setImmediate < "u" ? setImmediate : null;
	function b(e) {
		for (var i = n(l); i !== null;) {
			if (i.callback === null) r(l);
			else if (i.startTime <= e) r(l), i.sortIndex = i.expirationTime, t(c, i);
			else break;
			i = n(l);
		}
	}
	function x(e) {
		if (h = !1, b(e), !m) {
			if (n(c) !== null) m = !0, S || (S = !0, O());
			else {
				var t = n(l);
				t !== null && j(x, t.startTime - e);
			}
		}
	}
	var S = !1, C = -1, w = 5, T = -1;
	function E() {
		return g ? !0 : !(e.unstable_now() - T < w);
	}
	function D() {
		if (g = !1, S) {
			var t = e.unstable_now();
			T = t;
			var i = !0;
			try {
				e: {
					m = !1, h && (h = !1, v(C), C = -1), p = !0;
					var a = f;
					try {
						t: {
							for (b(t), d = n(c); d !== null && !(d.expirationTime > t && E());) {
								var o = d.callback;
								if (typeof o == "function") {
									d.callback = null, f = d.priorityLevel;
									var s = o(d.expirationTime <= t);
									if (t = e.unstable_now(), typeof s == "function") {
										d.callback = s, b(t), i = !0;
										break t;
									}
									d === n(c) && r(c), b(t);
								} else r(c);
								d = n(c);
							}
							if (d !== null) i = !0;
							else {
								var u = n(l);
								u !== null && j(x, u.startTime - t), i = !1;
							}
						}
						break e;
					} finally {
						d = null, f = a, p = !1;
					}
					i = void 0;
				}
			} finally {
				i ? O() : S = !1;
			}
		}
	}
	var O;
	if (typeof y == "function") O = function() {
		y(D);
	};
	else if (typeof MessageChannel < "u") {
		var k = new MessageChannel(), A = k.port2;
		k.port1.onmessage = D, O = function() {
			A.postMessage(null);
		};
	} else O = function() {
		_(D, 0);
	};
	function j(t, n) {
		C = _(function() {
			t(e.unstable_now());
		}, n);
	}
	e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(e) {
		e.callback = null;
	}, e.unstable_forceFrameRate = function(e) {
		0 > e || 125 < e ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : w = 0 < e ? Math.floor(1e3 / e) : 5;
	}, e.unstable_getCurrentPriorityLevel = function() {
		return f;
	}, e.unstable_next = function(e) {
		switch (f) {
			case 1:
			case 2:
			case 3:
				var t = 3;
				break;
			default: t = f;
		}
		var n = f;
		f = t;
		try {
			return e();
		} finally {
			f = n;
		}
	}, e.unstable_requestPaint = function() {
		g = !0;
	}, e.unstable_runWithPriority = function(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: e = 3;
		}
		var n = f;
		f = e;
		try {
			return t();
		} finally {
			f = n;
		}
	}, e.unstable_scheduleCallback = function(r, i, a) {
		var o = e.unstable_now();
		switch (typeof a == "object" && a ? (a = a.delay, a = typeof a == "number" && 0 < a ? o + a : o) : a = o, r) {
			case 1:
				var s = -1;
				break;
			case 2:
				s = 250;
				break;
			case 5:
				s = 0x3fffffff;
				break;
			case 4:
				s = 1e4;
				break;
			default: s = 5e3;
		}
		return s = a + s, r = {
			id: u++,
			callback: i,
			priorityLevel: r,
			startTime: a,
			expirationTime: s,
			sortIndex: -1
		}, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (v(C), C = -1) : h = !0, j(x, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, S || (S = !0, O()))), r;
	}, e.unstable_shouldYield = E, e.unstable_wrapCallback = function(e) {
		var t = f;
		return function() {
			var n = f;
			f = t;
			try {
				return e.apply(this, arguments);
			} finally {
				f = n;
			}
		};
	};
})), p = o(((e, t) => {
	t.exports = f();
})), m = o(((e) => {
	var t = d();
	function n(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function r() {}
	var i = {
		d: {
			f: r,
			r: function() {
				throw Error(n(522));
			},
			D: r,
			C: r,
			L: r,
			m: r,
			X: r,
			S: r,
			M: r
		},
		p: 0,
		findDOMNode: null
	}, a = Symbol.for("react.portal"), o = Symbol.for("react.recoverable"), s = Symbol.for("react.optimistic_key");
	function c(e, t, n) {
		var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
		return {
			$$typeof: a,
			key: r == null ? null : r === s ? s : "" + r,
			children: e,
			containerInfo: t,
			implementation: n
		};
	}
	var l = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function u(e, t) {
		if (e === "font") return "";
		if (typeof t == "string") return t === "use-credentials" ? t : "";
	}
	e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = i, e.browser = function(e) {
		return {
			$$typeof: o,
			_reason: e
		};
	}, e.createPortal = function(e, t) {
		var r = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
		if (!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11) throw Error(n(299));
		return c(e, t, null, r);
	}, e.flushSync = function(e) {
		var t = l.T, n = i.p;
		try {
			if (l.T = null, i.p = 2, e) return e();
		} finally {
			l.T = t, i.p = n, i.d.f();
		}
	}, e.preconnect = function(e, t) {
		typeof e == "string" && (t ? (t = t.crossOrigin, t = typeof t == "string" ? t === "use-credentials" ? t : "" : void 0) : t = null, i.d.C(e, t));
	}, e.prefetchDNS = function(e) {
		typeof e == "string" && i.d.D(e);
	}, e.preinit = function(e, t) {
		if (typeof e == "string" && t && typeof t.as == "string") {
			var n = t.as, r = u(n, t.crossOrigin), a = typeof t.integrity == "string" ? t.integrity : void 0, o = typeof t.fetchPriority == "string" ? t.fetchPriority : void 0;
			n === "style" ? i.d.S(e, typeof t.precedence == "string" ? t.precedence : void 0, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o
			}) : n === "script" && i.d.X(e, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0
			});
		}
	}, e.preinitModule = function(e, t) {
		if (typeof e == "string") {
			if (typeof t == "object" && t) {
				if (t.as == null || t.as === "script") {
					var n = u(t.as, t.crossOrigin);
					i.d.M(e, {
						crossOrigin: n,
						integrity: typeof t.integrity == "string" ? t.integrity : void 0,
						nonce: typeof t.nonce == "string" ? t.nonce : void 0,
						fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
					});
				}
			} else t ?? i.d.M(e);
		}
	}, e.preload = function(e, t) {
		if (typeof e == "string" && typeof t == "object" && t && typeof t.as == "string") {
			var n = t.as, r = u(n, t.crossOrigin);
			i.d.L(e, n, {
				crossOrigin: r,
				integrity: typeof t.integrity == "string" ? t.integrity : void 0,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0,
				type: typeof t.type == "string" ? t.type : void 0,
				fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0,
				referrerPolicy: typeof t.referrerPolicy == "string" ? t.referrerPolicy : void 0,
				imageSrcSet: typeof t.imageSrcSet == "string" ? t.imageSrcSet : void 0,
				imageSizes: typeof t.imageSizes == "string" ? t.imageSizes : void 0,
				media: typeof t.media == "string" ? t.media : void 0
			});
		}
	}, e.preloadModule = function(e, t) {
		if (typeof e == "string") {
			if (t) {
				var n = u(t.as, t.crossOrigin);
				i.d.m(e, {
					as: typeof t.as == "string" && t.as !== "script" ? t.as : void 0,
					crossOrigin: n,
					integrity: typeof t.integrity == "string" ? t.integrity : void 0,
					nonce: typeof t.nonce == "string" ? t.nonce : void 0,
					fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
				});
			} else i.d.m(e);
		}
	}, e.requestFormReset = function(e) {
		i.d.r(e);
	}, e.unstable_batchedUpdates = function(e, t) {
		return e(t);
	}, e.useFormState = function(e, t, n) {
		return l.H.useFormState(e, t, n);
	}, e.useFormStatus = function() {
		return l.H.useHostTransitionStatus();
	}, e.version = "19.3.1";
})), h = o(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = m();
})), g = o(((e) => {
	var t = p(), n = d(), r = h();
	function i(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function a(e) {
		return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
	}
	function o(e) {
		for (var t = e, n = t; n && !n.alternate;) t = n, t.flags & 4098 && (e = t.return), n = t.return;
		for (; t.return;) t = t.return;
		return t.tag === 3 ? e : null;
	}
	function s(e) {
		if (e.tag === 13) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
		}
		return null;
	}
	function c(e) {
		if (e.tag === 31) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
		}
		return null;
	}
	function l(e) {
		if (o(e) !== e) throw Error(i(188));
	}
	function u(e) {
		var t = e.alternate;
		if (!t) {
			if (t = o(e), t === null) throw Error(i(188));
			return t === e ? e : null;
		}
		for (var n = e, r = t;;) {
			var a = n.return;
			if (a === null) break;
			var s = a.alternate;
			if (s === null) {
				if (r = a.return, r !== null) {
					n = r;
					continue;
				}
				break;
			}
			if (a.child === s.child) {
				for (s = a.child; s;) {
					if (s === n) return l(a), e;
					if (s === r) return l(a), t;
					s = s.sibling;
				}
				throw Error(i(188));
			}
			if (n.return !== r.return) n = a, r = s;
			else {
				for (var c = !1, u = a.child; u;) {
					if (u === n) {
						c = !0, n = a, r = s;
						break;
					}
					if (u === r) {
						c = !0, r = a, n = s;
						break;
					}
					u = u.sibling;
				}
				if (!c) {
					for (u = s.child; u;) {
						if (u === n) {
							c = !0, n = s, r = a;
							break;
						}
						if (u === r) {
							c = !0, r = s, n = a;
							break;
						}
						u = u.sibling;
					}
					if (!c) throw Error(i(189));
				}
			}
			if (n.alternate !== r) throw Error(i(190));
		}
		if (n.tag !== 3) throw Error(i(188));
		return n.stateNode.current === n ? e : t;
	}
	function f(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e;
		for (e = e.child; e !== null;) {
			if (t = f(e), t !== null) return t;
			e = e.sibling;
		}
		return null;
	}
	function m(e, t, n, r, i, a) {
		for (; e !== null;) {
			if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, r, i, a) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && m(e.child, t, n, r, i, a)) return !0;
			e = e.sibling;
		}
		return !1;
	}
	function g(e) {
		for (e = e.return; e !== null;) {
			if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
			e = e.return;
		}
		return null;
	}
	function _(e) {
		var t = !1;
		for (e = e.return; e !== null && (e.tag === 4 && (t = !0), e.tag !== 3 && e.tag !== 5 && e.tag !== 27);) e = e.return;
		return t;
	}
	function v(e) {
		var t = [null, null], n = g(e);
		return n === null || y(t, e, n.child, { foundSelf: !1 }), t;
	}
	function y(e, t, n, r) {
		for (; n !== null;) {
			if (n === t) r.foundSelf = !0;
			else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
				if (r.foundSelf) return e[1] = n, !0;
				e[0] = n;
			} else if ((n.tag !== 22 || n.memoizedState === null) && y(e, t, n.child, r)) return !0;
			n = n.sibling;
		}
		return !1;
	}
	function b(e) {
		switch (e.tag) {
			case 5:
			case 27:
			case 6: return e.stateNode;
			case 3: return e.stateNode.containerInfo;
			default: throw Error(i(559));
		}
	}
	var x = null, S = null;
	function C(e, t, n) {
		return e === n || e === t && (x = e, !0);
	}
	function w(e, t, n) {
		return e === n ? (S = e, !1) : e === t && (S !== null && (x = e), !0);
	}
	function T(e) {
		if (e === null) return null;
		do
			e = e === null ? null : e.return;
		while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
		return e || null;
	}
	function E(e, t, n) {
		for (var r = 0, i = e; i; i = n(i)) r++;
		i = 0;
		for (var a = t; a; a = n(a)) i++;
		for (; 0 < r - i;) e = n(e), r--;
		for (; 0 < i - r;) t = n(t), i--;
		for (; r--;) {
			if (e === t || t !== null && e === t.alternate) return e;
			e = n(e), t = n(t);
		}
		return null;
	}
	var D = Object.assign, O = Symbol.for("react.element"), k = Symbol.for("react.transitional.element"), A = Symbol.for("react.portal"), j = Symbol.for("react.fragment"), M = Symbol.for("react.strict_mode"), N = Symbol.for("react.profiler"), ee = Symbol.for("react.consumer"), P = Symbol.for("react.context"), F = Symbol.for("react.forward_ref"), te = Symbol.for("react.suspense"), ne = Symbol.for("react.suspense_list"), re = Symbol.for("react.memo"), ie = Symbol.for("react.lazy"), ae = Symbol.for("react.activity"), oe = Symbol.for("react.legacy_hidden"), se = Symbol.for("react.memo_cache_sentinel"), ce = Symbol.for("react.view_transition"), le = Symbol.for("react.recoverable"), ue = Symbol.iterator;
	function I(e) {
		return typeof e != "object" || !e ? null : (e = ue && e[ue] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var de = Symbol.for("react.client.reference");
	function fe(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === de ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case j: return "Fragment";
			case N: return "Profiler";
			case M: return "StrictMode";
			case te: return "Suspense";
			case ne: return "SuspenseList";
			case ae: return "Activity";
			case ce: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case A: return "Portal";
			case P: return e.displayName || "Context";
			case ee: return (e._context.displayName || "Context") + ".Consumer";
			case F:
				var t = e.render;
				return e = e.displayName, e ||= (e = t.displayName || t.name || "", e === "" ? "ForwardRef" : "ForwardRef(" + e + ")");
			case re: return t = e.displayName || null, t === null ? fe(e.type) || "Memo" : t;
			case ie:
				t = e._payload, e = e._init;
				try {
					return fe(e(t));
				} catch {}
		}
		return null;
	}
	var pe = Array.isArray, L = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, me = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, he = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, ge = [], _e = -1;
	function R(e) {
		return { current: e };
	}
	function ve(e) {
		0 > _e || (e.current = ge[_e], ge[_e] = null, _e--);
	}
	function ye(e, t) {
		_e++, ge[_e] = e.current, e.current = t;
	}
	var be = R(null), xe = R(null), Se = R(null), Ce = R(null);
	function we(e, t) {
		switch (ye(Se, t), ye(xe, e), ye(be, null), t.nodeType) {
			case 9:
			case 11:
				e = (e = t.documentElement) && (e = e.namespaceURI) ? up(e) : 0;
				break;
			default: if (e = t.tagName, t = t.namespaceURI) t = up(t), e = dp(t, e);
			else switch (e) {
				case "svg":
					e = 1;
					break;
				case "math":
					e = 2;
					break;
				default: e = 0;
			}
		}
		ve(be), ye(be, e);
	}
	function Te() {
		ve(be), ve(xe), ve(Se);
	}
	function Ee(e) {
		var t = e.memoizedState;
		t !== null && (sh._currentValue = t.memoizedState, ye(Ce, e)), t = be.current;
		var n = dp(t, e.type);
		t !== n && (ye(xe, e), ye(be, n));
	}
	function De(e) {
		xe.current === e && (ve(be), ve(xe)), Ce.current === e && (ve(Ce), sh._currentValue = he);
	}
	var Oe, ke;
	function Ae(e) {
		if (Oe === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			Oe = t && t[1] || "", ke = -1 < e.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < e.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + Oe + e + ke;
	}
	var je = !1;
	function Me(e, t) {
		if (!e || je) return "";
		je = !0;
		var n = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var r = { DetermineComponentFrameRoot: function() {
				try {
					if (t) {
						var n = function() {
							throw Error();
						};
						if (Object.defineProperty(n.prototype, "props", { set: function() {
							throw Error();
						} }), typeof Reflect == "object" && Reflect.construct) {
							try {
								Reflect.construct(n, []);
							} catch (e) {
								var r = e;
							}
							Reflect.construct(e, [], n);
						} else {
							try {
								n.call();
							} catch (e) {
								r = e;
							}
							n = !1;
							try {
								var i = Object.getOwnPropertyDescriptor(e.prototype, "props");
								Object.defineProperty(e.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								}), n = !0, new e();
							} finally {
								n && (i === void 0 ? delete e.prototype.props : Object.defineProperty(e.prototype, "props", i));
							}
						}
					} else {
						try {
							throw Error();
						} catch (e) {
							r = e;
						}
						(n = e()) && typeof n.catch == "function" && n.catch(function() {});
					}
				} catch (e) {
					if (e && r && typeof e.stack == "string") return [e.stack, r.stack];
				}
				return [null, null];
			} };
			r.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var i = Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot, "name");
			i && i.configurable && Object.defineProperty(r.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var a = r.DetermineComponentFrameRoot(), o = a[0], s = a[1];
			if (o && s) {
				var c = o.split("\n"), l = s.split("\n");
				for (i = r = 0; r < c.length && !c[r].includes("DetermineComponentFrameRoot");) r++;
				for (; i < l.length && !l[i].includes("DetermineComponentFrameRoot");) i++;
				if (r === c.length || i === l.length) for (r = c.length - 1, i = l.length - 1; 1 <= r && 0 <= i && c[r] !== l[i];) i--;
				for (; 1 <= r && 0 <= i; r--, i--) if (c[r] !== l[i]) {
					if (r !== 1 || i !== 1) do
						if (r--, i--, 0 > i || c[r] !== l[i]) {
							var u = "\n" + c[r].replace(" at new ", " at ");
							return e.displayName && u.includes("<anonymous>") && (u = u.replace("<anonymous>", e.displayName)), u;
						}
					while (1 <= r && 0 <= i);
					break;
				}
			}
		} finally {
			je = !1, Error.prepareStackTrace = n;
		}
		return (n = e ? e.displayName || e.name : "") ? Ae(n) : "";
	}
	function Ne(e, t) {
		switch (e.tag) {
			case 26:
			case 27:
			case 5: return Ae(e.type);
			case 16: return Ae("Lazy");
			case 13: return e.child !== t && t !== null ? Ae("Suspense Fallback") : Ae("Suspense");
			case 19: return Ae("SuspenseList");
			case 0:
			case 15: return Me(e.type, !1);
			case 11: return Me(e.type.render, !1);
			case 1: return Me(e.type, !0);
			case 31: return Ae("Activity");
			case 30: return Ae("ViewTransition");
			default: return "";
		}
	}
	function Pe(e) {
		try {
			var t = "", n = null;
			do
				t += Ne(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var Fe = Object.prototype.hasOwnProperty, Ie = t.unstable_scheduleCallback, Le = t.unstable_cancelCallback, Re = t.unstable_shouldYield, ze = t.unstable_requestPaint, Be = t.unstable_now, Ve = t.unstable_getCurrentPriorityLevel, He = t.unstable_ImmediatePriority, Ue = t.unstable_UserBlockingPriority, We = t.unstable_NormalPriority, Ge = t.unstable_LowPriority, Ke = t.unstable_IdlePriority, qe = t.log, Je = t.unstable_setDisableYieldValue, Ye = null, Xe = null;
	function Ze(e) {
		if (typeof qe == "function" && Je(e), Xe && typeof Xe.setStrictMode == "function") try {
			Xe.setStrictMode(Ye, e);
		} catch {}
	}
	var Qe = Math.clz32 ? Math.clz32 : tt, $e = Math.log, et = Math.LN2;
	function tt(e) {
		return e >>>= 0, e === 0 ? 32 : 31 - ($e(e) / et | 0) | 0;
	}
	var nt = 256, rt = 262144, it = 4194304;
	function at(e) {
		var t = e & 42;
		if (t !== 0) return t;
		switch (e & -e) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64: return 64;
			case 128: return 128;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072: return e & -e;
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return e & 3932160;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return e & 62914560;
			case 67108864: return 67108864;
			case 0x8000000: return 0x8000000;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 0x40000000: return 0;
			default: return e;
		}
	}
	function ot(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 0x7ffffff;
		return s === 0 ? (s = r & ~a, s === 0 ? o === 0 ? n || (n = r & ~e, n !== 0 && (i = at(n))) : i = at(o) : i = at(s)) : (r = s & ~a, r === 0 ? (o &= s, o === 0 ? n || (n = s & ~e, n !== 0 && (i = at(n))) : i = at(o)) : i = at(r)), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function st(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function ct(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - Qe(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function lt(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 4:
			case 8:
			case 64: return t + 250;
			case 16:
			case 32:
			case 128:
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return t + 5e3;
			default: return -1;
		}
	}
	function ut() {
		var e = it;
		return it <<= 1, !(it & 62914560) && (it = 4194304), e;
	}
	function dt(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function ft(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function pt(e, t, n, r, i, a) {
		var o = e.pendingLanes;
		e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
		var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
		for (n = o & ~n; 0 < n;) {
			var u = 31 - Qe(n), d = 1 << u;
			s[u] = 0, c[u] = -1;
			var f = l[u];
			if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
				var p = f[u];
				p !== null && (p.lane &= -536870913);
			}
			n &= ~d;
		}
		r !== 0 && mt(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
	}
	function mt(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - Qe(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 0x40000000 | n & 261930;
	}
	function ht(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - Qe(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function gt(e, t) {
		var n = t & -t;
		return n = n & 42 ? 1 : _t(n), (n & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function _t(e) {
		switch (e) {
			case 2:
				e = 1;
				break;
			case 8:
				e = 4;
				break;
			case 32:
				e = 16;
				break;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152:
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432:
				e = 128;
				break;
			case 268435456:
				e = 0x8000000;
				break;
			default: e = 0;
		}
		return e;
	}
	function vt(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 0x7ffffff ? 32 : 268435456 : 8 : 2;
	}
	function yt() {
		var e = me.p;
		return e === 0 ? (e = window.event, e === void 0 ? 32 : Ch(e.type)) : e;
	}
	function bt(e, t) {
		var n = me.p;
		try {
			return me.p = e, t();
		} finally {
			me.p = n;
		}
	}
	var xt = Math.random().toString(36).slice(2), St = "__reactFiber$" + xt, Ct = "__reactProps$" + xt, wt = "__reactContainer$" + xt, Tt = "__reactEvents$" + xt, Et = "__reactListeners$" + xt, Dt = "__reactHandles$" + xt, Ot = "__reactResources$" + xt, kt = "__reactMarker$" + xt, At = "__reactLoad$" + xt;
	function jt(e) {
		delete e[St], delete e[Ct], delete e[Et], delete e[Dt];
	}
	function Mt(e) {
		var t;
		if (t = e[St]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[wt] || n[St]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = fm(e); e !== null;) {
					if (n = e[St]) return n;
					e = fm(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function Nt(e) {
		if (e = e[St] || e[wt]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function Pt(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function Ft(e) {
		var t = e[Ot];
		return t ||= e[Ot] = {
			hoistableStyles: new Map(),
			hoistableScripts: new Map()
		};
	}
	function It(e) {
		e[kt] = !0;
	}
	function Lt(e) {
		e[At] = void 0;
	}
	var Rt = new Set(), zt = {};
	function Bt(e, t) {
		Vt(e, t), Vt(e + "Capture", t);
	}
	function Vt(e, t) {
		for (zt[e] = t, e = 0; e < t.length; e++) Rt.add(t[e]);
	}
	var Ht = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), Ut = {}, Wt = {};
	function Gt(e) {
		return Fe.call(Wt, e) ? !0 : Fe.call(Ut, e) ? !1 : Ht.test(e) ? Wt[e] = !0 : (Ut[e] = !0, !1);
	}
	var Kt = !1;
	function qt() {
		var e = Kt;
		return Kt = !1, e;
	}
	function Jt(e, t, n) {
		if (Gt(t)) {
			if (n === null) e.removeAttribute(t);
			else {
				switch (typeof n) {
					case "undefined":
					case "function":
					case "symbol":
						e.removeAttribute(t);
						return;
					case "boolean":
						var r = t.toLowerCase().slice(0, 5);
						if (r !== "data-" && r !== "aria-") {
							e.removeAttribute(t);
							return;
						}
				}
				e.setAttribute(t, n);
			}
		}
	}
	function Yt(e, t, n) {
		if (n === null) e.removeAttribute(t);
		else {
			switch (typeof n) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(t);
					return;
			}
			e.setAttribute(t, n);
		}
	}
	function Xt(e, t, n, r) {
		if (r === null) e.removeAttribute(n);
		else {
			switch (typeof r) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(n);
					return;
			}
			e.setAttributeNS(t, n, r);
		}
	}
	function Zt(e) {
		switch (typeof e) {
			case "bigint":
			case "boolean":
			case "number":
			case "string":
			case "undefined":
			case "object": return e;
			default: return "";
		}
	}
	function Qt(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function $t(e, t, n) {
		var r = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
		if (!e.hasOwnProperty(t) && r !== void 0 && typeof r.get == "function" && typeof r.set == "function") {
			var i = r.get, a = r.set;
			return Object.defineProperty(e, t, {
				configurable: !0,
				get: function() {
					return i.call(this);
				},
				set: function(e) {
					n = "" + e, a.call(this, e);
				}
			}), Object.defineProperty(e, t, { enumerable: r.enumerable }), {
				getValue: function() {
					return n;
				},
				setValue: function(e) {
					n = "" + e;
				},
				stopTracking: function() {
					e._valueTracker = null, delete e[t];
				}
			};
		}
	}
	function en(e) {
		if (!e._valueTracker) {
			var t = Qt(e) ? "checked" : "value";
			e._valueTracker = $t(e, t, "" + e[t]);
		}
	}
	function tn(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = Qt(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n && (t.setValue(e), !0);
	}
	var nn = /[\n"\\]/g;
	function rn(e) {
		return e.replace(nn, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function an(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + Zt(t)) : e.value !== "" + Zt(t) && (e.value = "" + Zt(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : sn(e, Zt(n)) : o === "number" && e.value == t ? sn(e, Zt(e.value)) : sn(e, Zt(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + Zt(s) : e.removeAttribute("name");
	}
	function on(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				en(e);
				return;
			}
			n = n == null ? "" : "" + Zt(n), t = t == null ? n : "" + Zt(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r ??= i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), en(e);
	}
	function sn(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function cn(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + Zt(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function ln(e, t, n) {
		t != null && (t = "" + Zt(t), t !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + Zt(n);
	}
	function un(e, t, n, r) {
		if (t == null) {
			if (r != null) {
				if (n != null) throw Error(i(92));
				if (pe(r)) {
					if (1 < r.length) throw Error(i(93));
					r = r[0];
				}
				n = r;
			}
			n ??= "", t = n;
		}
		n = Zt(t), e.defaultValue = n, r = e.textContent, r === n && r !== "" && r !== null && (e.value = r), en(e);
	}
	function dn(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var fn = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function pn(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || fn.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function mn(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", Kt = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (pn(e, a, r), Kt = !0);
		} else for (var o in t) t.hasOwnProperty(o) && pn(e, o, t[o]);
	}
	function hn(e) {
		if (e.indexOf("-") === -1) return !1;
		switch (e) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var gn = new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]), _n = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function vn(e) {
		return _n.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function yn() {}
	var bn = null;
	function xn(e) {
		return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var Sn = null, Cn = null;
	function wn(e) {
		var t = Nt(e);
		if (t && (e = t.stateNode)) {
			var n = e[Ct] || null;
			switch (e = t.stateNode, t.type) {
				case "input":
					if (an(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + rn("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[Ct] || null;
								if (!a) throw Error(i(90));
								an(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) r = n[t], r.form === e.form && tn(r);
					}
					break;
				case "textarea":
					ln(e, n.value, n.defaultValue);
					break;
				case "select": t = n.value, t != null && cn(e, !!n.multiple, t, !1);
			}
		}
	}
	var Tn = !1;
	function En(e, t, n) {
		if (Tn) return e(t, n);
		Tn = !0;
		try {
			return e(t);
		} finally {
			if (Tn = !1, (Sn !== null || Cn !== null) && (Id(), Sn && (t = Sn, e = Cn, Cn = Sn = null, wn(t), e))) for (t = 0; t < e.length; t++) wn(e[t]);
		}
	}
	function Dn(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[Ct] || null;
		if (r === null) return null;
		switch (n = r[t], t) {
			case "onClick":
			case "onClickCapture":
			case "onDoubleClick":
			case "onDoubleClickCapture":
			case "onMouseDown":
			case "onMouseDownCapture":
			case "onMouseMove":
			case "onMouseMoveCapture":
			case "onMouseUp":
			case "onMouseUpCapture":
			case "onMouseEnter":
				(r = !r.disabled) || (e = e.type, r = e !== "button" && e !== "input" && e !== "select" && e !== "textarea"), e = !r;
				break;
			default: e = !1;
		}
		if (e) return null;
		if (n && typeof n != "function") throw Error(i(231, t, typeof n));
		return n;
	}
	var On = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, kn = !1;
	if (On) try {
		var An = {};
		Object.defineProperty(An, "passive", { get: function() {
			kn = !0;
		} }), window.addEventListener("test", An, An), window.removeEventListener("test", An, An);
	} catch {
		kn = !1;
	}
	var jn = null, Mn = null, Nn = null;
	function Pn() {
		if (Nn) return Nn;
		var e, t = Mn, n = t.length, r, i = "value" in jn ? jn.value : jn.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return Nn = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function Fn(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function In() {
		return !0;
	}
	function Ln() {
		return !1;
	}
	function Rn(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? In : Ln, this.isPropagationStopped = Ln, this;
		}
		return D(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = In);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = In);
			},
			persist: function() {},
			isPersistent: In
		}), t;
	}
	var zn = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, Bn = Rn(zn), Vn = D({}, zn, {
		view: 0,
		detail: 0
	}), Hn = Rn(Vn), Un, Wn, Gn, Kn = D({}, Vn, {
		screenX: 0,
		screenY: 0,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		getModifierState: rr,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== Gn && (Gn && e.type === "mousemove" ? (Un = e.screenX - Gn.screenX, Wn = e.screenY - Gn.screenY) : Wn = Un = 0, Gn = e), Un);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : Wn;
		}
	}), qn = Rn(Kn), Jn = Rn(D({}, Kn, { dataTransfer: 0 })), Yn = Rn(D({}, Vn, { relatedTarget: 0 })), Xn = Rn(D({}, zn, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), Zn = Rn(D({}, zn, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), Qn = Rn(D({}, zn, { data: 0 })), $n = {
		Esc: "Escape",
		Spacebar: " ",
		Left: "ArrowLeft",
		Up: "ArrowUp",
		Right: "ArrowRight",
		Down: "ArrowDown",
		Del: "Delete",
		Win: "OS",
		Menu: "ContextMenu",
		Apps: "ContextMenu",
		Scroll: "ScrollLock",
		MozPrintableKey: "Unidentified"
	}, er = {
		8: "Backspace",
		9: "Tab",
		12: "Clear",
		13: "Enter",
		16: "Shift",
		17: "Control",
		18: "Alt",
		19: "Pause",
		20: "CapsLock",
		27: "Escape",
		32: " ",
		33: "PageUp",
		34: "PageDown",
		35: "End",
		36: "Home",
		37: "ArrowLeft",
		38: "ArrowUp",
		39: "ArrowRight",
		40: "ArrowDown",
		45: "Insert",
		46: "Delete",
		112: "F1",
		113: "F2",
		114: "F3",
		115: "F4",
		116: "F5",
		117: "F6",
		118: "F7",
		119: "F8",
		120: "F9",
		121: "F10",
		122: "F11",
		123: "F12",
		144: "NumLock",
		145: "ScrollLock",
		224: "Meta"
	}, tr = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function nr(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = tr[e]) ? !!t[e] : !1;
	}
	function rr() {
		return nr;
	}
	var ir = Rn(D({}, Vn, {
		key: function(e) {
			if (e.key) {
				var t = $n[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = Fn(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? er[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: rr,
		charCode: function(e) {
			return e.type === "keypress" ? Fn(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? Fn(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), ar = Rn(D({}, Kn, {
		pointerId: 0,
		width: 0,
		height: 0,
		pressure: 0,
		tangentialPressure: 0,
		tiltX: 0,
		tiltY: 0,
		twist: 0,
		pointerType: 0,
		isPrimary: 0
	})), or = Rn(D({}, zn, { submitter: 0 })), sr = Rn(D({}, Vn, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: rr
	})), cr = Rn(D({}, zn, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), lr = Rn(D({}, Kn, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), ur = Rn(D({}, zn, {
		newState: 0,
		oldState: 0,
		source: 0
	})), z = [
		9,
		13,
		27,
		32
	], dr = On && "CompositionEvent" in window, fr = null;
	On && "documentMode" in document && (fr = document.documentMode);
	var pr = On && "TextEvent" in window && !fr, mr = On && (!dr || fr && 8 < fr && 11 >= fr), hr = " ", gr = !1;
	function _r(e, t) {
		switch (e) {
			case "keyup": return z.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function vr(e) {
		return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
	}
	var B = !1;
	function yr(e, t) {
		switch (e) {
			case "compositionend": return vr(t);
			case "keypress": return t.which === 32 ? (gr = !0, hr) : null;
			case "textInput": return e = t.data, e === hr && gr ? null : e;
			default: return null;
		}
	}
	function br(e, t) {
		if (B) return e === "compositionend" || !dr && _r(e, t) ? (e = Pn(), Nn = Mn = jn = null, B = !1, e) : null;
		switch (e) {
			case "paste": return null;
			case "keypress":
				if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
					if (t.char && 1 < t.char.length) return t.char;
					if (t.which) return String.fromCharCode(t.which);
				}
				return null;
			case "compositionend": return mr && t.locale !== "ko" ? null : t.data;
			default: return null;
		}
	}
	var xr = {
		color: !0,
		date: !0,
		datetime: !0,
		"datetime-local": !0,
		email: !0,
		month: !0,
		number: !0,
		password: !0,
		range: !0,
		search: !0,
		tel: !0,
		text: !0,
		time: !0,
		url: !0,
		week: !0
	};
	function Sr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!xr[e.type] : t === "textarea";
	}
	function Cr(e, t, n, r) {
		Sn ? Cn ? Cn.push(r) : Cn = [r] : Sn = r, t = qf(t, "onChange"), 0 < t.length && (n = new Bn("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var wr = null, Tr = null;
	function Er(e) {
		zf(e, 0);
	}
	function Dr(e) {
		if (tn(Pt(e))) return e;
	}
	function Or(e, t) {
		if (e === "change") return t;
	}
	var kr = !1;
	if (On) {
		var Ar;
		if (On) {
			var jr = "oninput" in document;
			if (!jr) {
				var Mr = document.createElement("div");
				Mr.setAttribute("oninput", "return;"), jr = typeof Mr.oninput == "function";
			}
			Ar = jr;
		} else Ar = !1;
		kr = Ar && (!document.documentMode || 9 < document.documentMode);
	}
	function Nr() {
		wr && (wr.detachEvent("onpropertychange", Pr), Tr = wr = null);
	}
	function Pr(e) {
		if (e.propertyName === "value" && Dr(Tr)) {
			var t = [];
			Cr(t, Tr, e, xn(e)), En(Er, t);
		}
	}
	function Fr(e, t, n) {
		e === "focusin" ? (Nr(), wr = t, Tr = n, wr.attachEvent("onpropertychange", Pr)) : e === "focusout" && Nr();
	}
	function Ir(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return Dr(Tr);
	}
	function Lr(e, t) {
		if (e === "click") return Dr(t);
	}
	function Rr(e, t) {
		if (e === "input" || e === "change") return Dr(t);
	}
	function V(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}
	var zr = typeof Object.is == "function" ? Object.is : V;
	function Br(e, t) {
		if (zr(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!Fe.call(t, i) || !zr(e[i], t[i])) return !1;
		}
		return !0;
	}
	function Vr(e) {
		if (e ||= typeof document < "u" ? document : void 0, e === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function Hr(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function Ur(e, t) {
		var n = Hr(e);
		e = 0;
		for (var r; n;) {
			if (n.nodeType === 3) {
				if (r = e + n.textContent.length, e <= t && r >= t) return {
					node: n,
					offset: t - e
				};
				e = r;
			}
			e: {
				for (; n;) {
					if (n.nextSibling) {
						n = n.nextSibling;
						break e;
					}
					n = n.parentNode;
				}
				n = void 0;
			}
			n = Hr(n);
		}
	}
	function Wr(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Wr(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function Gr(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = Vr(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = Vr(e.document);
		}
		return t;
	}
	function Kr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var qr = On && "documentMode" in document && 11 >= document.documentMode, Jr = null, Yr = null, Xr = null, Zr = !1;
	function Qr(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		Zr || Jr == null || Jr !== Vr(r) || (r = Jr, "selectionStart" in r && Kr(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), Xr && Br(Xr, r) || (Xr = r, r = qf(Yr, "onSelect"), 0 < r.length && (t = new Bn("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = Jr)));
	}
	function $r(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var ei = {
		animationend: $r("Animation", "AnimationEnd"),
		animationiteration: $r("Animation", "AnimationIteration"),
		animationstart: $r("Animation", "AnimationStart"),
		transitionrun: $r("Transition", "TransitionRun"),
		transitionstart: $r("Transition", "TransitionStart"),
		transitioncancel: $r("Transition", "TransitionCancel"),
		transitionend: $r("Transition", "TransitionEnd")
	}, ti = {}, ni = {};
	On && (ni = document.createElement("div").style, "AnimationEvent" in window || (delete ei.animationend.animation, delete ei.animationiteration.animation, delete ei.animationstart.animation), "TransitionEvent" in window || delete ei.transitionend.transition);
	function ri(e) {
		if (ti[e]) return ti[e];
		if (!ei[e]) return e;
		var t = ei[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in ni) return ti[e] = t[n];
		return e;
	}
	var ii = ri("animationend"), ai = ri("animationiteration"), oi = ri("animationstart"), si = ri("transitionrun"), ci = ri("transitionstart"), li = ri("transitioncancel"), ui = ri("transitionend"), di = new Map(), fi = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	fi.push("scrollEnd");
	function pi(e, t) {
		di.set(e, t), Bt(t, [e]);
	}
	var mi = 0;
	function hi(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = vd.identifierPrefix;
		var n = mi++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function gi(e) {
		if (e == null || typeof e == "string") return e;
		var t = null, n = Ed;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = e[n[r]];
			if (i != null) {
				if (i === "none") return "none";
				t = t == null ? i : t + (" " + i);
			}
		}
		return t ?? e.default;
	}
	function _i(e, t) {
		return e = gi(e), t = gi(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var vi = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	}, H = [], yi = 0, bi = 0;
	function U() {
		for (var e = yi, t = bi = yi = 0; t < e;) {
			var n = H[t];
			H[t++] = null;
			var r = H[t];
			H[t++] = null;
			var i = H[t];
			H[t++] = null;
			var a = H[t];
			if (H[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && wi(n, i, a);
		}
	}
	function xi(e, t, n, r) {
		H[yi++] = e, H[yi++] = t, H[yi++] = n, H[yi++] = r, bi |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r);
	}
	function Si(e, t, n, r) {
		return xi(e, t, n, r), Ti(e);
	}
	function Ci(e, t) {
		return xi(e, null, null, t), Ti(e);
	}
	function wi(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, r = a.alternate, r !== null && (r.childLanes |= n), a.tag === 22 && (e = a.stateNode, e === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - Qe(n), e = a.hiddenUpdates, r = e[i], r === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function Ti(e) {
		if (50 < Dd) throw Dd = 0, Od = null, Error(i(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var Ei = {};
	function Di(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function Oi(e, t, n, r) {
		return new Di(e, t, n, r);
	}
	function ki(e) {
		return e = e.prototype, !(!e || !e.isReactComponent);
	}
	function Ai(e, t) {
		var n = e.alternate;
		return n === null ? (n = Oi(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 0x47f00000, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function ji(e, t) {
		e.flags &= 0x47f00002;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function Mi(e, t, n, r, a, o) {
		var s = 0;
		if (r = e, typeof r == "function") ki(r) && (s = 1);
		else if (typeof r == "string") s = qm(e, n, be.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else e: switch (r) {
			case ae: return e = Oi(31, n, t, a), e.elementType = ae, e.lanes = o, e;
			case j: return Ni(n.children, a, o, t);
			case M:
				s = 8, a |= 24;
				break;
			case N: return e = Oi(12, n, t, a | 2), e.elementType = N, e.lanes = o, e;
			case te: return e = Oi(13, n, t, a), e.elementType = te, e.lanes = o, e;
			case ne: return e = Oi(19, n, t, a), e.elementType = ne, e.lanes = o, e;
			case oe:
			case ce: return e = a | 32, e = Oi(30, n, t, e), e.elementType = ce, e.lanes = o, e.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, e;
			default:
				if (typeof r == "object" && r) switch (r.$$typeof) {
					case P:
						s = 10;
						break e;
					case ee:
						s = 9;
						break e;
					case F:
						s = 11;
						break e;
					case re:
						s = 14;
						break e;
					case ie:
						s = 16, r = null;
						break e;
				}
				s = 29, n = Error(i(130, e === null ? "null" : typeof e, "")), r = null;
		}
		return t = Oi(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function Ni(e, t, n, r) {
		return e = Oi(7, e, r, t), e.lanes = n, e;
	}
	function Pi(e, t, n) {
		return e = Oi(6, e, null, t), e.lanes = n, e;
	}
	function Fi(e) {
		var t = Oi(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function Ii(e, t, n) {
		return t = Oi(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var Li = new WeakMap();
	function Ri(e, t) {
		if (typeof e == "object" && e) {
			var n = Li.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: Pe(t)
			}, Li.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: Pe(t)
		};
	}
	var zi = [], Bi = 0, Vi = null, Hi = 0, Ui = [], Wi = 0, Gi = null, Ki = 1, qi = "";
	function Ji(e, t) {
		zi[Bi++] = Hi, zi[Bi++] = Vi, Vi = e, Hi = t;
	}
	function Yi(e, t, n) {
		Ui[Wi++] = Ki, Ui[Wi++] = qi, Ui[Wi++] = Gi, Gi = e;
		var r = Ki;
		e = qi;
		var i = 32 - Qe(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - Qe(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, Ki = 1 << 32 - Qe(t) + i | n << i | r, qi = a + e;
		} else Ki = 1 << a | n << i | r, qi = e;
	}
	function Xi(e) {
		e.return !== null && (Ji(e, 1), Yi(e, 1, 0));
	}
	function Zi(e) {
		for (; e === Vi;) Vi = zi[--Bi], zi[Bi] = null, Hi = zi[--Bi], zi[Bi] = null;
		for (; e === Gi;) Gi = Ui[--Wi], Ui[Wi] = null, qi = Ui[--Wi], Ui[Wi] = null, Ki = Ui[--Wi], Ui[Wi] = null;
	}
	function Qi(e, t) {
		Ui[Wi++] = Ki, Ui[Wi++] = qi, Ui[Wi++] = Gi, Ki = t.id, qi = t.overflow, Gi = e;
	}
	var $i = null, ea = null, W = !1, ta = null, na = !1, ra = Error(i(519));
	function ia(e) {
		throw ua(Ri(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), ra;
	}
	function aa(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[St] = e, t[Ct] = r, n) {
			case "dialog":
				Bf("cancel", t), Bf("close", t);
				break;
			case "iframe":
			case "object":
			case "embed":
				Bf("load", t);
				break;
			case "video":
			case "audio":
				for (n = 0; n < Lf.length; n++) Bf(Lf[n], t);
				break;
			case "source":
				Bf("error", t);
				break;
			case "img":
			case "image":
			case "link":
				Bf("error", t), Bf("load", t);
				break;
			case "details":
				Bf("toggle", t);
				break;
			case "input":
				Bf("invalid", t), on(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				Bf("invalid", t);
				break;
			case "textarea": Bf("invalid", t), un(t, r.value, r.defaultValue, r.children);
		}
		n = r.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || $f(t.textContent, n) ? (r.popover != null && (Bf("beforetoggle", t), Bf("toggle", t)), r.onScroll != null && Bf("scroll", t), r.onScrollEnd != null && Bf("scrollend", t), r.onClick != null && (t.onclick = yn), t = !0) : t = !1, t || ia(e, !0);
	}
	function oa(e) {
		for ($i = e.return; $i;) switch ($i.tag) {
			case 5:
			case 31:
			case 13:
				na = !1;
				return;
			case 27:
			case 3:
				na = !0;
				return;
			default: $i = $i.return;
		}
	}
	function sa(e) {
		if (e !== $i) return !1;
		if (!W) return oa(e), W = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || pp(e.type, e.memoizedProps)), n = !n), n && ea && ia(e), oa(e), t === 13) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			ea = dm(e);
		} else if (t === 31) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			ea = dm(e);
		} else t === 27 ? (t = ea, Sp(e.type) ? (e = um, um = null, ea = e) : ea = t) : ea = $i ? lm(e.stateNode.nextSibling) : null;
		return !0;
	}
	function ca() {
		ea = $i = null, W = !1;
	}
	function la() {
		var e = ta;
		return e !== null && (ud === null ? ud = e : ud.push.apply(ud, e), ta = null), e;
	}
	function ua(e) {
		ta === null ? ta = [e] : ta.push(e);
	}
	var da = R(null), fa = null, pa = null;
	function ma(e, t, n) {
		ye(da, t._currentValue), t._currentValue = n;
	}
	function ha(e) {
		e._currentValue = da.current, ve(da);
	}
	function ga(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function _a(e, t, n, r) {
		var a = e.child;
		for (a !== null && (a.return = e); a !== null;) {
			var o = a.dependencies;
			if (o !== null) {
				var s = a.child;
				o = o.firstContext;
				e: for (; o !== null;) {
					var c = o;
					o = a;
					for (var l = 0; l < t.length; l++) if (c.context === t[l]) {
						o.lanes |= n, c = o.alternate, c !== null && (c.lanes |= n), ga(o.return, n, e), r || (s = null);
						break e;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if (s = a.return, s === null) throw Error(i(341));
				s.lanes |= n, o = s.alternate, o !== null && (o.lanes |= n), ga(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, s = a.alternate, s !== null && (s.lanes |= n), ga(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
			if (s !== null) s.return = a;
			else for (s = a; s !== null;) {
				if (s === e) {
					s = null;
					break;
				}
				if (a = s.sibling, a !== null) {
					a.return = s.return, s = a;
					break;
				}
				s = s.return;
			}
			a = s;
		}
	}
	function va(e, t, n, r) {
		e = null;
		for (var a = t, o = !1; a !== null;) {
			if (!o) {
				if (a.flags & 524288) o = !0;
				else if (a.flags & 262144) break;
			}
			if (a.tag === 10) {
				var s = a.alternate;
				if (s === null) throw Error(i(387));
				if (s = s.memoizedProps, s !== null) {
					var c = a.type;
					zr(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (a === Ce.current) {
				if (s = a.alternate, s === null) throw Error(i(387));
				s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [sh] : e.push(sh));
			}
			a = a.return;
		}
		return e !== null && _a(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function G(e) {
		for (e = e.firstContext; e !== null;) {
			if (!zr(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function ya(e) {
		fa = e, pa = null, e = e.dependencies, e !== null && (e.firstContext = null);
	}
	function ba(e) {
		return Sa(fa, e);
	}
	function xa(e, t) {
		return fa === null && ya(e), Sa(e, t);
	}
	function Sa(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, pa === null) {
			if (e === null) throw Error(i(308));
			pa = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else pa = pa.next = t;
		return n;
	}
	var Ca = typeof AbortController < "u" ? AbortController : function() {
		var e = [], t = this.signal = {
			aborted: !1,
			addEventListener: function(t, n) {
				e.push(n);
			}
		};
		this.abort = function() {
			t.aborted = !0, e.forEach(function(e) {
				return e();
			});
		};
	}, wa = t.unstable_scheduleCallback, Ta = t.unstable_NormalPriority, Ea = {
		$$typeof: P,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function Da() {
		return {
			controller: new Ca(),
			data: new Map(),
			refCount: 0
		};
	}
	function Oa(e) {
		e.refCount--, e.refCount === 0 && wa(Ta, function() {
			e.controller.abort();
		});
	}
	function ka(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Aa = null;
	function ja(e) {
		var t = e.transitionTypes;
		return e.transitionTypes = null, t;
	}
	var Ma = null, Na = 0, Pa = 0, Fa = null;
	function Ia(e, t) {
		if (Ma === null) {
			var n = Ma = [];
			Na = 0, Pa = Mf(), Fa = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return Na++, t.then(La, La), t;
	}
	function La() {
		if (--Na === 0 && (Aa = null, Ma !== null)) {
			Fa !== null && (Fa.status = "fulfilled");
			var e = Ma;
			Ma = null, Pa = 0, Fa = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function Ra(e, t) {
		var n = [], r = {
			status: "pending",
			value: null,
			reason: null,
			then: function(e) {
				n.push(e);
			}
		};
		return e.then(function() {
			r.status = "fulfilled", r.value = t;
			for (var e = 0; e < n.length; e++) (0, n[e])(t);
		}, function(e) {
			for (r.status = "rejected", r.reason = e, e = 0; e < n.length; e++) (0, n[e])(void 0);
		}), r;
	}
	var za = L.S;
	L.S = function(e, t) {
		if (pd = Be(), typeof t == "object" && t && typeof t.then == "function" && Ia(e, t), Aa !== null) for (var n = vf; n !== null;) ka(n, Aa), n = n.next;
		if (n = e.types, n !== null) {
			for (var r = vf; r !== null;) ka(r, n), r = r.next;
			if (Pa !== 0) {
				r = Aa, r === null && (r = Aa = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		za !== null && za(e, t);
	};
	var Ba = R(null);
	function Va() {
		var e = Ba.current;
		return e === null ? Yu.pooledCache : e;
	}
	function Ha(e, t) {
		t === null ? ye(Ba, Ba.current) : ye(Ba, t.pool);
	}
	function Ua() {
		var e = Va();
		return e === null ? null : {
			parent: Ea._currentValue,
			pool: e
		};
	}
	var Wa = Error(i(460)), Ga = Error(i(474)), Ka = Error(i(542)), qa = { then: function() {} };
	function Ja(e) {
		return e = e.status, e === "fulfilled" || e === "rejected";
	}
	function Ya(e, t, n) {
		switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(yn, yn), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, $a(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(yn, yn);
				else {
					if (e = Yu, e !== null && 100 < e.shellSuspendCounter) throw Error(i(482));
					e = t, e.status = "pending", e.then(function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "fulfilled", n.value = e;
						}
					}, function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "rejected", n.reason = e;
						}
					});
				}
				switch (t.status) {
					case "fulfilled": return t.value;
					case "rejected": throw e = t.reason, $a(e), e;
				}
				throw Za = t, Wa;
		}
	}
	function Xa(e) {
		try {
			return (0, e._init)(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (Za = e, Wa) : e;
		}
	}
	var Za = null;
	function Qa() {
		if (Za === null) throw Error(i(459));
		var e = Za;
		return Za = null, e;
	}
	function $a(e) {
		if (e === Wa || e === Ka) throw Error(i(483));
	}
	var eo = null, to = 0;
	function no(e) {
		var t = to;
		return to += 1, eo === null && (eo = []), Ya(eo, e, t);
	}
	function ro(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function io(e, t) {
		throw t.$$typeof === O ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function ao(e) {
		function t(t, n) {
			if (e) {
				var r = t.deletions;
				r === null ? (t.deletions = [n], t.flags |= 16) : r.push(n);
			}
		}
		function n(n, r) {
			if (!e) return null;
			for (; r !== null;) t(n, r), r = r.sibling;
			return null;
		}
		function r(e) {
			for (var t = new Map(); e !== null;) e.key === null ? t.set(e.index, e) : t.set(e.key, e), e = e.sibling;
			return t;
		}
		function a(e, t) {
			return e = Ai(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate, r === null ? (t.flags |= 0x8000002, n) : (r = r.index, r < n ? (t.flags |= 2, n) : r)) : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 0x8000002), t;
		}
		function c(e, t, n, r) {
			return t === null || t.tag !== 6 ? (t = Pi(n, e.mode, r), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === j ? (e = d(e, t, n.props.children, r, n.key), ro(e, n), e) : t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === ie && Xa(i) === t.type) ? (t = a(t, n.props), ro(t, n), t.return = e, t) : (t = Mi(n.type, n.key, n.props, null, e.mode, r), ro(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = Ii(n, e.mode, r), t.return = e, t) : (t = a(t, n.children || []), t.return = e, t);
		}
		function d(e, t, n, r, i) {
			return t === null || t.tag !== 7 ? (t = Ni(n, e.mode, r, i), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = Pi("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case k: return n = Mi(t.type, t.key, t.props, null, e.mode, n), ro(n, t), n.return = e, n;
					case A: return t = Ii(t, e.mode, n), t.return = e, t;
					case ie: return t = Xa(t), f(e, t, n);
				}
				if (pe(t) || I(t)) return t = Ni(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, no(t), n);
				if (t.$$typeof === P) return f(e, xa(e, t), n);
				io(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number" || typeof n == "bigint") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case k: return n.key === i ? l(e, t, n, r) : null;
					case A: return n.key === i ? u(e, t, n, r) : null;
					case ie: return n = Xa(n), p(e, t, n, r);
				}
				if (pe(n) || I(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, no(n), r);
				if (n.$$typeof === P) return p(e, t, xa(e, n), r);
				io(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case k: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case A: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case ie: return r = Xa(r), m(e, t, n, r, i);
				}
				if (pe(r) || I(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, no(r), i);
				if (r.$$typeof === P) return m(e, t, n, xa(t, r), i);
				io(t, r);
			}
			return null;
		}
		function h(i, a, s, c) {
			for (var l = null, u = null, d = a, h = a = 0, g = null; d !== null && h < s.length; h++) {
				d.index > h ? (g = d, d = null) : g = d.sibling;
				var _ = p(i, d, s[h], c);
				if (_ === null) {
					d === null && (d = g);
					break;
				}
				e && d && _.alternate === null && t(i, d), a = o(_, a, h), u === null ? l = _ : u.sibling = _, u = _, d = g;
			}
			if (h === s.length) return n(i, d), W && Ji(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) d = f(i, s[h], c), d !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
				return W && Ji(i, h), l;
			}
			for (d = r(d); h < s.length; h++) g = m(d, i, h, s[h], c), g !== null && (e && (_ = g.alternate, _ !== null && d.delete(_.key === null ? h : _.key)), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), W && Ji(i, h), l;
		}
		function g(a, s, c, l) {
			if (c == null) throw Error(i(151));
			for (var u = null, d = null, h = s, g = s = 0, _ = null, v = c.next(); h !== null && !v.done; g++, v = c.next()) {
				h.index > g ? (_ = h, h = null) : _ = h.sibling;
				var y = p(a, h, v.value, l);
				if (y === null) {
					h === null && (h = _);
					break;
				}
				e && h && y.alternate === null && t(a, h), s = o(y, s, g), d === null ? u = y : d.sibling = y, d = y, h = _;
			}
			if (v.done) return n(a, h), W && Ji(a, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) v = f(a, v.value, l), v !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
				return W && Ji(a, g), u;
			}
			for (h = r(h); !v.done; g++, v = c.next()) v = m(h, a, g, v.value, l), v !== null && (e && (_ = v.alternate, _ !== null && h.delete(_.key === null ? g : _.key)), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(a, e);
			}), W && Ji(a, g), u;
		}
		function _(e, r, o, c) {
			if (typeof o == "object" && o && o.type === j && o.key === null && o.props.ref === void 0 && (o = o.props.children), typeof o == "object" && o) {
				switch (o.$$typeof) {
					case k:
						e: {
							for (var l = o.key; r !== null;) {
								if (r.key === l) {
									if (l = o.type, l === j) {
										if (r.tag === 7) {
											n(e, r.sibling), c = a(r, o.props.children), ro(c, o), c.return = e, e = c;
											break e;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === ie && Xa(l) === r.type) {
										n(e, r.sibling), c = a(r, o.props), ro(c, o), c.return = e, e = c;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							o.type === j ? (c = Ni(o.props.children, e.mode, c, o.key), ro(c, o), c.return = e, e = c) : (c = Mi(o.type, o.key, o.props, null, e.mode, c), ro(c, o), c.return = e, e = c);
						}
						return s(e);
					case A:
						e: {
							for (l = o.key; r !== null;) {
								if (r.key === l) {
									if (r.tag === 4 && r.stateNode.containerInfo === o.containerInfo && r.stateNode.implementation === o.implementation) {
										n(e, r.sibling), c = a(r, o.children || []), c.return = e, e = c;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							c = Ii(o, e.mode, c), c.return = e, e = c;
						}
						return s(e);
					case ie: return o = Xa(o), _(e, r, o, c);
				}
				if (pe(o)) return h(e, r, o, c);
				if (I(o)) {
					if (l = I(o), typeof l != "function") throw Error(i(150));
					return o = l.call(o), g(e, r, o, c);
				}
				if (typeof o.then == "function") return _(e, r, no(o), c);
				if (o.$$typeof === P) return _(e, r, xa(e, o), c);
				io(e, o);
			}
			return typeof o == "string" && o !== "" || typeof o == "number" || typeof o == "bigint" ? (o = "" + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = Pi(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				to = 0;
				var i = _(e, t, n, r);
				return eo = null, i;
			} catch (t) {
				if (t === Wa || t === Ka) throw t;
				var a = Oi(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var oo = ao(!0), so = ao(!1), co = !1;
	function lo(e) {
		e.updateQueue = {
			baseState: e.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				lanes: 0,
				hiddenCallbacks: null
			},
			callbacks: null
		};
	}
	function uo(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function fo(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function po(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, Ju & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = Ti(e), wi(e, null, n), t;
		}
		return xi(e, r, t, n), Ti(e);
	}
	function mo(e, t, n) {
		if (t = t.updateQueue, t !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, ht(e, n);
		}
	}
	function ho(e, t) {
		var n = e.updateQueue, r = e.alternate;
		if (r !== null && (r = r.updateQueue, n === r)) {
			var i = null, a = null;
			if (n = n.firstBaseUpdate, n !== null) {
				do {
					var o = {
						lane: n.lane,
						tag: n.tag,
						payload: n.payload,
						callback: null,
						next: null
					};
					a === null ? i = a = o : a = a.next = o, n = n.next;
				} while (n !== null);
				a === null ? i = a = t : a = a.next = t;
			} else i = a = t;
			n = {
				baseState: r.baseState,
				firstBaseUpdate: i,
				lastBaseUpdate: a,
				shared: r.shared,
				callbacks: r.callbacks
			}, e.updateQueue = n;
		} else e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
	}
	var go = !1;
	function _o() {
		if (go) {
			var e = Fa;
			if (e !== null) throw e;
		}
	}
	function vo(e, t, n, r) {
		go = !1;
		var i = e.updateQueue;
		co = !1;
		var a = i.firstBaseUpdate, o = i.lastBaseUpdate, s = i.shared.pending;
		if (s !== null) {
			i.shared.pending = null;
			var c = s, l = c.next;
			c.next = null, o === null ? a = l : o.next = l, o = c;
			var u = e.alternate;
			u !== null && (u = u.updateQueue, s = u.lastBaseUpdate, s !== o && (s === null ? u.firstBaseUpdate = l : s.next = l, u.lastBaseUpdate = c));
		}
		if (a !== null) {
			var d = i.baseState;
			o = 0, u = l = c = null, s = a;
			do {
				var f = s.lane & -536870913, p = f !== s.lane;
				if (p ? (Q & f) === f : (r & f) === f) {
					f !== 0 && f === Pa && (go = !0), u !== null && (u = u.next = {
						lane: 0,
						tag: s.tag,
						payload: s.payload,
						callback: null,
						next: null
					});
					e: {
						var m = e, h = s;
						f = t;
						var g = n;
						switch (h.tag) {
							case 1:
								if (m = h.payload, typeof m == "function") {
									d = m.call(g, d, f);
									break e;
								}
								d = m;
								break e;
							case 3: m.flags = m.flags & -65537 | 128;
							case 0:
								if (m = h.payload, f = typeof m == "function" ? m.call(g, d, f) : m, f == null) break e;
								d = D({}, d, f);
								break e;
							case 2: co = !0;
						}
					}
					f = s.callback, f !== null && (e.flags |= 64, p && (e.flags |= 8192), p = i.callbacks, p === null ? i.callbacks = [f] : p.push(f));
				} else p = {
					lane: f,
					tag: s.tag,
					payload: s.payload,
					callback: s.callback,
					next: null
				}, u === null ? (l = u = p, c = d) : u = u.next = p, o |= f;
				if (s = s.next, s === null) {
					if (s = i.shared.pending, s === null) break;
					p = s, s = p.next, p.next = null, i.lastBaseUpdate = p, i.shared.pending = null;
				}
			} while (1);
			u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, a === null && (i.shared.lanes = 0), id |= o, e.lanes = o, e.memoizedState = d;
		}
	}
	function yo(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function bo(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) yo(n[e], t);
	}
	var xo = R(null), So = R(0);
	function Co(e, t) {
		e = nd, ye(So, e), ye(xo, t), nd = e | t.baseLanes;
	}
	function wo() {
		ye(So, nd), ye(xo, xo.current);
	}
	function To() {
		nd = So.current, ve(xo), ve(So);
	}
	var Eo = R(null), Do = null;
	function Oo(e) {
		var t = e.alternate;
		ye(No, No.current & 1), ye(Eo, e), Do === null && (t === null || xo.current !== null || t.memoizedState !== null) && (Do = e);
	}
	function ko(e) {
		ye(No, No.current), ye(Eo, e), Do === null && (Do = e);
	}
	function Ao(e) {
		e.tag === 22 ? (ye(No, No.current), ye(Eo, e), Do === null && (Do = e)) : jo();
	}
	function jo() {
		ye(No, No.current), ye(Eo, Eo.current);
	}
	function Mo(e) {
		ve(Eo), Do === e && (Do = null), ve(No);
	}
	var No = R(0);
	function Po(e, t) {
		ye(Eo, Eo.current), ye(No, t);
	}
	function Fo(e) {
		ve(No), ve(Eo), Do === e && (Do = null);
	}
	function Io(e) {
		for (var t = e; t !== null;) {
			if (t.tag === 13) {
				var n = t.memoizedState;
				if (n !== null && (n = n.dehydrated, n === null || om(n) || sm(n))) return t;
			} else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
				if (t.flags & 128) return t;
			} else if (t.child !== null) {
				t.child.return = t, t = t.child;
				continue;
			}
			if (t === e) break;
			for (; t.sibling === null;) {
				if (t.return === null || t.return === e) return null;
				t = t.return;
			}
			t.sibling.return = t.return, t = t.sibling;
		}
		return null;
	}
	var Lo = 0, K = null, Ro = null, zo = null, Bo = !1, Vo = !1, Ho = !1, Uo = 0, Wo = 0, Go = null, Ko = 0;
	function qo() {
		throw Error(i(321));
	}
	function Jo(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!zr(e[n], t[n])) return !1;
		return !0;
	}
	function Yo(e, t, n, r, i, a) {
		return Lo = a, K = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, L.H = e === null || e.memoizedState === null ? lc : uc, Ho = !1, a = n(r, i), Ho = !1, Vo && (a = Zo(t, n, r, i)), Xo(e), a;
	}
	function Xo(e) {
		L.H = cc;
		var t = Ro !== null && Ro.next !== null;
		if (Lo = 0, zo = Ro = K = null, Bo = !1, Wo = 0, Go = null, t) throw Error(i(300));
		e === null || Ec || (e = e.dependencies, e !== null && G(e) && (Ec = !0));
	}
	function Zo(e, t, n, r) {
		K = e;
		var a = 0;
		do {
			if (Vo && (Go = null), Wo = 0, Vo = !1, 25 <= a) throw Error(i(301));
			if (a += 1, zo = Ro = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			L.H = dc, o = t(n, r);
		} while (Vo);
		return o;
	}
	function Qo() {
		var e = L.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? as(t) : t, e = e.useState()[0], (Ro === null ? null : Ro.memoizedState) !== e && (K.flags |= 1024), t;
	}
	function $o() {
		var e = Uo !== 0;
		return Uo = 0, e;
	}
	function es(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function ts(e) {
		if (Bo) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			Bo = !1;
		}
		Lo = 0, zo = Ro = K = null, Vo = !1, Wo = Uo = 0, Go = null;
	}
	function ns() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return zo === null ? K.memoizedState = zo = e : zo = zo.next = e, zo;
	}
	function rs() {
		if (Ro === null) {
			var e = K.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = Ro.next;
		var t = zo === null ? K.memoizedState : zo.next;
		if (t !== null) zo = t, Ro = e;
		else {
			if (e === null) throw K.alternate === null ? Error(i(467)) : Error(i(310));
			Ro = e, e = {
				memoizedState: Ro.memoizedState,
				baseState: Ro.baseState,
				baseQueue: Ro.baseQueue,
				queue: Ro.queue,
				next: null
			}, zo === null ? K.memoizedState = zo = e : zo = zo.next = e;
		}
		return zo;
	}
	function is() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function as(e) {
		var t = Wo;
		return Wo += 1, Go === null && (Go = []), e = Ya(Go, e, t), t = K, (zo === null ? t.memoizedState : zo.next) === null && (t = t.alternate, L.H = t === null || t.memoizedState === null ? lc : uc), e;
	}
	function os(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return as(e);
			if (e.$$typeof === le) return;
			if (e.$$typeof === P) return ba(e);
		}
		throw Error(i(438, String(e)));
	}
	function ss(e) {
		var t = null, n = K.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = K.alternate;
			r !== null && (r = r.updateQueue, r !== null && (r = r.memoCache, r != null && (t = {
				data: r.data.map(function(e) {
					return e.slice();
				}),
				index: 0
			})));
		}
		if (t ??= {
			data: [],
			index: 0
		}, n === null && (n = is(), K.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = se;
		return t.index++, n;
	}
	function cs(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function ls(e) {
		return us(rs(), Ro, e);
	}
	function us(e, t, n) {
		var r = e.queue;
		if (r === null) throw Error(i(311));
		r.lastRenderedReducer = n;
		var a = e.baseQueue, o = r.pending;
		if (o !== null) {
			if (a !== null) {
				var s = a.next;
				a.next = o.next, o.next = s;
			}
			t.baseQueue = a = o, r.pending = null;
		}
		if (o = e.baseState, a === null) e.memoizedState = o;
		else {
			t = a.next;
			var c = s = null, l = null, u = t, d = !1;
			do {
				var f = u.lane & -536870913;
				if (f === u.lane ? (Lo & f) === f : (Q & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === Pa && (d = !0);
					else if ((Lo & p) === p) {
						u = u.next, p === Pa && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, K.lanes |= p, id |= p;
					f = u.action, Ho && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, K.lanes |= f, id |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !zr(o, e.memoizedState) && (Ec = !0, d && (n = Fa, n !== null))) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function ds(e) {
		var t = rs(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			zr(o, t.memoizedState) || (Ec = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function fs(e, t, n) {
		var r = K, a = rs(), o = W;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !zr((Ro || a).memoizedState, n);
		if (s && (a.memoizedState = n, Ec = !0), a = a.queue, Ls(hs.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || zo !== null && !!(zo.memoizedState.tag & 1), Ms(e ? 9 : 8, { destroy: void 0 }, ms.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, Yu === null) throw Error(i(349));
			o || Lo & 127 || ps(r, t, n);
		}
		return n;
	}
	function ps(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, t = K.updateQueue, t === null ? (t = is(), K.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
	}
	function ms(e, t, n, r) {
		t.value = n, t.getSnapshot = r, gs(t) && _s(e);
	}
	function hs(e, t, n) {
		return n(function() {
			gs(t) && _s(e);
		});
	}
	function gs(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !zr(e, n);
		} catch {
			return !0;
		}
	}
	function _s(e) {
		var t = Ci(e, 2);
		t !== null && $(t, e, 2);
	}
	function vs(e) {
		var t = ns();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), Ho) {
				Ze(!0);
				try {
					n();
				} finally {
					Ze(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: cs,
			lastRenderedState: e
		}, t;
	}
	function ys(e, t, n, r) {
		return e.baseState = n, us(e, Ro, typeof r == "function" ? r : cs);
	}
	function bs(e, t, n, r, a) {
		if (ac(e)) throw Error(i(485));
		if (e = t.action, e !== null) {
			var o = {
				payload: a,
				action: e,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(e) {
					o.listeners.push(e);
				}
			};
			L.T === null ? o.isTransition = !1 : n(!0), r(o), n = t.pending, n === null ? (o.next = t.pending = o, xs(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function xs(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = L.T, o = {};
			o.types = a === null ? null : a.types, L.T = o;
			try {
				var s = n(i, r), c = L.S;
				c !== null && c(o, s), Ss(e, t, s);
			} catch (n) {
				ws(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), L.T = a;
			}
		} else try {
			a = n(i, r), Ss(e, t, a);
		} catch (n) {
			ws(e, t, n);
		}
	}
	function Ss(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			Cs(e, t, n);
		}, function(n) {
			return ws(e, t, n);
		}) : Cs(e, t, n);
	}
	function Cs(e, t, n) {
		t.status = "fulfilled", t.value = n, Ts(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, xs(e, n)));
	}
	function ws(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, Ts(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function Ts(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function Es(e, t) {
		return t;
	}
	function Ds(e, t) {
		if (W) {
			var n = Yu.formState;
			if (n !== null) {
				e: {
					var r = K;
					if (W) {
						if (ea) {
							t: {
								for (var i = ea, a = na; i.nodeType !== 8;) if (!a || (i = lm(i.nextSibling), i === null)) {
									i = null;
									break t;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								ea = lm(i.nextSibling), r = i.data === "F!";
								break e;
							}
						}
						ia(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = ns(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: Es,
			lastRenderedState: t
		}, n.queue = r, n = nc.bind(null, K, r), r.dispatch = n, r = vs(!1), a = ic.bind(null, K, !1, r.queue), r = ns(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = bs.bind(null, K, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function Os(e) {
		return ks(rs(), Ro, e);
	}
	function ks(e, t, n) {
		if (t = us(e, t, Es)[0], e = ls(cs)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = as(t);
		} catch (e) {
			throw e === Wa ? Ka : e;
		}
		else r = t;
		t = rs();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (K.flags |= 2048, Ms(9, { destroy: void 0 }, As.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function As(e, t) {
		e.action = t;
	}
	function js(e) {
		var t = rs(), n = Ro;
		if (n !== null) return ks(t, n, e);
		rs(), t = t.memoizedState, n = rs();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function Ms(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, t = K.updateQueue, t === null && (t = is(), K.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function Ns() {
		return rs().memoizedState;
	}
	function Ps(e, t, n, r) {
		var i = ns();
		K.flags |= e, i.memoizedState = Ms(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function Fs(e, t, n, r) {
		var i = rs();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		Ro !== null && r !== null && Jo(r, Ro.memoizedState.deps) ? i.memoizedState = Ms(t, a, n, r) : (K.flags |= e, i.memoizedState = Ms(1 | t, a, n, r));
	}
	function Is(e, t) {
		Ps(8390656, 8, e, t);
	}
	function Ls(e, t) {
		Fs(2048, 8, e, t);
	}
	function Rs(e) {
		K.flags |= 4;
		var t = K.updateQueue;
		if (t === null) t = is(), K.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function zs(e) {
		var t = rs().memoizedState;
		return Rs({
			ref: t,
			nextImpl: e
		}), function() {
			if (Ju & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function Bs(e, t) {
		return Fs(4, 2, e, t);
	}
	function Vs(e, t) {
		return Fs(4, 4, e, t);
	}
	function Hs(e, t) {
		if (typeof t == "function") {
			e = e();
			var n = t(e);
			return function() {
				typeof n == "function" ? n() : t(null);
			};
		}
		if (t != null) return e = e(), t.current = e, function() {
			t.current = null;
		};
	}
	function Us(e, t, n) {
		n = n == null ? null : n.concat([e]), Fs(4, 4, Hs.bind(null, t, e), n);
	}
	function Ws() {}
	function Gs(e, t) {
		var n = rs();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && Jo(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function Ks(e, t) {
		var n = rs();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && Jo(t, r[1])) return r[0];
		if (r = e(), Ho) {
			Ze(!0);
			try {
				e();
			} finally {
				Ze(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function qs(e, t, n) {
		return n === void 0 || Lo & 0x40000000 && !(Q & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = Ad(), K.lanes |= e, id |= e, n);
	}
	function Js(e, t, n, r) {
		return zr(n, t) ? n : xo.current === null ? !(Lo & 106) || Lo & 0x40000000 && !(Q & 261930) ? (Ec = !0, e.memoizedState = n) : (e = Ad(), K.lanes |= e, id |= e, t) : (e = qs(e, n, r), zr(e, t) || (Ec = !0), e);
	}
	function Ys(e, t, n, r, i) {
		var a = me.p;
		me.p = a !== 0 && 8 > a ? a : 8;
		var o = L.T, s = {};
		s.types = o === null ? null : o.types, L.T = s, ic(e, !1, t, n);
		try {
			var c = i(), l = L.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? rc(e, t, Ra(c, r), kd(e)) : rc(e, t, r, kd(e));
		} catch (n) {
			rc(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, kd());
		} finally {
			me.p = a, o !== null && s.types !== null && (o.types = s.types), L.T = o;
		}
	}
	function Xs() {}
	function Zs(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		Ys(e, q(e).queue, t, he, n === null ? Xs : function() {
			return Qs(e), n(r);
		});
	}
	function q(e) {
		var t = e.memoizedState;
		if (t !== null) return t;
		t = {
			memoizedState: he,
			baseState: he,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: cs,
				lastRenderedState: he
			},
			next: null
		};
		var n = {};
		return t.next = {
			memoizedState: n,
			baseState: n,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: cs,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
	}
	function Qs(e) {
		var t = q(e);
		t.next === null && (t = e.alternate.memoizedState), rc(e, t.next.queue, {}, kd());
	}
	function J() {
		return ba(sh);
	}
	function $s() {
		return rs().memoizedState;
	}
	function Y() {
		return rs().memoizedState;
	}
	function ec(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = kd();
					e = fo(n);
					var r = po(t, e, n);
					r !== null && ($(r, t, n), mo(r, t, n)), t = { cache: Da() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function tc(e, t, n) {
		var r = kd();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, ac(e) ? oc(t, n) : (n = Si(e, t, n, r), n !== null && ($(n, e, r), sc(n, t, r)));
	}
	function nc(e, t, n) {
		rc(e, t, n, kd());
	}
	function rc(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (ac(e)) oc(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, zr(s, o)) return xi(e, t, i, 0), Yu === null && U(), !1;
			} catch {}
			if (n = Si(e, t, i, r), n !== null) return $(n, e, r), sc(n, t, r), !0;
		}
		return !1;
	}
	function ic(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: Mf(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, ac(e)) {
			if (t) throw Error(i(479));
		} else t = Si(e, n, r, 2), t !== null && $(t, e, 2);
	}
	function ac(e) {
		var t = e.alternate;
		return e === K || t !== null && t === K;
	}
	function oc(e, t) {
		Vo = Bo = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function sc(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, ht(e, n);
		}
	}
	var cc = {
		readContext: ba,
		use: os,
		useCallback: qo,
		useContext: qo,
		useEffect: qo,
		useImperativeHandle: qo,
		useLayoutEffect: qo,
		useInsertionEffect: qo,
		useMemo: qo,
		useReducer: qo,
		useRef: qo,
		useState: qo,
		useDebugValue: qo,
		useDeferredValue: qo,
		useTransition: qo,
		useSyncExternalStore: qo,
		useId: qo,
		useHostTransitionStatus: qo,
		useFormState: qo,
		useActionState: qo,
		useOptimistic: qo,
		useMemoCache: qo,
		useCacheRefresh: qo,
		useEffectEvent: qo
	}, lc = {
		readContext: ba,
		use: os,
		useCallback: function(e, t) {
			return ns().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: ba,
		useEffect: Is,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), Ps(4194308, 4, Hs.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return Ps(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			Ps(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = ns();
			t = t === void 0 ? null : t;
			var r = e();
			if (Ho) {
				Ze(!0);
				try {
					e();
				} finally {
					Ze(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = ns();
			if (n !== void 0) {
				var i = n(t);
				if (Ho) {
					Ze(!0);
					try {
						n(t);
					} finally {
						Ze(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = tc.bind(null, K, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = ns();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = vs(e);
			var t = e.queue, n = nc.bind(null, K, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: Ws,
		useDeferredValue: function(e, t) {
			return qs(ns(), e, t);
		},
		useTransition: function() {
			var e = vs(!1);
			return e = Ys.bind(null, K, e.queue, !0, !1), ns().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = K, a = ns();
			if (W) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), Yu === null) throw Error(i(349));
				Q & 127 || ps(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, Is(hs.bind(null, r, o, e), [e]), r.flags |= 2048, Ms(9, { destroy: void 0 }, ms.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = ns(), t = Yu.identifierPrefix;
			if (W) {
				var n = qi, r = Ki;
				n = (r & ~(1 << 32 - Qe(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = Uo++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = Ko++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: J,
		useFormState: Ds,
		useActionState: Ds,
		useOptimistic: function(e) {
			var t = ns();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = ic.bind(null, K, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: ss,
		useCacheRefresh: function() {
			return ns().memoizedState = ec.bind(null, K);
		},
		useEffectEvent: function(e) {
			var t = ns(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (Ju & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, uc = {
		readContext: ba,
		use: os,
		useCallback: Gs,
		useContext: ba,
		useEffect: Ls,
		useImperativeHandle: Us,
		useInsertionEffect: Bs,
		useLayoutEffect: Vs,
		useMemo: Ks,
		useReducer: ls,
		useRef: Ns,
		useState: function() {
			return ls(cs);
		},
		useDebugValue: Ws,
		useDeferredValue: function(e, t) {
			return Js(rs(), Ro.memoizedState, e, t);
		},
		useTransition: function() {
			var e = ls(cs)[0], t = rs().memoizedState;
			return [typeof e == "boolean" ? e : as(e), t];
		},
		useSyncExternalStore: fs,
		useId: $s,
		useHostTransitionStatus: J,
		useFormState: Os,
		useActionState: Os,
		useOptimistic: function(e, t) {
			return ys(rs(), Ro, e, t);
		},
		useMemoCache: ss,
		useCacheRefresh: Y,
		useEffectEvent: zs
	}, dc = {
		readContext: ba,
		use: os,
		useCallback: Gs,
		useContext: ba,
		useEffect: Ls,
		useImperativeHandle: Us,
		useInsertionEffect: Bs,
		useLayoutEffect: Vs,
		useMemo: Ks,
		useReducer: ds,
		useRef: Ns,
		useState: function() {
			return ds(cs);
		},
		useDebugValue: Ws,
		useDeferredValue: function(e, t) {
			var n = rs();
			return Ro === null ? qs(n, e, t) : Js(n, Ro.memoizedState, e, t);
		},
		useTransition: function() {
			var e = ds(cs)[0], t = rs().memoizedState;
			return [typeof e == "boolean" ? e : as(e), t];
		},
		useSyncExternalStore: fs,
		useId: $s,
		useHostTransitionStatus: J,
		useFormState: js,
		useActionState: js,
		useOptimistic: function(e, t) {
			var n = rs();
			return Ro === null ? (n.baseState = e, [e, n.queue.dispatch]) : ys(n, Ro, e, t);
		},
		useMemoCache: ss,
		useCacheRefresh: Y,
		useEffectEvent: zs
	};
	function fc(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : D({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var X = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = kd(), i = fo(r);
			i.payload = t, n != null && (i.callback = n), t = po(e, i, r), t !== null && ($(t, e, r), mo(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = kd(), i = fo(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), t = po(e, i, r), t !== null && ($(t, e, r), mo(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = kd(), r = fo(n);
			r.tag = 2, t != null && (r.callback = t), t = po(e, r, n), t !== null && ($(t, e, n), mo(t, e, n));
		}
	};
	function pc(e, t, n, r, i, a, o) {
		return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !Br(n, r) || !Br(i, a) : !0;
	}
	function mc(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && X.enqueueReplaceState(t, t.state, null);
	}
	function hc(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = D({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function gc(e) {
		vi(e);
	}
	function _c(e) {
		console.error(e);
	}
	function vc(e) {
		vi(e);
	}
	function yc(e, t) {
		try {
			(0, e.onUncaughtError)(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function bc(e, t, n) {
		try {
			(0, e.onCaughtError)(n.value, {
				componentStack: n.stack,
				errorBoundary: t.tag === 1 ? t.stateNode : null
			});
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function xc(e, t, n) {
		return n = fo(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			yc(e, t);
		}, n;
	}
	function Sc(e) {
		return e = fo(e), e.tag = 3, e;
	}
	function Cc(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				bc(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			bc(t, n, r), typeof i != "function" && (gd === null ? gd = new Set([this]) : gd.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function wc(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if (t = n.alternate, t !== null && va(t, n, a, !0), n = Eo.current, n !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return Do === null ? Ud() : n.alternate === null && rd === 0 && (rd = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === qa ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = new Set([r]) : t.add(r), ff(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === qa ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = new Set([r]) : n.add(r)), ff(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return ff(e, r, a), Ud(), !1;
		}
		if (W) return t = Eo.current, t === null ? (r !== ra && (t = Error(i(423), { cause: r }), ua(Ri(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = Ri(r, n), a = xc(e.stateNode, r, a), ho(e, a), rd !== 4 && (rd = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== ra && (e = Error(i(422), { cause: r }), ua(Ri(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = Ri(o, n), ld === null ? ld = [o] : ld.push(o), rd !== 4 && (rd = 2), t === null) return !0;
		r = Ri(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = xc(n.stateNode, r, e), ho(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (gd === null || !gd.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = Sc(a), Cc(a, e, n, r), ho(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var Tc = Error(i(461)), Ec = !1;
	function Dc(e, t, n, r) {
		t.child = e === null ? so(t, null, n, r) : oo(t, e.child, n, r);
	}
	function Oc(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return ya(t), r = Yo(e, t, n, o, a, i), s = $o(), e !== null && !Ec ? (es(e, t, i), nl(e, t, i)) : (W && s && Xi(t), t.flags |= 1, Dc(e, t, r, i), t.child);
	}
	function kc(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !ki(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Ac(e, t, a, r, i)) : (e = Mi(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !Z(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? Br : n, n(o, r) && e.ref === t.ref) return nl(e, t, i);
		}
		return t.flags |= 1, e = Ai(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function Ac(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (Br(a, r) && e.ref === t.ref) {
				if (Ec = !1, t.pendingProps = r = a, Z(e, i)) e.flags & 131072 && (Ec = !0);
				else return t.lanes = e.lanes, nl(e, t, i);
			}
		}
		return Rc(e, t, n, r, i);
	}
	function jc(e, t, n, r) {
		var i = r.children, a = e === null ? null : e.memoizedState;
		if (e === null && t.stateNode === null && (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), r.mode === "hidden") {
			if (t.flags & 128) {
				if (a = a === null ? n : a.baseLanes | n, e !== null) {
					for (r = t.child = e.child, i = 0; r !== null;) i = i | r.lanes | r.childLanes, r = r.sibling;
					r = i & ~a;
				} else r = 0, t.child = null;
				return Nc(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && Ha(t, a === null ? null : a.cachePool), a === null ? wo() : Co(t, a), Ao(t);
			else return r = t.lanes = 536870912, Nc(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && Ha(t, null), wo(), jo()) : (Ha(t, a.cachePool), Co(t, a), jo(), t.memoizedState = null);
		return Dc(e, t, i, n), t.child;
	}
	function Mc(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function Nc(e, t, n, r, i) {
		var a = Va();
		return a = a === null ? null : {
			parent: Ea._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && Ha(t, null), wo(), Ao(t), e !== null && va(e, t, r, !0), t.childLanes = i, null;
	}
	function Pc(e, t) {
		return t = qc({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function Fc(e, t, n) {
		return oo(t, e.child, null, n), e = Pc(t, t.pendingProps), e.flags |= 2, Mo(t), t.memoizedState = null, e;
	}
	function Ic(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (W) {
				if (r.mode === "hidden") return e = Pc(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, Mc(null, e);
				if (ko(t), (e = ea) ? (e = am(e, na), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Gi === null ? null : {
						id: Ki,
						overflow: qi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Fi(e), n.return = t, t.child = n, $i = t, ea = null)) : e = null, e === null) throw ia(t);
				return t.lanes = 536870912, null;
			}
			return Pc(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (ko(t), a) {
				if (t.flags & 256) t.flags &= -257, t = Fc(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (Ec || va(e, t, n, !1), a = (n & e.childLanes) !== 0, Ec || a) {
				if (xo.current === null) {
					if (r = Yu, r !== null && (s = gt(r, n), s !== 0 && s !== o.retryLane)) throw o.retryLane = s, Ci(e, s), $(r, e, s), Tc;
					Ud();
				}
				t = Fc(e, t, n);
			} else e = o.treeContext, ea = lm(s.nextSibling), $i = t, W = !0, ta = null, na = !1, e !== null && Qi(t, e), t = Pc(t, r), t.flags |= 0x8001000;
			return t;
		}
		return e = Ai(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function Lc(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function Rc(e, t, n, r, i) {
		return ya(t), n = Yo(e, t, n, r, void 0, i), r = $o(), e !== null && !Ec ? (es(e, t, i), nl(e, t, i)) : (W && r && Xi(t), t.flags |= 1, Dc(e, t, n, i), t.child);
	}
	function zc(e, t, n, r, i, a) {
		return ya(t), t.updateQueue = null, n = Zo(t, r, n, i), Xo(e), r = $o(), e !== null && !Ec ? (es(e, t, a), nl(e, t, a)) : (W && r && Xi(t), t.flags |= 1, Dc(e, t, n, a), t.child);
	}
	function Bc(e, t, n, r, i) {
		if (ya(t), t.stateNode === null) {
			var a = Ei, o = n.contextType;
			typeof o == "object" && o && (a = ba(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = X, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, lo(t), o = n.contextType, a.context = typeof o == "object" && o ? ba(o) : Ei, a.state = t.memoizedState, o = n.getDerivedStateFromProps, typeof o == "function" && (fc(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && X.enqueueReplaceState(a, a.state, null), vo(t, r, a, i), _o(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = hc(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = Ei, typeof u == "object" && u && (o = ba(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && mc(t, a, r, o), co = !1;
			var f = t.memoizedState;
			a.state = f, vo(t, r, a, i), _o(), l = t.memoizedState, s || f !== l || co ? (typeof d == "function" && (fc(t, n, d, r), l = t.memoizedState), (c = co || pc(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, uo(e, t), o = t.memoizedProps, u = hc(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = Ei, typeof l == "object" && l && (c = ba(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && mc(t, a, r, c), co = !1, f = t.memoizedState, a.state = f, vo(t, r, a, i), _o();
			var p = t.memoizedState;
			o !== d || f !== p || co || e !== null && e.dependencies !== null && G(e.dependencies) ? (typeof s == "function" && (fc(t, n, s, r), p = t.memoizedState), (u = co || pc(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && G(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, Lc(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = oo(t, e.child, null, i), t.child = oo(t, null, n, i)) : Dc(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = nl(e, t, i), e;
	}
	function Vc(e, t, n, r) {
		return ca(), t.flags |= 256, Dc(e, t, n, r), t.child;
	}
	var Hc = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function Uc(e) {
		return {
			baseLanes: e,
			cachePool: Ua()
		};
	}
	function Wc(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= sd), e;
	}
	function Gc(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(No.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (W) {
				if (i ? Oo(t) : jo(), (e = ea) ? (e = am(e, na), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Gi === null ? null : {
						id: Ki,
						overflow: qi
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Fi(e), n.return = t, t.child = n, $i = t, ea = null)) : e = null, e === null) throw ia(t);
				return t.lanes = sm(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (jo(), i = t.mode, a = qc({
				mode: "hidden",
				children: a
			}, i), r = Ni(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = Uc(n), r.childLanes = Wc(e, o, n), t.memoizedState = Hc, Mc(null, r)) : (Oo(t), Kc(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return Yc(e, t, a, o, r, c, s, n);
		}
		return i ? (jo(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = Ai(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 0x47f00000, c === null ? (i = Ni(i, a, n, null), i.flags |= 2) : i = Ai(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, Mc(null, r), r = t.child, i = e.child.memoizedState, i === null ? i = Uc(n) : (a = i.cachePool, a === null ? a = Ua() : (s = Ea._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = Wc(e, o, n), t.memoizedState = Hc, Mc(e.child, r)) : (Oo(t), n = e.child, e = n.sibling, n = Ai(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && (o = t.deletions, o === null ? (t.deletions = [e], t.flags |= 16) : o.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function Kc(e, t) {
		return t = qc({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function qc(e, t) {
		return e = Oi(22, e, null, t), e.lanes = 0, e;
	}
	function Jc(e, t, n) {
		return oo(t, e.child, null, n), e = Kc(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function Yc(e, t, n, r, a, o, s, c) {
		if (n) return t.flags & 256 ? (Oo(t), t.flags &= -257, Jc(e, t, c)) : t.memoizedState === null ? (jo(), o = a.fallback, s = t.mode, a = qc({
			mode: "visible",
			children: a.children
		}, s), o = Ni(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, oo(t, e.child, null, c), a = t.child, a.memoizedState = Uc(c), a.childLanes = Wc(e, r, c), t.memoizedState = Hc, Mc(null, a)) : (jo(), t.child = e.child, t.flags |= 128, null);
		if (Oo(t), sm(o)) {
			if (r = o.nextSibling && o.nextSibling.dataset) var l = r.dgst;
			return r = l, r !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, ua({
				value: a,
				source: null,
				stack: null
			})), Jc(e, t, c);
		}
		if (Ec || va(e, t, c, !1), r = (c & e.childLanes) !== 0, Ec || r) {
			if (xo.current !== null) return Jc(e, t, c);
			if (r = Yu, r !== null && (a = gt(r, c), a !== 0 && a !== s.retryLane)) throw s.retryLane = a, Ci(e, a), $(r, e, a), Tc;
			return om(o) || Ud(), Jc(e, t, c);
		}
		return om(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, ea = lm(o.nextSibling), $i = t, W = !0, ta = null, na = !1, e !== null && Qi(t, e), t = Kc(t, a.children), t.flags |= 0x8001000, t);
	}
	function Xc(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), ga(e.return, t, n);
	}
	function Zc(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && Io(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function Qc(e, t, n, r, i, a) {
		var o = e.memoizedState;
		o === null ? e.memoizedState = {
			isBackwards: t,
			rendering: null,
			renderingStartTime: 0,
			last: r,
			tail: n,
			tailMode: i,
			treeForkCount: a
		} : (o.isBackwards = t, o.rendering = null, o.renderingStartTime = 0, o.last = r, o.tail = n, o.tailMode = i, o.treeForkCount = a);
	}
	function $c(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function el(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = No.current;
		if (t.flags & 128) return Po(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, Po(t, o), i === "backwards" && e !== null ? ($c(e), Dc(e, t, r, n), $c(e)) : Dc(e, t, r, n), r = W ? Hi : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && Xc(e, n, t);
			else if (e.tag === 19) Xc(e, n, t);
			else if (e.child !== null) {
				e.child.return = e, e = e.child;
				continue;
			}
			if (e === t) break;
			for (; e.sibling === null;) {
				if (e.return === null || e.return === t) break e;
				e = e.return;
			}
			e.sibling.return = e.return, e = e.sibling;
		}
		switch (i) {
			case "backwards":
				n = Zc(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, $c(t)), Qc(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if (e = i.alternate, e !== null && Io(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				Qc(t, !0, n, null, a, r);
				break;
			case "together":
				Qc(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: n = Zc(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), Qc(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function tl(e, t, n) {
		var r = t.pendingProps;
		return ma(t, t.type, r.value), Dc(e, t, r.children, n), t.child;
	}
	function nl(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), id |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (va(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = Ai(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = Ai(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function Z(e, t) {
		return (e.lanes & t) !== 0 || (e = e.dependencies, !!(e !== null && G(e)));
	}
	function rl(e, t, n) {
		switch (t.tag) {
			case 3:
				we(t, t.stateNode.containerInfo), ma(t, Ea, e.memoizedState.cache), ca();
				break;
			case 27:
			case 5:
				Ee(t);
				break;
			case 4:
				we(t, t.stateNode.containerInfo);
				break;
			case 10:
				ma(t, t.type, t.memoizedProps.value);
				break;
			case 31:
				if (t.memoizedState !== null) return t.flags |= 128, ko(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return Oo(t), t.flags |= 128, null;
					r = va(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? Gc(e, t, n) : (Oo(t), e = nl(e, t, n), e === null ? null : e.sibling);
				}
				Oo(t);
				break;
			case 19:
				if (t.flags & 128) return el(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (va(e, t, n, !1), (n & t.childLanes) !== 0), i) {
					if (r) return el(e, t, n);
					t.flags |= 128;
				}
				if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), Po(t, No.current), r) break;
				return null;
			case 22: return t.lanes = 0, jc(e, t, n, t.pendingProps);
			case 24: ma(t, Ea, e.memoizedState.cache);
		}
		return nl(e, t, n);
	}
	function il(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) Ec = !0;
			else {
				if (!Z(e, n) && !(t.flags & 128)) return Ec = !1, rl(e, t, n);
				Ec = !!(e.flags & 131072);
			}
		} else Ec = !1, W && t.flags & 1048576 && Yi(t, Hi, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				e: {
					var r = t.pendingProps;
					if (e = Xa(t.elementType), t.type = e, typeof e == "function") ki(e) ? (r = hc(e, r), t.tag = 1, t = Bc(null, t, e, r, n)) : (t.tag = 0, t = Rc(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === F) {
								t.tag = 11, t = Oc(null, t, e, r, n);
								break e;
							}
							if (a === re) {
								t.tag = 14, t = kc(null, t, e, r, n);
								break e;
							}
							if (a === P) {
								t.tag = 10, t.type = e, t = tl(null, t, n);
								break e;
							}
						}
						throw t = fe(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return Rc(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = hc(r, t.pendingProps), Bc(e, t, r, a, n);
			case 3:
				e: {
					if (we(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, uo(e, t), vo(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, ma(t, Ea, r), r !== o.cache && _a(t, [Ea], n, !0), _o(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = Vc(e, t, r, n);
							break e;
						}
						if (r !== a) {
							a = Ri(Error(i(424)), t), ua(a), t = Vc(e, t, r, n);
							break e;
						}
						for (e = t.stateNode.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, ea = lm(e.firstChild), $i = t, W = !0, ta = null, na = !0, n = so(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling;
					} else {
						if (ca(), r === a) {
							t = nl(e, t, n);
							break e;
						}
						Dc(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return Lc(e, t), e === null ? (n = Nm(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : W || (t.stateNode = fp(t.type, t.pendingProps, Se.current, t)) : t.memoizedState = Nm(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return Ee(t), e === null && W && (r = t.stateNode = hm(t.type, t.pendingProps, Se.current), $i = t, na = !0, a = ea, Sp(t.type) ? (um = a, ea = lm(r.firstChild)) : ea = a), Dc(e, t, t.pendingProps.children, n), Lc(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && W && ((a = r = ea) && (r = rm(r, t.type, t.pendingProps, na), r === null ? a = !1 : (t.stateNode = r, $i = t, ea = lm(r.firstChild), na = !1, a = !0)), a || ia(t)), Ee(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, pp(a, o) ? r = null : s !== null && pp(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = Yo(e, t, Qo, null, null, n), sh._currentValue = a), Lc(e, t), Dc(e, t, r, n), t.child;
			case 6: return e === null && W && ((e = n = ea) && (n = im(n, t.pendingProps, na), n === null ? e = !1 : (t.stateNode = n, $i = t, ea = null, e = !0)), e || ia(t)), null;
			case 13: return Gc(e, t, n);
			case 4: return we(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = oo(t, null, r, n) : Dc(e, t, r, n), t.child;
			case 11: return Oc(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, Lc(e, t), Dc(e, t, r, n), t.child;
			case 8:
			case 12: return Dc(e, t, t.pendingProps.children, n), t.child;
			case 10: return tl(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, ya(t), a = ba(a), r = r(a), t.flags |= 1, Dc(e, t, r, n), t.child;
			case 14: return kc(e, t, t.type, t.pendingProps, n);
			case 15: return Ac(e, t, t.type, t.pendingProps, n);
			case 19: return el(e, t, n);
			case 31: return Ic(e, t, n);
			case 22: return jc(e, t, n, t.pendingProps);
			case 24: return ya(t), r = ba(Ea), e === null ? (a = Va(), a === null && (a = Yu, o = Da(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, lo(t), ma(t, Ea, a)) : ((e.lanes & n) !== 0 && (uo(e, t), vo(t, null, null, n), _o()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, ma(t, Ea, r), r !== a.cache && _a(t, [Ea], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), ma(t, Ea, r))), Dc(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : W && Xi(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Lc(e, t), Dc(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function al(e) {
		e.flags |= 4;
	}
	function ol(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? Jm(t, r) : Jm(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (Bd()) e.flags |= 8192;
				else throw Za = qa, Ga;
			}
		} else e.flags &= -16777217;
	}
	function sl(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !Ym(t)) {
			if (Bd()) e.flags |= 8192;
			else throw Za = qa, Ga;
		}
	}
	function cl(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : ut(), e.lanes |= t, cd |= t);
	}
	function ll(e, t) {
		if (!W) switch (e.tailMode) {
			case "visible": break;
			case "collapsed":
				for (var n = e.tail, r = null; n !== null;) n.alternate !== null && (r = n), n = n.sibling;
				r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
				break;
			default:
				for (t = e.tail, n = null; t !== null;) t.alternate !== null && (n = t), t = t.sibling;
				n === null ? e.tail = null : n.sibling = null;
		}
	}
	function ul(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 0x47f00000, r |= i.flags & 0x47f00000, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function dl(e, t, n) {
		var r = t.pendingProps;
		switch (Zi(t), t.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14:
			case 1: return ul(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), ha(Ea), Te(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (sa(t) ? al(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, la())), ul(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (al(t), o === null ? (ul(t), ol(t, a, null, r, n)) : (ul(t), sl(t, o))) : o ? o === e.memoizedState ? (ul(t), t.flags &= -16777217) : (al(t), ul(t), sl(t, o)) : (e = e.memoizedProps, e !== r && al(t), ul(t), ol(t, a, e, r, n)), null;
			case 27:
				if (De(t), n = Se.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && al(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return ul(t), t.subtreeFlags &= -33554433, null;
					}
					e = be.current, sa(t) ? aa(t, e) : (e = hm(a, r, n), t.stateNode = e, al(t));
				}
				return ul(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (De(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && al(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return ul(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = be.current, sa(t)) aa(t, o);
					else {
						var s = lp(Se.current);
						switch (o) {
							case 1:
								o = s.createElementNS("http://www.w3.org/2000/svg", a);
								break;
							case 2:
								o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
								break;
							default: switch (a) {
								case "svg":
									o = s.createElementNS("http://www.w3.org/2000/svg", a);
									break;
								case "math":
									o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
									break;
								case "script":
									o = s.createElement("div"), o.innerHTML = "<script><\/script>", o = o.removeChild(o.firstChild);
									break;
								case "select":
									o = typeof r.is == "string" ? s.createElement("select", { is: r.is }) : s.createElement("select"), r.multiple ? o.multiple = !0 : r.size && (o.size = r.size);
									break;
								default: o = typeof r.is == "string" ? s.createElement(a, { is: r.is }) : s.createElement(a);
							}
						}
						o[St] = t, o[Ct] = r;
						e: for (s = t.child; s !== null;) {
							if (s.tag === 5 || s.tag === 6) o.appendChild(s.stateNode);
							else if (s.tag !== 4 && s.tag !== 27 && s.child !== null) {
								s.child.return = s, s = s.child;
								continue;
							}
							if (s === t) break;
							for (; s.sibling === null;) {
								if (s.return === null || s.return === t) break e;
								s = s.return;
							}
							s.sibling.return = s.return, s = s.sibling;
						}
						switch (t.stateNode = o, np(o, a, r), a) {
							case "button":
							case "input":
							case "select":
							case "textarea":
								r = !!r.autoFocus;
								break;
							case "img":
								r = !0;
								break;
							default: r = !1;
						}
						r && al(t);
					}
				}
				return ul(t), t.subtreeFlags &= -33554433, ol(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && al(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = Se.current, sa(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, a = $i, a !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[St] = t, e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || $f(e.nodeValue, n)), e || ia(t, !0);
					} else e = lp(e).createTextNode(r), e[St] = t, t.stateNode = e;
				}
				return ul(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = sa(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(557));
							e[St] = t;
						} else ca(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						ul(t), e = !1;
					} else n = la(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (Mo(t), t) : (Mo(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return ul(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = sa(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, a = a === null ? null : a.dehydrated, !a) throw Error(i(317));
							a[St] = t;
						} else ca(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						ul(t), a = !1;
					} else a = la(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (Mo(t), t) : (Mo(t), null);
				}
				return Mo(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), cl(t, t.updateQueue), ul(t), null);
			case 4: return Te(), e === null && Uf(t.stateNode.containerInfo), t.flags |= 67108864, ul(t), null;
			case 10: return ha(t.type), ul(t), null;
			case 19:
				if (Fo(t), r = t.memoizedState, r === null) return ul(t), null;
				if (a = !!(t.flags & 128), o = r.rendering, o === null) {
					if (a) ll(r, !1);
					else {
						if (rd !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if (o = Io(e), o !== null) {
								for (t.flags |= 128, ll(r, !1), e = o.updateQueue, t.updateQueue = e, cl(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) ji(n, e), n = n.sibling;
								return Po(t, No.current & 1 | 2), W && Ji(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && Be() > md && (t.flags |= 128, a = !0, ll(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if (e = Io(o), e !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, cl(t, e), ll(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !W) return ul(t), null;
						} else 2 * Be() - r.renderingStartTime > md && n !== 536870912 && (t.flags |= 128, a = !0, ll(r, !1), t.lanes = 4194304);
					}
					r.isBackwards ? (o.sibling = t.child, t.child = o) : (e = r.last, e === null ? t.child = o : e.sibling = o, r.last = o);
				}
				if (r.tail !== null) {
					e = r.tail;
					e: {
						for (n = e; n !== null;) {
							if (n.alternate !== null) {
								n = !1;
								break e;
							}
							n = n.sibling;
						}
						n = !0;
					}
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = Be(), e.sibling = null, o = No.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || W ? Po(t, o) : (n = o, ye(Eo, t), ye(No, n), Do === null && (Do = t)), W && Ji(t, r.treeForkCount), e;
				}
				return ul(t), null;
			case 22:
			case 23: return Mo(t), To(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (ul(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : ul(t), n = t.updateQueue, n !== null && cl(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && ve(Ba), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), ha(Ea), ul(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, ul(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function fl(e, t) {
		switch (Zi(t), t.tag) {
			case 1: return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return ha(Ea), Te(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return De(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (Mo(t), t.alternate === null) throw Error(i(340));
					ca();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (Mo(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					ca();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return Fo(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return Te(), null;
			case 10: return ha(t.type), null;
			case 22:
			case 23: return Mo(t), To(), e !== null && ve(Ba), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return ha(Ea), null;
			default: return null;
		}
	}
	function pl(e, t) {
		switch (Zi(t), t.tag) {
			case 3:
				ha(Ea), Te();
				break;
			case 26:
			case 27:
			case 5:
				De(t);
				break;
			case 4:
				Te();
				break;
			case 31:
				t.memoizedState !== null && Mo(t);
				break;
			case 13:
				Mo(t);
				break;
			case 19:
				Fo(t);
				break;
			case 10:
				ha(t.type);
				break;
			case 22:
			case 23:
				Mo(t), To(), e !== null && ve(Ba);
				break;
			case 24: ha(Ea);
		}
	}
	function ml(e, t) {
		try {
			var n = t.updateQueue, r = n === null ? null : n.lastEffect;
			if (r !== null) {
				var i = r.next;
				n = i;
				do {
					if ((n.tag & e) === e) {
						r = void 0;
						var a = n.create, o = n.inst;
						r = a(), o.destroy = r;
					}
					n = n.next;
				} while (n !== i);
			}
		} catch (e) {
			df(t, t.return, e);
		}
	}
	function hl(e, t, n) {
		try {
			var r = t.updateQueue, i = r === null ? null : r.lastEffect;
			if (i !== null) {
				var a = i.next;
				r = a;
				do {
					if ((r.tag & e) === e) {
						var o = r.inst, s = o.destroy;
						if (s !== void 0) {
							o.destroy = void 0, i = t;
							var c = n, l = s;
							try {
								l();
							} catch (e) {
								df(i, c, e);
							}
						}
					}
					r = r.next;
				} while (r !== a);
			}
		} catch (e) {
			df(t, t.return, e);
		}
	}
	function gl(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				bo(t, n);
			} catch (t) {
				df(e, e.return, t);
			}
		}
	}
	function _l(e, t, n) {
		n.props = hc(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			df(e, t, n);
		}
	}
	function vl(e, t) {
		try {
			var n = e.ref;
			if (n !== null) {
				switch (e.tag) {
					case 26:
					case 27:
					case 5:
						var r = e.stateNode;
						break;
					case 30:
						var i = e.stateNode, a = hi(e.memoizedProps, i);
						(i.ref === null || i.ref.name !== a) && (i.ref = Pp(a)), r = i.ref;
						break;
					case 7:
						if (e.stateNode === null) {
							var o = new Fp(e);
							m(e.child, !1, Qp, o, void 0, void 0), e.stateNode = o;
						}
						r = e.stateNode;
						break;
					default: r = e.stateNode;
				}
				typeof n == "function" ? e.refCleanup = n(r) : n.current = r;
			}
		} catch (n) {
			df(e, t, n);
		}
	}
	function yl(e, t) {
		var n = e.ref, r = e.refCleanup;
		if (n !== null) {
			if (typeof r == "function") try {
				r();
			} catch (n) {
				df(e, t, n);
			} finally {
				e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
			}
			else if (typeof n == "function") try {
				n(null);
			} catch (n) {
				df(e, t, n);
			}
			else n.current = null;
		}
	}
	function bl(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) em(e.stateNode, t[n]);
	}
	function xl(e) {
		for (var t = e.return; t !== null && (wl(t) && em(e.stateNode, t.stateNode), !Cl(t));) t = t.return;
	}
	function Sl(e) {
		for (var t = e.return; t !== null && (wl(t) && tm(e.stateNode, t.stateNode), !Cl(t));) t = t.return;
	}
	function Cl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function wl(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function Tl(e) {
		var t = e.type, n = e.memoizedProps, r = e.stateNode;
		try {
			switch (t) {
				case "button":
				case "input":
				case "select":
				case "textarea":
					n.autoFocus && r.focus();
					break;
				case "img": n.src ? r.src = n.src : n.srcSet && (r.srcset = n.srcSet);
			}
		} catch (t) {
			df(e, e.return, t);
		}
	}
	function El(e, t, n) {
		try {
			var r = e.stateNode;
			ip(r, e.type, n, t), r[Ct] = t;
		} catch (t) {
			df(e, e.return, t);
		}
	}
	function Dl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Sp(e.type) || e.tag === 4;
	}
	function Ol(e) {
		e: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || Dl(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && Sp(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function kl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = yn)), bl(e, r), Kt = !0;
		else if (i !== 4 && (i === 27 && (bl(e, r), r = null, Sp(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null)) for (kl(e, t, n, r), e = e.sibling; e !== null;) kl(e, t, n, r), e = e.sibling;
	}
	function Al(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), bl(e, r), Kt = !0;
		else if (i !== 4 && (i === 27 && (bl(e, r), r = null, Sp(e.type) && (n = e.stateNode)), e = e.child, e !== null)) for (Al(e, t, n, r), e = e.sibling; e !== null;) Al(e, t, n, r), e = e.sibling;
	}
	function jl(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			np(t, r, n), t[St] = e, t[Ct] = n;
		} catch (t) {
			df(e, e.return, t);
		}
	}
	var Ml = !1, Nl = null;
	function Pl(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (Ml = !0);
	}
	var Fl = null;
	function Il() {
		var e = Fl;
		return Fl = null, e;
	}
	var Ll = 0;
	function Rl(e, t, n, r, i) {
		return Ll = 0, zl(e.child, t, n, r, i);
	}
	function zl(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = Op(o);
					r.push(s), s.view && (a = !0);
				} else a || Op(o).view && (a = !0);
				Ml = !0, Tp(o, Ll === 0 ? t : t + "_" + Ll, n), Ll++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || zl(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function Bl(e, t) {
		for (; e !== null;) e.tag === 5 ? Ep(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || Bl(e.child, t), e = e.sibling;
	}
	function Vl(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (Vl(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				t = _i(t.default, t.share), t !== "none" && (Rl(e, n, t, null, !1) || Bl(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function Hl(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = hi(r, n), a = _i(r.default, n.paired ? r.share : r.enter);
			a === "none" ? Vl(e) : Rl(e, i, a, null, !1) ? (Vl(e), n.paired || t || jd(e, r.onEnter)) : Bl(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Hl(e, t), e = e.sibling;
		else Vl(e);
	}
	function Ul(e) {
		if (Nl !== null && Nl.size !== 0) {
			var t = Nl;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = _i(n.default, n.share);
								if (a !== "none" && (Rl(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, jd(e, n.onShare)) : Bl(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					Ul(e);
				}
				e = e.sibling;
			}
		}
	}
	function Wl(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = hi(t, e.stateNode), r = Nl === null ? void 0 : Nl.get(n), i = _i(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (Rl(e, n, i, null, !1) ? r === void 0 ? jd(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, Nl.delete(n), jd(e, t.onShare)) : Bl(e.child, !1)), Nl !== null && Ul(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Wl(e), e = e.sibling;
		else Nl !== null && Ul(e);
	}
	function Gl(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = hi(t, e.stateNode);
				t = _i(t.default, t.update), e.flags &= -5, t !== "none" && Rl(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && Gl(e);
			e = e.sibling;
		}
	}
	function Kl(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, Bl(e.child, !1));
				}
				Kl(e);
			}
			e = e.sibling;
		}
	}
	function ql(e) {
		if (e.tag === 30) e.stateNode.paired = null, Bl(e.child, !1), Kl(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) ql(e), e = e.sibling;
		else Kl(e);
	}
	function Jl(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? Bl(e.child, !1) : e.subtreeFlags & 33554432 && Jl(e), e = e.sibling;
	}
	function Yl(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && Ll < a.length) {
					var l = a[Ll], u = Op(c);
					(l.view || u.view) && (s = !0);
					var d;
					if (d = !(e.flags & 4)) {
						if (u.clip) d = !0;
						else {
							d = l.rect;
							var f = u.rect;
							d = d.y !== f.y || d.x !== f.x || d.height !== f.height || d.width !== f.width;
						}
					}
					d && (e.flags |= 4), u.abs ? u = !l.abs : (l = l.rect, u = u.rect, u = l.height !== u.height || l.width !== u.width), u && (e.flags |= 32);
				} else e.flags |= 32;
				e.flags & 4 && Tp(c, Ll === 0 ? n : n + "_" + Ll, i), s && e.flags & 4 || (Fl === null && (Fl = []), Fl.push(c, Ll === 0 ? r : r + "_" + Ll, t.memoizedProps)), Ll++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : Yl(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function Xl(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = hi(n, r), a = _i(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(kp);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				Ll = 0, i = Yl(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || jd(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && Xl(e, t);
			e = e.sibling;
		}
	}
	var Zl = !1, Ql = !1, $l = !1, eu = !1, tu = typeof WeakSet == "function" ? WeakSet : Set, nu = null, ru = !1, iu = !1, au = !1, ou = !1;
	function su(e, t, n) {
		if (e = e.containerInfo, sp = gh, e = Gr(e), Kr(e)) {
			if ("selectionStart" in e) var r = {
				start: e.selectionStart,
				end: e.selectionEnd
			};
			else e: {
				r = (r = e.ownerDocument) && r.defaultView || window;
				var i = r.getSelection && r.getSelection();
				if (i && i.rangeCount !== 0) {
					r = i.anchorNode;
					var a = i.anchorOffset, o = i.focusNode;
					i = i.focusOffset;
					try {
						r.nodeType, o.nodeType;
					} catch {
						r = null;
						break e;
					}
					var s = 0, c = -1, l = -1, u = 0, d = 0, f = e, p = null;
					t: for (;;) {
						for (var m; f !== r || a !== 0 && f.nodeType !== 3 || (c = s + a), f !== o || i !== 0 && f.nodeType !== 3 || (l = s + i), f.nodeType === 3 && (s += f.nodeValue.length), (m = f.firstChild) !== null;) p = f, f = m;
						for (;;) {
							if (f === e) break t;
							if (p === r && ++u === a && (c = s), p === o && ++d === i && (l = s), (m = f.nextSibling) !== null) break;
							f = p, p = f.parentNode;
						}
						f = m;
					}
					r = c === -1 || l === -1 ? null : {
						start: c,
						end: l
					};
				} else r = null;
			}
			r ||= {
				start: 0,
				end: 0
			};
		} else r = null;
		for (cp = {
			focusedElem: e,
			selectionRange: r
		}, gh = !1, n = (n & 335544064) === n, nu = t, t = n ? 9270 : 1024; nu !== null;) {
			if (e = nu, n && (r = e.deletions, r !== null)) for (a = 0; a < r.length; a++) n && Wl(r[a]);
			if (e.alternate === null && e.flags & 2) n && Pl(e), cu(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && Wl(r), cu(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && Pl(e), cu(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, nu = r) : (n && Gl(e), cu(n));
			}
		}
		Nl = null;
	}
	function cu(e) {
		for (; nu !== null;) {
			var t = nu, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = hc(t.type, a);
							n = o.getSnapshotBeforeUpdate(s, r), o.__reactInternalSnapshotBeforeUpdate = n;
						} catch (e) {
							df(t, t.return, e);
						}
					}
					break;
				case 3:
					if (a & 1024) {
						if (r = t.stateNode.containerInfo, n = r.nodeType, n === 9) nm(r);
						else if (n === 1) switch (r.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								nm(r);
								break;
							default: r.textContent = "";
						}
					}
					break;
				case 5:
				case 26:
				case 27:
				case 6:
				case 4:
				case 17: break;
				case 30:
					n && r !== null && (n = hi(r.memoizedProps, r.stateNode), a = t.memoizedProps, a = _i(a.default, a.update), a !== "none" && Rl(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if (r = t.sibling, r !== null) {
				r.return = t.return, nu = r;
				break;
			}
			nu = t.return;
		}
	}
	function lu(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				ku(e, n), r & 4 && ml(5, n);
				break;
			case 1:
				if (ku(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						df(n, n.return, e);
					}
					else {
						var i = hc(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							df(n, n.return, e);
						}
					}
				}
				r & 64 && gl(n), r & 512 && vl(n, n.return);
				break;
			case 3:
				if (ku(e, n), r & 64 && (e = n.updateQueue, e !== null)) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
						case 1: t = n.child.stateNode;
					}
					try {
						bo(e, t);
					} catch (e) {
						df(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && jl(n);
			case 26:
			case 5:
				ku(e, n), t === null && r & 4 && Tl(n), r & 512 && vl(n, n.return);
				break;
			case 12:
				ku(e, n);
				break;
			case 31:
				ku(e, n), r & 4 && vu(e, n);
				break;
			case 13:
				ku(e, n), r & 4 && yu(e, n), r & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = hf.bind(null, n), cm(e, n))));
				break;
			case 22:
				if (r = n.memoizedState !== null || Zl, !r) {
					var a = t !== null && t.memoizedState !== null || Ql;
					t = Zl, i = Ql, Zl = r, (Ql = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), ju(e, n, r)) : ku(e, n), Zl = t, Ql = i;
				}
				break;
			case 30:
				ku(e, n), r & 512 && vl(n, n.return);
				break;
			case 7: r & 512 && vl(n, n.return);
			default: ku(e, n);
		}
	}
	function uu(e, t) {
		for (e = e.child; e !== null;) du(e, t), e = e.sibling;
	}
	function du(e, t) {
		switch (e.tag) {
			case 5:
			case 26:
				try {
					var n = e.stateNode;
					if (t) {
						var r = n.style;
						typeof r.setProperty == "function" ? r.setProperty("display", "none", "important") : r.display = "none";
					} else {
						var i = e.stateNode, a = e.memoizedProps.style, o = a != null && a.hasOwnProperty("display") ? a.display : null;
						i.style.display = o == null || typeof o == "boolean" ? "" : ("" + o).trim();
					}
				} catch (t) {
					df(e, e.return, t);
				}
				fu(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, Kt = !0;
				} catch (t) {
					df(e, e.return, t);
				}
				break;
			case 18:
				try {
					var s = e.stateNode;
					t ? wp(s, !0) : wp(e.stateNode, !1);
				} catch (t) {
					df(e, e.return, t);
				}
				break;
			case 22:
			case 23:
				e.memoizedState === null && uu(e, t);
				break;
			default: uu(e, t);
		}
	}
	function fu(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			e: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						du(n, r);
						break e;
					case 22:
						n.memoizedState === null && fu(n, r);
						break e;
					default: fu(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function pu(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, pu(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && jt(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var mu = null, hu = !1;
	function gu(e, t, n) {
		for (n = n.child; n !== null;) _u(e, t, n), n = n.sibling;
	}
	function _u(e, t, n) {
		if (Xe && typeof Xe.onCommitFiberUnmount == "function") try {
			Xe.onCommitFiberUnmount(Ye, n);
		} catch {}
		switch (n.tag) {
			case 26:
				Ql || yl(n, t), gu(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !Ql && (n = n.stateNode, n.parentNode.removeChild(n));
				break;
			case 27:
				Ql || yl(n, t), Sl(n);
				var r = mu, i = hu;
				Sp(n.type) && (mu = n.stateNode, hu = !1), gu(e, t, n), gm(n.stateNode, n.type, n.memoizedProps), mu = r, hu = i;
				break;
			case 5: Ql || yl(n, t), Sl(n);
			case 6:
				if (n.tag === 6 && Sl(n), r = mu, i = hu, mu = null, gu(e, t, n), mu = r, hu = i, mu !== null) {
					if (hu) try {
						(mu.nodeType === 9 ? mu.body : mu.nodeName === "HTML" ? mu.ownerDocument.body : mu).removeChild(n.stateNode), Kt = !0;
					} catch (e) {
						df(n, t, e);
					}
					else try {
						mu.removeChild(n.stateNode), Kt = !0;
					} catch (e) {
						df(n, t, e);
					}
				}
				break;
			case 18:
				mu !== null && (hu ? (e = mu, Cp(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), Hh(e)) : Cp(mu, n.stateNode));
				break;
			case 4:
				r = mu, i = hu, mu = n.stateNode.containerInfo, hu = !0, gu(e, t, n), mu = r, hu = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				hl(2, n, t), Ql || hl(4, n, t), gu(e, t, n);
				break;
			case 1:
				Ql || (yl(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function" && _l(n, t, r)), gu(e, t, n);
				break;
			case 21:
				gu(e, t, n);
				break;
			case 22:
				Ql = (r = Ql) || n.memoizedState !== null, gu(e, t, n), Ql = r;
				break;
			case 30:
				yl(n, t), gu(e, t, n);
				break;
			case 7:
				Ql || yl(n, t), gu(e, t, n);
				break;
			default: gu(e, t, n);
		}
	}
	function vu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
			e = e.dehydrated;
			try {
				Hh(e);
			} catch (e) {
				df(t, t.return, e);
			}
		}
	}
	function yu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null)))) try {
			Hh(e);
		} catch (e) {
			df(t, t.return, e);
		}
	}
	function bu(e) {
		switch (e.tag) {
			case 31:
			case 13:
			case 19:
				var t = e.stateNode;
				return t === null && (t = e.stateNode = new tu()), t;
			case 22: return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new tu()), t;
			default: throw Error(i(435, e.tag));
		}
	}
	function xu(e, t) {
		var n = bu(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = gf.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function Su(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var a = 0; a < r.length; a++) {
			var o = r[a], s = e, c = t, l = c;
			e: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (Sp(l.type)) {
							mu = l.stateNode, hu = !1;
							break e;
						}
						break;
					case 5:
						mu = l.stateNode, hu = !1;
						break e;
					case 3:
					case 4:
						mu = l.stateNode.containerInfo, hu = !0;
						break e;
				}
				l = l.return;
			}
			if (mu === null) throw Error(i(160));
			_u(s, c, o), mu = null, hu = !1, s = o.alternate, s !== null && (s.return = null), o.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) wu(t, e, n), t = t.sibling;
	}
	var Cu = null;
	function wu(e, t, n) {
		var r = e.alternate, a = e.flags;
		switch (e.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (a & 4 && (r = e.updateQueue, r = r === null ? null : r.events, r !== null)) for (var o = 0; o < r.length; o++) {
					var s = r[o];
					s.ref.impl = s.nextImpl;
				}
				Su(t, e, n), Tu(e), a & 4 && (hl(3, e, e.return), ml(3, e), hl(5, e, e.return));
				break;
			case 1:
				Su(t, e, n), Tu(e), a & 512 && (Ql || r === null || yl(r, r.return)), a & 64 && Zl && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
				break;
			case 26:
				if (o = Cu, Su(t, e, n), Tu(e), a & 512 && (Ql || r === null || yl(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (Zl) e.stateNode = fp(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									e: {
										t = e.type, n = e.memoizedProps, a = o.ownerDocument || o;
										t: switch (t) {
											case "title":
												r = a.getElementsByTagName("title")[0], (!r || r[kt] || r[St] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), np(r, t, n), r[St] = e, It(r), t = r;
												break e;
											case "link":
												if (o = Gm("link", "href", a).get(t + (n.href || ""))) {
													for (s = 0; s < o.length; s++) if (r = o[s], r.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && r.getAttribute("rel") === (n.rel == null ? null : n.rel) && r.getAttribute("title") === (n.title == null ? null : n.title) && r.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), np(r, t, n), a.head.appendChild(r);
												break;
											case "meta":
												if (o = Gm("meta", "content", a).get(t + (n.content || ""))) {
													for (s = 0; s < o.length; s++) if (r = o[s], r.getAttribute("content") === (n.content == null ? null : "" + n.content) && r.getAttribute("name") === (n.name == null ? null : n.name) && r.getAttribute("property") === (n.property == null ? null : n.property) && r.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && r.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), np(r, t, n), a.head.appendChild(r);
												break;
											default: throw Error(i(468, t));
										}
										r[St] = e, It(r), t = r;
									}
									e.stateNode = t;
								}
							} else Zl || Km(o, e.type, e.stateNode);
						} else e.stateNode = Bm(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && El(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode, t === null || Ql || t.parentNode.removeChild(t)) : a.count--, n === null ? Zl || Km(o, e.type, e.stateNode) : Bm(o, n, e.memoizedProps));
				}
				break;
			case 27:
				Su(t, e, n), Tu(e), a & 512 && (Ql || r === null || yl(r, r.return)), r !== null && a & 4 && El(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = $l, $l = !1, Su(t, e, n), $l = o, Tu(e), a & 512 && (Ql || r === null || yl(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						dn(t, ""), Kt = !0;
					} catch (t) {
						df(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, El(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (eu = !0);
				break;
			case 6:
				if (Su(t, e, n), Tu(e), a & 4) {
					if (e.stateNode === null) throw Error(i(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, Kt = !0;
					} catch (t) {
						df(e, e.return, t);
					}
				}
				break;
			case 3:
				if (Kt = !1, Wm = null, o = Cu, Cu = bm(t.containerInfo), Su(t, e, n), Cu = o, Tu(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					Hh(t.containerInfo);
				} catch (t) {
					df(e, e.return, t);
				}
				eu && (eu = !1, Eu(e)), Kt = !1;
				break;
			case 4:
				a = $l, $l = Zl, r = qt(), o = Cu, Cu = bm(e.stateNode.containerInfo), Su(t, e, n), Tu(e), Cu = o, Kt && iu && (au = !0), Kt = r, $l = a;
				break;
			case 12:
				Su(t, e, n), Tu(e);
				break;
			case 31:
				Su(t, e, n), Tu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, xu(e, t)));
				break;
			case 13:
				Su(t, e, n), Tu(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (fd = Be()), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, xu(e, t)));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = Zl, l = Ql, u = $l;
				Zl = c || o, $l = u || o, Ql = l || s, Su(t, e, n), Ql = l, $l = u, Zl = c, Tu(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || Zl || Ql || (t = s || Ql, n = Zl, r = Ql, Zl = o || Zl, Ql = t, Au(e, 2), Zl = n, Ql = r), !o && $l || uu(e, o)), a & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, xu(e, n))));
				break;
			case 19:
				Su(t, e, n), Tu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, xu(e, t)));
				break;
			case 30:
				a & 512 && (Ql || r === null || yl(r, r.return)), a = qt(), o = iu, s = (n & 335544064) === n, c = e.memoizedProps, iu = s && _i(c.default, c.update) !== "none", Su(t, e, n), Tu(e), s && r !== null && Kt && (e.flags |= 4), iu = o, Kt = a;
				break;
			case 21: break;
			case 7: a & 512 && (Ql || r === null || yl(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: Su(t, e, n), Tu(e);
		}
	}
	function Tu(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (Dl(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (wl(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (Cl(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						Al(e, Ol(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (dn(l, ""), n.flags &= -33), Al(e, Ol(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						kl(e, Ol(e), u, s);
						break;
					default: throw Error(i(161));
				}
			} catch (t) {
				df(e, e.return, t);
			}
			e.flags &= -3;
		}
		t & 4096 && (e.flags &= -4097);
	}
	function Eu(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			Eu(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, gh = !0, t.reset(), gh = !1), e = e.sibling;
		}
	}
	function Du(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) Ou(t, e), t = t.sibling;
		else Xl(t, !1);
	}
	function Ou(e, t) {
		var n = e.alternate;
		if (n === null) Hl(e, !1);
		else switch (e.tag) {
			case 3:
				if (ou = ru = !1, Il(), Du(t, e), !ru && !au) {
					if (e = Fl, e !== null) for (var r = 0; r < e.length; r += 3) {
						n = e[r];
						var i = e[r + 1];
						Ep(n, e[r + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + i + ")"
						});
					}
					e = t.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate({
						opacity: [0, 0],
						pointerEvents: ["none", "none"]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition-group(root)"
					}), e.animate({
						width: [0, 0],
						height: [0, 0]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition"
					})), ou = !0;
				}
				Fl = null;
				break;
			case 5:
				Du(t, e);
				break;
			case 4:
				r = ru, ru = !1, Du(t, e), ru && (au = !0), ru = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? Du(t, e) : Hl(e, !1));
				break;
			case 30:
				r = ru, i = Il(), ru = !1, Du(t, e), ru && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = hi(a, o), o = hi(n.memoizedProps, o);
				var s = _i(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, Ll = 0, t = Yl(e, n, t, o, s, a, !0), Ll !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (jd(e, e.memoizedProps.onUpdate), Fl = i) : i !== null && (i.push.apply(i, Fl), Fl = i), ru = e.flags & 32 ? !0 : r;
				break;
			default: Du(t, e);
		}
	}
	function ku(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) lu(e, t.alternate, t), t = t.sibling;
	}
	function Au(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					hl(4, n, n.return), Au(n, r);
					break;
				case 1:
					yl(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && _l(n, n.return, i), Au(n, r);
					break;
				case 27: r & 2 && gm(n.stateNode, n.type, n.memoizedProps);
				case 5:
					yl(n, n.return), n.tag !== 5 && n.tag !== 27 || Sl(n), Au(n, r);
					break;
				case 6:
					Sl(n);
					break;
				case 26:
					yl(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || Ql || i.parentNode.removeChild(i), Au(n, r);
					break;
				case 22:
					n.memoizedState === null && Au(n, r);
					break;
				case 30:
					yl(n, n.return), Au(n, r);
					break;
				case 7: yl(n, n.return);
				default: Au(n, r);
			}
			e = e.sibling;
		}
	}
	function ju(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					ju(i, a, n), ml(4, a);
					break;
				case 1:
					if (ju(i, a, n), r = a, i = r.stateNode, typeof i.componentDidMount == "function") try {
						i.componentDidMount();
					} catch (e) {
						df(r, r.return, e);
					}
					if (r = a, i = r.updateQueue, i !== null) {
						var c = r.stateNode;
						try {
							var l = i.shared.hiddenCallbacks;
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) yo(l[i], c);
						} catch (e) {
							df(r, r.return, e);
						}
					}
					s && o & 64 && gl(a), vl(a, a.return);
					break;
				case 27: n & 2 && jl(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || xl(a), ju(i, a, n), s && r === null && o & 4 && Tl(a), vl(a, a.return);
					break;
				case 6:
					xl(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || Zl || Km(bm(c.ownerDocument), a.type, c), ju(i, a, n), s && r === null && o & 4 && Tl(a), vl(a, a.return);
					break;
				case 12:
					ju(i, a, n);
					break;
				case 31:
					ju(i, a, n), s && o & 4 && vu(i, a);
					break;
				case 13:
					ju(i, a, n), s && o & 4 && yu(i, a);
					break;
				case 22:
					a.memoizedState === null && ju(i, a, n), vl(a, a.return);
					break;
				case 30:
					ju(i, a, n), vl(a, a.return);
					break;
				case 7: vl(a, a.return);
				default: ju(i, a, n);
			}
			t = t.sibling;
		}
	}
	function Mu(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Oa(n));
	}
	function Nu(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Oa(e));
	}
	function Pu(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) Fu(e, t, n, r), t = t.sibling;
		else i && Jl(t);
	}
	function Fu(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && ql(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				Pu(e, t, n, r), a & 2048 && ml(9, t);
				break;
			case 1:
				Pu(e, t, n, r);
				break;
			case 3:
				Pu(e, t, n, r), i && ou && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== a && (t.refCount++, a != null && Oa(a)));
				break;
			case 12:
				if (a & 2048) {
					Pu(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						df(t, t.return, e);
					}
				} else Pu(e, t, n, r);
				break;
			case 31:
			case 13:
				Pu(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && ql(t), o._visibility & 2 ? Pu(e, t, n, r) : (o._visibility |= 2, Iu(e, t, n, r, !!(t.subtreeFlags & 10256) || !1))) : (i && s !== null && s.memoizedState === null && ql(s), o._visibility & 2 ? Pu(e, t, n, r) : Lu(e, t)), a & 2048 && Mu(s, t);
				break;
			case 24:
				Pu(e, t, n, r), a & 2048 && Nu(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate, a !== null && (Bl(a.child, !0), Bl(t.child, !0))), Pu(e, t, n, r);
				break;
			default: Pu(e, t, n, r);
		}
	}
	function Iu(e, t, n, r, i) {
		for (i &&= !!(t.subtreeFlags & 10256) || !1, t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					Iu(a, o, s, c, i), ml(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, Iu(a, o, s, c, i)) : u._visibility & 2 ? Iu(a, o, s, c, i) : Lu(a, o), i && l & 2048 && Mu(o.alternate, o);
					break;
				case 24:
					Iu(a, o, s, c, i), i && l & 2048 && Nu(o.alternate, o);
					break;
				default: Iu(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function Lu(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					Lu(n, r), i & 2048 && Mu(r.alternate, r);
					break;
				case 24:
					Lu(n, r), i & 2048 && Nu(r.alternate, r);
					break;
				default: Lu(n, r);
			}
			t = t.sibling;
		}
	}
	var Ru = 8192;
	function zu(e, t, n) {
		if (e.subtreeFlags & Ru) for (e = e.child; e !== null;) Bu(e, t, n), e = e.sibling;
	}
	function Bu(e, t, n) {
		switch (e.tag) {
			case 26:
				zu(e, t, n), e.flags & Ru && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && Zm(n, e)) : Qm(n, Cu, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				zu(e, t, n), e.flags & Ru && (e = e.stateNode, (t & 335544128) === t && Zm(n, e));
				break;
			case 3:
			case 4:
				var r = Cu;
				Cu = bm(e.stateNode.containerInfo), zu(e, t, n), Cu = r;
				break;
			case 22:
				e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = Ru, Ru = 16777216, zu(e, t, n), Ru = r) : zu(e, t, n));
				break;
			case 30:
				if ((e.flags & Ru) !== 0 && (r = e.memoizedProps.name, r != null && r !== "auto")) {
					var i = e.stateNode;
					i.paired = null, Nl === null && (Nl = new Map()), Nl.set(r, i);
				}
				zu(e, t, n);
				break;
			default: zu(e, t, n);
		}
	}
	function Vu(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child, e !== null)) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function Hu(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				nu = r, Gu(r, e);
			}
			Vu(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) Uu(e), e = e.sibling;
	}
	function Uu(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				Hu(e), e.flags & 2048 && hl(9, e, e.return);
				break;
			case 3:
			case 12:
				Hu(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Wu(e)) : Hu(e);
				break;
			default: Hu(e);
		}
	}
	function Wu(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				nu = r, Gu(r, e);
			}
			Vu(e);
		}
		for (e = e.child; e !== null;) {
			switch (t = e, t.tag) {
				case 0:
				case 11:
				case 15:
					hl(8, t, t.return), Wu(t);
					break;
				case 22:
					n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, Wu(t));
					break;
				default: Wu(t);
			}
			e = e.sibling;
		}
	}
	function Gu(e, t) {
		for (; nu !== null;) {
			var n = nu;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					hl(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: Oa(n.memoizedState.cache);
			}
			if (r = n.child, r !== null) r.return = n, nu = r;
			else for (n = e; nu !== null;) {
				r = nu;
				var i = r.sibling, a = r.return;
				if (pu(r), r === n) {
					nu = null;
					break;
				}
				if (i !== null) {
					i.return = a, nu = i;
					break;
				}
				nu = a;
			}
		}
	}
	var Ku = {
		getCacheForType: function(e) {
			var t = ba(Ea), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return ba(Ea).controller.signal;
		}
	}, qu = typeof WeakMap == "function" ? WeakMap : Map, Ju = 0, Yu = null, Xu = null, Q = 0, Zu = 0, Qu = null, $u = !1, ed = !1, td = !1, nd = 0, rd = 0, id = 0, ad = 0, od = 0, sd = 0, cd = 0, ld = null, ud = null, dd = !1, fd = 0, pd = 0, md = 1e400, hd = null, gd = null, _d = 0, vd = null, yd = null, bd = 0, xd = 0, Sd = null, Cd = null, wd = null, Td = null, Ed = null, Dd = 0, Od = null;
	function kd() {
		return Ju & 2 && Q !== 0 ? Q & -Q : L.T === null ? yt() : Mf();
	}
	function Ad() {
		if (sd === 0) {
			if (!(Q & 536870912) || W) {
				var e = rt;
				rt <<= 1, !(rt & 3932160) && (rt = 262144), sd = e;
			} else sd = 536870912;
		}
		return e = Eo.current, e !== null && (e.flags |= 32), sd;
	}
	function jd(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = Pp(hi(e.memoizedProps, n))), Td === null && (Td = []), Td.push(t.bind(null, r));
		}
	}
	function $(e, t, n) {
		(e === Yu && (Zu === 2 || Zu === 9) || e.cancelPendingCommit !== null) && (Rd(e, 0), Fd(e, Q, sd, !1)), ft(e, n), Ju & 2 && e === Yu || (e === Yu && (!(Ju & 2) && (ad |= n), rd === 4 && Fd(e, Q, sd, !1)), wf(e));
	}
	function Md(e, t, n) {
		if (Ju & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || st(e, t), a = r ? Kd(e, t) : Wd(e, t, !0), o = r;
		do {
			if (a === 0) {
				ed && !r && Fd(e, t, 0, !1);
				break;
			}
			if (n = e.current.alternate, o && !Pd(n)) a = Wd(e, t, !1), o = !1;
			else {
				if (a === 2) {
					if (o = t, e.errorRecoveryDisabledLanes & o) var s = 0;
					else s = e.pendingLanes & -536870913, s = s === 0 ? s & 536870912 ? 536870912 : 0 : s;
					if (s !== 0) {
						t = s;
						e: {
							var c = e;
							a = ld;
							var l = c.current.memoizedState.isDehydrated;
							if (l && (Rd(c, s).flags |= 256), s = Wd(c, s, !1), s !== 2 && s !== 6) {
								if (td && !l) {
									c.errorRecoveryDisabledLanes |= o, ad |= o, a = 4;
									break e;
								}
								o = ud, ud = a, o !== null && (ud === null ? ud = o : ud.push.apply(ud, o));
							}
							a = s;
						}
						if (o = !1, a !== 2) continue;
					}
				}
				if (a === 1) {
					Rd(e, 0), Fd(e, t, 0, !0);
					break;
				}
				e: {
					switch (r = e, o = a) {
						case 0:
						case 1: throw Error(i(345));
						case 4: if ((t & 4194048) !== t && (t & 62914560) !== t) break;
						case 6:
							Fd(r, t, sd, !$u);
							break e;
						case 2:
							ud = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(i(329));
					}
					if ((t & 62914560) === t && (a = fd + 300 - Be(), 10 < a)) {
						if (Fd(r, t, sd, !$u), ot(r, 0, !0) !== 0) break e;
						bd = t, r.timeoutHandle = gp(Nd.bind(null, r, n, ud, hd, dd, t, sd, ad, cd, $u, o, "Throttled", -0, 0), a);
						break e;
					}
					Nd(r, n, ud, hd, dd, t, sd, ad, cd, $u, o, null, -0, 0);
				}
				break;
			}
		} while (1);
		wf(e);
	}
	function Nd(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
		e.timeoutHandle = -1;
		var m = t.subtreeFlags, h = (a & 335544064) === a;
		d = null, (h || m & 8192 || (m & 16785408) == 16785408) && (d = {
			stylesheets: null,
			count: 0,
			imgCount: 0,
			imgBytes: 0,
			suspenseyImages: [],
			waitingForImages: !0,
			waitingForViewTransition: !1,
			unsuspend: yn
		}, Nl = null, Bu(t, a, d), h && (m = d, h = e.containerInfo, h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition, h != null && (m.count++, m.waitingForViewTransition = !0, m = nh.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? fd - Be() : (a & 4194048) === a ? pd - Be() : 0, m = eh(d, m), m !== null) ? (bd = a, e.cancelPendingCommit = m($d.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), Fd(e, a, o, !l)) : $d(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function Pd(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null))) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!zr(a(), i)) return !1;
				} catch {
					return !1;
				}
			}
			if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
			else {
				if (t === e) break;
				for (; t.sibling === null;) {
					if (t.return === null || t.return === e) return !0;
					t = t.return;
				}
				t.sibling.return = t.return, t = t.sibling;
			}
		}
		return !0;
	}
	function Fd(e, t, n, r) {
		t = ct(e, t), t &= ~od, t &= ~ad, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - Qe(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && mt(e, n, t);
	}
	function Id() {
		return Ju & 6 ? !0 : (Tf(0, !1), !1);
	}
	function Ld() {
		if (Xu !== null) {
			if (Zu === 0) var e = Xu.return;
			else e = Xu, pa = fa = null, ts(e), eo = null, to = 0, e = Xu;
			for (; e !== null;) pl(e.alternate, e), e = e.return;
			Xu = null;
		}
	}
	function Rd(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, _p(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), bd = 0, Ld(), Yu = e, Xu = n = Ai(e.current, null), Q = t, Zu = 0, Qu = null, $u = !1, ed = st(e, t), td = !1, cd = sd = od = ad = id = rd = 0, ud = ld = null, dd = !1, nd = ct(e, t), U(), n;
	}
	function zd(e, t) {
		K = null, L.H = cc, t === Wa || t === Ka ? (t = Qa(), Zu = 3) : t === Ga ? (t = Qa(), Zu = 4) : Zu = t === Tc ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, Qu = t, Xu === null && (rd = 1, yc(e, Ri(t, e.current)));
	}
	function Bd() {
		var e = Eo.current;
		return e === null ? !0 : (Q & 4194048) === Q ? Do === null : (Q & 62914560) === Q || Q & 536870912 ? e === Do : !1;
	}
	function Vd() {
		var e = L.H;
		return L.H = cc, e === null ? cc : e;
	}
	function Hd() {
		var e = L.A;
		return L.A = Ku, e;
	}
	function Ud() {
		rd = 4, $u || (Q & 4194048) !== Q && Eo.current !== null || (ed = !0), !(id & 0x7ffffff) && !(ad & 0x7ffffff) || Yu === null || Fd(Yu, Q, sd, !1);
	}
	function Wd(e, t, n) {
		var r = Ju;
		Ju |= 2;
		var i = Vd(), a = Hd();
		(Yu !== e || Q !== t) && (hd = null, Rd(e, t)), t = !1;
		var o = rd;
		e: do
			try {
				if (Zu !== 0 && Xu !== null) {
					var s = Xu, c = Qu;
					switch (Zu) {
						case 8:
							Ld(), o = 6;
							break e;
						case 3:
						case 2:
						case 9:
						case 6:
							Eo.current === null && (t = !0);
							var l = Zu;
							if (Zu = 0, Qu = null, Xd(e, s, c, l), n && ed) {
								o = 0;
								break e;
							}
							break;
						default: l = Zu, Zu = 0, Qu = null, Xd(e, s, c, l);
					}
				}
				Gd(), o = rd;
				break;
			} catch (t) {
				zd(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, pa = fa = null, Ju = r, L.H = i, L.A = a, Xu === null && (Yu = null, Q = 0, U()), o;
	}
	function Gd() {
		for (; Xu !== null;) Jd(Xu);
	}
	function Kd(e, t) {
		var n = Ju;
		Ju |= 2;
		var r = Vd(), a = Hd();
		Yu !== e || Q !== t ? (hd = null, md = Be() + 500, Rd(e, t)) : ed = st(e, t);
		e: do
			try {
				if (Zu !== 0 && Xu !== null) {
					t = Xu;
					var o = Qu;
					t: switch (Zu) {
						case 1:
							Zu = 0, Qu = null, Xd(e, t, o, 1);
							break;
						case 2:
						case 9:
							if (Ja(o)) {
								Zu = 0, Qu = null, Yd(t);
								break;
							}
							t = function() {
								Zu !== 2 && Zu !== 9 || Yu !== e || (Zu = 7), wf(e);
							}, o.then(t, t);
							break e;
						case 3:
							Zu = 7;
							break e;
						case 4:
							Zu = 5;
							break e;
						case 7:
							Ja(o) ? (Zu = 0, Qu = null, Yd(t)) : (Zu = 0, Qu = null, Xd(e, t, o, 7));
							break;
						case 5:
							var s = null;
							switch (Xu.tag) {
								case 26: s = Xu.memoizedState;
								case 5:
								case 27:
									var c = Xu;
									if (s ? Ym(s) : c.stateNode.complete) {
										Zu = 0, Qu = null;
										var l = c.sibling;
										if (l !== null) Xu = l;
										else {
											var u = c.return;
											u === null ? Xu = null : (Xu = u, Zd(u));
										}
										break t;
									}
							}
							Zu = 0, Qu = null, Xd(e, t, o, 5);
							break;
						case 6:
							Zu = 0, Qu = null, Xd(e, t, o, 6);
							break;
						case 8:
							Ld(), rd = 6;
							break e;
						default: throw Error(i(462));
					}
				}
				qd();
				break;
			} catch (t) {
				zd(e, t);
			}
		while (1);
		return pa = fa = null, L.H = r, L.A = a, Ju = n, Xu === null ? (Yu = null, Q = 0, U(), rd) : 0;
	}
	function qd() {
		for (; Xu !== null && !Re();) Jd(Xu);
	}
	function Jd(e) {
		var t = il(e.alternate, e, nd);
		e.memoizedProps = e.pendingProps, t === null ? Zd(e) : Xu = t;
	}
	function Yd(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = zc(n, t, t.pendingProps, t.type, void 0, Q);
				break;
			case 11:
				t = zc(n, t, t.pendingProps, t.type.render, t.ref, Q);
				break;
			case 5:
				ts(t);
				var r = t;
				r === $i && (W ? (oa(r), r.tag === 5 && r.stateNode != null && (ea = r.stateNode)) : (oa(r), W = !0));
			default: pl(n, t), t = Xu = ji(t, nd), t = il(n, t, nd);
		}
		e.memoizedProps = e.pendingProps, t === null ? Zd(e) : Xu = t;
	}
	function Xd(e, t, n, r) {
		pa = fa = null, ts(t), eo = null, to = 0;
		var i = t.return;
		try {
			if (wc(e, i, t, n, Q)) {
				rd = 1, yc(e, Ri(n, e.current)), Xu = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw Xu = i, t;
			rd = 1, yc(e, Ri(n, e.current)), Xu = null;
			return;
		}
		t.flags & 32768 ? (W || r === 1 ? e = !0 : ed || Q & 536870912 ? e = !1 : ($u = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = Eo.current, r !== null && r.tag === 13 && (r.flags |= 16384))), Qd(t, e)) : Zd(t);
	}
	function Zd(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				Qd(t, $u);
				return;
			}
			e = t.return;
			var n = dl(t.alternate, t, nd);
			if (n !== null) {
				Xu = n;
				return;
			}
			if (t = t.sibling, t !== null) {
				Xu = t;
				return;
			}
			Xu = t = e;
		} while (t !== null);
		rd === 0 && (rd = 5);
	}
	function Qd(e, t) {
		do {
			var n = fl(e.alternate, e);
			if (n !== null) {
				n.flags &= 32767, Xu = n;
				return;
			}
			if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
				Xu = e;
				return;
			}
			Xu = e = n;
		} while (e !== null);
		rd = 6, Xu = null;
	}
	function $d(e, t, n, r, a, o, s, c, l, u, d, f) {
		e.cancelPendingCommit = null;
		do
			cf();
		while (_d !== 0);
		if (Ju & 6) throw Error(i(327));
		if (t !== null) {
			if (t === e.current) throw Error(i(177));
			e === Yu && (Xu = Yu = null, Q = 0), yd = t, vd = e, bd = n, Sd = a, Cd = r, ef(e, t, n, s, c, l, f);
		}
	}
	function ef(e, t, n, r, i, a, o) {
		var s = t.lanes | t.childLanes;
		if (xd = s, s |= bi, pt(e, n, s, r, i, a), Td = null, (n & 335544064) === n ? (Ed = ja(e), r = 10262) : (Ed = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, _f(We, function() {
			return lf(), null;
		})) : (e.callbackNode = null, e.callbackPriority = 0), Ml = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
			r = L.T, L.T = null, i = me.p, me.p = 2, a = Ju, Ju |= 4;
			try {
				su(e, t, n);
			} finally {
				Ju = a, me.p = i, L.T = r;
			}
		}
		_d = 1, Ml ? wd = Mp(o, e.containerInfo, Ed, rf, af, nf, of, lf, tf, null, null) : (rf(), af(), of());
	}
	function tf(e) {
		_d !== 0 && (0, vd.onRecoverableError)(e, { componentStack: null });
	}
	function nf() {
		_d === 3 && (_d = 0, Ou(yd, vd), _d = 4);
	}
	function rf() {
		if (_d === 1) {
			_d = 0;
			var e = vd, t = yd, n = bd, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = L.T, L.T = null;
				var i = me.p;
				me.p = 2;
				var a = Ju;
				Ju |= 4;
				try {
					iu = au = !1, wu(t, e, n), n = cp;
					var o = Gr(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && Wr(s.ownerDocument.documentElement, s)) {
						if (c !== null && Kr(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = Ur(s, h), v = Ur(s, g);
									if (_ && v && (p.rangeCount !== 1 || p.anchorNode !== _.node || p.anchorOffset !== _.offset || p.focusNode !== v.node || p.focusOffset !== v.offset)) {
										var y = d.createRange();
										y.setStart(_.node, _.offset), p.removeAllRanges(), h > g ? (p.addRange(y), p.extend(v.node, v.offset)) : (y.setEnd(v.node, v.offset), p.addRange(y));
									}
								}
							}
						}
						for (d = [], p = s; p = p.parentNode;) p.nodeType === 1 && d.push({
							element: p,
							left: p.scrollLeft,
							top: p.scrollTop
						});
						for (typeof s.focus == "function" && s.focus(), s = 0; s < d.length; s++) {
							var b = d[s];
							b.element.scrollLeft = b.left, b.element.scrollTop = b.top;
						}
					}
					gh = !!sp, cp = sp = null;
				} finally {
					Ju = a, me.p = i, L.T = r;
				}
			}
			e.current = t, _d = 2;
		}
	}
	function af() {
		if (_d === 2) {
			_d = 0;
			var e = vd, t = yd, n = !!(t.flags & 8772);
			if (t.subtreeFlags & 8772 || n) {
				n = L.T, L.T = null;
				var r = me.p;
				me.p = 2;
				var i = Ju;
				Ju |= 4;
				try {
					lu(e, t.alternate, t);
				} finally {
					Ju = i, me.p = r, L.T = n;
				}
			}
			_d = 3;
		}
	}
	function of() {
		if (_d === 4 || _d === 3) {
			_d = 0;
			var e = wd;
			wd = null, ze();
			var t = vd, n = yd, r = bd, i = Cd, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? _d = 5 : (_d = 0, yd = vd = null, sf(t, t.pendingLanes)), a = t.pendingLanes, a === 0 && (gd = null), vt(r), n = n.stateNode, Xe && typeof Xe.onCommitFiberRoot == "function") try {
				Xe.onCommitFiberRoot(Ye, n, void 0, (n.current.flags & 128) == 128);
			} catch {}
			if (i !== null) {
				n = L.T, a = me.p, me.p = 2, L.T = null;
				try {
					for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
						var c = i[s];
						o(c.value, { componentStack: c.stack });
					}
				} finally {
					L.T = n, me.p = a;
				}
			}
			if (i = Td, o = Ed, Ed = null, i !== null && (Td = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) n = (0, i[c])(o), n !== void 0 && e.finished.finally(n);
			bd & 3 && cf(), wf(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === Od ? Dd++ : (Dd = 0, Od = t) : (Dd = 0, Od = null), Tf(0, !1);
		}
	}
	function sf(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Oa(t)));
	}
	function cf() {
		return wd !== null && (wd.skipTransition(), wd = null), rf(), af(), of(), lf();
	}
	function lf() {
		if (_d !== 5) return !1;
		var e = vd, t = xd;
		xd = 0;
		var n = vt(bd), r = L.T, a = me.p;
		try {
			me.p = 32 > n ? 32 : n, L.T = null, n = Sd, Sd = null;
			var o = vd, s = bd;
			if (_d = 0, yd = vd = null, bd = 0, Ju & 6) throw Error(i(331));
			var c = Ju;
			if (Ju |= 4, Uu(o.current), Fu(o, o.current, s, n), Ju = c, Tf(0, !1), Xe && typeof Xe.onPostCommitFiberRoot == "function") try {
				Xe.onPostCommitFiberRoot(Ye, o);
			} catch {}
			return !0;
		} finally {
			me.p = a, L.T = r, sf(e, t);
		}
	}
	function uf(e, t, n) {
		t = Ri(n, t), t = xc(e.stateNode, t, 2), e = po(e, t, 2), e !== null && (ft(e, 2), wf(e));
	}
	function df(e, t, n) {
		if (e.tag === 3) uf(e, e, n);
		else for (; t !== null;) {
			if (t.tag === 3) {
				uf(t, e, n);
				break;
			}
			if (t.tag === 1) {
				var r = t.stateNode;
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (gd === null || !gd.has(r))) {
					e = Ri(n, e), n = Sc(2), r = po(t, n, 2), r !== null && (Cc(n, r, t, e), ft(r, 2), wf(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function ff(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new qu();
			var i = new Set();
			r.set(t, i);
		} else i = r.get(t), i === void 0 && (i = new Set(), r.set(t, i));
		i.has(n) || (td = !0, i.add(n), e = pf.bind(null, e, t, n), t.then(e, e));
	}
	function pf(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, Yu === e && (Q & n) === n && (rd === 4 || rd === 3 && (Q & 62914560) === Q && 300 > Be() - fd ? Ju & 2 ? od |= n : Rd(e, 0) : od |= n, cd === Q && (cd = 0)), wf(e);
	}
	function mf(e, t) {
		t === 0 && (t = ut()), e = Ci(e, t), e !== null && (ft(e, t), wf(e));
	}
	function hf(e) {
		var t = e.memoizedState, n = 0;
		t !== null && (n = t.retryLane), mf(e, n);
	}
	function gf(e, t) {
		var n = 0;
		switch (e.tag) {
			case 31:
			case 13:
				var r = e.stateNode, a = e.memoizedState;
				a !== null && (n = a.retryLane);
				break;
			case 19:
				r = e.stateNode;
				break;
			case 22:
				r = e.stateNode._retryCache;
				break;
			default: throw Error(i(314));
		}
		r !== null && r.delete(t), mf(e, n);
	}
	function _f(e, t) {
		return Ie(e, t);
	}
	var vf = null, yf = null, bf = !1, xf = !1, Sf = !1, Cf = 0;
	function wf(e) {
		e !== yf && e.next === null && (yf === null ? vf = yf = e : yf = yf.next = e), xf = !0, bf || (bf = !0, jf());
	}
	function Tf(e, t) {
		if (!Sf && xf) {
			Sf = !0;
			do
				for (var n = !1, r = vf; r !== null;) {
					if (!t) {
						if (e !== 0) {
							var i = r.pendingLanes;
							if (i === 0) var a = 0;
							else {
								var o = r.suspendedLanes, s = r.pingedLanes;
								a = (1 << 31 - Qe(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 0xc000095 ? a & 0xc000095 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, Af(r, a));
						} else a = Q, a = ot(r, r === Yu ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1), !(a & 3) || st(r, a) || (n = !0, Af(r, a));
					}
					r = r.next;
				}
			while (n);
			Sf = !1;
		}
	}
	function Ef() {
		Df();
	}
	function Df() {
		xf = bf = !1;
		var e = 0;
		Cf !== 0 && hp() && (e = Cf);
		for (var t = Be(), n = null, r = vf; r !== null;) {
			var i = r.next, a = Of(r, t);
			a === 0 ? (r.next = null, n === null ? vf = i : n.next = i, i === null && (yf = n)) : (n = r, (e !== 0 || a & 3) && (xf = !0)), r = i;
		}
		_d !== 0 && _d !== 5 || Tf(e, !1), Cf !== 0 && (Cf = 0);
	}
	function Of(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - Qe(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = lt(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = Yu, n = Q, n = ot(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (Zu === 2 || Zu === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && Le(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || st(e, n)) {
			if (t = n & -n, t === e.callbackPriority) return t;
			switch (r !== null && Le(r), vt(n)) {
				case 2:
				case 8:
					n = Ue;
					break;
				case 32:
					n = We;
					break;
				case 268435456:
					n = Ke;
					break;
				default: n = We;
			}
			return r = kf.bind(null, e), n = Ie(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && Le(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function kf(e, t) {
		if (_d !== 0 && _d !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (cf() && e.callbackNode !== n) return null;
		var r = Q;
		return r = ot(e, e === Yu ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r === 0 ? null : (Md(e, r, t), Of(e, Be()), e.callbackNode != null && e.callbackNode === n ? kf.bind(null, e) : null);
	}
	function Af(e, t) {
		if (cf()) return null;
		Md(e, t, !0);
	}
	function jf() {
		bp(function() {
			Ju & 6 ? Ie(He, Ef) : Df();
		});
	}
	function Mf() {
		if (Cf === 0) {
			var e = Pa;
			e === 0 && (e = nt, nt <<= 1, !(nt & 261888) && (nt = 256)), Cf = e;
		}
		return Cf;
	}
	function Nf(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : vn(e);
	}
	function Pf(e, t, n, r, i) {
		if (t === "submit" && n && n.stateNode === i) {
			var a = Nf((i[Ct] || null).action), o = r.submitter;
			o && (t = (t = o[Ct] || null) ? Nf(t.formAction) : o.getAttribute("formAction"), t !== null && (a = t, o = null));
			var s = new Bn("action", "action", null, r, i);
			e.push({
				event: s,
				listeners: [{
					instance: null,
					listener: function() {
						if (r.defaultPrevented) {
							if (Cf !== 0) {
								var e = new FormData(i, o);
								Zs(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), Zs(n, {
							pending: !0,
							data: e,
							method: i.method,
							action: a
						}, a, e));
					},
					currentTarget: i
				}]
			});
		}
	}
	for (var Ff = 0; Ff < fi.length; Ff++) {
		var If = fi[Ff];
		pi(If.toLowerCase(), "on" + (If[0].toUpperCase() + If.slice(1)));
	}
	pi(ii, "onAnimationEnd"), pi(ai, "onAnimationIteration"), pi(oi, "onAnimationStart"), pi("dblclick", "onDoubleClick"), pi("focusin", "onFocus"), pi("focusout", "onBlur"), pi(si, "onTransitionRun"), pi(ci, "onTransitionStart"), pi(li, "onTransitionCancel"), pi(ui, "onTransitionEnd"), Vt("onMouseEnter", ["mouseout", "mouseover"]), Vt("onMouseLeave", ["mouseout", "mouseover"]), Vt("onPointerEnter", ["pointerout", "pointerover"]), Vt("onPointerLeave", ["pointerout", "pointerover"]), Bt("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), Bt("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), Bt("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), Bt("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), Bt("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), Bt("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var Lf = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Rf = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Lf));
	function zf(e, t) {
		t = !!(t & 4);
		for (var n = 0; n < e.length; n++) {
			var r = e[n], i = r.event;
			r = r.listeners;
			e: {
				var a = void 0;
				if (t) for (var o = r.length - 1; 0 <= o; o--) {
					var s = r[o], c = s.instance, l = s.currentTarget;
					if (s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						vi(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						vi(e);
					}
					i.currentTarget = null, a = c;
				}
			}
		}
	}
	function Bf(e, t) {
		var n = t[Tt];
		n === void 0 && (n = t[Tt] = new Set());
		var r = e + "__bubble";
		n.has(r) || (Wf(t, e, 2, !1), n.add(r));
	}
	function Vf(e, t, n) {
		var r = 0;
		t && (r |= 4), Wf(n, e, r, t);
	}
	var Hf = "_reactListening" + Math.random().toString(36).slice(2);
	function Uf(e) {
		if (!e[Hf]) {
			e[Hf] = !0, Rt.forEach(function(t) {
				t !== "selectionchange" && (Rf.has(t) || Vf(t, !1, e), Vf(t, !0, e));
			});
			var t = e.nodeType === 9 ? e : e.ownerDocument;
			t === null || t[Hf] || (t[Hf] = !0, Vf("selectionchange", !1, t));
		}
	}
	function Wf(e, t, n, r) {
		switch (Ch(t)) {
			case 2:
				var i = _h;
				break;
			case 8:
				i = vh;
				break;
			default: i = yh;
		}
		n = i.bind(null, t, n, e), i = void 0, !kn || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
			capture: !0,
			passive: i
		}) : i === void 0 ? e.addEventListener(t, n, !1) : e.addEventListener(t, n, { passive: i });
	}
	function Gf(e, t, n, r, i) {
		var a = r;
		if (!(t & 1) && !(t & 2) && r !== null) e: for (;;) {
			if (r === null) return;
			var s = r.tag;
			if (s === 3 || s === 4) {
				var c = r.stateNode.containerInfo;
				if (c === i) break;
				if (s === 4) for (s = r.return; s !== null;) {
					var l = s.tag;
					if ((l === 3 || l === 4) && s.stateNode.containerInfo === i) return;
					s = s.return;
				}
				for (; c !== null;) {
					if (s = Mt(c), s === null) return;
					if (l = s.tag, l === 5 || l === 6 || l === 26 || l === 27) {
						r = a = s;
						continue e;
					}
					c = c.parentNode;
				}
			}
			r = r.return;
		}
		En(function() {
			var r = a, i = xn(n), s = [];
			e: {
				var c = di.get(e);
				if (c !== void 0) {
					var l = Bn, u = e;
					switch (e) {
						case "keypress": if (Fn(n) === 0) break e;
						case "keydown":
						case "keyup":
							l = ir;
							break;
						case "focusin":
							u = "focus", l = Yn;
							break;
						case "focusout":
							u = "blur", l = Yn;
							break;
						case "beforeblur":
						case "afterblur":
							l = Yn;
							break;
						case "click": if (n.button === 2) break e;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							l = qn;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							l = Jn;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							l = sr;
							break;
						case ii:
						case ai:
						case oi:
							l = Xn;
							break;
						case ui:
							l = cr;
							break;
						case "scroll":
						case "scrollend":
							l = Hn;
							break;
						case "wheel":
							l = lr;
							break;
						case "copy":
						case "cut":
						case "paste":
							l = Zn;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							l = ar;
							break;
						case "submit":
							l = or;
							break;
						case "toggle":
						case "beforetoggle": l = ur;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? c === null ? null : c + "Capture" : c;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, g = g.tag, g !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = Dn(m, p), g != null && d.push(Kf(m, g, h))), f) break;
						m = m.return;
					}
					0 < d.length && (c = new l(c, u, null, n, i), s.push({
						event: c,
						listeners: d
					}));
				}
			}
			if (!(t & 7)) {
				e: {
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== bn && (u = n.relatedTarget || n.fromElement) && (Mt(u) || u[wt])) break e;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, l = l ? Mt(l) : null, l !== null && (f = o(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = qn, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = ar, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : Pt(c), h = l == null ? u : Pt(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, Mt(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? E(c, l, Jf) : null, c !== null && Yf(s, u, c, d, !1), l !== null && f !== null && Yf(s, f, l, d, !0)));
				}
				e: {
					if (c = r ? Pt(r) : window, l = c.nodeName && c.nodeName.toLowerCase(), l === "select" || l === "input" && c.type === "file") var _ = Or;
					else if (Sr(c)) {
						if (kr) _ = Rr;
						else {
							_ = Ir;
							var v = Fr;
						}
					} else l = c.nodeName, !l || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && hn(r.elementType) && (_ = Or) : _ = Lr;
					if (_ &&= _(e, r)) {
						Cr(s, _, n, i);
						break e;
					}
					v && v(e, c, r);
				}
				switch (v = r ? Pt(r) : window, e) {
					case "focusin":
						(Sr(v) || v.contentEditable === "true") && (Jr = v, Yr = r, Xr = null);
						break;
					case "focusout":
						Xr = Yr = Jr = null;
						break;
					case "mousedown":
						Zr = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						Zr = !1, Qr(s, n, i);
						break;
					case "selectionchange": if (qr) break;
					case "keydown":
					case "keyup": Qr(s, n, i);
				}
				var y;
				if (dr) e: {
					switch (e) {
						case "compositionstart":
							var b = "onCompositionStart";
							break e;
						case "compositionend":
							b = "onCompositionEnd";
							break e;
						case "compositionupdate":
							b = "onCompositionUpdate";
							break e;
					}
					b = void 0;
				}
				else B ? _r(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (mr && n.locale !== "ko" && (B || b !== "onCompositionStart" ? b === "onCompositionEnd" && B && (y = Pn()) : (jn = i, Mn = "value" in jn ? jn.value : jn.textContent, B = !0)), v = qf(r, b), 0 < v.length && (b = new Qn(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), y ? b.data = y : (y = vr(n), y !== null && (b.data = y)))), (y = pr ? yr(e, n) : br(e, n)) && (b = qf(r, "onBeforeInput"), 0 < b.length && (v = new Qn("onBeforeInput", "beforeinput", null, n, i), s.push({
					event: v,
					listeners: b
				}), v.data = y)), Pf(s, e, r, n, i);
			}
			zf(s, t);
		});
	}
	function Kf(e, t, n) {
		return {
			instance: e,
			listener: t,
			currentTarget: n
		};
	}
	function qf(e, t) {
		for (var n = t + "Capture", r = []; e !== null;) {
			var i = e, a = i.stateNode;
			if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || a === null || (i = Dn(e, n), i != null && r.unshift(Kf(e, i, a)), i = Dn(e, t), i != null && r.push(Kf(e, i, a))), e.tag === 3) return r;
			e = e.return;
		}
		return [];
	}
	function Jf(e) {
		if (e === null) return null;
		do
			e = e.return;
		while (e && e.tag !== 5 && e.tag !== 27);
		return e || null;
	}
	function Yf(e, t, n, r, i) {
		for (var a = t._reactName, o = []; n !== null && n !== r;) {
			var s = n, c = s.alternate, l = s.stateNode;
			if (s = s.tag, c !== null && c === r) break;
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = Dn(n, a), l != null && o.unshift(Kf(n, l, c))) : i || (l = Dn(n, a), l != null && o.push(Kf(n, l, c)))), n = n.return;
		}
		o.length !== 0 && e.push({
			event: t,
			listeners: o
		});
	}
	var Xf = /\r\n?/g, Zf = /\u0000|\uFFFD/g;
	function Qf(e) {
		return (typeof e == "string" ? e : "" + e).replace(Xf, "\n").replace(Zf, "");
	}
	function $f(e, t) {
		return t = Qf(t), Qf(e) === t;
	}
	function ep(e, t, n, r, a, o) {
		switch (n) {
			case "children":
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || dn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && dn(e, "" + r);
				else return;
				break;
			case "className":
				Yt(e, "class", r);
				break;
			case "tabIndex":
				Yt(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				Yt(e, n, r);
				break;
			case "style":
				mn(e, r, o);
				return;
			case "data": if (t !== "object") {
				Yt(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = vn(r), e.setAttribute(n, r);
				break;
			case "action":
			case "formAction":
				if (typeof r == "function") {
					e.setAttribute(n, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				}
				if (typeof o == "function" && (n === "formAction" ? (t !== "input" && ep(e, t, "name", a.name, a, null), ep(e, t, "formEncType", a.formEncType, a, null), ep(e, t, "formMethod", a.formMethod, a, null), ep(e, t, "formTarget", a.formTarget, a, null)) : (ep(e, t, "encType", a.encType, a, null), ep(e, t, "method", a.method, a, null), ep(e, t, "target", a.target, a, null))), r == null || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = vn(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = yn);
				return;
			case "onScroll":
				r != null && Bf("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Bf("scrollend", e);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if (n = r.__html, n != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "multiple":
				e.multiple = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "muted":
				e.muted = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "ref":
			case "autoFocus": break;
			case "xlinkHref":
				if (r == null || typeof r == "function" || typeof r == "boolean" || typeof r == "symbol") {
					e.removeAttribute("xlink:href");
					break;
				}
				n = vn(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				r && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
				break;
			case "capture":
			case "download":
				!0 === r ? e.setAttribute(n, "") : !1 !== r && r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				r != null && typeof r != "function" && typeof r != "symbol" && !isNaN(r) && 1 <= r ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "rowSpan":
			case "start":
				r == null || typeof r == "function" || typeof r == "symbol" || isNaN(r) ? e.removeAttribute(n) : e.setAttribute(n, r);
				break;
			case "popover":
				Bf("beforetoggle", e), Bf("toggle", e), Jt(e, "popover", r);
				break;
			case "xlinkActuate":
				Xt(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				Xt(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				Xt(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				Xt(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				Xt(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				Xt(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				Xt(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				Xt(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				Xt(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				Jt(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = gn.get(n) || n, Jt(e, n, r);
			else return;
		}
		Kt = !0;
	}
	function tp(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				mn(e, r, o);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if (n = r.__html, n != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "children":
				if (typeof r == "string") dn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") dn(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && Bf("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Bf("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = yn);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref":
			case "innerText":
			case "textContent": return;
			default:
				if (!zt.hasOwnProperty(n)) e: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[Ct] || null, t = t == null ? null : t[n], typeof t == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break e;
					}
					Kt = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : Jt(e, n, r);
				}
				return;
		}
		Kt = !0;
	}
	function np(e, t, n) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "img":
				Bf("error", e), Bf("load", e);
				var r = !1, a = !1, o;
				for (o in n) if (n.hasOwnProperty(o)) {
					var s = n[o];
					if (s != null) switch (o) {
						case "src":
							r = !0;
							break;
						case "srcSet":
							a = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(i(137, t));
						default: ep(e, t, o, s, n, null);
					}
				}
				a && ep(e, t, "srcSet", n.srcSet, n, null), r && ep(e, t, "src", n.src, n, null);
				return;
			case "input":
				Bf("invalid", e);
				var c = o = s = a = null, l = null, u = null;
				for (r in n) if (n.hasOwnProperty(r)) {
					var d = n[r];
					if (d != null) switch (r) {
						case "name":
							a = d;
							break;
						case "type":
							s = d;
							break;
						case "checked":
							l = d;
							break;
						case "defaultChecked":
							u = d;
							break;
						case "value":
							o = d;
							break;
						case "defaultValue":
							c = d;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (d != null) throw Error(i(137, t));
							break;
						default: ep(e, t, r, d, n, null);
					}
				}
				on(e, o, c, l, u, s, a, !1);
				return;
			case "select":
				for (a in Bf("invalid", e), r = s = o = null, n) if (n.hasOwnProperty(a) && (c = n[a], c != null)) switch (a) {
					case "value":
						o = c;
						break;
					case "defaultValue":
						s = c;
						break;
					case "multiple": r = c;
					default: ep(e, t, a, c, n, null);
				}
				t = o, n = s, e.multiple = !!r, t == null ? n != null && cn(e, !!r, n, !0) : cn(e, !!r, t, !1);
				return;
			case "textarea":
				for (s in Bf("invalid", e), o = a = r = null, n) if (n.hasOwnProperty(s) && (c = n[s], c != null)) switch (s) {
					case "value":
						r = c;
						break;
					case "defaultValue":
						a = c;
						break;
					case "children":
						o = c;
						break;
					case "dangerouslySetInnerHTML":
						if (c != null) throw Error(i(91));
						break;
					default: ep(e, t, s, c, n, null);
				}
				un(e, r, a, o);
				return;
			case "option":
				for (l in n) n.hasOwnProperty(l) && (r = n[l], r != null) && (l === "selected" ? e.selected = r && typeof r != "function" && typeof r != "symbol" : ep(e, t, l, r, n, null));
				return;
			case "dialog":
				Bf("beforetoggle", e), Bf("toggle", e), Bf("cancel", e), Bf("close", e);
				break;
			case "iframe":
			case "object":
				Bf("load", e);
				break;
			case "video":
			case "audio":
				for (r = 0; r < Lf.length; r++) Bf(Lf[r], e);
				break;
			case "image":
				Bf("error", e), Bf("load", e);
				break;
			case "details":
				Bf("toggle", e);
				break;
			case "embed":
			case "source":
			case "link": Bf("error", e), Bf("load", e);
			case "area":
			case "base":
			case "br":
			case "col":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "track":
			case "wbr":
			case "menuitem":
				for (u in n) if (n.hasOwnProperty(u) && (r = n[u], r != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(i(137, t));
					default: ep(e, t, u, r, n, null);
				}
				return;
			default: if (hn(t)) {
				for (d in n) n.hasOwnProperty(d) && (r = n[d], r !== void 0 && tp(e, t, d, r, n, void 0));
				return;
			}
		}
		for (c in n) n.hasOwnProperty(c) && (r = n[c], r != null && ep(e, t, c, r, n, null));
	}
	var rp = {};
	function ip(e, t, n, r) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "input":
				var a = null, o = null, s = null, c = null, l = null, u = null, d = null;
				for (m in n) {
					var f = n[m];
					if (n.hasOwnProperty(m) && f != null) switch (m) {
						case "checked":
						case "value": break;
						case "defaultValue": l = f;
						default: r.hasOwnProperty(m) || ep(e, t, m, null, r, f);
					}
				}
				for (var p in r) {
					var m = r[p];
					if (f = n[p], r.hasOwnProperty(p) && (m != null || f != null)) switch (p) {
						case "type":
							m !== f && (Kt = !0), o = m;
							break;
						case "name":
							m !== f && (Kt = !0), a = m;
							break;
						case "checked":
							m !== f && (Kt = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (Kt = !0), d = m;
							break;
						case "value":
							m !== f && (Kt = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (Kt = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && ep(e, t, p, m, r, f);
					}
				}
				an(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || ep(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (Kt = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (Kt = !0), c = o;
						break;
					case "multiple": o !== l && (Kt = !0), s = o;
					default: o !== l && ep(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? cn(e, !!n, n ? [] : "", !1) : cn(e, !!n, t, !0)) : cn(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value":
					case "children": break;
					default: ep(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && (Kt = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (Kt = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && ep(e, t, s, a, r, o);
				}
				ln(e, p, m);
				return;
			case "option":
				for (var h in n) p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h) && (h === "selected" ? e.selected = !1 : ep(e, t, h, null, r, p));
				for (l in r) p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null) && (l === "selected" ? (p !== m && (Kt = !0), e.selected = p && typeof p != "function" && typeof p != "symbol") : ep(e, t, l, p, r, m));
				return;
			case "img":
			case "link":
			case "area":
			case "base":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "source":
			case "track":
			case "wbr":
			case "menuitem":
				for (var g in n) p = n[g], n.hasOwnProperty(g) && p != null && !r.hasOwnProperty(g) && ep(e, t, g, null, r, p);
				for (u in r) if (p = r[u], m = n[u], r.hasOwnProperty(u) && p !== m && (p != null || m != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (p != null) throw Error(i(137, t));
						break;
					default: ep(e, t, u, p, r, m);
				}
				return;
			default: if (hn(t)) {
				for (var _ in n) p = n[_], n.hasOwnProperty(_) && p !== void 0 && !r.hasOwnProperty(_) && tp(e, t, _, void 0, r, p);
				for (d in r) p = r[d], m = n[d], !r.hasOwnProperty(d) || p === m || p === void 0 && m === void 0 || tp(e, t, d, p, r, m);
				return;
			}
		}
		for (var v in n) p = n[v], n.hasOwnProperty(v) && p != null && !r.hasOwnProperty(v) && ep(e, t, v, null, r, p);
		for (f in r) p = r[f], m = n[f], !r.hasOwnProperty(f) || p === m || p == null && m == null || ep(e, t, f, p, r, m);
	}
	function ap(e) {
		switch (e) {
			case "css":
			case "script":
			case "font":
			case "img":
			case "image":
			case "input":
			case "link": return !0;
			default: return !1;
		}
	}
	function op() {
		if (typeof performance.getEntriesByType == "function") {
			for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), r = 0; r < n.length; r++) {
				var i = n[r], a = i.transferSize, o = i.initiatorType, s = i.duration;
				if (a && s && ap(o)) {
					for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
						var c = n[r], l = c.startTime;
						if (l > s) break;
						var u = c.transferSize, d = c.initiatorType;
						u && ap(d) && (c = c.responseEnd, o += u * (c < s ? 1 : (s - l) / (c - l)));
					}
					if (--r, t += 8 * (a + o) / (i.duration / 1e3), e++, 10 < e) break;
				}
			}
			if (0 < e) return t / e / 1e6;
		}
		return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
	}
	var sp = null, cp = null;
	function lp(e) {
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	function up(e) {
		switch (e) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function dp(e, t) {
		if (e === 0) switch (t) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return e === 1 && t === "foreignObject" ? 0 : e;
	}
	function fp(e, t, n, r) {
		return n = lp(n).createElement(e), n[St] = r, n[Ct] = t, np(n, e, t), It(n), n;
	}
	function pp(e, t) {
		return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
	}
	var mp = null;
	function hp() {
		var e = window.event;
		return e && e.type === "popstate" ? e !== mp && (mp = e, !0) : (mp = null, !1);
	}
	var gp = typeof setTimeout == "function" ? setTimeout : void 0, _p = typeof clearTimeout == "function" ? clearTimeout : void 0, vp = typeof Promise == "function" ? Promise : void 0, yp = typeof requestAnimationFrame == "function" ? requestAnimationFrame : gp, bp = typeof queueMicrotask == "function" ? queueMicrotask : vp === void 0 ? gp : function(e) {
		return vp.resolve(null).then(e).catch(xp);
	};
	function xp(e) {
		setTimeout(function() {
			throw e;
		});
	}
	function Sp(e) {
		return e === "head";
	}
	function Cp(e, t) {
		var n = t, r = 0;
		do {
			var i = n.nextSibling;
			if (e.removeChild(n), i && i.nodeType === 8) {
				if (n = i.data, n === "/$" || n === "/&") {
					if (r === 0) {
						e.removeChild(i), Hh(t);
						return;
					}
					r--;
				} else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&") r++;
				else if (n === "html") _m(e.ownerDocument.documentElement);
				else if (n === "head") {
					n = e.ownerDocument.head, _m(n);
					for (var a = n.firstChild; a;) {
						var o = a.nextSibling, s = a.nodeName;
						a[kt] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
					}
				} else n === "body" && _m(e.ownerDocument.body);
			}
			n = i;
		} while (n);
		Hh(t);
	}
	function wp(e, t) {
		var n = e;
		e = 0;
		do {
			var r = n.nextSibling;
			if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), r && r.nodeType === 8) {
				if (n = r.data, n === "/$") {
					if (e === 0) break;
					e--;
				} else n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
			}
			n = r;
		} while (n);
	}
	function Tp(e, t, n) {
		if (t = CSS.escape(t) === t ? t : "r-" + btoa(t).replace(/=/g, ""), e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
			if (t = e.getClientRects(), t.length === 1) var r = 1;
			else for (var i = r = 0; i < t.length; i++) {
				var a = t[i];
				0 < a.width && 0 < a.height && r++;
			}
			r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
		}
	}
	function Ep(e, t) {
		e = e.style, t = t.style;
		var n = t == null ? null : t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null;
		e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t == null ? null : t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n == null ? (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t) : e.margin = n));
	}
	function Dp(e, t, n) {
		return n = n.ownerDocument.defaultView, {
			rect: e,
			abs: t.position === "absolute" || t.position === "fixed",
			clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
			view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
		};
	}
	function Op(e) {
		return Dp(e.getBoundingClientRect(), getComputedStyle(e), e);
	}
	function kp(e) {
		var t = e.getBoundingClientRect();
		t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
		var n = getComputedStyle(e);
		return Dp(t, n, e);
	}
	function Ap(e) {
		return e.documentElement.clientHeight;
	}
	function jp(e) {
		this.addEventListener("load", e), this.addEventListener("error", e);
	}
	function Mp(e, t, n, r, i, a, o, s, c) {
		var l = t.nodeType === 9 ? t : t.ownerDocument;
		try {
			var u = l.startViewTransition({
				update: function() {
					var t = l.defaultView, n = t.navigation && t.navigation.transition, o = l.fonts.status;
					r();
					var s = [];
					if (o === "loaded" && (Ap(l), l.fonts.status === "loading" && s.push(l.fonts.ready)), o = s.length, e !== null) for (var c = e.suspenseyImages, u = 0, d = 0; d < c.length; d++) {
						var f = c[d];
						if (!f.complete) {
							var p = f.getBoundingClientRect();
							if (0 < p.bottom && 0 < p.right && p.top < t.innerHeight && p.left < t.innerWidth) {
								if (u += Xm(f), u > $m) {
									s.length = o;
									break;
								}
								f = new Promise(jp.bind(f)), s.push(f);
							}
						}
					}
					if (0 < s.length) return t = Promise.race([Promise.all(s), new Promise(function(e) {
						return setTimeout(e, 500);
					})]).then(i, i), (n ? Promise.allSettled([n.finished, t]) : t).then(a, a);
					if (i(), n) return n.finished.then(a, a);
					a();
				},
				types: n
			});
			l.__reactViewTransition = u;
			var d = [];
			return u.ready.then(function() {
				for (var e = l.documentElement.getAnimations({ subtree: !0 }), t = 0; t < e.length; t++) {
					var n = e[t], r = n.effect, i = r.pseudoElement;
					if (i != null && i.startsWith("::view-transition")) {
						d.push(n), n = r.getKeyframes();
						for (var a = i = void 0, s = !0, c = 0; c < n.length; c++) {
							var u = n[c], f = u.width;
							if (i === void 0) i = f;
							else if (i !== f) {
								s = !1;
								break;
							}
							if (f = u.height, a === void 0) a = f;
							else if (a !== f) {
								s = !1;
								break;
							}
							delete u.width, delete u.height, u.transform === "none" && delete u.transform;
						}
						s && i !== void 0 && a !== void 0 && (r.setKeyframes(n), s = getComputedStyle(r.target, r.pseudoElement), s.width !== i || s.height !== a) && (s = n[0], s.width = i, s.height = a, s = n[n.length - 1], s.width = i, s.height = a, r.setKeyframes(n));
					}
				}
				o();
			}, function(e) {
				l.__reactViewTransition === u && (l.__reactViewTransition = null);
				try {
					if (typeof e == "object" && e) switch (e.name) {
						case "InvalidStateError": (e.message === "View transition was skipped because document visibility state is hidden." || e.message === "Skipping view transition because document visibility state has become hidden." || e.message === "Skipping view transition because viewport size changed." || e.message === "Transition was aborted because of invalid state") && (e = null);
					}
					e !== null && c(e);
				} finally {
					r(), i(), o();
				}
			}), u.finished.finally(function() {
				for (var e = 0; e < d.length; e++) d[e].cancel();
				l.__reactViewTransition === u && (l.__reactViewTransition = null), s();
			}), u;
		} catch {
			return r(), i(), o(), null;
		}
	}
	function Np(e, t) {
		this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
	}
	Np.prototype.animate = function(e, t) {
		return t = typeof t == "number" ? { duration: t } : D({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
	}, Np.prototype.getAnimations = function() {
		for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), r = [], i = 0; i < n.length; i++) {
			var a = n[i].effect;
			a !== null && a.target === e && a.pseudoElement === t && r.push(n[i]);
		}
		return r;
	}, Np.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	};
	function Pp(e) {
		return {
			name: e,
			group: new Np("group", e),
			imagePair: new Np("image-pair", e),
			old: new Np("old", e),
			new: new Np("new", e)
		};
	}
	function Fp(e) {
		this._fragmentFiber = e, this._observers = this._eventListeners = null;
	}
	Fp.prototype.addEventListener = function(e, t, n) {
		var r = null, i = null;
		if (!(n != null && typeof n != "boolean" && (r = n.signal || null, r !== null && r.aborted))) {
			this._eventListeners === null && (this._eventListeners = []);
			var a = this._eventListeners;
			if (Bp(a, e, t, n) === -1) {
				var o = this, s = t;
				n != null && typeof n != "boolean" && !0 === n.once && (s = function(r) {
					o.removeEventListener(e, t, n), typeof t == "function" ? t.call(this, r) : t.handleEvent(r);
				}), r !== null && (i = o.removeEventListener.bind(o, e, t, n), r.addEventListener("abort", i, { once: !0 }), i = r.removeEventListener.bind(r, "abort", i)), r = Rp(n), a.push({
					type: e,
					listener: t,
					optionsOrUseCapture: n,
					attachedListener: s,
					cleanup: i
				}), m(this._fragmentFiber.child, !1, Ip, e, s, r);
			}
			this._eventListeners = a;
		}
	};
	function Ip(e, t, n, r) {
		return b(e).addEventListener(t, n, r), !1;
	}
	Fp.prototype.removeEventListener = function(e, t, n) {
		var r = this._eventListeners;
		if (r !== null && (t = Bp(r, e, t, n), t !== -1)) {
			var i = r[t];
			n = i.attachedListener;
			var a = i.cleanup;
			i = Rp(i.optionsOrUseCapture), m(this._fragmentFiber.child, !1, Lp, e, n, i), r.splice(t, 1), a !== null && a();
		}
	};
	function Lp(e, t, n, r) {
		return b(e).removeEventListener(t, n, r), !1;
	}
	function Rp(e) {
		return e != null && typeof e != "boolean" && (!0 === e.once || e.signal instanceof AbortSignal) ? {
			capture: e.capture,
			passive: e.passive
		} : e;
	}
	function zp(e) {
		return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
	}
	function Bp(e, t, n, r) {
		if (e.length === 0) return -1;
		r = zp(r);
		for (var i = 0; i < e.length; i++) {
			var a = e[i];
			if (a.type === t && a.listener === n && zp(a.optionsOrUseCapture) === r) return i;
		}
		return -1;
	}
	Fp.prototype.dispatchEvent = function(e) {
		var t = g(this._fragmentFiber);
		if (t === null) return !0;
		t = b(t);
		var n = this._eventListeners;
		if (n !== null && 0 < n.length || !e.bubbles) {
			var r = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
			if (n) for (var i = 0; i < n.length; i++) {
				var a = n[i];
				r.addEventListener(a.type, a.attachedListener, Rp(a.optionsOrUseCapture));
			}
			if (t.appendChild(r), e = r.dispatchEvent(e), n) for (i = 0; i < n.length; i++) a = n[i], r.removeEventListener(a.type, a.attachedListener, Rp(a.optionsOrUseCapture));
			return t.removeChild(r), e;
		}
		return t.dispatchEvent(e);
	}, Fp.prototype.focus = function(e) {
		m(this._fragmentFiber.child, !0, Vp, e, void 0, void 0);
	};
	function Vp(e, t) {
		return e.tag !== 6 && (e = b(e), pm(e, t));
	}
	Fp.prototype.focusLast = function(e) {
		var t = [];
		m(this._fragmentFiber.child, !0, Hp, t, void 0, void 0);
		for (var n = t.length - 1; 0 <= n && !Vp(t[n], e); n--);
	};
	function Hp(e, t) {
		return t.push(e), !1;
	}
	Fp.prototype.blur = function() {
		var e = g(this._fragmentFiber);
		e !== null && (e = b(e), e = lp(e).activeElement, e !== null && m(this._fragmentFiber.child, !1, Up, e, void 0, void 0));
	};
	function Up(e, t) {
		return e.tag !== 6 && (e = b(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
	}
	Fp.prototype.observeUsing = function(e) {
		this._observers === null && (this._observers = new Set()), this._observers.add(e), m(this._fragmentFiber.child, !1, Wp, e, void 0, void 0);
	};
	function Wp(e, t) {
		return e.tag === 6 || (e = b(e), t.observe(e)), !1;
	}
	Fp.prototype.unobserveUsing = function(e) {
		var t = this._observers;
		if (t !== null && t.has(e)) {
			t.delete(e), m(this._fragmentFiber.child, !1, Gp, e, void 0, void 0);
			for (var n = t = 0; n < Kp.length; n++) {
				var r = Kp[n];
				r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : Kp[t++] = r;
			}
			Kp.length = t;
		}
	};
	function Gp(e, t) {
		return e.tag === 6 || (e = b(e), t.unobserve(e)), !1;
	}
	var Kp = [], qp = !1;
	function Jp(e, t, n) {
		Kp.push({
			fragmentInstance: e,
			observer: t,
			instance: n
		}), qp || (qp = !0, mm(function() {
			qp = !1;
			var e = Kp;
			Kp = [];
			for (var t = 0; t < e.length; t++) {
				var n = e[t];
				n.observer.unobserve(n.instance);
			}
		}));
	}
	Fp.prototype.getClientRects = function() {
		var e = [];
		return m(this._fragmentFiber.child, !1, Yp, e, void 0, void 0), e;
	};
	function Yp(e, t) {
		if (e.tag === 6) {
			e = e.stateNode;
			var n = e.ownerDocument.createRange();
			n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
		} else e = b(e), t.push.apply(t, e.getClientRects());
		return !1;
	}
	Fp.prototype.getRootNode = function(e) {
		var t = g(this._fragmentFiber);
		return t === null ? this : b(t).getRootNode(e);
	}, Fp.prototype.compareDocumentPosition = function(e) {
		var t = g(this._fragmentFiber);
		if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var n = [];
		m(this._fragmentFiber.child, !1, Hp, n, void 0, void 0);
		var r = b(t);
		if (n.length === 0) {
			if (n = r, _(this._fragmentFiber)) {
				e: {
					for (t = this._fragmentFiber.return; t !== null;) {
						if (t.tag === 4) {
							t = t.stateNode.containerInfo;
							break e;
						}
						if (t.tag === 3 || t.tag === 5 || t.tag === 27) break;
						t = t.return;
					}
					t = null;
				}
				t != null && (n = t);
			}
			t = this._fragmentFiber;
			var i = r = n.compareDocumentPosition(e);
			return n === e ? i = Node.DOCUMENT_POSITION_CONTAINS : r & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = v(t)[1], n === null ? i = Node.DOCUMENT_POSITION_PRECEDING : (e = b(n).compareDocumentPosition(e), i = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), i |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		t = b(n[0]), i = b(n[n.length - 1]);
		var a = _(this._fragmentFiber) ? t.parentElement : r;
		if (a == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		r = a.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, a = a.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var o = t.compareDocumentPosition(e), s = i.compareDocumentPosition(e), c = o & Node.DOCUMENT_POSITION_CONTAINED_BY || s & Node.DOCUMENT_POSITION_CONTAINED_BY;
		return s = r && a && o & Node.DOCUMENT_POSITION_FOLLOWING && s & Node.DOCUMENT_POSITION_PRECEDING, t = r && t === e || a && i === e || c || s ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !a && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : o, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || Xp(t, this._fragmentFiber, n[0], n[n.length - 1], e) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	};
	function Xp(e, t, n, r, i) {
		var a = Mt(i);
		if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
			if (n = !!a) e: {
				for (; a !== null;) {
					if (a.tag === 7 && (a === t || a.alternate === t)) {
						n = !0;
						break e;
					}
					a = a.return;
				}
				n = !1;
			}
			return n;
		}
		if (e & Node.DOCUMENT_POSITION_CONTAINS) {
			if (a === null) return a = i.ownerDocument, i === a || i === a.documentElement || i === a.body;
			e: {
				for (a = t, t = g(t); a !== null;) {
					if (!(a.tag !== 5 && a.tag !== 3 && a.tag !== 27 || a !== t && a.alternate !== t)) {
						a = !0;
						break e;
					}
					a = a.return;
				}
				a = !1;
			}
			return a;
		}
		return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && (t = E(n, a, T), t === null ? t = !1 : (m(t, !0, C, a, n), a = x, x = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && (t = E(r, a, T), t === null ? t = !1 : (m(t, !0, w, a, r), a = x, S = x = null, t = a !== null)), t) : !1;
	}
	function Zp(e, t) {
		var n = e.ownerDocument.createRange();
		n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight);
	}
	Fp.prototype.scrollIntoView = function(e) {
		if (typeof e == "object") throw Error(i(566));
		var t = [];
		m(this._fragmentFiber.child, !1, Hp, t, void 0, void 0);
		var n = !1 !== e;
		if (t.length === 0) {
			var r = v(this._fragmentFiber);
			if (r = n ? r[1] || r[0] || g(this._fragmentFiber) : r[0] || r[1], r === null) return;
			if (r.tag === 6) {
				e = b(r), Zp(e, n);
				return;
			}
			if (r = b(r), r.nodeType !== 9) {
				if (r.nodeType === 11) {
					n = "host" in r ? r.host : null, n !== null && n.scrollIntoView(e);
					return;
				}
				r.scrollIntoView(e);
			}
		}
		for (r = n ? t.length - 1 : 0; r !== (n ? -1 : t.length);) {
			var a = t[r];
			a.tag === 6 ? (a = b(a), Zp(a, n)) : b(a).scrollIntoView(e), r += n ? -1 : 1;
		}
	};
	function Qp(e, t) {
		return e = b(e), $p(e, t), !1;
	}
	function $p(e, t) {
		e.reactFragments ??= new Set(), e.reactFragments.add(t);
	}
	function em(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.addEventListener(i.type, i.attachedListener, Rp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			for (var r = 0, i = 0; i < Kp.length; i++) {
				var a = Kp[i];
				(a.fragmentInstance !== t || a.observer !== n || a.instance !== e) && (Kp[r++] = a);
			}
			Kp.length = r, n.observe(e);
		}), $p(e, t));
	}
	function tm(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.removeEventListener(i.type, i.attachedListener, Rp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			typeof n.rootMargin == "string" ? Jp(t, n, e) : n.unobserve(e);
		}), e.reactFragments != null && e.reactFragments.delete(t));
	}
	function nm(e) {
		var t = e.firstChild;
		for (t && t.nodeType === 10 && (t = t.nextSibling); t;) {
			var n = t;
			switch (t = t.nextSibling, n.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					nm(n), jt(n);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if (n.rel.toLowerCase() === "stylesheet") continue;
			}
			e.removeChild(n);
		}
	}
	function rm(e, t, n, r) {
		for (; e.nodeType === 1;) {
			var i = n;
			if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
				if (!r && (e.nodeName !== "INPUT" || e.type !== "hidden")) break;
			} else if (!r) {
				if (t === "input" && e.type === "hidden") {
					var a = i.name == null ? null : "" + i.name;
					if (i.type === "hidden" && e.getAttribute("name") === a) return e;
				} else return e;
			} else if (!e[kt]) switch (t) {
				case "meta":
					if (!e.hasAttribute("itemprop")) break;
					return e;
				case "link":
					if (a = e.getAttribute("rel"), a === "stylesheet" && e.hasAttribute("data-precedence") || a !== i.rel || e.getAttribute("href") !== (i.href == null || i.href === "" ? null : i.href) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin) || e.getAttribute("title") !== (i.title == null ? null : i.title)) break;
					return e;
				case "style":
					if (e.hasAttribute("data-precedence")) break;
					return e;
				case "script":
					if (a = e.getAttribute("src"), (a !== (i.src == null ? null : i.src) || e.getAttribute("type") !== (i.type == null ? null : i.type) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin)) && a && e.hasAttribute("async") && !e.hasAttribute("itemprop")) break;
					return e;
				default: return e;
			}
			if (e = lm(e.nextSibling), e === null) break;
		}
		return null;
	}
	function im(e, t, n) {
		if (t === "") return null;
		for (; e.nodeType !== 3;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = lm(e.nextSibling), e === null)) return null;
		return e;
	}
	function am(e, t) {
		for (; e.nodeType !== 8;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = lm(e.nextSibling), e === null)) return null;
		return e;
	}
	function om(e) {
		return e.data === "$?" || e.data === "$~";
	}
	function sm(e) {
		return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
	}
	function cm(e, t) {
		var n = e.ownerDocument;
		if (e.data === "$~") e._reactRetry = t;
		else if (e.data !== "$?" || n.readyState !== "loading") t();
		else {
			var r = function() {
				t(), n.removeEventListener("DOMContentLoaded", r);
			};
			n.addEventListener("DOMContentLoaded", r), e._reactRetry = r;
		}
	}
	function lm(e) {
		for (; e != null; e = e.nextSibling) {
			var t = e.nodeType;
			if (t === 1 || t === 3) break;
			if (t === 8) {
				if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F") break;
				if (t === "/$" || t === "/&") return null;
			}
		}
		return e;
	}
	var um = null;
	function dm(e) {
		e = e.nextSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "/$" || n === "/&") {
					if (t === 0) return lm(e.nextSibling);
					t--;
				} else n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
			}
			e = e.nextSibling;
		}
		return null;
	}
	function fm(e) {
		e = e.previousSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
					if (t === 0) return e;
					t--;
				} else n !== "/$" && n !== "/&" || t++;
			}
			e = e.previousSibling;
		}
		return null;
	}
	function pm(e, t) {
		function n() {
			r = !0;
		}
		if (e.ownerDocument.activeElement === e) return !0;
		var r = !1;
		try {
			e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
		} finally {
			e.ownerDocument.removeEventListener("focus", n, !0);
		}
		return r;
	}
	function mm(e) {
		yp(function() {
			yp(function(t) {
				return e(t);
			});
		});
	}
	function hm(e, t, n) {
		switch (t = lp(n), e) {
			case "html":
				if (e = t.documentElement, !e) throw Error(i(452));
				return e;
			case "head":
				if (e = t.head, !e) throw Error(i(453));
				return e;
			case "body":
				if (e = t.body, !e) throw Error(i(454));
				return e;
			default: throw Error(i(451));
		}
	}
	function gm(e, t, n) {
		for (var r in n) {
			var i = n[r];
			n.hasOwnProperty(r) && i != null && ep(e, t, r, null, rp, i);
		}
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === yn && (e.onclick = null), jt(e);
	}
	function _m(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		jt(e);
	}
	var vm = new Map(), ym = new Set();
	function bm(e) {
		if (typeof e.getRootNode == "function") {
			var t = e.getRootNode();
			if (t.nodeType === 9 || t.nodeType === 11) return t;
		}
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	var xm = me.d;
	me.d = {
		f: Sm,
		r: Cm,
		D: Em,
		C: Dm,
		L: Om,
		m: km,
		X: jm,
		S: Am,
		M: Mm
	};
	function Sm() {
		var e = xm.f(), t = Id();
		return e || t;
	}
	function Cm(e) {
		var t = Nt(e);
		t !== null && t.tag === 5 && t.type === "form" ? Qs(t) : xm.r(e);
	}
	var wm = typeof document > "u" ? null : document;
	function Tm(e, t, n) {
		var r = wm;
		if (r && typeof t == "string" && t) {
			var i = rn(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), ym.has(i) || (ym.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), np(t, "link", e), It(t), r.head.appendChild(t)));
		}
	}
	function Em(e) {
		xm.D(e), Tm("dns-prefetch", e, null);
	}
	function Dm(e, t) {
		xm.C(e, t), Tm("preconnect", e, t);
	}
	function Om(e, t, n) {
		xm.L(e, t, n);
		var r = wm;
		if (r && e && t) {
			var i = "link[rel=\"preload\"][as=\"" + rn(t) + "\"]";
			t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + rn(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + rn(n.imageSizes) + "\"]")) : i += "[href=\"" + rn(e) + "\"]";
			var a = i;
			switch (t) {
				case "style":
					a = Pm(e);
					break;
				case "script": a = Rm(e);
			}
			if (!(vm.has(a) || (e = D({
				rel: "preload",
				href: t === "image" && n && n.imageSrcSet ? void 0 : e,
				as: t
			}, n), vm.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(Fm(a)) || t === "script" && r.querySelector(zm(a))))) {
				var o = r.createElement("link");
				np(o, "link", e), t === "style" && (o[At] = !0, o.onload = o.onerror = function() {
					Lt(o);
				}), It(o), r.head.appendChild(o);
			}
		}
	}
	function km(e, t) {
		xm.m(e, t);
		var n = wm;
		if (n && e) {
			var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + rn(r) + "\"][href=\"" + rn(e) + "\"]", a = i;
			switch (r) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": a = Rm(e);
			}
			if (!vm.has(a) && (e = D({
				rel: "modulepreload",
				href: e
			}, t), vm.set(a, e), n.querySelector(i) === null)) {
				switch (r) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": if (n.querySelector(zm(a))) return;
				}
				r = n.createElement("link"), np(r, "link", e), It(r), n.head.appendChild(r);
			}
		}
	}
	function Am(e, t, n) {
		xm.S(e, t, n);
		var r = wm;
		if (r && e) {
			var i = Ft(r).hoistableStyles, a = Pm(e);
			t ||= "default";
			var o = i.get(a);
			if (!o) {
				var s = {
					loading: 0,
					preload: null
				};
				if (o = r.querySelector(Fm(a))) s.loading = 5;
				else {
					e = D({
						rel: "stylesheet",
						href: e,
						"data-precedence": t
					}, n), (n = vm.get(a)) && Hm(e, n);
					var c = o = r.createElement("link");
					It(c), np(c, "link", e), c._p = new Promise(function(e, t) {
						c.onload = e, c.onerror = t;
					}), c.addEventListener("load", function() {
						s.loading |= 1;
					}), c.addEventListener("error", function() {
						s.loading |= 2;
					}), s.loading |= 4, Vm(o, t, r);
				}
				o = {
					type: "stylesheet",
					instance: o,
					count: 1,
					state: s
				}, i.set(a, o);
			}
		}
	}
	function jm(e, t) {
		xm.X(e, t);
		var n = wm;
		if (n && e) {
			var r = Ft(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = D({
				src: e,
				async: !0
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), It(a), np(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Mm(e, t) {
		xm.M(e, t);
		var n = wm;
		if (n && e) {
			var r = Ft(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = D({
				src: e,
				async: !0,
				type: "module"
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), It(a), np(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Nm(e, t, n, r) {
		var a = (a = Se.current) ? bm(a) : null;
		if (!a) throw Error(i(446));
		switch (e) {
			case "meta":
			case "title": return null;
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Pm(n.href), t = Ft(a).hoistableStyles, r = t.get(n), r || (r = {
				type: "style",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			case "link":
				if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
					e = Pm(n.href);
					var o = Ft(a).hoistableStyles, s = o.get(e);
					if (s || (a = a.ownerDocument || a, s = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, o.set(e, s), (o = a.querySelector(Fm(e))) ? o._p || (s.instance = o, s.state.loading = 5) : (o = vm.get(e), o || (o = {
						rel: "preload",
						as: "style",
						href: n.href,
						crossOrigin: n.crossOrigin,
						integrity: n.integrity,
						media: n.media,
						hrefLang: n.hrefLang,
						referrerPolicy: n.referrerPolicy
					}, vm.set(e, o)), Lm(a, e, o, s.state))), t && r === null) throw Error(i(528, ""));
					return s;
				}
				if (t && r !== null) throw Error(i(529, ""));
				return null;
			case "script": return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = Rm(n), t = Ft(a).hoistableScripts, r = t.get(n), r || (r = {
				type: "script",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			default: throw Error(i(444, e));
		}
	}
	function Pm(e) {
		return "href=\"" + rn(e) + "\"";
	}
	function Fm(e) {
		return "link[rel=\"stylesheet\"][" + e + "]";
	}
	function Im(e) {
		return D({}, e, {
			"data-precedence": e.precedence,
			precedence: null
		});
	}
	function Lm(e, t, n, r) {
		if (t = e.querySelector("link[rel=\"preload\"][as=\"style\"][" + t + "]")) {
			if (!0 !== t[At]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[At] = !0, t.onload = t.onerror = Lt.bind(null, t), np(t, "link", n), It(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function Rm(e) {
		return "[src=\"" + rn(e) + "\"]";
	}
	function zm(e) {
		return "script[async]" + e;
	}
	function Bm(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + rn(n.href) + "\"]");
				if (r) return t.instance = r, It(r), r;
				var a = D({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), It(r), np(r, "style", a), Vm(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = Pm(n.href);
				var o = e.querySelector(Fm(a));
				if (o) return t.state.loading |= 4, t.instance = o, It(o), o;
				r = Im(n), (a = vm.get(a)) && Hm(r, a), o = (e.ownerDocument || e).createElement("link"), It(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), np(o, "link", r), t.state.loading |= 4, Vm(o, n.precedence, e), t.instance = o;
			case "script": return o = Rm(n.src), (a = e.querySelector(zm(o))) ? (t.instance = a, It(a), a) : (r = n, (a = vm.get(o)) && (r = D({}, n), Um(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), It(a), np(a, "link", r), e.head.appendChild(a), t.instance = a);
			case "void": return null;
			default: throw Error(i(443, t.type));
		}
		else t.type === "stylesheet" && !(t.state.loading & 4) && (r = t.instance, t.state.loading |= 4, Vm(r, n.precedence, e));
		return t.instance;
	}
	function Vm(e, t, n) {
		for (var r = n.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), i = r.length ? r[r.length - 1] : null, a = i, o = 0; o < r.length; o++) {
			var s = r[o];
			if (s.dataset.precedence === t) a = s;
			else if (a !== i) break;
		}
		a ? a.parentNode.insertBefore(e, a.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
	}
	function Hm(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.title ??= t.title;
	}
	function Um(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.integrity ??= t.integrity;
	}
	var Wm = null;
	function Gm(e, t, n) {
		if (Wm === null) {
			var r = new Map(), i = Wm = new Map();
			i.set(n, r);
		} else i = Wm, r = i.get(n), r || (r = new Map(), i.set(n, r));
		if (r.has(e)) return r;
		for (r.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
			var a = n[i];
			if (!(a[kt] || a[St] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
				var o = a.getAttribute(t) || "";
				o = e + o;
				var s = r.get(o);
				s ? s.push(a) : r.set(o, [a]);
			}
		}
		return r;
	}
	function Km(e, t, n) {
		e = e.ownerDocument || e, e.head.insertBefore(n, t === "title" ? e.querySelector("head > title") : null);
	}
	function qm(e, t, n) {
		if (n === 1 || t.itemProp != null) return !1;
		switch (e) {
			case "meta":
			case "title": return !0;
			case "style":
				if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "") break;
				return !0;
			case "link":
				if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError) break;
				return t.rel !== "stylesheet" || (e = t.disabled, typeof t.precedence == "string" && e == null);
			case "script": if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string") return !0;
		}
		return !1;
	}
	function Jm(e, t) {
		return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
	}
	function Ym(e) {
		return !(e.type === "stylesheet" && !(e.state.loading & 3));
	}
	function Xm(e) {
		return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * .25;
	}
	function Zm(e, t) {
		typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += Xm(t), e.suspenseyImages.push(t)), e = rh.bind(e), t.decode().then(e, e));
	}
	function Qm(e, t, n, r) {
		if (n.type === "stylesheet" && (typeof r.media != "string" || !1 !== matchMedia(r.media).matches) && !(n.state.loading & 4)) {
			if (n.instance === null) {
				var i = Pm(r.href), a = t.querySelector(Fm(i));
				if (a) {
					t = a._p, typeof t == "object" && t && typeof t.then == "function" && (e.count++, e = nh.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, It(a);
					return;
				}
				a = t.ownerDocument || t, r = Im(r), (i = vm.get(i)) && Hm(r, i), a = a.createElement("link"), It(a);
				var o = a;
				o._p = new Promise(function(e, t) {
					o.onload = e, o.onerror = t;
				}), np(a, "link", r), n.instance = a;
			}
			e.stylesheets === null && (e.stylesheets = new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && !(n.state.loading & 3) && (e.count++, n = nh.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
		}
	}
	var $m = 0;
	function eh(e, t) {
		return e.stylesheets && e.count === 0 && ah(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
			var r = setTimeout(function() {
				if (e.stylesheets && ah(e, e.stylesheets), e.unsuspend) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, 6e4 + t);
			0 < e.imgBytes && $m === 0 && ($m = 62500 * op());
			var i = setTimeout(function() {
				if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && ah(e, e.stylesheets), e.unsuspend)) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, (e.imgBytes > $m ? 50 : 800) + t);
			return e.unsuspend = n, function() {
				e.unsuspend = null, clearTimeout(r), clearTimeout(i);
			};
		} : null;
	}
	function th(e) {
		if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
			if (e.stylesheets) ah(e, e.stylesheets);
			else if (e.unsuspend) {
				var t = e.unsuspend;
				e.unsuspend = null, t();
			}
		}
	}
	function nh() {
		this.count--, th(this);
	}
	function rh() {
		this.imgCount--, th(this);
	}
	var ih = null;
	function ah(e, t) {
		e.stylesheets = null, e.unsuspend !== null && (e.count++, ih = new Map(), t.forEach(oh, e), ih = null, nh.call(e));
	}
	function oh(e, t) {
		if (!(t.state.loading & 4)) {
			var n = ih.get(e);
			if (n) var r = n.get(null);
			else {
				n = new Map(), ih.set(e, n);
				for (var i = e.querySelectorAll("link[data-precedence],style[data-precedence]"), a = 0; a < i.length; a++) {
					var o = i[a];
					(o.nodeName === "LINK" || o.getAttribute("media") !== "not all") && (n.set(o.dataset.precedence, o), r = o);
				}
				r && n.set(null, r);
			}
			i = t.instance, o = i.getAttribute("data-precedence"), a = n.get(o) || r, a === r && n.set(null, i), n.set(o, i), this.count++, r = nh.bind(this), i.addEventListener("load", r), i.addEventListener("error", r), a ? a.parentNode.insertBefore(i, a.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(i, e.firstChild)), t.state.loading |= 4;
		}
	}
	var sh = {
		$$typeof: P,
		Provider: null,
		Consumer: null,
		_currentValue: he,
		_currentValue2: he,
		_threadCount: 0
	};
	function ch(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = dt(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = dt(0), this.hiddenUpdates = dt(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = new Map();
	}
	function lh(e, t, n, r, i, a, o, s, c, l, u, d) {
		return e = new ch(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Oi(3, null, null, t), e.current = a, a.stateNode = e, t = Da(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, lo(a), e;
	}
	function uh(e) {
		return e ? e = Ei : Ei;
	}
	function dh(e, t, n, r, i, a) {
		i = uh(i), r.context === null ? r.context = i : r.pendingContext = i, r = fo(t), r.payload = { element: n }, a = a === void 0 ? null : a, a !== null && (r.callback = a), n = po(e, r, t), n !== null && ($(n, e, t), mo(n, e, t));
	}
	function fh(e, t) {
		if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
			var n = e.retryLane;
			e.retryLane = n !== 0 && n < t ? n : t;
		}
	}
	function ph(e, t) {
		fh(e, t), (e = e.alternate) && fh(e, t);
	}
	function mh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = Ci(e, 67108864);
			t !== null && $(t, e, 67108864), ph(e, 67108864);
		}
	}
	function hh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = kd();
			t = _t(t);
			var n = Ci(e, t);
			n !== null && $(n, e, t), ph(e, t);
		}
	}
	var gh = !0;
	function _h(e, t, n, r) {
		var i = L.T;
		L.T = null;
		var a = me.p;
		try {
			me.p = 2, yh(e, t, n, r);
		} finally {
			me.p = a, L.T = i;
		}
	}
	function vh(e, t, n, r) {
		var i = L.T;
		L.T = null;
		var a = me.p;
		try {
			me.p = 8, yh(e, t, n, r);
		} finally {
			me.p = a, L.T = i;
		}
	}
	function yh(e, t, n, r) {
		if (gh) {
			var i = bh(r);
			if (i === null) Gf(e, t, r, xh, n), Mh(e, r);
			else if (Ph(i, e, t, n, r)) r.stopPropagation();
			else if (Mh(e, r), t & 4 && -1 < jh.indexOf(e)) {
				for (; i !== null;) {
					var a = Nt(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if (a = a.stateNode, a.current.memoizedState.isDehydrated) {
								var o = at(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - Qe(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									wf(a), !(Ju & 6) && (md = Be() + 500, Tf(0, !1));
								}
							}
							break;
						case 31:
						case 13: s = Ci(a, 2), s !== null && $(s, a, 2), Id(), ph(a, 2);
					}
					if (a = bh(r), a === null && Gf(e, t, r, xh, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else Gf(e, t, r, null, n);
		}
	}
	function bh(e) {
		return e = xn(e), Sh(e);
	}
	var xh = null;
	function Sh(e) {
		if (xh = null, e = Mt(e), e !== null) {
			var t = o(e);
			if (t === null) e = null;
			else {
				var n = t.tag;
				if (n === 13) {
					if (e = s(t), e !== null) return e;
					e = null;
				} else if (n === 31) {
					if (e = c(t), e !== null) return e;
					e = null;
				} else if (n === 3) {
					if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
					e = null;
				} else t !== e && (e = null);
			}
		}
		return xh = e, null;
	}
	function Ch(e) {
		switch (e) {
			case "beforetoggle":
			case "cancel":
			case "click":
			case "close":
			case "contextmenu":
			case "copy":
			case "cut":
			case "auxclick":
			case "dblclick":
			case "dragend":
			case "dragstart":
			case "drop":
			case "focusin":
			case "focusout":
			case "input":
			case "invalid":
			case "keydown":
			case "keypress":
			case "keyup":
			case "mousedown":
			case "mouseup":
			case "paste":
			case "pause":
			case "play":
			case "pointercancel":
			case "pointerdown":
			case "pointerup":
			case "ratechange":
			case "reset":
			case "seeked":
			case "submit":
			case "toggle":
			case "touchcancel":
			case "touchend":
			case "touchstart":
			case "volumechange":
			case "change":
			case "selectionchange":
			case "textInput":
			case "compositionstart":
			case "compositionend":
			case "compositionupdate":
			case "beforeblur":
			case "afterblur":
			case "beforeinput":
			case "blur":
			case "fullscreenchange":
			case "fullscreenerror":
			case "focus":
			case "hashchange":
			case "popstate":
			case "select":
			case "selectstart": return 2;
			case "drag":
			case "dragenter":
			case "dragexit":
			case "dragleave":
			case "dragover":
			case "mousemove":
			case "mouseout":
			case "mouseover":
			case "pointermove":
			case "pointerout":
			case "pointerover":
			case "resize":
			case "scroll":
			case "touchmove":
			case "wheel":
			case "mouseenter":
			case "mouseleave":
			case "pointerenter":
			case "pointerleave": return 8;
			case "message": switch (Ve()) {
				case He: return 2;
				case Ue: return 8;
				case We:
				case Ge: return 32;
				case Ke: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var wh = !1, Th = null, Eh = null, Dh = null, Oh = new Map(), kh = new Map(), Ah = [], jh = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function Mh(e, t) {
		switch (e) {
			case "focusin":
			case "focusout":
				Th = null;
				break;
			case "dragenter":
			case "dragleave":
				Eh = null;
				break;
			case "mouseover":
			case "mouseout":
				Dh = null;
				break;
			case "pointerover":
			case "pointerout":
				Oh.delete(t.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": kh.delete(t.pointerId);
		}
	}
	function Nh(e, t, n, r, i, a) {
		return e === null || e.nativeEvent !== a ? (e = {
			blockedOn: t,
			domEventName: n,
			eventSystemFlags: r,
			nativeEvent: a,
			targetContainers: [i]
		}, t !== null && (t = Nt(t), t !== null && mh(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
	}
	function Ph(e, t, n, r, i) {
		switch (t) {
			case "focusin": return Th = Nh(Th, e, t, n, r, i), !0;
			case "dragenter": return Eh = Nh(Eh, e, t, n, r, i), !0;
			case "mouseover": return Dh = Nh(Dh, e, t, n, r, i), !0;
			case "pointerover":
				var a = i.pointerId;
				return Oh.set(a, Nh(Oh.get(a) || null, e, t, n, r, i)), !0;
			case "gotpointercapture": return a = i.pointerId, kh.set(a, Nh(kh.get(a) || null, e, t, n, r, i)), !0;
		}
		return !1;
	}
	function Fh(e) {
		var t = Mt(e.target);
		if (t !== null) {
			var n = o(t);
			if (n !== null) {
				if (t = n.tag, t === 13) {
					if (t = s(n), t !== null) {
						e.blockedOn = t, bt(e.priority, function() {
							hh(n);
						});
						return;
					}
				} else if (t === 31) {
					if (t = c(n), t !== null) {
						e.blockedOn = t, bt(e.priority, function() {
							hh(n);
						});
						return;
					}
				} else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
					e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
					return;
				}
			}
		}
		e.blockedOn = null;
	}
	function Ih(e) {
		if (e.blockedOn !== null) return !1;
		for (var t = e.targetContainers; 0 < t.length;) {
			var n = bh(e.nativeEvent);
			if (n === null) {
				n = e.nativeEvent;
				var r = new n.constructor(n.type, n);
				bn = r, n.target.dispatchEvent(r), bn = null;
			} else return t = Nt(n), t !== null && mh(t), e.blockedOn = n, !1;
			t.shift();
		}
		return !0;
	}
	function Lh(e, t, n) {
		Ih(e) && n.delete(t);
	}
	function Rh() {
		wh = !1, Th !== null && Ih(Th) && (Th = null), Eh !== null && Ih(Eh) && (Eh = null), Dh !== null && Ih(Dh) && (Dh = null), Oh.forEach(Lh), kh.forEach(Lh);
	}
	function zh(e, n) {
		e.blockedOn === n && (e.blockedOn = null, wh || (wh = !0, t.unstable_scheduleCallback(t.unstable_NormalPriority, Rh)));
	}
	var Bh = null;
	function Vh(e) {
		Bh !== e && (Bh = e, t.unstable_scheduleCallback(t.unstable_NormalPriority, function() {
			Bh === e && (Bh = null);
			for (var t = 0; t < e.length; t += 3) {
				var n = e[t], r = e[t + 1], i = e[t + 2];
				if (typeof r != "function") {
					if (Sh(r || n) === null) continue;
					break;
				}
				var a = Nt(n);
				a !== null && (e.splice(t, 3), t -= 3, Zs(a, {
					pending: !0,
					data: i,
					method: n.method,
					action: r
				}, r, i));
			}
		}));
	}
	function Hh(e) {
		function t(t) {
			return zh(t, e);
		}
		Th !== null && zh(Th, e), Eh !== null && zh(Eh, e), Dh !== null && zh(Dh, e), Oh.forEach(t), kh.forEach(t);
		for (var n = 0; n < Ah.length; n++) {
			var r = Ah[n];
			r.blockedOn === e && (r.blockedOn = null);
		}
		for (; 0 < Ah.length && (n = Ah[0], n.blockedOn === null);) Fh(n), n.blockedOn === null && Ah.shift();
		if (n = (e.ownerDocument || e).$$reactFormReplay, n != null) for (r = 0; r < n.length; r += 3) {
			var i = n[r], a = n[r + 1], o = i[Ct] || null;
			if (typeof a == "function") o || Vh(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[Ct] || null) s = o.formAction;
					else if (Sh(i) !== null) continue;
				} else s = o.action;
				typeof s == "function" ? n[r + 1] = s : (n.splice(r, 3), r -= 3), Vh(n);
			}
		}
	}
	function Uh() {
		function e(e) {
			e.canIntercept && e.info === "react-transition" && e.intercept({
				handler: function() {
					return new Promise(function(e) {
						return i = e;
					});
				},
				focusReset: "manual",
				scroll: "manual"
			});
		}
		function t() {
			i !== null && (i(), i = null), r || setTimeout(n, 20);
		}
		function n() {
			if (!r && !navigation.transition) {
				var e = navigation.currentEntry;
				e && e.url != null && navigation.navigate(e.url, {
					state: e.getState(),
					info: "react-transition",
					history: "replace"
				});
			}
		}
		if (typeof navigation == "object") {
			var r = !1, i = null;
			return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
				r = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), i !== null && (i(), i = null);
			};
		}
	}
	function Wh(e) {
		this._internalRoot = e;
	}
	Gh.prototype.render = Wh.prototype.render = function(e) {
		var t = this._internalRoot;
		if (t === null) throw Error(i(409));
		dh(t.current, kd(), e, t, null, null);
	}, Gh.prototype.unmount = Wh.prototype.unmount = function() {
		var e = this._internalRoot;
		if (e !== null) {
			this._internalRoot = null;
			var t = e.containerInfo;
			dh(e.current, 2, null, e, null, null), Id(), t[wt] = null;
		}
	};
	function Gh(e) {
		this._internalRoot = e;
	}
	Gh.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = yt();
			e = {
				blockedOn: null,
				target: e,
				priority: t
			};
			for (var n = 0; n < Ah.length && t !== 0 && t < Ah[n].priority; n++);
			Ah.splice(n, 0, e), n === 0 && Fh(e);
		}
	};
	var Kh = n.version;
	if (Kh !== "19.3.1") throw Error(i(527, Kh, "19.3.1"));
	me.findDOMNode = function(e) {
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(i(188)) : (e = Object.keys(e).join(","), Error(i(268, e)));
		return e = u(t), e = e === null ? null : f(e), e = e === null ? null : e.stateNode;
	};
	var qh = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: L,
		reconcilerVersion: "19.3.1"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var Jh = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!Jh.isDisabled && Jh.supportsFiber) try {
			Ye = Jh.inject(qh), Xe = Jh;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!a(e)) throw Error(i(299));
		var n = !1, r = "", o = gc, s = _c, c = vc;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (s = t.onCaughtError), t.onRecoverableError !== void 0 && (c = t.onRecoverableError)), t = lh(e, 1, !1, null, null, n, r, null, o, s, c, Uh), e[wt] = t.current, Uf(e), new Wh(t);
	};
})), _ = o(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = g();
})), v = l(d(), 1), y = v.createContext(void 0), b = o(((e) => {
	var t = Symbol.for("react.transitional.element"), n = Symbol.for("react.fragment");
	function r(e, n, r) {
		var i = null;
		if (r !== void 0 && (i = "" + r), n.key !== void 0 && (i = "" + n.key), "key" in n) for (var a in r = {}, n) a !== "key" && (r[a] = n[a]);
		else r = n;
		return n = r.ref, {
			$$typeof: t,
			type: e,
			key: i,
			ref: n === void 0 ? null : n,
			props: r
		};
	}
	e.Fragment = n, e.jsx = r, e.jsxs = r;
})), x = o(((e, t) => {
	t.exports = b();
}))();
function S(e) {
	let { children: t, nonce: n, disableStyleElements: r } = e, i = v.useMemo(() => ({
		nonce: n,
		disableStyleElements: r
	}), [n, r]);
	return (0, x.jsx)(y.Provider, {
		value: i,
		children: t
	});
}
// src/api.ts
var C = _(), w = "skill-hall/ui-bundle@0", T = "skill-hall/catalog@0", E = class extends Error {
	status;
	job;
	constructor(e, t, n = null) {
		super(t), this.status = e, this.job = n, this.name = "Refused";
	}
}, D = {
	cache: "no-store",
	credentials: "same-origin",
	redirect: "error"
};
async function O(e, t) {
	let n = null;
	try {
		n = await e.json();
	} catch {
		n = null;
	}
	if (!e.ok) {
		let r = n && typeof n == "object" ? n : {}, i = typeof r.error == "string" ? r.error : `${t}: HTTP ${e.status}`;
		throw new E(e.status, i, r.job ?? null);
	}
	return n;
}
async function k(e) {
	return O(await fetch(e, D), e);
}
async function A(e, t) {
	return O(await fetch(e, {
		...D,
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(t)
	}), e);
}
async function j() {
	let e = await k("catalog.json");
	if (!e || e.schema !== "skill-hall/catalog@0") throw Error(`catalog.json is not ${T}`);
	return e;
}
async function M() {
	let e = await k("bundle.json");
	if (!e || e.schema !== "skill-hall/ui-bundle@0") throw Error(`bundle.json is not ${w}`);
	return e;
}
var N = () => k("api/signin"), ee = () => A("api/signout", {}), P = (e) => A("api/evals", e).then((e) => e.job), F = (e) => k(`api/jobs/${Math.trunc(e)}`), te = () => k("api/machines").then((e) => e.machines), ne = (e) => A("api/machines/revoke", { name: e }), re = (e) => A("api/improve/apply", { proposal: e }), ie = (e) => e.state === "done" || e.state === "failed", ae = (e) => A("api/sources/check", { path: e }), oe = (e, t) => A("api/sources/add", t ? {
	path: e,
	layout: t
} : { path: e }), se = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function ce(e, t, n = []) {
	if (t == null) throw Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: se(e),
		size: 24,
		node: t,
		...n.length > 0 ? { aliases: n } : {}
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var le = (e) => {
	let t = "", n = !1;
	for (let r of e) r === "-" || r === "_" || r <= " " ? n = t.length > 0 : (t.length === 0 ? t += r.toLowerCase() : t += n ? r.toUpperCase() : r, n = !1);
	return t;
}, ue = (e) => {
	let t = le(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, I = (...e) => {
	let t = new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
}, de = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
};
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function fe(e) {
	return e != null;
}
function pe(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? de.width, a = e.size ?? e.height ?? de.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? I(...c) : I("lucide", ...s, ...c), u = t.strokeWidth ?? de["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? de.width) / Number(t.size ?? t.width ?? de.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(de).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && fe(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && fe(t.width) && { [r("width")]: t.width },
			..."height" in t && fe(t.height) && { [r("height")]: t.height },
			[r("stroke-width")]: u,
			...l && { [r("class")]: l },
			[r("viewBox")]: `0 0 ${i} ${a}`,
			...t.hasA11yProp === !1 ? { [r("aria-hidden")]: "true" } : {},
			..."attributes" in t && t.attributes
		},
		e.node.map((e) => {
			let [n, i, a] = e, o = t.nonScalingStroke ? {
				[r("vector-effect")]: "non-scaling-stroke",
				...i
			} : i;
			return a ? [
				n,
				o,
				a
			] : [n, o];
		})
	];
}
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function L(e, t = {}) {
	return pe(e, {
		...t,
		attributeNames: {
			...t.attributeNames,
			class: "className",
			"stroke-width": "strokeWidth",
			"stroke-linecap": "strokeLinecap",
			"stroke-linejoin": "strokeLinejoin",
			"vector-effect": "vectorEffect"
		}
	});
}
// node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var me = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, he = (0, v.createContext)({}), ge = () => (0, v.useContext)(he), _e = (0, v.forwardRef)(({ color: e, size: t, width: n, height: r, strokeWidth: i, absoluteStrokeWidth: a, nonScalingStroke: o, className: s = "", children: c, iconNode: l = [], icon: u = {
	node: l,
	aliases: [],
	size: 24
}, ...d }, f) => {
	let { size: p = 24, strokeWidth: m = 2, absoluteStrokeWidth: h = !1, nonScalingStroke: g = !1, color: _ = "currentColor", className: y = "" } = ge() ?? {}, b = me(d), [x, S, C = []] = L(u, {
		color: e ?? _,
		width: n ?? t ?? p,
		height: r ?? t ?? p,
		strokeWidth: i ?? m,
		absoluteStrokeWidth: a ?? h,
		nonScalingStroke: o ?? g,
		className: I(y, s),
		hasA11yProp: b,
		attributes: d
	});
	return (0, v.createElement)(x, {
		ref: f,
		...S
	}, [...C.map(([e, t]) => (0, v.createElement)(e, t)), ...Array.isArray(c) ? c : [c]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function R(e, t = [], n = []) {
	let r = typeof e == "string" ? ce(e, t, n) : e, i = (0, v.forwardRef)(({ className: e, ...t }, n) => (0, v.createElement)(_e, {
		ref: n,
		icon: r,
		className: e,
		...t
	}));
	return r.name && (i.displayName = ue(r.name)), i;
}
// node_modules/lucide-react/dist/esm/icons/arrow-down-right.mjs
var ve = {
	name: "arrow-down-right",
	size: 24,
	node: [["path", {
		d: "m7 7 10 10",
		key: "1fmybs"
	}], ["path", {
		d: "M17 7v10H7",
		key: "6fjiku"
	}]]
};
ve.node;
var ye = R(ve), be = {
	name: "arrow-down",
	size: 24,
	node: [["path", {
		d: "M12 5v14",
		key: "s699le"
	}], ["path", {
		d: "m19 12-7 7-7-7",
		key: "1idqje"
	}]]
};
be.node;
var xe = R(be), Se = {
	name: "arrow-left",
	size: 24,
	node: [["path", {
		d: "m12 19-7-7 7-7",
		key: "1l729n"
	}], ["path", {
		d: "M19 12H5",
		key: "x3x0zl"
	}]]
};
Se.node;
var Ce = R(Se), we = {
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
};
we.node;
var Te = R(we), Ee = {
	name: "arrow-up-down",
	size: 24,
	node: [
		["path", {
			d: "m21 16-4 4-4-4",
			key: "f6ql7i"
		}],
		["path", {
			d: "M17 20V4",
			key: "1ejh1v"
		}],
		["path", {
			d: "m3 8 4-4 4 4",
			key: "11wl7u"
		}],
		["path", {
			d: "M7 4v16",
			key: "1glfcx"
		}]
	]
};
Ee.node;
var De = R(Ee), Oe = {
	name: "arrow-up-right",
	size: 24,
	node: [["path", {
		d: "M7 7h10v10",
		key: "1tivn9"
	}], ["path", {
		d: "M7 17 17 7",
		key: "1vkiza"
	}]]
};
Oe.node;
var ke = R(Oe), Ae = {
	name: "arrow-up",
	size: 24,
	node: [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]
};
Ae.node;
var je = R(Ae), Me = {
	name: "boxes",
	size: 24,
	node: [
		["path", {
			d: "M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3z",
			key: "1qlbk4"
		}],
		["path", {
			d: "m7 16.5-4.74-2.85",
			key: "1o9zyk"
		}],
		["path", {
			d: "m7 16.5 5-3",
			key: "va8pkn"
		}],
		["path", {
			d: "M7 16.5v5.17",
			key: "jnp8gn"
		}],
		["path", {
			d: "M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5z",
			key: "5rf302"
		}],
		["path", {
			d: "m17 16.5-5-3",
			key: "8arw3v"
		}],
		["path", {
			d: "m17 16.5 4.74-2.85",
			key: "8rfmw"
		}],
		["path", {
			d: "M17 16.5v5.17",
			key: "k6z78m"
		}],
		["path", {
			d: "M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0z",
			key: "l0qva1"
		}],
		["path", {
			d: "M12 8 7.26 5.15",
			key: "1vbdud"
		}],
		["path", {
			d: "m12 8 4.74-2.85",
			key: "3rx089"
		}],
		["path", {
			d: "M12 13.5V8",
			key: "1io7kd"
		}]
	]
};
Me.node;
var Ne = R(Me), Pe = {
	name: "chart-line",
	size: 24,
	node: [["path", {
		d: "M3 3v16a2 2 0 0 0 2 2h16",
		key: "c24i48"
	}], ["path", {
		d: "m19 9-5 5-4-4-3 3",
		key: "2osh9i"
	}]],
	aliases: ["line-chart"]
};
Pe.node;
var Fe = R(Pe), Ie = {
	name: "check",
	size: 24,
	node: [["path", {
		d: "M20 6 9 17l-5-5",
		key: "1gmf2c"
	}]]
};
Ie.node;
var Le = R(Ie), Re = {
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
};
Re.node;
var ze = R(Re), Be = {
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
};
Be.node;
var Ve = R(Be), He = {
	name: "chevrons-up-down",
	size: 24,
	node: [["path", {
		d: "m7 15 5 5 5-5",
		key: "1hf1tw"
	}], ["path", {
		d: "m7 9 5-5 5 5",
		key: "sgt6xg"
	}]]
};
He.node;
var Ue = R(He), We = {
	name: "circle-check",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}], ["path", {
		d: "m16 9-5.5 5.5L8 12",
		key: "xofnsj"
	}]],
	aliases: ["check-circle-2"]
};
We.node;
var Ge = R(We), Ke = {
	name: "circle-dashed",
	size: 24,
	node: [
		["path", {
			d: "M10.1 2.182a10 10 0 0 1 3.8 0",
			key: "5ilxe3"
		}],
		["path", {
			d: "M13.9 21.818a10 10 0 0 1-3.8 0",
			key: "11zvb9"
		}],
		["path", {
			d: "M17.609 3.721a10 10 0 0 1 2.69 2.7",
			key: "1iw5b2"
		}],
		["path", {
			d: "M2.182 13.9a10 10 0 0 1 0-3.8",
			key: "c0bmvh"
		}],
		["path", {
			d: "M20.279 17.609a10 10 0 0 1-2.7 2.69",
			key: "1ruxm7"
		}],
		["path", {
			d: "M21.818 10.1a10 10 0 0 1 0 3.8",
			key: "qkgqxc"
		}],
		["path", {
			d: "M3.721 6.391a10 10 0 0 1 2.7-2.69",
			key: "1mcia2"
		}],
		["path", {
			d: "M6.391 20.279a10 10 0 0 1-2.69-2.7",
			key: "1fvljs"
		}]
	]
};
Ke.node;
var qe = R(Ke), Je = {
	name: "circle-exclamation-point",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["line", {
			x1: "12",
			x2: "12",
			y1: "8",
			y2: "12",
			key: "1pkeuh"
		}],
		["line", {
			x1: "12",
			x2: "12.01",
			y1: "16",
			y2: "16",
			key: "4dfq90"
		}]
	],
	aliases: ["alert-circle", "circle-alert"]
};
Je.node;
var Ye = R(Je), Xe = {
	name: "circle-pause",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["line", {
			x1: "10",
			x2: "10",
			y1: "15",
			y2: "9",
			key: "c1nkhi"
		}],
		["line", {
			x1: "14",
			x2: "14",
			y1: "15",
			y2: "9",
			key: "h65svq"
		}]
	],
	aliases: ["pause-circle"]
};
Xe.node;
var Ze = R(Xe), Qe = {
	name: "circle-question-mark",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5",
			key: "1k8m61"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["help-circle", "circle-help"]
};
Qe.node;
var $e = R(Qe), et = {
	name: "cog",
	size: 24,
	node: [
		["path", {
			d: "M11 10.27 7 3.34",
			key: "16pf9h"
		}],
		["path", {
			d: "m11 13.73-4 6.93",
			key: "794ttg"
		}],
		["path", {
			d: "M12 22v-2",
			key: "1osdcq"
		}],
		["path", {
			d: "M12 2v2",
			key: "tus03m"
		}],
		["path", {
			d: "M14 12h8",
			key: "4f43i9"
		}],
		["path", {
			d: "m17 20.66-1-1.73",
			key: "eq3orb"
		}],
		["path", {
			d: "m17 3.34-1 1.73",
			key: "2wel8s"
		}],
		["path", {
			d: "M2 12h2",
			key: "1t8f8n"
		}],
		["path", {
			d: "m20.66 17-1.73-1",
			key: "sg0v6f"
		}],
		["path", {
			d: "m20.66 7-1.73 1",
			key: "1ow05n"
		}],
		["path", {
			d: "m3.34 17 1.73-1",
			key: "nuk764"
		}],
		["path", {
			d: "m3.34 7 1.73 1",
			key: "1ulond"
		}],
		["circle", {
			cx: "12",
			cy: "12",
			r: "2",
			key: "1c9p78"
		}],
		["circle", {
			cx: "12",
			cy: "12",
			r: "8",
			key: "46899m"
		}]
	]
};
et.node;
var tt = R(et), nt = {
	name: "copy",
	size: 24,
	node: [["rect", {
		width: "14",
		height: "14",
		x: "8",
		y: "8",
		rx: "2",
		ry: "2",
		key: "17jyea"
	}], ["path", {
		d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
		key: "zix9uf"
	}]]
};
nt.node;
var rt = R(nt), it = {
	name: "eye",
	size: 24,
	node: [["path", {
		d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
		key: "1nclc0"
	}], ["circle", {
		cx: "12",
		cy: "12",
		r: "3",
		key: "1v7zrd"
	}]]
};
it.node;
var at = R(it), ot = {
	name: "file-cog",
	size: 24,
	node: [
		["path", {
			d: "M15 8a1 1 0 0 1-1-1V2a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8z",
			key: "1ckgky"
		}],
		["path", {
			d: "M20 8v12a2 2 0 0 1-2 2h-4.182",
			key: "1726p0"
		}],
		["path", {
			d: "m3.305 19.53.923-.382",
			key: "ao1pio"
		}],
		["path", {
			d: "M4 10.592V4a2 2 0 0 1 2-2h8",
			key: "1foop0"
		}],
		["path", {
			d: "m4.228 16.852-.924-.383",
			key: "1fv9zy"
		}],
		["path", {
			d: "m5.852 15.228-.383-.923",
			key: "1a9hc2"
		}],
		["path", {
			d: "m5.852 20.772-.383.924",
			key: "1sh9ke"
		}],
		["path", {
			d: "m8.148 15.228.383-.923",
			key: "4yu6lf"
		}],
		["path", {
			d: "m8.53 21.696-.382-.924",
			key: "18b0s9"
		}],
		["path", {
			d: "m9.773 16.852.922-.383",
			key: "ti6xop"
		}],
		["path", {
			d: "m9.773 19.148.922.383",
			key: "rws47d"
		}],
		["circle", {
			cx: "7",
			cy: "18",
			r: "3",
			key: "lvkj7j"
		}]
	],
	aliases: ["file-cog-2"]
};
ot.node;
var st = R(ot), ct = {
	name: "flask-conical",
	size: 24,
	node: [
		["path", {
			d: "M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2",
			key: "18mbvz"
		}],
		["path", {
			d: "M6.453 15h11.094",
			key: "3shlmq"
		}],
		["path", {
			d: "M8.5 2h7",
			key: "csnxdl"
		}]
	]
};
ct.node;
var lt = R(ct), ut = {
	name: "folder-plus",
	size: 24,
	node: [
		["path", {
			d: "M12 10v6",
			key: "1bos4e"
		}],
		["path", {
			d: "M9 13h6",
			key: "1uhe8q"
		}],
		["path", {
			d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
			key: "1kt360"
		}]
	]
};
ut.node;
var dt = R(ut), ft = {
	name: "folder-tree",
	size: 24,
	node: [
		["path", {
			d: "M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z",
			key: "hod4my"
		}],
		["path", {
			d: "M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z",
			key: "w4yl2u"
		}],
		["path", {
			d: "M3 5a2 2 0 0 0 2 2h3",
			key: "f2jnh7"
		}],
		["path", {
			d: "M3 3v13a2 2 0 0 0 2 2h3",
			key: "k8epm1"
		}]
	]
};
ft.node;
var pt = R(ft), mt = {
	name: "gauge",
	size: 24,
	node: [["path", {
		d: "m12 14 4-4",
		key: "9kzdfg"
	}], ["path", {
		d: "M3.34 19a10 10 0 1 1 17.32 0",
		key: "19p75a"
	}]]
};
mt.node;
var ht = R(mt), gt = {
	name: "info",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M12 16v-4",
			key: "1dtifu"
		}],
		["path", {
			d: "M12 8h.01",
			key: "e9boi3"
		}]
	]
};
gt.node;
var _t = R(gt), vt = {
	name: "layers",
	size: 24,
	node: [
		["path", {
			d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
			key: "zw3jo"
		}],
		["path", {
			d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
			key: "1wduqc"
		}],
		["path", {
			d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
			key: "kqbvx6"
		}]
	],
	aliases: ["layers-3"]
};
vt.node;
var yt = R(vt), bt = {
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
};
bt.node;
var xt = R(bt), St = {
	name: "menu",
	size: 24,
	node: [
		["path", {
			d: "M4 5h16",
			key: "1tepv9"
		}],
		["path", {
			d: "M4 12h16",
			key: "1lakjw"
		}],
		["path", {
			d: "M4 19h16",
			key: "1djgab"
		}]
	]
};
St.node;
var Ct = R(St), wt = {
	name: "message-square-exclamation-point",
	size: 24,
	node: [
		["path", {
			d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z",
			key: "18887p"
		}],
		["path", {
			d: "M12 15h.01",
			key: "q59x07"
		}],
		["path", {
			d: "M12 7v4",
			key: "xawao1"
		}]
	],
	aliases: ["message-square-warning", "message-square-alert"]
};
wt.node;
var Tt = R(wt), Et = {
	name: "minus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}]]
};
Et.node;
var Dt = R(Et), Ot = {
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
};
Ot.node;
var kt = R(Ot), At = {
	name: "panel-left",
	size: 24,
	node: [["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		key: "afitv7"
	}], ["path", {
		d: "M9 3v18",
		key: "fh3hqa"
	}]],
	aliases: ["sidebar"]
};
At.node;
var jt = R(At), Mt = {
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
};
Mt.node;
var Nt = R(Mt), Pt = {
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
};
Pt.node;
var Ft = R(Pt), It = {
	name: "rotate-cw",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",
		key: "1p45f6"
	}], ["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}]]
};
It.node;
var Lt = R(It), Rt = {
	name: "search",
	size: 24,
	node: [["path", {
		d: "m21 21-4.34-4.34",
		key: "14j7rj"
	}], ["circle", {
		cx: "11",
		cy: "11",
		r: "8",
		key: "4ej97u"
	}]]
};
Rt.node;
var zt = R(Rt), Bt = {
	name: "shield-check",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}], ["path", {
		d: "m9 12 2 2 4-4",
		key: "dzmm74"
	}]]
};
Bt.node;
var Vt = R(Bt), Ht = {
	name: "shield-exclamation-point",
	size: 24,
	node: [
		["path", {
			d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
			key: "oel41y"
		}],
		["path", {
			d: "M12 8v4",
			key: "1got3b"
		}],
		["path", {
			d: "M12 16h.01",
			key: "1drbdi"
		}]
	],
	aliases: ["shield-alert"]
};
Ht.node;
var Ut = R(Ht), Wt = {
	name: "sparkles",
	size: 24,
	node: [
		["path", {
			d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
			key: "1s2grr"
		}],
		["path", {
			d: "M20 2v4",
			key: "1rf3ol"
		}],
		["path", {
			d: "M22 4h-4",
			key: "gwowj6"
		}],
		["circle", {
			cx: "4",
			cy: "20",
			r: "2",
			key: "6kqj1y"
		}]
	],
	aliases: ["stars"]
};
Wt.node;
var Gt = R(Wt), Kt = {
	name: "terminal",
	size: 24,
	node: [["path", {
		d: "M12 19h8",
		key: "baeox8"
	}], ["path", {
		d: "m4 17 6-6-6-6",
		key: "1yngyt"
	}]]
};
Kt.node;
var qt = R(Kt), Jt = {
	name: "trending-down",
	size: 24,
	node: [["path", {
		d: "M16 17h6v-6",
		key: "t6n2it"
	}], ["path", {
		d: "m22 17-8.5-8.5-5 5L2 7",
		key: "x473p"
	}]]
};
Jt.node;
var Yt = R(Jt), Xt = {
	name: "trending-up",
	size: 24,
	node: [["path", {
		d: "M16 7h6v6",
		key: "box55l"
	}], ["path", {
		d: "m22 7-8.5 8.5-5-5L2 17",
		key: "1t1m79"
	}]]
};
Xt.node;
var Zt = R(Xt), Qt = {
	name: "triangle-exclamation-point",
	size: 24,
	node: [
		["path", {
			d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
			key: "wmoenq"
		}],
		["path", {
			d: "M12 9v4",
			key: "juzpu7"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["alert-triangle", "triangle-alert"]
};
Qt.node;
var $t = R(Qt), en = {
	name: "wand-sparkles",
	size: 24,
	node: [
		["path", {
			d: "m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72",
			key: "ul74o6"
		}],
		["path", {
			d: "m14 7 3 3",
			key: "1r5n42"
		}],
		["path", {
			d: "M5 6v4",
			key: "ilb8ba"
		}],
		["path", {
			d: "M19 14v4",
			key: "blhpug"
		}],
		["path", {
			d: "M10 2v2",
			key: "7u0qdc"
		}],
		["path", {
			d: "M7 8H3",
			key: "zfb6yr"
		}],
		["path", {
			d: "M21 16h-4",
			key: "1cnmox"
		}],
		["path", {
			d: "M11 3H9",
			key: "1obp7u"
		}]
	],
	aliases: ["wand-2"]
};
en.node;
var tn = R(en), nn = {
	name: "x",
	size: 24,
	node: [["path", {
		d: "M18 6 6 18",
		key: "1bl5f8"
	}], ["path", {
		d: "m6 6 12 12",
		key: "d8bk6v"
	}]]
};
nn.node;
var rn = R(nn);
// node_modules/clsx/dist/clsx.mjs
function an(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = an(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function on() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = an(e)) && (r && (r += " "), r += t);
	return r;
}
// node_modules/tailwind-merge/dist/bundle-mjs.mjs
var sn = (e, t) => {
	let n = Array(e.length + t.length);
	for (let t = 0; t < e.length; t++) n[t] = e[t];
	for (let r = 0; r < t.length; r++) n[e.length + r] = t[r];
	return n;
}, cn = (e, t) => ({
	classGroupId: e,
	validator: t
}), ln = (e = new Map(), t = null, n) => ({
	nextPart: e,
	validators: t,
	classGroupId: n
}), un = "-", dn = [], fn = "arbitrary..", pn = (e) => {
	let t = gn(e), { conflictingClassGroups: n, conflictingClassGroupModifiers: r } = e;
	return {
		getClassGroupId: (e) => {
			if (e.startsWith("[") && e.endsWith("]")) return hn(e);
			let n = e.split(un);
			return mn(n, +(n[0] === "" && n.length > 1), t);
		},
		getConflictingClassGroupIds: (e, t) => {
			if (t) {
				let t = r[e], i = n[e];
				return t ? i ? sn(i, t) : t : i || dn;
			}
			return n[e] || dn;
		}
	};
}, mn = (e, t, n) => {
	if (e.length - t === 0) return n.classGroupId;
	let r = e[t], i = n.nextPart.get(r);
	if (i) {
		let n = mn(e, t + 1, i);
		if (n) return n;
	}
	let a = n.validators;
	if (a === null) return;
	let o = t === 0 ? e.join(un) : e.slice(t).join(un), s = a.length;
	for (let e = 0; e < s; e++) {
		let t = a[e];
		if (t.validator(o)) return t.classGroupId;
	}
}, hn = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
	let t = e.slice(1, -1), n = t.indexOf(":"), r = t.slice(0, n);
	return r ? fn + r : void 0;
})(), gn = (e) => {
	let { theme: t, classGroups: n } = e;
	return _n(n, t);
}, _n = (e, t) => {
	let n = ln();
	for (let r in e) vn(e[r], n, r, t);
	return n;
}, vn = (e, t, n, r) => {
	let i = e.length;
	for (let a = 0; a < i; a++) yn(e[a], t, n, r);
}, yn = (e, t, n, r) => {
	typeof e == "string" ? bn(e, t, n) : typeof e == "function" ? xn(e, t, n, r) : Sn(e, t, n, r);
}, bn = (e, t, n) => {
	let r = e === "" ? t : Cn(t, e);
	r.classGroupId = n;
}, xn = (e, t, n, r) => {
	wn(e) ? vn(e(r), t, n, r) : (t.validators === null && (t.validators = []), t.validators.push(cn(n, e)));
}, Sn = (e, t, n, r) => {
	let i = Object.entries(e), a = i.length;
	for (let e = 0; e < a; e++) {
		let [a, o] = i[e];
		vn(o, Cn(t, a), n, r);
	}
}, Cn = (e, t) => {
	let n = e, r = t.split(un), i = r.length;
	for (let e = 0; e < i; e++) {
		let t = r[e], i = n.nextPart.get(t);
		i || (i = ln(), n.nextPart.set(t, i)), n = i;
	}
	return n;
}, wn = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, Tn = (e) => {
	if (e < 1) return {
		get: () => void 0,
		set: () => {}
	};
	let t = 0, n = Object.create(null), r = Object.create(null), i = (i, a) => {
		n[i] = a, t++, t > e && (t = 0, r = n, n = Object.create(null));
	};
	return {
		get(e) {
			let t = n[e];
			if (t !== void 0) return t;
			if ((t = r[e]) !== void 0) return i(e, t), t;
		},
		set(e, t) {
			e in n ? n[e] = t : i(e, t);
		}
	};
}, En = "!", Dn = ":", On = [], kn = (e, t, n, r, i) => ({
	modifiers: e,
	hasImportantModifier: t,
	baseClassName: n,
	maybePostfixModifierPosition: r,
	isExternal: i
}), An = (e) => {
	let { prefix: t, experimentalParseClassName: n } = e, r = (e) => {
		let t = [], n = 0, r = 0, i = 0, a, o = e.length;
		for (let s = 0; s < o; s++) {
			let c = e[s];
			if (n === 0 && r === 0) {
				if (c === Dn) {
					t.push(e.slice(i, s)), i = s + 1;
					continue;
				}
				if (c === "/") {
					a = s;
					continue;
				}
			}
			if (c === "[") n++;
			else if (c === "]") n--;
			else if (c === "(") r++;
			else if (c === ")") r--;
			else if (c === "\\") s++;
			else if (c === "\"" || c === "'") for (; ++s < o;) {
				let t = e[s];
				if (t === "\\") s++;
				else if (t === c) break;
			}
		}
		let s = t.length === 0 ? e : e.slice(i), c = s, l = !1;
		s.endsWith(En) ? (c = s.slice(0, -1), l = !0) : s.startsWith(En) && (c = s.slice(1), l = !0);
		let u = l && s.startsWith(En) ? 1 : 0, d = a && a > i ? a - i - u : void 0;
		return kn(t, l, c, d);
	};
	if (t) {
		let e = t + Dn, n = r;
		r = (t) => t.startsWith(e) ? n(t.slice(e.length)) : kn(On, !1, t, void 0, !0);
	}
	if (n) {
		let e = r;
		r = (t) => n({
			className: t,
			parseClassName: e
		});
	}
	return r;
}, jn = (e) => {
	let t = new Map();
	return e.orderSensitiveModifiers.forEach((e, n) => {
		t.set(e, 1e6 + n);
	}), (e) => {
		let n = [], r = [];
		for (let i = 0; i < e.length; i++) {
			let a = e[i], o = a[0] === "[", s = t.has(a);
			o || s ? (r.length > 0 && (r.sort(), n.push(...r), r = []), n.push(a)) : r.push(a);
		}
		return r.length > 0 && (r.sort(), n.push(...r)), n;
	};
}, Mn = (e) => ({
	cache: Tn(e.cacheSize),
	parseClassName: An(e),
	sortModifiers: jn(e),
	postfixLookupClassGroupIds: Nn(e),
	...pn(e)
}), Nn = (e) => {
	let t = Object.create(null), n = e.postfixLookupClassGroups;
	if (n) for (let e = 0; e < n.length; e++) t[n[e]] = !0;
	return t;
}, Pn = /\s+/, Fn = (e, t) => {
	let { parseClassName: n, getClassGroupId: r, getConflictingClassGroupIds: i, sortModifiers: a, postfixLookupClassGroupIds: o } = t, s = [], c = e.trim().split(Pn), l = "";
	for (let e = c.length - 1; e >= 0; --e) {
		let t = c[e], { isExternal: u, modifiers: d, hasImportantModifier: f, baseClassName: p, maybePostfixModifierPosition: m } = n(t);
		if (u) {
			l = t + (l.length > 0 ? " " + l : l);
			continue;
		}
		let h = !!m, g;
		if (h) {
			g = r(p.substring(0, m));
			let e = g && o[g] ? r(p) : void 0;
			e && e !== g && (g = e, h = !1);
		} else g = r(p);
		if (!g) {
			if (!h || (g = r(p), !g)) {
				l = t + (l.length > 0 ? " " + l : l);
				continue;
			}
			h = !1;
		}
		let _ = d.length === 0 ? "" : d.length === 1 ? d[0] : a(d).join(":"), v = f ? _ + En : _, y = v + g;
		if (s.indexOf(y) > -1) continue;
		s.push(y);
		let b = i(g, h);
		for (let e = 0; e < b.length; ++e) {
			let t = b[e];
			s.push(v + t);
		}
		l = t + (l.length > 0 ? " " + l : l);
	}
	return l;
}, In = (...e) => {
	let t = 0, n, r, i = "";
	for (; t < e.length;) (n = e[t++]) && (r = Ln(n)) && (i && (i += " "), i += r);
	return i;
}, Ln = (e) => {
	if (typeof e == "string") return e;
	let t, n = "";
	for (let r = 0; r < e.length; r++) e[r] && (t = Ln(e[r])) && (n && (n += " "), n += t);
	return n;
}, Rn = (e, ...t) => {
	let n, r, i, a, o = (o) => (n = Mn(t.reduce((e, t) => t(e), e())), r = n.cache.get, i = n.cache.set, a = s, s(o)), s = (e) => {
		let t = r(e);
		if (t) return t;
		let a = Fn(e, n);
		return i(e, a), a;
	};
	return a = o, (...e) => a(In(...e));
}, zn = [], Bn = (e) => {
	let t = (t) => t[e] || zn;
	return t.isThemeGetter = !0, t.themeKey = e, t;
}, Vn = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, Hn = /^\((?:(\w[\w-]*):)?(.+)\)$/i, Un = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, Wn = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, Gn = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, Kn = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, qn = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, Jn = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, Yn = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, Xn = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, Zn = (e) => Un.test(e), Qn = (e) => !!e && !Number.isNaN(Number(e)), $n = (e) => !!e && Number.isInteger(Number(e)), er = (e) => e.endsWith("%") && Qn(e.slice(0, -1)), tr = (e) => Wn.test(e), nr = () => !0, rr = (e) => (Gn.test(e) || Kn.test(e)) && !qn.test(e), ir = (e) => Jn.test(e) && !qn.test(e), ar = () => !1, or = (e) => Yn.test(e), sr = (e) => Xn.test(e), cr = (e) => !z(e) && !B(e), lr = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), ur = (e) => Dr(e, jr, ar), z = (e) => Vn.test(e), dr = (e) => Dr(e, Mr, rr), fr = (e) => Dr(e, Nr, ir), pr = (e) => Dr(e, Pr, Qn), mr = (e) => Dr(e, Ir, nr), hr = (e) => Dr(e, Fr, ar), gr = (e) => Dr(e, kr, ar), _r = (e) => Dr(e, Ar, sr), vr = (e) => Dr(e, Lr, or), B = (e) => Hn.test(e), yr = (e) => Or(e, Mr), br = (e) => Or(e, Nr, !0), xr = (e) => Or(e, Fr), Sr = (e) => Or(e, kr), Cr = (e) => Or(e, jr), wr = (e) => Or(e, Ar), Tr = (e) => Or(e, Lr, !0), Er = (e) => Or(e, Ir, !0), Dr = (e, t, n) => {
	let r = Vn.exec(e);
	return r ? r[1] ? t(r[1]) : n(r[2]) : !1;
}, Or = (e, t, n = !1) => {
	let r = Hn.exec(e);
	return r ? r[1] ? t(r[1]) : n : !1;
}, kr = (e) => e === "position" || e === "percentage", Ar = (e) => e === "image" || e === "url", jr = (e) => e === "length" || e === "size" || e === "bg-size", Mr = (e) => e === "length", Nr = (e) => e !== "color", Pr = (e) => e === "number", Fr = (e) => e === "family-name", Ir = (e) => e === "number" || e === "weight", Lr = (e) => e === "shadow", Rr = Rn(() => {
	let e = Bn("color"), t = Bn("font"), n = Bn("text"), r = Bn("font-weight"), i = Bn("tracking"), a = Bn("leading"), o = Bn("breakpoint"), s = Bn("container"), c = Bn("spacing"), l = Bn("radius"), u = Bn("shadow"), d = Bn("inset-shadow"), f = Bn("text-shadow"), p = Bn("drop-shadow"), m = Bn("blur"), h = Bn("perspective"), g = Bn("aspect"), _ = Bn("ease"), v = Bn("animate"), y = () => [
		"auto",
		"avoid",
		"all",
		"avoid-page",
		"page",
		"left",
		"right",
		"column"
	], b = () => [
		"center",
		"top",
		"bottom",
		"left",
		"right",
		"top-left",
		"left-top",
		"top-right",
		"right-top",
		"bottom-right",
		"right-bottom",
		"bottom-left",
		"left-bottom"
	], x = () => [
		...b(),
		B,
		z
	], S = () => [
		"auto",
		"hidden",
		"clip",
		"visible",
		"scroll"
	], C = () => [
		"auto",
		"contain",
		"none"
	], w = () => [
		B,
		z,
		c
	], T = () => [
		Zn,
		"full",
		"auto",
		...w()
	], E = () => [
		$n,
		"none",
		"subgrid",
		B,
		z
	], D = () => [
		"auto",
		{ span: [
			"full",
			$n,
			B,
			z
		] },
		$n,
		B,
		z
	], O = () => [
		$n,
		"auto",
		B,
		z
	], k = () => [
		"auto",
		"min",
		"max",
		"fr",
		Qn,
		B,
		z
	], A = () => [
		"start",
		"end",
		"center",
		"between",
		"around",
		"evenly",
		"stretch",
		"baseline",
		"center-safe",
		"end-safe"
	], j = () => [
		"start",
		"end",
		"center",
		"stretch",
		"center-safe",
		"end-safe"
	], M = () => ["auto", ...w()], N = () => [
		Zn,
		"auto",
		"full",
		"dvw",
		"dvh",
		"lvw",
		"lvh",
		"svw",
		"svh",
		"min",
		"max",
		"fit",
		...w()
	], ee = () => [
		s,
		Zn,
		"screen",
		"full",
		"dvw",
		"lvw",
		"svw",
		"min",
		"max",
		"fit",
		...w()
	], P = () => [
		Zn,
		"screen",
		"full",
		"lh",
		"dvh",
		"lvh",
		"svh",
		"min",
		"max",
		"fit",
		...w()
	], F = () => [
		e,
		B,
		z
	], te = () => [
		...b(),
		Sr,
		gr,
		{ position: [B, z] }
	], ne = () => ["no-repeat", { repeat: [
		"",
		"x",
		"y",
		"space",
		"round"
	] }], re = () => [
		"auto",
		"cover",
		"contain",
		Cr,
		ur,
		{ size: [B, z] }
	], ie = () => [
		er,
		yr,
		dr
	], ae = () => [
		"",
		"none",
		"full",
		l,
		B,
		z
	], oe = () => [
		"",
		Qn,
		yr,
		dr
	], se = () => [
		"solid",
		"dashed",
		"dotted",
		"double"
	], ce = () => [
		"normal",
		"multiply",
		"screen",
		"overlay",
		"darken",
		"lighten",
		"color-dodge",
		"color-burn",
		"hard-light",
		"soft-light",
		"difference",
		"exclusion",
		"hue",
		"saturation",
		"color",
		"luminosity"
	], le = () => [
		Qn,
		er,
		br,
		fr
	], ue = () => [
		"",
		"none",
		m,
		B,
		z
	], I = () => [
		"none",
		Qn,
		B,
		z
	], de = () => [
		"none",
		Qn,
		B,
		z
	], fe = () => [
		Qn,
		B,
		z
	], pe = () => [
		Zn,
		"full",
		...w()
	];
	return {
		cacheSize: 500,
		theme: {
			animate: [
				"spin",
				"ping",
				"pulse",
				"bounce"
			],
			aspect: ["video"],
			blur: [tr],
			breakpoint: [tr],
			color: [nr],
			container: [tr],
			"drop-shadow": [tr],
			ease: [
				"in",
				"out",
				"in-out"
			],
			font: [cr],
			"font-weight": [
				"thin",
				"extralight",
				"light",
				"normal",
				"medium",
				"semibold",
				"bold",
				"extrabold",
				"black"
			],
			"inset-shadow": [tr],
			leading: [
				"none",
				"tight",
				"snug",
				"normal",
				"relaxed",
				"loose"
			],
			perspective: [
				"dramatic",
				"near",
				"normal",
				"midrange",
				"distant",
				"none"
			],
			radius: [tr],
			shadow: [tr],
			spacing: ["px", Qn],
			text: [tr],
			"text-shadow": [tr],
			tracking: [
				"tighter",
				"tight",
				"normal",
				"wide",
				"wider",
				"widest"
			]
		},
		classGroups: {
			aspect: [{ aspect: [
				"auto",
				"square",
				Zn,
				z,
				B,
				g
			] }],
			container: ["container"],
			"container-type": [{ "@container": [
				"",
				"normal",
				"size",
				B,
				z
			] }],
			"container-named": [lr],
			columns: [{ columns: [
				Qn,
				"auto",
				z,
				B,
				s
			] }],
			"break-after": [{ "break-after": y() }],
			"break-before": [{ "break-before": y() }],
			"break-inside": [{ "break-inside": [
				"auto",
				"avoid",
				"avoid-page",
				"avoid-column"
			] }],
			"box-decoration": [{ "box-decoration": ["slice", "clone"] }],
			box: [{ box: ["border", "content"] }],
			display: [
				"block",
				"inline-block",
				"inline",
				"flex",
				"inline-flex",
				"table",
				"inline-table",
				"table-caption",
				"table-cell",
				"table-column",
				"table-column-group",
				"table-footer-group",
				"table-header-group",
				"table-row-group",
				"table-row",
				"flow-root",
				"grid",
				"inline-grid",
				"contents",
				"list-item",
				"hidden"
			],
			sr: ["sr-only"],
			"not-sr": ["not-sr-only"],
			float: [{ float: [
				"right",
				"left",
				"none",
				"start",
				"end"
			] }],
			clear: [{ clear: [
				"left",
				"right",
				"both",
				"none",
				"start",
				"end"
			] }],
			isolation: ["isolate", "isolation-auto"],
			contain: [{ contain: [
				"none",
				"content",
				"strict",
				B,
				z
			] }],
			"contain-size": [{ contain: ["size", "inline-size"] }],
			"contain-layout": ["contain-layout"],
			"contain-paint": ["contain-paint"],
			"contain-style": ["contain-style"],
			"object-fit": [{ object: [
				"contain",
				"cover",
				"fill",
				"none",
				"scale-down"
			] }],
			"object-position": [{ object: x() }],
			overflow: [{ overflow: S() }],
			"overflow-x": [{ "overflow-x": S() }],
			"overflow-y": [{ "overflow-y": S() }],
			overscroll: [{ overscroll: C() }],
			"overscroll-x": [{ "overscroll-x": C() }],
			"overscroll-y": [{ "overscroll-y": C() }],
			position: [
				"static",
				"fixed",
				"absolute",
				"relative",
				"sticky"
			],
			inset: [{ inset: T() }],
			"inset-x": [{ "inset-x": T() }],
			"inset-y": [{ "inset-y": T() }],
			start: [{
				"inset-s": T(),
				start: T()
			}],
			end: [{
				"inset-e": T(),
				end: T()
			}],
			"inset-bs": [{ "inset-bs": T() }],
			"inset-be": [{ "inset-be": T() }],
			top: [{ top: T() }],
			right: [{ right: T() }],
			bottom: [{ bottom: T() }],
			left: [{ left: T() }],
			visibility: [
				"visible",
				"invisible",
				"collapse"
			],
			z: [{ z: [
				$n,
				"auto",
				B,
				z
			] }],
			basis: [{ basis: [
				Zn,
				"full",
				"auto",
				s,
				...w()
			] }],
			"flex-direction": [{ flex: [
				"row",
				"row-reverse",
				"col",
				"col-reverse"
			] }],
			"flex-wrap": [{ flex: [
				"nowrap",
				"wrap",
				"wrap-reverse"
			] }],
			flex: [{ flex: [
				Qn,
				Zn,
				"auto",
				"initial",
				"none",
				B,
				z
			] }],
			grow: [{ grow: [
				"",
				Qn,
				B,
				z
			] }],
			shrink: [{ shrink: [
				"",
				Qn,
				B,
				z
			] }],
			order: [{ order: [
				$n,
				"first",
				"last",
				"none",
				B,
				z
			] }],
			"grid-cols": [{ "grid-cols": E() }],
			"col-start-end": [{ col: D() }],
			"col-start": [{ "col-start": O() }],
			"col-end": [{ "col-end": O() }],
			"grid-rows": [{ "grid-rows": E() }],
			"row-start-end": [{ row: D() }],
			"row-start": [{ "row-start": O() }],
			"row-end": [{ "row-end": O() }],
			"grid-flow": [{ "grid-flow": [
				"row",
				"col",
				"dense",
				"row-dense",
				"col-dense"
			] }],
			"auto-cols": [{ "auto-cols": k() }],
			"auto-rows": [{ "auto-rows": k() }],
			gap: [{ gap: w() }],
			"gap-x": [{ "gap-x": w() }],
			"gap-y": [{ "gap-y": w() }],
			"justify-content": [{ justify: [...A(), "normal"] }],
			"justify-items": [{ "justify-items": [...j(), "normal"] }],
			"justify-self": [{ "justify-self": ["auto", ...j()] }],
			"align-content": [{ content: ["normal", ...A()] }],
			"align-items": [{ items: [...j(), { baseline: ["", "last"] }] }],
			"align-self": [{ self: [
				"auto",
				...j(),
				{ baseline: ["", "last"] }
			] }],
			"place-content": [{ "place-content": A() }],
			"place-items": [{ "place-items": [...j(), "baseline"] }],
			"place-self": [{ "place-self": ["auto", ...j()] }],
			p: [{ p: w() }],
			px: [{ px: w() }],
			py: [{ py: w() }],
			ps: [{ ps: w() }],
			pe: [{ pe: w() }],
			pbs: [{ pbs: w() }],
			pbe: [{ pbe: w() }],
			pt: [{ pt: w() }],
			pr: [{ pr: w() }],
			pb: [{ pb: w() }],
			pl: [{ pl: w() }],
			m: [{ m: M() }],
			mx: [{ mx: M() }],
			my: [{ my: M() }],
			ms: [{ ms: M() }],
			me: [{ me: M() }],
			mbs: [{ mbs: M() }],
			mbe: [{ mbe: M() }],
			mt: [{ mt: M() }],
			mr: [{ mr: M() }],
			mb: [{ mb: M() }],
			ml: [{ ml: M() }],
			"space-x": [{ "space-x": w() }],
			"space-x-reverse": ["space-x-reverse"],
			"space-y": [{ "space-y": w() }],
			"space-y-reverse": ["space-y-reverse"],
			size: [{ size: N() }],
			"inline-size": [{ inline: ["auto", ...ee()] }],
			"min-inline-size": [{ "min-inline": ["auto", ...ee()] }],
			"max-inline-size": [{ "max-inline": ["none", ...ee()] }],
			"block-size": [{ block: ["auto", ...P()] }],
			"min-block-size": [{ "min-block": ["auto", ...P()] }],
			"max-block-size": [{ "max-block": ["none", ...P()] }],
			w: [{ w: [
				s,
				"screen",
				...N()
			] }],
			"min-w": [{ "min-w": [
				s,
				"screen",
				"none",
				...N()
			] }],
			"max-w": [{ "max-w": [
				s,
				"screen",
				"none",
				"prose",
				{ screen: [o] },
				...N()
			] }],
			h: [{ h: [
				"screen",
				"lh",
				...N()
			] }],
			"min-h": [{ "min-h": [
				"screen",
				"lh",
				"none",
				...N()
			] }],
			"max-h": [{ "max-h": [
				"screen",
				"lh",
				"none",
				...N()
			] }],
			"font-size": [{ text: [
				"base",
				n,
				yr,
				dr
			] }],
			"font-smoothing": ["antialiased", "subpixel-antialiased"],
			"font-style": ["italic", "not-italic"],
			"font-weight": [{ font: [
				r,
				Er,
				mr
			] }],
			"font-stretch": [{ "font-stretch": [
				"ultra-condensed",
				"extra-condensed",
				"condensed",
				"semi-condensed",
				"normal",
				"semi-expanded",
				"expanded",
				"extra-expanded",
				"ultra-expanded",
				er,
				B,
				z
			] }],
			"font-family": [{ font: [
				xr,
				hr,
				t
			] }],
			"font-features": [{ "font-features": [B, z] }],
			"fvn-normal": ["normal-nums"],
			"fvn-ordinal": ["ordinal"],
			"fvn-slashed-zero": ["slashed-zero"],
			"fvn-figure": ["lining-nums", "oldstyle-nums"],
			"fvn-spacing": ["proportional-nums", "tabular-nums"],
			"fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
			tracking: [{ tracking: [
				i,
				B,
				z
			] }],
			"line-clamp": [{ "line-clamp": [
				Qn,
				"none",
				B,
				z
			] }],
			leading: [{ leading: [
				"none",
				a,
				...w()
			] }],
			"list-image": [{ "list-image": [
				"none",
				B,
				z
			] }],
			"list-style-position": [{ list: ["inside", "outside"] }],
			"list-style-type": [{ list: [
				"disc",
				"decimal",
				"none",
				B,
				z
			] }],
			"text-alignment": [{ text: [
				"left",
				"center",
				"right",
				"justify",
				"start",
				"end"
			] }],
			"placeholder-color": [{ placeholder: F() }],
			"text-color": [{ text: F() }],
			"text-decoration": [
				"underline",
				"overline",
				"line-through",
				"no-underline"
			],
			"text-decoration-style": [{ decoration: [...se(), "wavy"] }],
			"text-decoration-thickness": [{ decoration: [
				Qn,
				"from-font",
				"auto",
				yr,
				Sr,
				dr
			] }],
			"text-decoration-color": [{ decoration: F() }],
			"underline-offset": [{ "underline-offset": [
				Qn,
				"auto",
				B,
				z
			] }],
			"text-transform": [
				"uppercase",
				"lowercase",
				"capitalize",
				"normal-case"
			],
			"text-overflow": ["text-ellipsis", "text-clip"],
			truncate: ["truncate"],
			"text-wrap": [{ text: [
				"wrap",
				"nowrap",
				"balance",
				"pretty"
			] }],
			indent: [{ indent: w() }],
			"tab-size": [{ tab: [
				$n,
				B,
				z
			] }],
			"vertical-align": [{ align: [
				"baseline",
				"top",
				"middle",
				"bottom",
				"text-top",
				"text-bottom",
				"sub",
				"super",
				B,
				z
			] }],
			whitespace: [{ whitespace: [
				"normal",
				"nowrap",
				"pre",
				"pre-line",
				"pre-wrap",
				"break-spaces"
			] }],
			break: [{ break: [
				"normal",
				"words",
				"all",
				"keep"
			] }],
			wrap: [{ wrap: [
				"break-word",
				"anywhere",
				"normal"
			] }],
			hyphens: [{ hyphens: [
				"none",
				"manual",
				"auto"
			] }],
			content: [{ content: [
				"none",
				B,
				z
			] }],
			"bg-attachment": [{ bg: [
				"fixed",
				"local",
				"scroll"
			] }],
			"bg-clip": [{ "bg-clip": [
				"border",
				"padding",
				"content",
				"text"
			] }],
			"bg-origin": [{ "bg-origin": [
				"border",
				"padding",
				"content"
			] }],
			"bg-position": [{ bg: te() }],
			"bg-repeat": [{ bg: ne() }],
			"bg-size": [{ bg: re() }],
			"bg-image": [{ bg: [
				"none",
				{
					linear: [
						{ to: [
							"t",
							"tr",
							"r",
							"br",
							"b",
							"bl",
							"l",
							"tl"
						] },
						$n,
						B,
						z
					],
					radial: [
						"",
						B,
						z
					],
					conic: [
						"",
						$n,
						B,
						z
					]
				},
				wr,
				_r
			] }],
			"bg-color": [{ bg: F() }],
			"gradient-from-pos": [{ from: ie() }],
			"gradient-via-pos": [{ via: ie() }],
			"gradient-to-pos": [{ to: ie() }],
			"gradient-from": [{ from: F() }],
			"gradient-via": [{ via: F() }],
			"gradient-to": [{ to: F() }],
			rounded: [{ rounded: ae() }],
			"rounded-s": [{ "rounded-s": ae() }],
			"rounded-e": [{ "rounded-e": ae() }],
			"rounded-t": [{ "rounded-t": ae() }],
			"rounded-r": [{ "rounded-r": ae() }],
			"rounded-b": [{ "rounded-b": ae() }],
			"rounded-l": [{ "rounded-l": ae() }],
			"rounded-ss": [{ "rounded-ss": ae() }],
			"rounded-se": [{ "rounded-se": ae() }],
			"rounded-ee": [{ "rounded-ee": ae() }],
			"rounded-es": [{ "rounded-es": ae() }],
			"rounded-tl": [{ "rounded-tl": ae() }],
			"rounded-tr": [{ "rounded-tr": ae() }],
			"rounded-br": [{ "rounded-br": ae() }],
			"rounded-bl": [{ "rounded-bl": ae() }],
			"border-w": [{ border: oe() }],
			"border-w-x": [{ "border-x": oe() }],
			"border-w-y": [{ "border-y": oe() }],
			"border-w-s": [{ "border-s": oe() }],
			"border-w-e": [{ "border-e": oe() }],
			"border-w-bs": [{ "border-bs": oe() }],
			"border-w-be": [{ "border-be": oe() }],
			"border-w-t": [{ "border-t": oe() }],
			"border-w-r": [{ "border-r": oe() }],
			"border-w-b": [{ "border-b": oe() }],
			"border-w-l": [{ "border-l": oe() }],
			"divide-x": [{ "divide-x": oe() }],
			"divide-x-reverse": ["divide-x-reverse"],
			"divide-y": [{ "divide-y": oe() }],
			"divide-y-reverse": ["divide-y-reverse"],
			"border-style": [{ border: [
				...se(),
				"hidden",
				"none"
			] }],
			"divide-style": [{ divide: [
				...se(),
				"hidden",
				"none"
			] }],
			"border-color": [{ border: F() }],
			"border-color-x": [{ "border-x": F() }],
			"border-color-y": [{ "border-y": F() }],
			"border-color-s": [{ "border-s": F() }],
			"border-color-e": [{ "border-e": F() }],
			"border-color-bs": [{ "border-bs": F() }],
			"border-color-be": [{ "border-be": F() }],
			"border-color-t": [{ "border-t": F() }],
			"border-color-r": [{ "border-r": F() }],
			"border-color-b": [{ "border-b": F() }],
			"border-color-l": [{ "border-l": F() }],
			"divide-color": [{ divide: F() }],
			"outline-style": [{ outline: [
				...se(),
				"none",
				"hidden"
			] }],
			"outline-offset": [{ "outline-offset": [
				Qn,
				B,
				z
			] }],
			"outline-w": [{ outline: [
				"",
				Qn,
				yr,
				dr
			] }],
			"outline-color": [{ outline: F() }],
			shadow: [{ shadow: [
				"",
				"inner",
				"none",
				u,
				Tr,
				vr
			] }],
			"shadow-color": [{ shadow: F() }],
			"inset-shadow": [{ "inset-shadow": [
				"none",
				d,
				Tr,
				vr
			] }],
			"inset-shadow-color": [{ "inset-shadow": F() }],
			"ring-w": [{ ring: oe() }],
			"ring-w-inset": ["ring-inset"],
			"ring-color": [{ ring: F() }],
			"ring-offset-w": [{ "ring-offset": [Qn, dr] }],
			"ring-offset-color": [{ "ring-offset": F() }],
			"inset-ring-w": [{ "inset-ring": oe() }],
			"inset-ring-color": [{ "inset-ring": F() }],
			"text-shadow": [{ "text-shadow": [
				"none",
				f,
				Tr,
				vr
			] }],
			"text-shadow-color": [{ "text-shadow": F() }],
			opacity: [{ opacity: [
				Qn,
				B,
				z
			] }],
			"mix-blend": [{ "mix-blend": [
				...ce(),
				"plus-darker",
				"plus-lighter"
			] }],
			"bg-blend": [{ "bg-blend": ce() }],
			"mask-clip": [{ "mask-clip": [
				"border",
				"padding",
				"content",
				"fill",
				"stroke",
				"view"
			] }, "mask-no-clip"],
			"mask-composite": [{ mask: [
				"add",
				"subtract",
				"intersect",
				"exclude"
			] }],
			"mask-image-linear-pos": [{ "mask-linear": [
				Qn,
				B,
				z
			] }],
			"mask-image-linear-from-pos": [{ "mask-linear-from": le() }],
			"mask-image-linear-to-pos": [{ "mask-linear-to": le() }],
			"mask-image-linear-from-color": [{ "mask-linear-from": F() }],
			"mask-image-linear-to-color": [{ "mask-linear-to": F() }],
			"mask-image-t-from-pos": [{ "mask-t-from": le() }],
			"mask-image-t-to-pos": [{ "mask-t-to": le() }],
			"mask-image-t-from-color": [{ "mask-t-from": F() }],
			"mask-image-t-to-color": [{ "mask-t-to": F() }],
			"mask-image-r-from-pos": [{ "mask-r-from": le() }],
			"mask-image-r-to-pos": [{ "mask-r-to": le() }],
			"mask-image-r-from-color": [{ "mask-r-from": F() }],
			"mask-image-r-to-color": [{ "mask-r-to": F() }],
			"mask-image-b-from-pos": [{ "mask-b-from": le() }],
			"mask-image-b-to-pos": [{ "mask-b-to": le() }],
			"mask-image-b-from-color": [{ "mask-b-from": F() }],
			"mask-image-b-to-color": [{ "mask-b-to": F() }],
			"mask-image-l-from-pos": [{ "mask-l-from": le() }],
			"mask-image-l-to-pos": [{ "mask-l-to": le() }],
			"mask-image-l-from-color": [{ "mask-l-from": F() }],
			"mask-image-l-to-color": [{ "mask-l-to": F() }],
			"mask-image-x-from-pos": [{ "mask-x-from": le() }],
			"mask-image-x-to-pos": [{ "mask-x-to": le() }],
			"mask-image-x-from-color": [{ "mask-x-from": F() }],
			"mask-image-x-to-color": [{ "mask-x-to": F() }],
			"mask-image-y-from-pos": [{ "mask-y-from": le() }],
			"mask-image-y-to-pos": [{ "mask-y-to": le() }],
			"mask-image-y-from-color": [{ "mask-y-from": F() }],
			"mask-image-y-to-color": [{ "mask-y-to": F() }],
			"mask-image-radial": [{ "mask-radial": [B, z] }],
			"mask-image-radial-from-pos": [{ "mask-radial-from": le() }],
			"mask-image-radial-to-pos": [{ "mask-radial-to": le() }],
			"mask-image-radial-from-color": [{ "mask-radial-from": F() }],
			"mask-image-radial-to-color": [{ "mask-radial-to": F() }],
			"mask-image-radial-shape": [{ mask: ["circle", "ellipse"] }],
			"mask-image-radial-size": [{ "mask-radial": [{
				closest: ["side", "corner"],
				farthest: ["side", "corner"]
			}] }],
			"mask-image-radial-pos": [{ "mask-radial-at": x() }],
			"mask-image-conic-pos": [{ "mask-conic": [
				Qn,
				B,
				z
			] }],
			"mask-image-conic-from-pos": [{ "mask-conic-from": le() }],
			"mask-image-conic-to-pos": [{ "mask-conic-to": le() }],
			"mask-image-conic-from-color": [{ "mask-conic-from": F() }],
			"mask-image-conic-to-color": [{ "mask-conic-to": F() }],
			"mask-mode": [{ mask: [
				"alpha",
				"luminance",
				"match"
			] }],
			"mask-origin": [{ "mask-origin": [
				"border",
				"padding",
				"content",
				"fill",
				"stroke",
				"view"
			] }],
			"mask-position": [{ mask: te() }],
			"mask-repeat": [{ mask: ne() }],
			"mask-size": [{ mask: re() }],
			"mask-type": [{ "mask-type": ["alpha", "luminance"] }],
			"mask-image": [{ mask: [
				"none",
				B,
				z
			] }],
			filter: [{ filter: [
				"",
				"none",
				B,
				z
			] }],
			blur: [{ blur: ue() }],
			brightness: [{ brightness: [
				Qn,
				B,
				z
			] }],
			contrast: [{ contrast: [
				Qn,
				B,
				z
			] }],
			"drop-shadow": [{ "drop-shadow": [
				"",
				"none",
				p,
				Tr,
				vr
			] }],
			"drop-shadow-color": [{ "drop-shadow": F() }],
			grayscale: [{ grayscale: [
				"",
				Qn,
				B,
				z
			] }],
			"hue-rotate": [{ "hue-rotate": [
				Qn,
				B,
				z
			] }],
			invert: [{ invert: [
				"",
				Qn,
				B,
				z
			] }],
			saturate: [{ saturate: [
				Qn,
				B,
				z
			] }],
			sepia: [{ sepia: [
				"",
				Qn,
				B,
				z
			] }],
			"backdrop-filter": [{ "backdrop-filter": [
				"",
				"none",
				B,
				z
			] }],
			"backdrop-blur": [{ "backdrop-blur": ue() }],
			"backdrop-brightness": [{ "backdrop-brightness": [
				Qn,
				B,
				z
			] }],
			"backdrop-contrast": [{ "backdrop-contrast": [
				Qn,
				B,
				z
			] }],
			"backdrop-grayscale": [{ "backdrop-grayscale": [
				"",
				Qn,
				B,
				z
			] }],
			"backdrop-hue-rotate": [{ "backdrop-hue-rotate": [
				Qn,
				B,
				z
			] }],
			"backdrop-invert": [{ "backdrop-invert": [
				"",
				Qn,
				B,
				z
			] }],
			"backdrop-opacity": [{ "backdrop-opacity": [
				Qn,
				B,
				z
			] }],
			"backdrop-saturate": [{ "backdrop-saturate": [
				Qn,
				B,
				z
			] }],
			"backdrop-sepia": [{ "backdrop-sepia": [
				"",
				Qn,
				B,
				z
			] }],
			"border-collapse": [{ border: ["collapse", "separate"] }],
			"border-spacing": [{ "border-spacing": w() }],
			"border-spacing-x": [{ "border-spacing-x": w() }],
			"border-spacing-y": [{ "border-spacing-y": w() }],
			"table-layout": [{ table: ["auto", "fixed"] }],
			caption: [{ caption: ["top", "bottom"] }],
			transition: [{ transition: [
				"",
				"all",
				"colors",
				"opacity",
				"shadow",
				"transform",
				"none",
				B,
				z
			] }],
			"transition-behavior": [{ transition: ["normal", "discrete"] }],
			duration: [{ duration: [
				Qn,
				"initial",
				B,
				z
			] }],
			ease: [{ ease: [
				"linear",
				"initial",
				_,
				B,
				z
			] }],
			delay: [{ delay: [
				Qn,
				B,
				z
			] }],
			animate: [{ animate: [
				"none",
				v,
				B,
				z
			] }],
			backface: [{ backface: ["hidden", "visible"] }],
			perspective: [{ perspective: [
				h,
				B,
				z
			] }],
			"perspective-origin": [{ "perspective-origin": x() }],
			rotate: [{ rotate: I() }],
			"rotate-x": [{ "rotate-x": I() }],
			"rotate-y": [{ "rotate-y": I() }],
			"rotate-z": [{ "rotate-z": I() }],
			scale: [{ scale: de() }],
			"scale-x": [{ "scale-x": de() }],
			"scale-y": [{ "scale-y": de() }],
			"scale-z": [{ "scale-z": de() }],
			"scale-3d": ["scale-3d"],
			skew: [{ skew: fe() }],
			"skew-x": [{ "skew-x": fe() }],
			"skew-y": [{ "skew-y": fe() }],
			transform: [{ transform: [
				B,
				z,
				"",
				"none",
				"gpu",
				"cpu"
			] }],
			"transform-origin": [{ origin: x() }],
			"transform-style": [{ transform: ["3d", "flat"] }],
			"transform-box": [{ transform: [
				"content",
				"border",
				"fill",
				"stroke",
				"view"
			] }],
			translate: [{ translate: pe() }],
			"translate-x": [{ "translate-x": pe() }],
			"translate-y": [{ "translate-y": pe() }],
			"translate-z": [{ "translate-z": pe() }],
			"translate-none": ["translate-none"],
			"translate-3d": ["translate-3d"],
			zoom: [{ zoom: [
				$n,
				B,
				z
			] }],
			accent: [{ accent: F() }],
			appearance: [{ appearance: ["none", "auto"] }],
			"caret-color": [{ caret: F() }],
			"color-scheme": [{ scheme: [
				"normal",
				"dark",
				"light",
				"light-dark",
				"only-dark",
				"only-light"
			] }],
			cursor: [{ cursor: [
				"auto",
				"default",
				"pointer",
				"wait",
				"text",
				"move",
				"help",
				"not-allowed",
				"none",
				"context-menu",
				"progress",
				"cell",
				"crosshair",
				"vertical-text",
				"alias",
				"copy",
				"no-drop",
				"grab",
				"grabbing",
				"all-scroll",
				"col-resize",
				"row-resize",
				"n-resize",
				"e-resize",
				"s-resize",
				"w-resize",
				"ne-resize",
				"nw-resize",
				"se-resize",
				"sw-resize",
				"ew-resize",
				"ns-resize",
				"nesw-resize",
				"nwse-resize",
				"zoom-in",
				"zoom-out",
				B,
				z
			] }],
			"field-sizing": [{ "field-sizing": ["fixed", "content"] }],
			"pointer-events": [{ "pointer-events": ["auto", "none"] }],
			resize: [{ resize: [
				"none",
				"",
				"y",
				"x"
			] }],
			"scroll-behavior": [{ scroll: ["auto", "smooth"] }],
			"scrollbar-thumb-color": [{ "scrollbar-thumb": F() }],
			"scrollbar-track-color": [{ "scrollbar-track": F() }],
			"scrollbar-gutter": [{ "scrollbar-gutter": [
				"auto",
				"stable",
				"both"
			] }],
			"scrollbar-w": [{ scrollbar: [
				"auto",
				"thin",
				"none"
			] }],
			"scroll-m": [{ "scroll-m": w() }],
			"scroll-mx": [{ "scroll-mx": w() }],
			"scroll-my": [{ "scroll-my": w() }],
			"scroll-ms": [{ "scroll-ms": w() }],
			"scroll-me": [{ "scroll-me": w() }],
			"scroll-mbs": [{ "scroll-mbs": w() }],
			"scroll-mbe": [{ "scroll-mbe": w() }],
			"scroll-mt": [{ "scroll-mt": w() }],
			"scroll-mr": [{ "scroll-mr": w() }],
			"scroll-mb": [{ "scroll-mb": w() }],
			"scroll-ml": [{ "scroll-ml": w() }],
			"scroll-p": [{ "scroll-p": w() }],
			"scroll-px": [{ "scroll-px": w() }],
			"scroll-py": [{ "scroll-py": w() }],
			"scroll-ps": [{ "scroll-ps": w() }],
			"scroll-pe": [{ "scroll-pe": w() }],
			"scroll-pbs": [{ "scroll-pbs": w() }],
			"scroll-pbe": [{ "scroll-pbe": w() }],
			"scroll-pt": [{ "scroll-pt": w() }],
			"scroll-pr": [{ "scroll-pr": w() }],
			"scroll-pb": [{ "scroll-pb": w() }],
			"scroll-pl": [{ "scroll-pl": w() }],
			"snap-align": [{ snap: [
				"start",
				"end",
				"center",
				"align-none"
			] }],
			"snap-stop": [{ snap: ["normal", "always"] }],
			"snap-type": [{ snap: [
				"none",
				"x",
				"y",
				"both"
			] }],
			"snap-strictness": [{ snap: ["mandatory", "proximity"] }],
			touch: [{ touch: [
				"auto",
				"none",
				"manipulation"
			] }],
			"touch-x": [{ "touch-pan": [
				"x",
				"left",
				"right"
			] }],
			"touch-y": [{ "touch-pan": [
				"y",
				"up",
				"down"
			] }],
			"touch-pz": ["touch-pinch-zoom"],
			select: [{ select: [
				"none",
				"text",
				"all",
				"auto"
			] }],
			"will-change": [{ "will-change": [
				"auto",
				"scroll",
				"contents",
				"transform",
				B,
				z
			] }],
			fill: [{ fill: ["none", ...F()] }],
			"stroke-w": [{ stroke: [
				Qn,
				yr,
				dr,
				pr
			] }],
			stroke: [{ stroke: ["none", ...F()] }],
			"forced-color-adjust": [{ "forced-color-adjust": ["auto", "none"] }]
		},
		conflictingClassGroups: {
			"container-named": ["container-type"],
			overflow: ["overflow-x", "overflow-y"],
			overscroll: ["overscroll-x", "overscroll-y"],
			inset: [
				"inset-x",
				"inset-y",
				"inset-bs",
				"inset-be",
				"start",
				"end",
				"top",
				"right",
				"bottom",
				"left"
			],
			"inset-x": [
				"start",
				"end",
				"right",
				"left"
			],
			"inset-y": [
				"inset-bs",
				"inset-be",
				"top",
				"bottom"
			],
			flex: [
				"basis",
				"grow",
				"shrink"
			],
			gap: ["gap-x", "gap-y"],
			"place-content": ["align-content", "justify-content"],
			"place-items": ["align-items", "justify-items"],
			"place-self": ["align-self", "justify-self"],
			p: [
				"px",
				"py",
				"ps",
				"pe",
				"pbs",
				"pbe",
				"pt",
				"pr",
				"pb",
				"pl"
			],
			px: [
				"ps",
				"pe",
				"pr",
				"pl"
			],
			py: [
				"pbs",
				"pbe",
				"pt",
				"pb"
			],
			m: [
				"mx",
				"my",
				"ms",
				"me",
				"mbs",
				"mbe",
				"mt",
				"mr",
				"mb",
				"ml"
			],
			mx: [
				"ms",
				"me",
				"mr",
				"ml"
			],
			my: [
				"mbs",
				"mbe",
				"mt",
				"mb"
			],
			size: ["w", "h"],
			"font-size": ["leading"],
			"fvn-normal": [
				"fvn-ordinal",
				"fvn-slashed-zero",
				"fvn-figure",
				"fvn-spacing",
				"fvn-fraction"
			],
			"fvn-ordinal": ["fvn-normal"],
			"fvn-slashed-zero": ["fvn-normal"],
			"fvn-figure": ["fvn-normal"],
			"fvn-spacing": ["fvn-normal"],
			"fvn-fraction": ["fvn-normal"],
			"line-clamp": ["display", "overflow"],
			truncate: [
				"text-overflow",
				"overflow",
				"overflow-x",
				"overflow-y",
				"whitespace"
			],
			sr: "not-sr.position.size.w.h.p.px.py.ps.pe.pbs.pbe.pt.pr.pb.pl.m.mx.my.ms.me.mbs.mbe.mt.mr.mb.ml.overflow.overflow-x.overflow-y.whitespace".split("."),
			"not-sr": ["sr"],
			rounded: [
				"rounded-s",
				"rounded-e",
				"rounded-t",
				"rounded-r",
				"rounded-b",
				"rounded-l",
				"rounded-ss",
				"rounded-se",
				"rounded-ee",
				"rounded-es",
				"rounded-tl",
				"rounded-tr",
				"rounded-br",
				"rounded-bl"
			],
			"rounded-s": ["rounded-ss", "rounded-es"],
			"rounded-e": ["rounded-se", "rounded-ee"],
			"rounded-t": ["rounded-tl", "rounded-tr"],
			"rounded-r": ["rounded-tr", "rounded-br"],
			"rounded-b": ["rounded-br", "rounded-bl"],
			"rounded-l": ["rounded-tl", "rounded-bl"],
			"border-spacing": ["border-spacing-x", "border-spacing-y"],
			"border-w": [
				"border-w-x",
				"border-w-y",
				"border-w-s",
				"border-w-e",
				"border-w-bs",
				"border-w-be",
				"border-w-t",
				"border-w-r",
				"border-w-b",
				"border-w-l"
			],
			"border-w-x": [
				"border-w-s",
				"border-w-e",
				"border-w-r",
				"border-w-l"
			],
			"border-w-y": [
				"border-w-bs",
				"border-w-be",
				"border-w-t",
				"border-w-b"
			],
			"border-color": [
				"border-color-x",
				"border-color-y",
				"border-color-s",
				"border-color-e",
				"border-color-bs",
				"border-color-be",
				"border-color-t",
				"border-color-r",
				"border-color-b",
				"border-color-l"
			],
			"border-color-x": [
				"border-color-s",
				"border-color-e",
				"border-color-r",
				"border-color-l"
			],
			"border-color-y": [
				"border-color-bs",
				"border-color-be",
				"border-color-t",
				"border-color-b"
			],
			"mask-image-x-from-pos": ["mask-image-r-from-pos", "mask-image-l-from-pos"],
			"mask-image-x-to-pos": ["mask-image-r-to-pos", "mask-image-l-to-pos"],
			"mask-image-x-from-color": ["mask-image-r-from-color", "mask-image-l-from-color"],
			"mask-image-x-to-color": ["mask-image-r-to-color", "mask-image-l-to-color"],
			"mask-image-y-from-pos": ["mask-image-t-from-pos", "mask-image-b-from-pos"],
			"mask-image-y-to-pos": ["mask-image-t-to-pos", "mask-image-b-to-pos"],
			"mask-image-y-from-color": ["mask-image-t-from-color", "mask-image-b-from-color"],
			"mask-image-y-to-color": ["mask-image-t-to-color", "mask-image-b-to-color"],
			translate: [
				"translate-x",
				"translate-y",
				"translate-none"
			],
			"translate-none": [
				"translate",
				"translate-x",
				"translate-y",
				"translate-z",
				"translate-3d"
			],
			"translate-x": ["translate-none"],
			"translate-y": ["translate-none"],
			"translate-z": ["translate-none"],
			"translate-3d": ["translate-none"],
			"scroll-m": [
				"scroll-mx",
				"scroll-my",
				"scroll-ms",
				"scroll-me",
				"scroll-mbs",
				"scroll-mbe",
				"scroll-mt",
				"scroll-mr",
				"scroll-mb",
				"scroll-ml"
			],
			"scroll-mx": [
				"scroll-ms",
				"scroll-me",
				"scroll-mr",
				"scroll-ml"
			],
			"scroll-my": [
				"scroll-mbs",
				"scroll-mbe",
				"scroll-mt",
				"scroll-mb"
			],
			"scroll-p": [
				"scroll-px",
				"scroll-py",
				"scroll-ps",
				"scroll-pe",
				"scroll-pbs",
				"scroll-pbe",
				"scroll-pt",
				"scroll-pr",
				"scroll-pb",
				"scroll-pl"
			],
			"scroll-px": [
				"scroll-ps",
				"scroll-pe",
				"scroll-pr",
				"scroll-pl"
			],
			"scroll-py": [
				"scroll-pbs",
				"scroll-pbe",
				"scroll-pt",
				"scroll-pb"
			],
			contain: [
				"contain-size",
				"contain-layout",
				"contain-paint",
				"contain-style"
			],
			"contain-size": ["contain"],
			"contain-layout": ["contain"],
			"contain-paint": ["contain"],
			"contain-style": ["contain"],
			touch: [
				"touch-x",
				"touch-y",
				"touch-pz"
			],
			"touch-x": ["touch"],
			"touch-y": ["touch"],
			"touch-pz": ["touch"]
		},
		conflictingClassGroupModifiers: { "font-size": ["leading"] },
		postfixLookupClassGroups: ["container-type"],
		orderSensitiveModifiers: [
			"*",
			"**",
			"after",
			"backdrop",
			"before",
			"details-content",
			"file",
			"first-letter",
			"first-line",
			"marker",
			"placeholder",
			"selection"
		]
	};
});
// src/lib/utils.ts
function V(...e) {
	return Rr(on(e));
}
// src/components/workbench/empty-state.tsx
function zr({ icon: e, title: t, body: n, action: r }) {
	return (0, x.jsxs)("div", {
		className: "flex flex-col items-center gap-3 px-6 py-12 text-center",
		children: [
			(0, x.jsx)("span", {
				className: "grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary",
				children: e ?? (0, x.jsx)(Gt, { className: "size-5" })
			}),
			(0, x.jsx)("div", {
				className: "text-balance font-display text-lg font-semibold tracking-tight",
				children: t
			}),
			n && (0, x.jsx)("p", {
				className: "max-w-sm text-sm text-muted-foreground",
				children: n
			}),
			r
		]
	});
}
// src/components/workbench/state-badge.tsx
var Br = {
	running: "Running",
	review: "Needs you",
	done: "Done",
	queued: "Queued",
	paused: "Paused",
	failed: "Failed"
}, Vr = {
	positive: {
		look: "bg-[var(--wb-s-green-bg,color-mix(in_oklab,var(--primary),transparent_88%))] text-[var(--wb-s-green,var(--primary))]",
		icon: Zt
	},
	negative: {
		look: "bg-[var(--wb-s-red-bg,color-mix(in_oklab,var(--destructive),transparent_88%))] text-[var(--wb-s-red,var(--destructive))] ring-1 ring-[color-mix(in_oklab,var(--wb-s-red,var(--destructive)),transparent_70%)]",
		icon: Yt
	},
	neutral: {
		look: "bg-muted text-muted-foreground",
		icon: Dt
	},
	caution: {
		look: "bg-[var(--wb-s-amber-bg,var(--muted))] text-[var(--wb-s-amber,var(--foreground))]",
		icon: $e
	},
	pending: {
		look: "border border-dashed border-border text-muted-foreground",
		icon: qe
	},
	info: {
		look: "bg-[var(--wb-s-blue-bg,var(--muted))] text-[var(--wb-s-blue,var(--foreground))]",
		icon: _t
	}
};
function Hr(e) {
	if ("tone" in e) {
		let { tone: t, label: n, icon: r, size: i = "sm", className: a } = e, o = Vr[t] ?? Vr.neutral, s = r ?? o.icon;
		return (0, x.jsxs)("span", {
			"data-tone": t,
			className: V("inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full font-semibold", i === "lg" ? "px-3 py-1.5 text-sm" : "px-2 py-0.5 text-xs", o.look, a),
			children: [
				(0, x.jsx)(s, {
					className: i === "lg" ? "size-4" : "size-3.5",
					"aria-hidden": !0
				}),
				" ",
				n
			]
		});
	}
	let { state: t, className: n } = e, r = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap";
	if (t === "running") return (0, x.jsxs)("span", {
		className: V(r, "bg-primary/10 text-[color-mix(in_oklab,var(--primary),var(--foreground)_25%)]", n),
		children: [
			(0, x.jsx)("span", { className: "wb-live size-2 rounded-full bg-primary" }),
			" ",
			Br[t]
		]
	});
	if (t === "review") return (0, x.jsxs)("span", {
		className: V(r, "border border-primary/40 text-foreground", n),
		children: [
			(0, x.jsx)(at, { className: "size-3.5 text-primary" }),
			" ",
			Br[t]
		]
	});
	if (t === "failed") return (0, x.jsxs)("span", {
		className: V(r, "bg-destructive/10 text-destructive", n),
		children: [
			(0, x.jsx)($t, { className: "size-3.5" }),
			" ",
			Br[t]
		]
	});
	if (t === "done") return (0, x.jsxs)("span", {
		className: V(r, "bg-muted font-medium text-muted-foreground", n),
		children: [
			(0, x.jsx)(Le, { className: "size-3.5" }),
			" ",
			Br[t]
		]
	});
	let i = t === "paused" ? Ze : qe;
	return (0, x.jsxs)("span", {
		className: V(r, "font-medium text-muted-foreground", n),
		children: [
			(0, x.jsx)(i, { className: "size-3.5" }),
			" ",
			Br[t]
		]
	});
}
// node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function Ur() {
	return typeof window < "u";
}
function Wr(e) {
	return qr(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function Gr(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function Kr(e) {
	return ((qr(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function qr(e) {
	return Ur() ? e instanceof Node || e instanceof Gr(e).Node : !1;
}
function Jr(e) {
	return Ur() ? e instanceof Element || e instanceof Gr(e).Element : !1;
}
function Yr(e) {
	return Ur() ? e instanceof HTMLElement || e instanceof Gr(e).HTMLElement : !1;
}
function Xr(e) {
	return !Ur() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof Gr(e).ShadowRoot;
}
function Zr(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = ci(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function Qr(e) {
	return /^(table|td|th)$/.test(Wr(e));
}
function $r(e) {
	try {
		if (e.matches(":popover-open")) return !0;
	} catch {}
	try {
		return e.matches(":modal");
	} catch {
		return !1;
	}
}
var ei = /transform|translate|scale|rotate|perspective|filter/, ti = /paint|layout|strict|content/, ni = (e) => !!e && e !== "none", ri;
function ii(e) {
	let t = Jr(e) ? ci(e) : e;
	return ni(t.transform) || ni(t.translate) || ni(t.scale) || ni(t.rotate) || ni(t.perspective) || !oi() && (ni(t.backdropFilter) || ni(t.filter)) || ei.test(t.willChange || "") || ti.test(t.contain || "");
}
function ai(e) {
	let t = ui(e);
	for (; Yr(t) && !si(t);) {
		if (ii(t)) return t;
		if ($r(t)) return null;
		t = ui(t);
	}
	return null;
}
function oi() {
	return ri ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none");
}
function si(e) {
	return /^(html|body|#document)$/.test(Wr(e));
}
function ci(e) {
	return Gr(e).getComputedStyle(e);
}
function li(e) {
	return Jr(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function ui(e) {
	if (Wr(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || Xr(e) && e.host || Kr(e);
	return Xr(t) ? t.host : t;
}
function di(e) {
	let t = ui(e);
	return si(t) ? (e.ownerDocument || e).body : Yr(t) && Zr(t) ? t : di(t);
}
function fi(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = di(e), i = r === e.ownerDocument?.body, a = Gr(r);
	if (i) {
		let e = pi(a);
		return t.concat(a, a.visualViewport || [], Zr(r) ? r : [], e && n ? fi(e) : []);
	}
	return t.concat(r, fi(r, [], n));
}
function pi(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
// node_modules/@base-ui/utils/safeReact.mjs
var mi = { ...v }, hi = {};
function gi(e, t) {
	let n = v.useRef(hi);
	return n.current === hi && (n.current = e(t)), n;
}
// node_modules/@base-ui/utils/useStableCallback.mjs
var _i = mi.useInsertionEffect, vi = _i && _i !== mi.useLayoutEffect ? _i : (e) => e();
function H(e) {
	let t = gi(yi).current;
	return t.next = e, vi(t.effect), t.trampoline;
}
function yi() {
	let e = {
		next: void 0,
		callback: bi,
		trampoline: (...t) => e.callback?.(...t),
		effect: () => {
			e.callback = e.next;
		}
	};
	return e;
}
function bi() {}
var U = typeof document < "u" ? v.useLayoutEffect : () => {};
// node_modules/@base-ui/utils/mergeObjects.mjs
function xi(e, t) {
	if (e && !t) return e;
	if (!e && t) return t;
	if (e || t) return {
		...e,
		...t
	};
}
// node_modules/@base-ui/react/merge-props/mergeProps.mjs
var Si = {};
function Ci(e, t, n, r, i) {
	if (!n && !r && !i && !e) return Ti(t);
	let a = Ti(e);
	return t && (a = Ei(a, t)), n && (a = Ei(a, n)), r && (a = Ei(a, r)), i && (a = Ei(a, i)), a;
}
function wi(e) {
	if (e.length === 0) return Si;
	if (e.length === 1) return Ti(e[0]);
	let t = Ti(e[0]);
	for (let n = 1; n < e.length; n += 1) t = Ei(t, e[n]);
	return t;
}
function Ti(e) {
	return Ai(e) ? { ...e(Si) } : Di(e);
}
function Ei(e, t) {
	return Ai(t) ? t(e) : Oi(e, t);
}
function Di(e) {
	let t = { ...e };
	for (let e in t) {
		let n = t[e];
		ki(e, n) && (t[e] = Mi(n));
	}
	return t;
}
function Oi(e, t) {
	if (!t) return e;
	for (let n in t) {
		let r = t[n];
		switch (n) {
			case "style":
				e[n] = xi(e.style, r);
				break;
			case "className":
				e[n] = Pi(e.className, r);
				break;
			default: e[n] = ki(n, r) ? ji(e[n], r) : r;
		}
	}
	return e;
}
function ki(e, t) {
	let n = e.charCodeAt(0), r = e.charCodeAt(1), i = e.charCodeAt(2);
	return n === 111 && r === 110 && i >= 65 && i <= 90 && (typeof t == "function" || t === void 0);
}
function Ai(e) {
	return typeof e == "function";
}
function ji(e, t) {
	return t ? e ? (...n) => {
		let r = n[0];
		if (Fi(r)) {
			let i = r;
			Ni(i);
			let a = t(...n);
			return i.baseUIHandlerPrevented || e?.(...n), a;
		}
		let i = t(...n);
		return e?.(...n), i;
	} : Mi(t) : e;
}
function Mi(e) {
	return e && ((...t) => {
		let n = t[0];
		return Fi(n) && Ni(n), e(...t);
	});
}
function Ni(e) {
	return e.preventBaseUIHandler = () => {
		e.baseUIHandlerPrevented = !0;
	}, e;
}
function Pi(e, t) {
	return t ? e ? t + " " + e : t : e;
}
function Fi(e) {
	return typeof e == "object" && !!e && "nativeEvent" in e;
}
// node_modules/@base-ui/utils/formatErrorMessage.mjs
function Ii(e, t) {
	return function(n, ...r) {
		let i = new URL(e);
		return i.searchParams.set("code", n.toString()), r.forEach((e) => i.searchParams.append("args[]", e)), `${t} error #${n}; visit ${i} for the full message.`;
	};
}
var Li = Ii("https://base-ui.com/production-error", "Base UI"), Ri = v.createContext(void 0);
function zi(e = !1) {
	let t = v.useContext(Ri);
	if (t === void 0 && !e) throw Error(Li(16));
	return t;
}
// node_modules/@base-ui/react/utils/useFocusableWhenDisabled.mjs
function Bi(e) {
	let { focusableWhenDisabled: t, disabled: n, composite: r = !1, tabIndex: i = 0, isNativeButton: a } = e, o = r && t !== !1, s = r && t === !1;
	return { props: v.useMemo(() => {
		let e = { onKeyDown(e) {
			n && t && e.key !== "Tab" && e.preventDefault();
		} };
		return r || (e.tabIndex = i, !a && n && (e.tabIndex = t ? i : -1)), (a && (t || o) || !a && n) && (e["aria-disabled"] = n), a && (!t || s) && (e.disabled = n), e;
	}, [
		r,
		n,
		t,
		o,
		s,
		a,
		i
	]) };
}
// node_modules/@base-ui/utils/owner.mjs
function Vi(e) {
	return e?.ownerDocument || document;
}
// node_modules/@base-ui/react/utils/dispatchClickWithModifiers.mjs
function Hi(e, t, { detail: n = 0, pointerType: r = "" } = {}) {
	e.dispatchEvent(new (Gr(e)).PointerEvent("click", {
		bubbles: !0,
		cancelable: !0,
		composed: !0,
		detail: n,
		pointerType: r,
		shiftKey: t.shiftKey,
		ctrlKey: t.ctrlKey,
		altKey: t.altKey,
		metaKey: t.metaKey
	}));
}
// node_modules/@base-ui/react/internals/use-button/useButton.mjs
function Ui(e = {}) {
	let { disabled: t = !1, focusableWhenDisabled: n, tabIndex: r = 0, native: i = !0, composite: a } = e, o = v.useRef(null), s = zi(!0), c = a ?? s !== void 0, { props: l } = Bi({
		focusableWhenDisabled: n,
		disabled: t,
		composite: c,
		tabIndex: r,
		isNativeButton: i
	}), u = v.useCallback(() => {
		let e = o.current;
		Wi(e) && c && t && l.disabled === void 0 && e.disabled && (e.disabled = !1);
	}, [
		t,
		l.disabled,
		c
	]);
	return U(u, [u]), {
		getButtonProps: v.useCallback((e = {}) => {
			let { onClick: n, onMouseDown: r, onKeyUp: a, onKeyDown: o, onPointerDown: s, ...u } = e;
			return Ci({
				onClick(e) {
					t ? e.preventDefault() : n?.(e);
				},
				onMouseDown(e) {
					t || r?.(e);
				},
				onKeyDown(e) {
					if (t || (Ni(e), o?.(e), e.baseUIHandlerPrevented)) return;
					let n = e.target === e.currentTarget, r = e.currentTarget, a = Wi(r), s = !i && Gi(r), l = n && (i ? a : !s), u = e.key === "Enter", d = e.key === " ", f = r.getAttribute("role"), p = f?.startsWith("menuitem") || f === "option" || f === "gridcell";
					if (n && c && d) {
						if (e.defaultPrevented && p) return;
						e.preventDefault(), (!i || a) && (e.preventBaseUIHandler(), Hi(r, e));
					} else !l || i || !d && !u ? n && s && d && e.preventDefault() : e.defaultPrevented || (e.preventDefault(), u && (e.preventBaseUIHandler(), Hi(r, e)));
				},
				onKeyUp(e) {
					t || (Ni(e), a?.(e), e.target === e.currentTarget && i && c && Wi(e.currentTarget) && e.key === " " ? e.preventDefault() : e.baseUIHandlerPrevented || e.target !== e.currentTarget || i || c || e.defaultPrevented || e.key !== " " || (e.preventBaseUIHandler(), Hi(e.currentTarget, e)));
				},
				onPointerDown(e) {
					t ? e.preventDefault() : s?.(e);
				}
			}, i ? { type: "button" } : { role: "button" }, l, u);
		}, [
			t,
			l,
			c,
			i
		]),
		buttonRef: H((e) => {
			o.current = e, u();
		})
	};
}
function Wi(e) {
	return Yr(e) && e.tagName === "BUTTON";
}
function Gi(e) {
	return Yr(e) && e.tagName === "A" && !!e.href;
}
// node_modules/@base-ui/utils/useMergedRefs.mjs
function Ki(e, t, n, r) {
	let i = gi(Ji).current;
	return Yi(i, e, t, n, r) && Zi(i, [
		e,
		t,
		n,
		r
	]), i.callback;
}
function qi(e) {
	let t = gi(Ji).current;
	return Xi(t, e) && Zi(t, e), t.callback;
}
function Ji() {
	return {
		callback: null,
		cleanup: null,
		refs: []
	};
}
function Yi(e, t, n, r, i) {
	return e.refs[0] !== t || e.refs[1] !== n || e.refs[2] !== r || e.refs[3] !== i;
}
function Xi(e, t) {
	return e.refs.length !== t.length || e.refs.some((e, n) => e !== t[n]);
}
function Zi(e, t) {
	e.refs = t, e.callback = t.every((e) => e == null) ? null : (n) => {
		if (e.cleanup &&= (e.cleanup(), null), n != null) {
			let r = Array(t.length).fill(null);
			for (let e = 0; e < t.length; e += 1) {
				let i = t[e];
				if (i != null) switch (typeof i) {
					case "function": {
						let t = i(n);
						typeof t == "function" && (r[e] = t);
						break;
					}
					case "object": i.current = n;
				}
			}
			e.cleanup = () => {
				for (let e = 0; e < t.length; e += 1) {
					let n = t[e];
					if (n != null) switch (typeof n) {
						case "function": {
							let t = r[e];
							typeof t == "function" ? t() : n(null);
							break;
						}
						case "object": n.current = null;
					}
				}
			};
		}
	};
}
// node_modules/@base-ui/utils/reactVersion.mjs
var Qi = 19;
function $i(e) {
	return Qi >= e;
}
// node_modules/@base-ui/utils/getReactElementRef.mjs
function ea(e) {
	if (!v.isValidElement(e)) return null;
	let t = e, n = t.props;
	return ($i(19) ? n?.ref : t.ref) ?? null;
}
// node_modules/@base-ui/utils/empty.mjs
function W() {}
var ta = Object.freeze([]), na = Object.freeze({});
// node_modules/@base-ui/react/internals/getStateAttributesProps.mjs
function ra(e, t) {
	let n = {};
	for (let r in e) {
		let i = e[r];
		if (t?.hasOwnProperty(r)) {
			let e = t[r](i);
			e != null && Object.assign(n, e);
		} else i === !0 ? n[`data-${r.toLowerCase()}`] = "" : i && (n[`data-${r.toLowerCase()}`] = i.toString());
	}
	return n;
}
// node_modules/@base-ui/react/utils/resolveClassName.mjs
function ia(e, t) {
	return typeof e == "function" ? e(t) : e;
}
// node_modules/@base-ui/react/utils/resolveStyle.mjs
function aa(e, t) {
	return typeof e == "function" ? e(t) : e;
}
// node_modules/@base-ui/react/internals/useRenderElement.mjs
function oa(e, t, n = {}) {
	let r = t.render;
	n.enabled !== !1 && (r = ua(r));
	let i = sa(t, n, r);
	if (n.enabled === !1) return null;
	let a = n.state ?? na;
	return da(e, r, i, a);
}
function sa(e, t, n) {
	let { className: r, style: i } = e, { state: a = na, ref: o, props: s, stateAttributesMapping: c, enabled: l = !0 } = t, u = l ? ia(r, a) : void 0, d = l ? aa(i, a) : void 0, f = l ? ra(a, c) : na, p = l && s ? ca(s) : void 0, m = l ? xi(f, p) ?? {} : na;
	return typeof document < "u" && (l ? m.ref = Array.isArray(o) ? qi([
		m.ref,
		ea(n),
		...o
	]) : Ki(m.ref, ea(n), o) : Ki(null, null)), l ? (u !== void 0 && (m.className = Pi(m.className, u)), d !== void 0 && (m.style = xi(m.style, d)), m) : na;
}
function ca(e) {
	return Array.isArray(e) ? wi(e) : Ci(void 0, e);
}
var la = Symbol.for("react.lazy");
function ua(e) {
	if (e?.$$typeof !== la) return e;
	let t = v.Children.toArray(e)[0];
	return v.isValidElement(t) ? t : e;
}
function da(e, t, n, r) {
	if (t) {
		if (typeof t == "function") return t(n, r);
		let e = Ci(n, t.props);
		return e.ref = n.ref, v.cloneElement(t, e);
	}
	return fa(e, n);
}
function fa(e, t) {
	return e === "button" ? (0, v.createElement)("button", {
		type: "button",
		...t,
		key: t.key
	}) : e === "img" ? (0, v.createElement)("img", {
		alt: "",
		...t,
		key: t.key
	}) : v.createElement(e, t);
}
// node_modules/@base-ui/react/button/Button.mjs
var pa = v.forwardRef(function(e, t) {
	let { render: n, className: r, disabled: i = !1, focusableWhenDisabled: a = !1, nativeButton: o = !0, style: s, ...c } = e, { getButtonProps: l, buttonRef: u } = Ui({
		disabled: i,
		focusableWhenDisabled: a,
		native: o
	});
	return oa("button", e, {
		state: { disabled: i },
		ref: [t, u],
		props: [c, l]
	});
}), ma = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, ha = on, ga = (e, t) => (n) => {
	if (t?.variants == null) return ha(e, n?.class, n?.className);
	let { variants: r, defaultVariants: i } = t, a = Object.keys(r).map((e) => {
		let t = n?.[e], a = i?.[e];
		if (t === null) return null;
		let o = ma(t) || ma(a);
		return r[e][o];
	}), o = n && Object.entries(n).reduce((e, t) => {
		let [n, r] = t;
		return r === void 0 || (e[n] = r), e;
	}, {});
	return ha(e, a, t?.compoundVariants?.reduce((e, t) => {
		let { class: n, className: r, ...a } = t;
		return Object.entries(a).every((e) => {
			let [t, n] = e;
			return Array.isArray(n) ? n.includes({
				...i,
				...o
			}[t]) : {
				...i,
				...o
			}[t] === n;
		}) ? [
			...e,
			n,
			r
		] : e;
	}, []), n?.class, n?.className);
}, _a = ga("focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 rounded-lg border border-transparent bg-clip-padding text-sm font-medium focus-visible:ring-3 aria-invalid:ring-3 active:not-aria-[haspopup]:translate-y-px [&_svg:not([class*='size-'])]:size-4 group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground hover:bg-primary/80",
			outline: "border-border bg-background hover:bg-muted hover:text-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 aria-expanded:bg-muted aria-expanded:text-foreground",
			secondary: "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
			ghost: "hover:bg-muted hover:text-foreground dark:hover:bg-muted/50 aria-expanded:bg-muted aria-expanded:text-foreground",
			destructive: "bg-destructive/10 hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/20 text-destructive focus-visible:border-destructive/40 dark:hover:bg-destructive/30",
			link: "text-primary underline-offset-4 hover:underline"
		},
		size: {
			default: "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
			xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
			sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
			lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
			icon: "size-8",
			"icon-xs": "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
			"icon-sm": "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
			"icon-lg": "size-9"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
function va({ className: e, variant: t = "default", size: n = "default", ...r }) {
	return (0, x.jsx)(pa, {
		"data-slot": "button",
		className: V(_a({
			variant: t,
			size: n,
			className: e
		})),
		...r
	});
}
// src/components/workbench/log.ts
function G(e, t = {}) {
	let n = new Date().toISOString();
	console.info(`[wb] ${e}`, t), typeof window < "u" && window.dispatchEvent(new CustomEvent("wb:action", { detail: {
		name: e,
		at: n,
		...t
	} }));
}
// src/components/workbench/load-state.tsx
function ya({ rows: e = 4, label: t = "Loading", className: n }) {
	return (0, x.jsxs)("div", {
		role: "status",
		"aria-busy": "true",
		"aria-live": "polite",
		className: V("divide-y", n),
		children: [(0, x.jsxs)("span", {
			className: "sr-only",
			children: [t, "…"]
		}), Array.from({ length: e }, (e, t) => (0, x.jsxs)("div", {
			className: "flex items-center gap-3 px-5 py-3.5",
			"aria-hidden": !0,
			children: [
				(0, x.jsx)("span", { className: "size-8 shrink-0 animate-pulse rounded-full bg-muted" }),
				(0, x.jsxs)("span", {
					className: "flex-1 space-y-2",
					children: [(0, x.jsx)("span", {
						className: "block h-3 animate-pulse rounded bg-muted",
						style: { width: `${70 - t * 9}%` }
					}), (0, x.jsx)("span", { className: "block h-2.5 w-1/3 animate-pulse rounded bg-muted/70" })]
				}),
				(0, x.jsx)("span", { className: "hidden h-1.5 w-40 animate-pulse rounded-full bg-muted md:block" })
			]
		}, t))]
	});
}
function ba({ label: e = "Loading" }) {
	return (0, x.jsx)("span", {
		role: "status",
		"aria-busy": "true",
		className: "inline-block h-12 w-28 animate-pulse rounded-lg bg-muted",
		children: (0, x.jsxs)("span", {
			className: "sr-only",
			children: [e, "…"]
		})
	});
}
function xa({ name: e = "view", title: t = "This didn’t load", body: n, onRetry: r, action: i }) {
	return (0, x.jsxs)("div", {
		role: "alert",
		className: "flex flex-col items-center gap-3 px-6 py-12 text-center",
		children: [
			(0, x.jsx)("span", {
				className: "grid size-12 place-items-center rounded-2xl bg-destructive/10 text-destructive",
				children: (0, x.jsx)($t, { className: "size-5" })
			}),
			(0, x.jsx)("div", {
				className: "font-display text-lg font-bold tracking-tight",
				children: t
			}),
			n && (0, x.jsx)("p", {
				className: "max-w-sm text-sm text-muted-foreground",
				children: n
			}),
			r && (0, x.jsxs)(va, {
				variant: "outline",
				className: "wb-press h-9 rounded-full",
				onClick: () => {
					G(`${e}.retry`), r();
				},
				children: [(0, x.jsx)(Lt, { className: "size-4" }), " Try again"]
			}),
			i
		]
	});
}
// src/components/workbench/interval.tsx
function Sa(e, t, n) {
	return e > n ? "better" : t < n ? "worse" : "unclear";
}
var Ca = (e) => `${Math.round(e * 100)}%`, wa = {
	better: {
		text: "helps",
		tone: "positive"
	},
	worse: {
		text: "hurts",
		tone: "negative"
	},
	unclear: {
		text: "no clear effect",
		tone: "neutral"
	}
}, Ta = {
	positive: {
		fill: "bg-[color-mix(in_oklab,var(--wb-s-green,var(--primary)),transparent_62%)]",
		dot: "bg-[var(--wb-s-green,var(--primary))]"
	},
	negative: {
		fill: "bg-[color-mix(in_oklab,var(--wb-s-red,var(--destructive)),transparent_60%)]",
		dot: "bg-[var(--wb-s-red,var(--destructive))]"
	},
	neutral: {
		fill: "bg-foreground/20",
		dot: "bg-foreground"
	},
	caution: {
		fill: "bg-[color-mix(in_oklab,var(--wb-s-amber,var(--foreground)),transparent_68%)]",
		dot: "bg-[var(--wb-s-amber,var(--foreground))]"
	},
	pending: {
		fill: "bg-foreground/15",
		dot: "bg-muted-foreground"
	},
	info: {
		fill: "bg-[color-mix(in_oklab,var(--wb-s-blue,var(--primary)),transparent_68%)]",
		dot: "bg-[var(--wb-s-blue,var(--primary))]"
	}
};
function Ea({ value: e, low: t, high: n, min: r = 0, max: i = 1, reference: a = .5, verdict: o, tone: s, band: c, format: l = Ca, label: u, decorative: d, className: f }) {
	let p = typeof t == "number" && typeof n == "number", m = o ?? (p ? Sa(t, n, a) : "unclear"), h = (e) => `${(Math.min(i, Math.max(r, e)) - r) / (i - r || 1) * 100}%`, g = wa[m], _ = Ta[s ?? g.tone], v = m === "better" ? `above ${l(a)}` : m === "worse" ? `below ${l(a)}` : `across ${l(a)}`;
	return (0, x.jsxs)("div", {
		...d ? { "aria-hidden": !0 } : {
			role: "img",
			"aria-label": p && typeof e == "number" ? `${u ? `${u}: ` : ""}${l(e)}, 95% interval ${l(t)} to ${l(n)}, ${v}: ${g.text}` : `${u ? `${u}: ` : ""}no result`
		},
		"data-track": "interval",
		className: V("relative h-4 min-w-24", f),
		children: [
			(0, x.jsx)("div", { className: "absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-muted" }),
			c && (0, x.jsx)("div", {
				className: "absolute top-1/2 h-3 -translate-y-1/2 rounded-full bg-[color-mix(in_oklab,var(--wb-s-blue,var(--primary)),transparent_85%)]",
				style: {
					left: h(c[0]),
					width: `calc(${h(c[1])} - ${h(c[0])})`
				}
			}),
			(0, x.jsx)("div", {
				className: "absolute top-0 h-full border-l border-dashed border-muted-foreground",
				style: { left: h(a) }
			}),
			p && (0, x.jsx)("div", {
				className: V("absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full", _.fill),
				style: {
					left: h(t),
					width: `calc(${h(n)} - ${h(t)})`
				}
			}),
			typeof e == "number" && (0, x.jsx)("div", {
				className: V("absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card", _.dot),
				style: { left: h(e) }
			})
		]
	});
}
// ../src/skill_hall/web/model.js
var Da = s({
	CONFIG_CLI_KEYS: () => bs,
	DEFAULT_JUDGE_MODEL: () => Jo,
	EVAL_FILTERS: () => Oo,
	HEAT_STEPS: () => zs,
	HELP_WORDS: () => es,
	JUDGE_CHOICES: () => Yo,
	JUDGE_PLACEHOLDER: () => Xo,
	KIND_ORDER: () => Oa,
	MAX_INFRA_SHARE: () => Co,
	MIN_K: () => 3,
	MIN_PROMPTS: () => 20,
	MODEL_NAME: () => ks,
	PAGE_SIZE: () => 200,
	SCORE_FILTERS: () => rs,
	SETTINGS_SECTIONS: () => ds,
	SKILL_TABS: () => Na,
	SKILL_TAB_LABELS: () => Pa,
	SNAG_UNKNOWN_AGENT: () => Ks,
	SORTS: () => ka,
	SOURCE_SNIPPET: () => cs,
	TREND_DEFAULT: () => 12,
	TREND_KINDS: () => Ms,
	TREND_RANGES: () => Os,
	USAGE_WINDOWS: () => xs,
	agentYaml: () => vs,
	bundlePath: () => go,
	changePct: () => Hs,
	checkWord: () => ss,
	columnUnits: () => Rs,
	configCommand: () => Ss,
	copyText: () => us,
	countOf: () => Za,
	counts: () => Ya,
	decisionKind: () => To,
	diffRows: () => mo,
	diffStats: () => ho,
	durationText: () => Ws,
	emptyQuery: () => Fa,
	estimateTokens: () => fo,
	evalCommand: () => Wo,
	evalRecords: () => Eo,
	exposedOverHttp: () => bo,
	filesReadText: () => Ko,
	filterRecords: () => Ao,
	filterRows: () => oo,
	filterSnags: () => Ys,
	findRecord: () => Do,
	findingAdvice: () => Qa,
	findingsFor: () => Ka,
	fixCommand: () => eo,
	forksYaml: () => _s,
	formatRoute: () => za,
	formatTime: () => _o,
	formatValue: () => po,
	gateChecks: () => Vo,
	groupSnags: () => Zs,
	heatLevel: () => Bs,
	helpNumbers: () => ns,
	helpState: () => ts,
	hurtSentence: () => Ts,
	hurtingSkills: () => as,
	ignoreYaml: () => gs,
	indexCatalog: () => Ba,
	intervalRows: () => Lo,
	isLoopbackHost: () => yo,
	judgeOf: () => Zo,
	knownForkSnippet: () => Ds,
	labelsText: () => Fo,
	latestHelpRecord: () => os,
	lintText: () => Go,
	loadedBy: () => Wa,
	modelGaps: () => js,
	moneyText: () => ws,
	nextStep: () => to,
	offered: () => Xa,
	own: () => ja,
	paginate: () => co,
	parseRoute: () => Ra,
	pctText: () => Ro,
	promptRows: () => Bo,
	queryString: () => La,
	rangeText: () => zo,
	rankFindings: () => Ja,
	reachedBy: () => Ua,
	recordState: () => jo,
	relativeTime: () => vo,
	risingFading: () => Us,
	runsBefore: () => Ls,
	runsByVerdict: () => Is,
	scanText: () => qo,
	scorecardRows: () => is,
	searchedFolders: () => ls,
	setupWarnings: () => Qo,
	sharedBy: () => ro,
	shellPath: () => $a,
	shellWord: () => Uo,
	skillActions: () => Es,
	skillRows: () => io,
	skillTiles: () => Cs,
	skillTrendRows: () => Vs,
	snagFacets: () => Xs,
	snagList: () => qs,
	sortRows: () => so,
	sourceItem: () => ms,
	sourcesYaml: () => hs,
	splitFrontmatter: () => uo,
	splitLines: () => lo,
	tierCounts: () => $o,
	tiersOf: () => ao,
	toolLoadsSkill: () => Ha,
	toolName: () => Va,
	toolSubline: () => xo,
	toolsReaching: () => Ga,
	trackCells: () => K,
	trendNames: () => Fs,
	trendsForModel: () => As,
	trustChecks: () => Io,
	tryText: () => Ho,
	uiYaml: () => ys,
	verdictCounts: () => Mo,
	verdictKind: () => wo,
	weekLabel: () => Ps,
	whenText: () => So,
	yamlScalar: () => fs
}), Oa = [
	"DUPLICATE",
	"FORK",
	"PARSE",
	"UNREADABLE"
], ka = {
	name: "Name",
	findings: "Findings first",
	copies: "Most copies",
	size: "Largest body",
	tools: "Most agent tools"
}, Aa = new Set([...Oa, "none"]);
function ja(e, t) {
	return typeof e == "object" && e && Object.hasOwn(e, t) ? e[t] : void 0;
}
function Ma(e, t) {
	return e < t ? -1 : +(e > t);
}
var Na = [
	"overview",
	"copies",
	"text",
	"evals",
	"files"
], Pa = {
	overview: "Overview",
	copies: "Copies",
	text: "SKILL.md",
	evals: "Evals",
	files: "Files"
};
function Fa() {
	return {
		q: "",
		source: "",
		finding: "",
		tier: "",
		sort: "name",
		page: 1
	};
}
function Ia(e) {
	let t = Fa();
	t.q = e.get("q") || "";
	let n = e.get("source") || "";
	t.source = /^[1-9][0-9]{0,5}$/.test(n) ? n : "";
	let r = e.get("finding") || "";
	t.finding = Aa.has(r) ? r : "", t.tier = e.get("tier") || "";
	let i = e.get("sort") || "name";
	t.sort = Object.hasOwn(ka, i) ? i : "name";
	let a = Number.parseInt(e.get("page") || "1", 10);
	return t.page = Number.isFinite(a) && a >= 1 ? a : 1, t;
}
function La(e) {
	let t = {
		...Fa(),
		...e || {}
	}, n = new URLSearchParams();
	return t.q && n.set("q", t.q), t.source && n.set("source", String(t.source)), t.finding && n.set("finding", t.finding), t.tier && n.set("tier", t.tier), t.sort && t.sort !== "name" && n.set("sort", t.sort), t.page && Number(t.page) > 1 && n.set("page", String(t.page)), n.toString();
}
function Ra(e) {
	let t = String(e || "");
	t.startsWith("#") && (t = t.slice(1));
	let n = "", r = t.indexOf("?");
	r >= 0 && (n = t.slice(r + 1), t = t.slice(0, r)), t.startsWith("/") && (t = t.slice(1)), t.endsWith("/") && (t = t.slice(0, -1));
	let i;
	try {
		i = t === "" ? [] : t.split("/").map(decodeURIComponent);
	} catch {
		return { view: "notfound" };
	}
	if (i.length === 0) return new URLSearchParams(n).get("at") === "attention" ? {
		view: "overview",
		at: "attention"
	} : { view: "overview" };
	let [a, ...o] = i;
	if (a === "skills" && o.length === 0) return {
		view: "skills",
		query: Ia(new URLSearchParams(n))
	};
	if (a === "skill" && o.length === 1 && o[0] !== "") return {
		view: "skill",
		name: o[0]
	};
	if (a === "skill" && o.length === 2 && o[0] !== "" && Na.includes(o[1])) return o[1] === "overview" ? {
		view: "skill",
		name: o[0]
	} : {
		view: "skill",
		name: o[0],
		tab: o[1]
	};
	if (a === "skill" && o.length === 3 && o[0] !== "" && o[1] === "diff" && /^[0-9a-f]{64}$/.test(o[2])) return {
		view: "diff",
		name: o[0],
		variant: `sha256:${o[2]}`
	};
	if (a === "tools" && o.length === 0) return { view: "tools" };
	if (a === "sources" && o.length === 0) return { view: "sources" };
	if (a === "scorecard" && o.length === 0) return { view: "scorecard" };
	if (a === "trends" && o.length === 0) {
		let e = new URLSearchParams(n), t = Number.parseInt(e.get("weeks") || "", 10), r = e.get("model"), i = {
			view: "trends",
			weeks: Os.some(([e]) => e === t) ? t : 12
		};
		return r !== null && ks.test(r) && (i.model = r), i;
	}
	if (a === "improve" && o.length === 0) return { view: "improve" };
	if (a === "snags" && o.length === 0) {
		let e = new URLSearchParams(n), t = { view: "snags" }, r = e.get("skill"), i = e.get("agent");
		return r && (t.skill = r), i && Gs.test(i) && (t.agent = i), t;
	}
	if (a === "evals" && o.length === 0) {
		let e = new URLSearchParams(n).get("show") || "all";
		return {
			view: "evals",
			show: ko.has(e) ? e : "all"
		};
	}
	if (a === "settings" && o.length === 0) return {
		view: "settings",
		section: ds[0][0]
	};
	if (a === "settings" && o.length === 1 && ds.some(([e]) => e === o[0])) return {
		view: "settings",
		section: o[0]
	};
	if (a === "evals" && o.length === 1 && o[0] === "new") {
		let e = new URLSearchParams(n);
		return {
			view: "setup",
			skill: e.get("skill") || "",
			candidate: e.get("candidate") === "1"
		};
	}
	return a === "result" && o.length === 2 && o[0] !== "" && /^[0-9A-Za-z._-]{1,64}$/.test(o[1]) ? {
		view: "result",
		name: o[0],
		id: o[1]
	} : { view: "notfound" };
}
function za(e) {
	let t = encodeURIComponent;
	switch (e && e.view) {
		case "skills": {
			let t = La(e.query);
			return t ? `#/skills?${t}` : "#/skills";
		}
		case "skill": return e.tab && e.tab !== "overview" && Na.includes(e.tab) ? `#/skill/${t(e.name)}/${e.tab}` : `#/skill/${t(e.name)}`;
		case "diff": return `#/skill/${t(e.name)}/diff/${t(String(e.variant).replace(/^sha256:/, ""))}`;
		case "improve": return "#/improve";
		case "snags": {
			let t = new URLSearchParams();
			typeof e.skill == "string" && e.skill && t.set("skill", e.skill), typeof e.agent == "string" && Gs.test(e.agent) && t.set("agent", e.agent);
			let n = t.toString();
			return n ? `#/snags?${n}` : "#/snags";
		}
		case "tools": return "#/tools";
		case "sources": return "#/sources";
		case "scorecard": return "#/scorecard";
		case "trends": {
			let t = new URLSearchParams();
			e.weeks && e.weeks !== 12 && Os.some(([t]) => t === e.weeks) && t.set("weeks", String(e.weeks)), typeof e.model == "string" && ks.test(e.model) && t.set("model", e.model);
			let n = t.toString();
			return n ? `#/trends?${n}` : "#/trends";
		}
		case "evals": return e.show && e.show !== "all" && ko.has(e.show) ? `#/evals?show=${e.show}` : "#/evals";
		case "settings": return e.section && e.section !== ds[0][0] ? `#/settings/${t(e.section)}` : "#/settings";
		case "setup": {
			let t = new URLSearchParams();
			e.skill && t.set("skill", e.skill), e.candidate && t.set("candidate", "1");
			let n = t.toString();
			return n ? `#/evals/new?${n}` : "#/evals/new";
		}
		case "result": return `#/result/${t(e.name)}/${t(e.id)}`;
		case "overview": return e.at === "attention" ? "#/?at=attention" : "#/";
		default: return "#/";
	}
}
function Ba(e) {
	return {
		catalog: e,
		instances: new Map(e.instances.map((e) => [e.id, e])),
		skills: new Map(e.skills.map((e) => [e.name, e])),
		tools: new Map(e.agent_tools.map((e) => [e.id, e])),
		sources: new Map(e.sources.map((e) => [e.index, e]))
	};
}
function Va(e, t) {
	let n = e.tools.get(t);
	return n ? n.name : t;
}
function Ha(e, t) {
	return !t || e.agent_tools.includes(t);
}
function Ua(e, t) {
	return (e.reached_by || []).some((e) => e.agent_tool === t);
}
function Wa(e, t) {
	return (e.reached_by || []).some((e) => e.agent_tool === t && e.loaded);
}
function Ga(e) {
	return [...new Set((e.reached_by || []).map((e) => e.agent_tool))];
}
function Ka(e, t) {
	let n = e.catalog.findings;
	return t ? n.filter((n) => {
		if (n.kind === "DUPLICATE") return n.agent_tool === t;
		if (n.kind === "FORK") {
			let r = e.skills.get(n.name);
			return !!r && r.agent_tools.includes(t);
		}
		return n.kind !== "PARSE" || (n.instances || []).some((n) => {
			let r = e.instances.get(n);
			return !!r && Ua(r, t);
		});
	}) : n.slice();
}
function qa(e) {
	let t = Oa.indexOf(e);
	return t < 0 ? Oa.length : t;
}
function Ja(e) {
	return e.slice().sort((e, t) => qa(e.kind) - qa(t.kind));
}
function Ya(e, t) {
	let n = e.catalog.skills.filter((e) => Ha(e, t)), r = new Map(Oa.map((e) => [e, 0]));
	for (let n of Ka(e, t)) r.has(n.kind) && r.set(n.kind, r.get(n.kind) + 1);
	let i = t ? e.catalog.instances.filter((e) => Wa(e, t)).length : e.catalog.summary.instances;
	return {
		skills: n.length,
		copies: i,
		variants: n.reduce((e, t) => e + t.variants.length, 0),
		duplicates: r.get("DUPLICATE"),
		forks: r.get("FORK"),
		parse: r.get("PARSE"),
		unreadable: r.get("UNREADABLE")
	};
}
function Xa(e, t, n) {
	return !t || e.some(([e]) => e === t) ? e : [...e, [t, `${t} (${n})`]];
}
function Za(e, t, n = `${t}s`) {
	return `${e} ${e === 1 ? t : n}`;
}
function Qa(e, t) {
	let n = (t.paths || []).slice();
	if (t.kind === "HURTS") {
		let r = t.agent_tools.map((t) => Va(e, t)).join(", ");
		return {
			finding: t,
			title: `${t.name} makes answers worse`,
			action: `${t.message}. Take it out of the folders ${r} ${t.agent_tools.length === 1 ? "loads" : "load"}, or improve it and test the new version.`,
			where: n
		};
	}
	if (t.kind === "DUPLICATE") {
		let r = Va(e, t.agent_tool);
		return {
			finding: t,
			title: `${r} reads ${Za(n.length, "copy", "copies")} of ${t.name}`,
			action: `Decide which copy ${r} should load, then remove or rename the others, or turn off the plugin that brings one in.`,
			where: n
		};
	}
	return t.kind === "FORK" ? {
		finding: t,
		title: `${t.name} has a copy that differs from its reference`,
		action: "Make the copy match the reference, or register it as a known fork (known_forks in the configuration) with the reason it differs.",
		where: n
	} : t.kind === "PARSE" ? {
		finding: t,
		title: `The front matter of ${t.name} cannot be read`,
		action: `Fix the file: ${t.message}`,
		where: n
	} : t.kind === "UNREADABLE" && /does not exist/.test(t.message || "") ? {
		finding: t,
		title: "A configured source folder does not exist",
		action: "Remove it from the configuration, or restore the folder, then scan again.",
		where: n
	} : {
		finding: t,
		title: "Part of the configuration could not be read",
		action: `${t.message}. Check the path in the configuration.`,
		where: n
	};
}
function $a(e) {
	if (typeof e != "string") return null;
	let t = (e) => `'${e.replace(/'/g, "'\\''")}'`;
	return e === "~" ? "~" : e.startsWith("~/") ? `~/${t(e.slice(2))}` : e.startsWith("/") ? t(e) : null;
}
function eo(e) {
	let t = (e.paths || []).map($a);
	if (!t.length || t.some((e) => e === null)) return null;
	if (e.kind === "HURTS") {
		let n = ["mkdir -p ~/skills-set-aside"];
		return t.forEach((r, i) => n.push(`mv ${r} ~/skills-set-aside/${$a(`~/${e.name}${t.length > 1 ? `-${i + 1}` : ""}`).slice(2)}`)), {
			label: "Copy the fix",
			text: n.join("\n")
		};
	}
	if (e.kind === "DUPLICATE") {
		let [e, ...n] = t;
		return {
			label: "Copy a compare command",
			text: n.map((t) => `diff -r ${e} ${t}`).join("\n")
		};
	}
	if (e.kind === "FORK") {
		let t = ["known_forks:"];
		for (let n of e.paths) t.push(`  - path: ${JSON.stringify(n)}`, "    reason: \"why this copy differs\"");
		return {
			label: "Copy the known_forks lines",
			text: t.join("\n")
		};
	}
	return e.kind === "PARSE" ? {
		label: "Copy an open command",
		text: `\${EDITOR:-vi} ${t[0]}/SKILL.md`
	} : null;
}
function to(e, t, n = null) {
	let r = as(e, t, n)[0] || Ja(Ka(e, t))[0];
	return r ? Qa(e, r) : null;
}
function no(e, t) {
	let n = t.instances.map((t) => e.instances.get(t)).filter(Boolean);
	return n.find((e) => e.variant === t.reference_variant) || n[0] || null;
}
function ro(e, t) {
	let n = 0;
	for (let r of t.instances) {
		let t = e.instances.get(r);
		t && (n = Math.max(n, Ga(t).length));
	}
	return n >= 2 ? n : 0;
}
function io(e, t) {
	let n = new Map();
	for (let r of Ka(e, t)) {
		if (!r.name) continue;
		let e = n.get(r.name) || [];
		e.includes(r.kind) || e.push(r.kind), n.set(r.name, e);
	}
	return e.catalog.skills.filter((e) => Ha(e, t)).map((t) => {
		let r = t.instances.map((t) => e.instances.get(t)).filter(Boolean), i = no(e, t), a = r.flatMap((e) => (e.sources || []).filter((e) => e.in_layout));
		return {
			name: t.name,
			description: i ? i.description : "",
			findings: (n.get(t.name) || []).sort((e, t) => qa(e) - qa(t)),
			shared: ro(e, t),
			tools: t.agent_tools.slice(),
			copies: t.instances.length,
			variants: t.variants.length,
			sources: [...new Set(a.map((e) => e.source))].sort((e, t) => e - t),
			tiers: [...new Set(a.map((e) => e.tier).filter((e) => typeof e == "string" && e))].sort(),
			bodyTokens: i ? i.body_tokens_estimate : 0
		};
	});
}
function ao(e) {
	return [...new Set(e.flatMap((e) => e.tiers))].sort();
}
function oo(e, t) {
	let n = {
		...Fa(),
		...t || {}
	}, r = n.q.trim().toLowerCase(), i = n.source ? Number(n.source) : 0;
	return e.filter((e) => (!r || e.name.toLowerCase().includes(r) || (e.description || "").toLowerCase().includes(r)) && (!i || e.sources.includes(i)) && (!n.tier || e.tiers.includes(n.tier)) && (!n.finding || (n.finding === "none" ? e.findings.length === 0 : e.findings.includes(n.finding))));
}
function so(e, t) {
	let n = (e, t) => Ma(e.name, t.name), r = {
		name: n,
		findings: (e, t) => t.findings.length - e.findings.length || (e.findings.length ? qa(e.findings[0]) - qa(t.findings[0]) : 0) || n(e, t),
		copies: (e, t) => t.copies - e.copies || n(e, t),
		size: (e, t) => t.bodyTokens - e.bodyTokens || n(e, t),
		tools: (e, t) => t.tools.length - e.tools.length || n(e, t)
	};
	return e.slice().sort(r[Object.hasOwn(r, t) ? t : "name"]);
}
function co(e, t, n = 200) {
	let r = Math.max(1, Math.ceil(e.length / n)), i = Math.min(Math.max(1, Number(t) || 1), r);
	return {
		items: e.slice((i - 1) * n, i * n),
		page: i,
		pages: r,
		total: e.length
	};
}
function lo(e) {
	let t = String(e).split("\n");
	return t.length > 0 && t[t.length - 1] === "" && t.pop(), t.map((e) => e.endsWith("\r") ? e.slice(0, -1) : e);
}
function uo(e) {
	if (e.length === 0 || e[0].trim() !== "---") return {
		end: -1,
		body: e.length
	};
	for (let t = 1; t < e.length; t += 1) if (e[t].trim() === "---") return {
		end: t,
		body: e.length - t - 1
	};
	return {
		end: -1,
		body: e.length
	};
}
function fo(e) {
	return Math.ceil(Math.max(0, Number(e) || 0) / 4);
}
function po(e) {
	return typeof e == "string" ? e : Array.isArray(e) && e.every((e) => typeof e == "string") ? e.join(", ") : JSON.stringify(e);
}
function mo(e) {
	return (e || []).map((e, t) => {
		let n = "ctx";
		return t < 2 && (e.startsWith("--- ") || e.startsWith("+++ ")) ? n = "meta" : e.startsWith("@@") ? n = "hunk" : e.startsWith("+") ? n = "add" : e.startsWith("-") ? n = "del" : e.startsWith("\\") && (n = "meta"), {
			kind: n,
			text: e
		};
	});
}
function ho(e) {
	let t = 0, n = 0;
	for (let r of mo(e.lines)) r.kind === "add" ? t += 1 : r.kind === "del" && (n += 1);
	return {
		adds: t,
		dels: n
	};
}
function go(e) {
	return typeof e == "string" && /^(texts\/[0-9a-f]{64}\.txt|diffs\/[0-9a-f]{32}\.json)$/.test(e) ? e : null;
}
function _o(e) {
	let t = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(String(e || ""));
	return t ? `${t[1]} ${t[2]} UTC` : String(e || "");
}
function vo(e, t = Date.now()) {
	let n = Date.parse(String(e || ""));
	if (!Number.isFinite(n)) return "";
	let r = Math.round((Number(t) - n) / 1e3);
	if (r < 0) return _o(e);
	if (r < 60) return "just now";
	if (r < 3600) return `${Math.floor(r / 60)} min ago`;
	if (r < 86400) return `${Math.floor(r / 3600)} h ago`;
	let i = Math.floor(r / 86400);
	return i === 1 ? "yesterday" : i < 7 ? `${i} days ago` : _o(e);
}
function yo(e) {
	let t = String(e || "").toLowerCase().replace(/^\[|\]$/g, "");
	return t === "localhost" || t === "::1" || /^127(\.\d{1,3}){3}$/.test(t);
}
function bo(e) {
	return !!e && e.protocol === "http:" && !yo(e.hostname);
}
function xo(e, t, n) {
	let r = e.catalog.skills.filter((e) => Ha(e, t)).length, i = n && n.sources && n.sources.by_tool ? ja(n.sources.by_tool, t) : void 0;
	return typeof i == "number" && i > 0 ? `${Za(r, "skill")} · usage recorded` : Za(r, "skill");
}
function So(e, t = new Date(), { locale: n = void 0, timeZone: r = void 0 } = {}) {
	let i = _o(e), a = new Date(String(e || ""));
	if (!e || Number.isNaN(a.getTime())) return {
		text: i || "-",
		exact: i
	};
	let o = r ? { timeZone: r } : {}, s = new Intl.DateTimeFormat(n, {
		...o,
		hour: "numeric",
		minute: "2-digit"
	}).format(a), c = (e) => {
		let t = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
			...o,
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		}).formatToParts(e).map((e) => [e.type, e.value]));
		return Date.UTC(Number(t.year), Number(t.month) - 1, Number(t.day));
	}, l = (t.getTime() - a.getTime()) / 1e3, u = Math.round((c(t) - c(a)) / 864e5), d;
	return d = l < -60 ? new Intl.DateTimeFormat(n, {
		...o,
		dateStyle: "medium",
		timeStyle: "short"
	}).format(a) : l < 60 ? "just now" : l < 3600 ? `${Za(Math.floor(l / 60), "minute")} ago` : u === 0 ? `today, ${s}` : u === 1 ? `yesterday, ${s}` : u < 7 ? `${Za(u, "day")} ago` : new Intl.DateTimeFormat(n, {
		...o,
		dateStyle: "medium"
	}).format(a), {
		text: d,
		exact: i
	};
}
var Co = .1;
function wo(e) {
	return e === "helps" || e === "better" ? "helps" : e === "hurts" || e === "worse" ? "hurts" : e === "no detectable effect" ? "none" : "noverdict";
}
function To(e) {
	let t = String(e || "");
	return t === "accept" ? "helps" : t.startsWith("reject") ? "hurts" : "noverdict";
}
function Eo(e) {
	let t = e && e.measures;
	return t && Array.isArray(t.evals) ? t.evals : null;
}
function Do(e, t, n) {
	return (Eo(e) || []).find((e) => e.skill === t && e.id === n) || null;
}
var Oo = [
	["all", "All"],
	["helps", "Helps"],
	["hurts", "Hurts"],
	["noverdict", "No verdict"],
	["new", "New versions"]
], ko = new Set(Oo.map(([e]) => e));
function Ao(e, t) {
	let n = e || [];
	return t === "new" ? n.filter((e) => e.kind === "new-version") : t === "helps" || t === "hurts" || t === "noverdict" ? n.filter((e) => e.kind !== "new-version" && jo(e).kind === t) : n.slice();
}
function jo(e) {
	if (e.kind === "new-version") {
		let t = e.result.decision || "";
		return {
			kind: To(t),
			word: t.split(":")[0] || "no decision",
			why: t.includes(":") ? t.slice(t.indexOf(":") + 1).trim() : ""
		};
	}
	let t = e.result.verdict;
	return t === "not loaded" ? {
		kind: "noverdict",
		word: "not loaded",
		why: "the agent never loaded the skill, so both arms ran the same agent"
	} : e.result.reportable === !1 ? {
		kind: "noverdict",
		word: "not reportable",
		why: (e.result.not_reportable_because || []).join("; ")
	} : {
		kind: wo(t),
		word: t || "no verdict",
		why: ""
	};
}
function Mo(e, t) {
	let n = new Map([
		["helps", 0],
		["hurts", 0],
		["none", 0],
		["noverdict", 0],
		["unmeasured", 0]
	]);
	for (let r of t) {
		let t = e ? ja(e.skills, r) : null, i = t ? t.with_without : null, a = i ? i.verdict === "not loaded" || !i.reportable ? "noverdict" : wo(i.verdict) : "unmeasured";
		n.set(a, n.get(a) + 1);
	}
	return Object.fromEntries(n);
}
function No(e) {
	let t = null;
	for (let n of e) typeof n == "number" && (t = (t || 0) + n);
	return t;
}
function Po(e, t) {
	return typeof e == "number" && typeof t == "number" && t > 0 ? e / t : null;
}
function Fo(e) {
	if (!e || typeof e.pairs != "number" || typeof e.agree != "number" || !e.pairs) return null;
	let t = (e) => `${Math.round(e * 100)}%`, n = `agreed with ${e.labeler === "model" ? `${e.labeler_model || "a model"} (a model, not a person)` : "a person"} on ${e.agree} of ${Za(e.pairs, "pair")}`;
	return typeof e.rate == "number" && (n += ` (${t(e.rate)}` + (Array.isArray(e.interval) ? `, 95% interval ${t(e.interval[0])} to ${t(e.interval[1])})` : ")")), typeof e.opposite == "number" && typeof e.both_picked == "number" && (n += `; picked the other answer on ${e.opposite} of ${e.both_picked} where both picked one`), e.enough || (n += "; too few pairs to lean on"), n;
}
function Io(e) {
	let t = [], n = (e, n, r) => t.push({
		state: e,
		label: n,
		detail: r
	}), r = e.kind === "new-version" ? e.comparisons.candidate_vs_current : e.comparisons.vs_without, i = e.method.k, a = r ? r.prompts : null, o = e.method.min_prompts || 20;
	typeof a == "number" && typeof i == "number" ? n(a >= o && i >= 3 ? "ok" : "fail", "Enough data", `${Za(a, "prompt")}, k = ${i} (needs ${o} and 3)`) : n("unchecked", "Enough data", "not recorded");
	let s = Object.entries(e.arms || {}), c = s.map(([e, t]) => {
		let n = typeof t.attempts == "number";
		return typeof t.activated_attempts == "number" && n ? `${e} ${t.activated_attempts} of ${Za(t.attempts, "attempt")}` : n ? `${e}: ${Za(t.attempts, "attempt")}, loads not recorded` : `${e} not recorded`;
	}).join(" · ");
	if (e.kind === "new-version") n(s.length > 0 && s.every(([, e]) => (e.activated_attempts || 0) > 0) ? "ok" : "fail", "Both versions loaded the skill", c || "not recorded");
	else {
		let t = (e.arms || {}).with;
		n(t && (t.activated_attempts || 0) > 0 ? "ok" : "fail", "Skill loaded", c || "not recorded");
	}
	let l = e.judge_check;
	l && l.passed !== null && l.passed !== void 0 ? n(l.passed ? "ok" : "fail", "Judge canaries", typeof l.canary_wins == "number" && typeof l.pairs == "number" ? `preferred ${l.canary_wins} of ${Za(l.pairs, "canary pair")}` : "passed or failed, counts not recorded") : n("unchecked", "Judge canaries", "not recorded"), r && typeof r.swap_agreement == "number" ? n("info", "Swap agreement", `${Math.round(r.swap_agreement * 100)}% of pairs judged the same in both orders`) : n("unchecked", "Swap agreement", "not recorded");
	let u = No(s.map(([, e]) => e.spec_leaks));
	n(u === null ? "unchecked" : u === 0 ? "ok" : "fail", "Spec leaks", u === null ? "not recorded" : Za(u, "attempt"));
	let d = No(s.map(([, e]) => e.infra_errors)), f = No(s.map(([, e]) => e.attempts)), p = Math.max(0, ...s.map(([, e]) => Po(e.infra_errors, e.attempts) || 0));
	if (n(d === null ? "unchecked" : p <= .1 ? "ok" : "fail", "Infrastructure errors", d === null ? "not recorded" : `${d} of ${Za(f, "attempt")} (limit ${Math.round(Co * 100)}% of an arm)`), r && r.sign_flip_p) {
		let e = Math.min(r.sign_flip_p[0], r.sign_flip_p[1]);
		n("info", "Sign-flip test", `one-sided p = ${e < .001 ? "below 0.001" : e.toFixed(3)}`);
	} else n("unchecked", "Sign-flip test", "not recorded");
	r && typeof r.length_controlled == "number" ? n("info", "Length-controlled win rate", `${Math.round(r.length_controlled * 100)}%`) : n("unchecked", "Length-controlled win rate", "not recorded");
	let m = No(s.map(([, e]) => e.no_answer));
	n("info", "No answer, counted as lost", m === null ? "not recorded" : Za(m, "attempt")), n(e.method.sandbox ? "info" : "unchecked", "Sandbox", e.method.sandbox === "container" ? "container: the agent saw a staged copy of the task files" : e.method.sandbox === "host" ? "host: the user's whole file system, with caliper's cheat check alone" : "not recorded"), n(e.method.home ? e.method.home === "scratch" ? "ok" : "fail" : "unchecked", "Home", e.method.home === "scratch" ? "scratch: none of the user's settings, memory or history reached the run" : e.method.home === "user" ? "the user's own: their settings and history could reach the agent and grader" : "not recorded");
	let h = Fo(e.judge_labels);
	return n(e.judge_labels ? e.judge_labels.enough ? "info" : "fail" : "unchecked", "Judge against labels", h || "this judge (model and prompt) has not been checked: skill-hall judge-check"), r && r.verdict_note && n("info", "Verdict withdrawn", r.verdict_note), t;
}
function Lo(e) {
	let t = [], n = {
		vs_without: "vs without",
		vs_placebo: "vs placebo",
		candidate_vs_current: "candidate vs in use"
	};
	for (let [r, i] of Object.entries(e.comparisons || {})) i && t.push({
		key: r,
		label: n[r] || r,
		rate: i.win_rate,
		interval: i.interval,
		verdict: i.verdict
	});
	let r = e.noise && e.noise.interval ? e.noise : null;
	return {
		rows: t,
		noise: r ? {
			rate: r.win_rate,
			interval: r.interval
		} : null
	};
}
function K(e, t, n = 50) {
	let r = (e) => Math.min(n - 1, Math.max(0, Math.floor(e * n))), i = Array.isArray(e) && e.length === 2 && e.every((e) => typeof e == "number");
	return {
		lo: i ? r(e[0]) : -1,
		hi: i ? r(e[1]) : -1,
		at: typeof t == "number" ? r(t) : -1
	};
}
function Ro(e) {
	return typeof e == "number" ? `${Math.round(e * 100)}%` : "-";
}
function zo(e) {
	return e ? `${Math.round(e[0] * 100)} to ${Math.round(e[1] * 100)}%` : "-";
}
function Bo(e) {
	let t = (e && e.per_prompt || []).map((e) => ({
		label: e.label,
		score: e.score,
		result: typeof e.score == "number" ? e.score > .5 ? "won" : e.score < .5 ? "lost" : "tied" : "-"
	}));
	t.sort((e, t) => Number(e.label.slice(1)) - Number(t.label.slice(1)));
	let n = new Map([
		["won", 0],
		["lost", 0],
		["tied", 0]
	]);
	for (let e of t) n.has(e.result) && n.set(e.result, n.get(e.result) + 1);
	let r = (e) => typeof e.score == "number" ? e.score : -1;
	return {
		rows: t,
		byScore: t.slice().sort((e, t) => r(t) - r(e)),
		tally: Object.fromEntries(n)
	};
}
function Vo(e) {
	let t = [], n = (e, n, r) => t.push({
		state: e,
		label: n,
		detail: r
	}), r = e.regressions || [];
	n(r.length ? "fail" : "ok", "Protected regressions", r.length ? `${r.length}: ${r.join(", ")}` : "none");
	let i = e.pass_rate || {};
	if (typeof i.change == "number") {
		let e = (e) => `${e >= 0 ? "+" : ""}${Math.round(e * 100)}`, t = i.interval ? `, lower bound ${e(i.interval[0])}` : "";
		n(i.status === "not worse" ? "ok" : "fail", "Pass rate change", `${e(i.change)} points${t} (needs a lower bound above -${Math.round((i.margin ?? .1) * 100)}): ${i.status}`);
	} else n("unchecked", "Pass rate change", "caliper graded too few tasks (give tasks expect:)");
	let a = e.comparisons.candidate_vs_current;
	a && n("info", "Judge gain", ns(a) + (a.verdict ? `: ${a.verdict}` : ": no verdict recorded"));
	let o = e.cost || {}, s = (e) => typeof e == "number" ? `${e.toFixed(2)}x` : "-";
	n(o.flag ? "fail" : "info", "Cost against the version in use", `tokens ${s(o.tokens_ratio)}, time ${s(o.wall_ratio)} (flagged above 2x)`);
	let c = e.held_out || {};
	return n(c.ran ? c.passed ? "ok" : "fail" : "info", "Held-out spec", c.ran ? `${c.passed ? "passed" : "failed"}, use ${c.use} of ${c.budget}` : `not run${typeof e.try == "number" ? `; ${Ho(e.try, e.method.max_dev_tries ?? 3)}` : ""}`), e.candidate_folder && n("info", "Candidate folder", `sha256 ${e.candidate_folder}...`), t;
}
function Ho(e, t) {
	return e > t ? `try ${e}, past the limit of ${t}: confirm on held-out prompts` : `try ${e} of ${t} on this spec`;
}
function Uo(e) {
	let t = String(e);
	return /^[A-Za-z0-9_./:=@%+,-]+$/.test(t) ? t : `'${t.replace(/'/g, "'\\''")}'`;
}
function Wo(e, t) {
	let n = e || {}, r = Array.isArray(t) && t.length ? t : ["skill-hall", "COMMAND"], i = [...r, n.spec || "SPEC"];
	n.skill && i.push("--skill", n.skill);
	let a = Number.parseInt(n.k, 10);
	Number.isFinite(a) && a !== 3 && i.push("--k", String(a));
	let o = Zo(n);
	return o && i.push("--judge-model", o), n.candidate ? (i.push("--candidate", n.candidateMd || "SKILL.md"), n.heldOut && i.push("--held-out", n.heldOut)) : n.noPlacebo && i.push("--no-placebo"), n.container && i.push("--container", n.container), i.map((e, t) => t < r.length ? e : Uo(e)).join(" ");
}
function Go(e, t) {
	let n = `skill-hall lint ${t || "SKILL"}`;
	if (!e) return `not run yet: ${n}`;
	let r = e.passed ? `passes ${e.validator}` : `${Za(e.problems, "problem")} (${e.validator})${e.first ? `: ${e.first}` : ""}`;
	return e.current ? r : `${r}, for an earlier version: ${n} again`;
}
function Ko(e, t = (e) => e) {
	if (!e) return null;
	let n = Object.entries(e.not_recorded || {}).filter(([, e]) => e > 0).map(([e, n]) => `${t(e)} ${n}`).join(", "), r = n ? `not recorded for ${n}` : "";
	if (!e.runs) return r ? `${r[0].toUpperCase()}${r.slice(1)}: skill-hall records reads from Claude Code only` : null;
	let i = (e.files || []).map(([e, t]) => `${e} in ${t}`), a = e.files_total > i.length ? `, and ${Za(e.files_total - i.length, "more file")}` : "", o = i.length ? `: ${i.join(", ")}${a}` : ": no file in the skill's folder";
	return `${Za(e.runs, "run")} listed ${e.runs === 1 ? "its" : "their"} reads${o}${r ? `; ${r}` : ""}`;
}
function qo(e, t) {
	let n = `skill-hall scan ${t || "SKILL"}`;
	if (!e) return `not run yet: ${n}`;
	let r = (e.ran || []).join(", ") || "no scanner", i = e.findings ? `${Za(e.findings, "finding")} (${r})${e.first ? `: ${e.first}` : ""}` : `nothing found by ${r}`, a = (e.not_run || []).length ? `; not run: ${e.not_run.join(", ")}` : "";
	return e.current ? `${i}${a}` : `${i}${a}, for an earlier version: ${n} again`;
}
var Jo = "claude-opus-5-5", Yo = [
	["calibrated", `${Jo} (calibrated, recommended)`],
	["other", "Another model (name it)"],
	["sonnet", "sonnet (Claude Code alias)"],
	["opus", "opus (Claude Code alias)"],
	["haiku", "haiku (Claude Code alias)"],
	["default", "Claude Code's default model"]
], Xo = "MODEL";
function Zo(e) {
	let t = e || {};
	return t.judgePick === void 0 ? t.judge || "" : t.judgePick === "calibrated" ? "" : t.judgePick === "other" ? t.judge || "MODEL" : Yo.some(([e]) => e === t.judgePick) ? t.judgePick : "";
}
function Qo(e, t = null) {
	let n = [], r = Number.parseInt(e.k, 10);
	return (!Number.isFinite(r) || r < 3) && n.push("k under 3: the result will not be reportable."), e.judgePick === "other" && !e.judge ? n.push(`Name the judge model: ${Xo} in the command is a placeholder for a model other than the agent's.`) : Zo(e) === "default" && n.push("Claude Code's default model may be the agent's own, and the judge was calibrated on another: pick the calibrated judge unless you mean to test this one."), e.skill && Array.isArray(t) && !t.includes(e.skill) && n.push(`No skill named ${e.skill} in this catalog: check the name, or the spec's own skill list.`), e.container || n.push("No container: the agent can reach your whole home folder, and only caliper's cheat check guards the spec."), e.spec || n.push("No spec named: write the path of the caliper spec file."), n;
}
function $o(e) {
	let t = new Map();
	for (let n of e.catalog.skills) {
		let r = new Set();
		for (let t of n.instances) {
			let n = e.instances.get(t);
			for (let e of n && n.sources || []) e.in_layout && typeof e.tier == "string" && e.tier && r.add(e.tier);
		}
		for (let e of r) t.set(e, (t.get(e) || 0) + 1);
	}
	return [...t.entries()].sort((e, t) => Ma(e[0], t[0]));
}
var es = {
	helps: "helps",
	hurts: "hurts",
	none: "no effect",
	noverdict: "no verdict",
	untested: "no test"
};
function ts(e) {
	if (!e) return {
		kind: "untested",
		word: es.untested
	};
	if (e.verdict === "not loaded" || e.reportable !== !0) return {
		kind: "noverdict",
		word: es.noverdict
	};
	let t = wo(e.verdict);
	return {
		kind: t,
		word: es[t]
	};
}
function ns(e) {
	if (!e) return "";
	let t = typeof e.win_rate == "number", n = Array.isArray(e.interval) && e.interval.length === 2, r = typeof e.prompts == "number";
	return !t && !n && !r ? "no numbers recorded" : [
		t ? `${Ro(e.win_rate)} win` : "no win rate",
		n ? zo(e.interval) : null,
		r ? Za(e.prompts, "prompt") : "prompts not recorded"
	].filter(Boolean).join(" · ");
}
var rs = [
	["all", "All"],
	["hurts", "Hurts"],
	["untested", "No test"]
];
function is(e, t = "all") {
	let n = (e) => +(e.help.kind === "hurts"), r = (e) => e.with_without && typeof e.with_without.win_rate == "number" ? e.with_without.win_rate : 1;
	return e.map((e) => ({
		...e,
		help: ts(e.with_without)
	})).filter((e) => t === "hurts" ? e.help.kind === "hurts" : t !== "untested" || e.help.kind === "untested").sort((e, t) => n(t) - n(e) || (n(e) ? r(e) - r(t) : 0) || (t.runs || 0) - (e.runs || 0) || (t.cost_usd || 0) - (e.cost_usd || 0) || Ma(e.name, t.name));
}
function as(e, t, n) {
	if (!n) return [];
	let r = [];
	for (let i of e.catalog.skills) {
		let a = t ? i.agent_tools.filter((e) => e === t) : i.agent_tools.slice();
		if (a.length === 0) continue;
		let o = (ja(n.skills, i.name) || {}).with_without;
		if (ts(o).kind !== "hurts") continue;
		let s = i.instances.map((t) => e.instances.get(t)).filter((e) => e && a.some((t) => Wa(e, t))).map((e) => e.path), c = wo(o.vs_placebo) === "hurts" ? ", and against the placebo too" : "";
		r.push({
			kind: "HURTS",
			name: i.name,
			agent_tools: a,
			paths: s,
			cell: o,
			message: `Answers were worse with ${i.name} in its with/without test (${ns(o)})${c}`
		});
	}
	let i = (e) => typeof e.cell.win_rate == "number" ? e.cell.win_rate : 1;
	return r.sort((e, t) => i(e) - i(t) || Ma(e.name, t.name));
}
function os(e, t) {
	return (Eo(e) || []).find((e) => e.skill === t && e.kind !== "new-version") || null;
}
function ss(e) {
	return e && e.skills === 0 ? "nothing to check" : e.check === "pass" ? "all clear" : e.check === "fail" ? "needs attention" : e.check;
}
var cs = "sources:\n  - ~/team-skills/skills";
function ls(e) {
	let t = new Set(), n = [], r = (e, r) => {
		t.has(e) || (t.add(e), n.push({
			path: e,
			what: r
		}));
	};
	for (let t of e.sources) r(t.path, t.exists === !1 ? "not on this machine" : t.skills ? Za(t.skills, "skill") : "empty");
	for (let t of e.agent_tools) for (let e of t.folders || []) r(e.path, e.exists ? "empty" : "not on this machine");
	let i = e.config || {};
	return {
		folders: n,
		config: {
			path: i.path,
			what: i.found ? e.sources.length === 0 ? "no sources listed" : `${Za(e.sources.length, "source")} listed` : "no configuration file yet"
		}
	};
}
async function us(e, { clipboard: t, legacy: n }) {
	if (t && typeof t.writeText == "function") try {
		return await t.writeText(e), "copied";
	} catch {}
	let r = !1;
	try {
		r = !!n();
	} catch {
		r = !1;
	}
	return r ? "copied" : "selected";
}
var ds = [
	["sources", "Sources"],
	["ignore", "Ignore list"],
	["forks", "Known forks"],
	["agents", "Agent tool folders"],
	["access", "Page access"],
	["other", "Usage and checks"]
];
function fs(e) {
	let t = String(e);
	return /^[A-Za-z0-9_~./@+-][A-Za-z0-9_~./@+ -]*$/.test(t) && !/ $/.test(t) && !/^(true|false|yes|no|y|n|on|off|null|~)$/i.test(t) && !/^[-+]?(\d[\d_]*\.?[\d_]*|\.\d+)(e[-+]?\d+)?$/i.test(t) && !/^(0[xob]|[-+]?\.(inf|nan)$|\d{4}-\d\d-\d\d)/i.test(t) ? t : JSON.stringify(t);
}
function ps(e, t) {
	return t.length === 0 ? `${e}: []` : [`${e}:`, ...t].join("\n");
}
function ms(e) {
	return e.layout && e.layout !== "flat" ? `  - path: ${fs(e.path)}\n    layout: ${fs(e.layout)}` : `  - ${fs(e.path)}`;
}
function hs(e, t = -1) {
	return ps("sources", (e || []).filter((e, n) => n !== t).map(ms));
}
function gs(e, t = -1) {
	return ps("ignore", (e || []).filter((e, n) => n !== t).map((e) => `  - ${fs(e)}`));
}
function _s(e, t = -1) {
	return ps("known_forks", (e || []).filter((e, n) => n !== t).map((e) => `  - path: ${fs(e.path)}\n    reason: ${fs(e.reason)}`));
}
function vs(e, t) {
	let n = ["agents:", `  ${e}:`];
	return t.enabled === !1 && n.push("    enabled: false"), Array.isArray(t.folders) && n.push(t.folders.length ? "    folders:" : "    folders: []", ...t.folders.map((e) => `      - ${fs(e)}`)), n.length === 2 ? `agents:\n  ${e}: {}` : n.join("\n");
}
function ys(e) {
	let t = e && e.host ? `\n  host: ${fs(e.host)}` : "", n = e && e.port !== null && e.port !== void 0 ? `\n  port: ${String(e.port)}` : "";
	return t || n ? `ui:${t}${n}` : "ui: {}";
}
var bs = new Set([
	"ui.host",
	"ui.port",
	"usage.window_days"
]), xs = [
	30,
	60,
	90,
	180
];
function Ss(e, t) {
	return bs.has(e) ? t == null || t === "" ? `skill-hall config unset ${e}` : `skill-hall config set ${e} ${Uo(t)}` : null;
}
function Cs(e, t, n) {
	let r = n ? {
		key: "size",
		label: "Size",
		value: n.not_counted ? "-" : `~${n.body_tokens_estimate} tokens`,
		sub: n.not_counted ? "not counted: a link out of the skill's folder" : `body, an estimate; ${Za(n.files, "file")}`
	} : {
		key: "size",
		label: "Size",
		value: "-",
		sub: "no copy to measure"
	};
	if (!e) return {
		tiles: [r],
		measured: !1
	};
	let i = ja(e.skills, t) || null, a = ts(i ? i.with_without : null), o = i ? i.with_without : null, s = e.sources && typeof e.sources.usage_events == "number" ? e.sources.usage_events : null, c = i && typeof i.runs == "number" && s !== 0 ? i.runs : null, l = i && typeof i.cost_usd == "number" ? i.cost_usd : null;
	return {
		measured: !0,
		tiles: [
			{
				key: "help",
				label: "Does it help?",
				kind: a.kind,
				word: a.word,
				value: o ? Ro(o.win_rate) : "-",
				sub: o ? `${zo(o.interval)} · ${typeof o.prompts == "number" ? Za(o.prompts, "prompt") : "- prompts"}` : "no with/without test yet"
			},
			{
				key: "runs",
				label: `Runs, ${e.days} days`,
				value: c === null ? "-" : String(c),
				sub: c === null ? "no usage recorded" : i.last_used ? `last ${_o(i.last_used)}` : "not used"
			},
			{
				key: "cost",
				label: "Cost",
				value: ws(l),
				sub: l === null ? "not measured" : `${ws(i.cost_per_run_usd)} a run, ${e.days} days`
			},
			r
		]
	};
}
function ws(e) {
	return typeof e == "number" ? "$" + (e >= .01 || e === 0 ? e.toFixed(2) : e.toFixed(4)) : "-";
}
function Ts(e, t) {
	let n = t ? Bo(t.comparisons && t.comparisons.vs_without) : null;
	return n && n.rows.length ? `Answers were worse with this skill in ${n.tally.lost} of ${Za(n.rows.length, "prompt")}: the blind judge preferred the answer without it (${ns(e)}).` : `Answers were worse with this skill: the blind judge preferred the answer without it (${ns(e)}).`;
}
function Es(e, t, n, r) {
	return [...as(e, t, n).filter((e) => e.name === r), ...Ja(Ka(e, t).filter((e) => e.name === r))];
}
function Ds(e) {
	return `known_forks:\n  - path: ${/^[~/A-Za-z0-9._@+-][A-Za-z0-9._@+/~-]*$/.test(String(e)) ? String(e) : JSON.stringify(String(e))}\n    reason: why this copy is meant to differ`;
}
var Os = [
	[4, "4 weeks"],
	[12, "12 weeks"],
	[26, "26 weeks"]
], ks = /^[A-Za-z0-9.\-_:@/[\]]{1,100}$/;
function As(e, t) {
	let n = ((e || {}).models || {}).by_model || {}, r = t ? ja(n, t) : null;
	return r ? {
		...e,
		runs: r.runs || {},
		other_runs: r.other_runs || []
	} : null;
}
function js(e) {
	let t = (e || {}).models || {}, n = Object.values(t.by_model || {}).reduce((e, t) => e + (t.total || 0), 0), r = Object.entries(t.no_model || {}).filter(([, e]) => e > 0).sort((e, t) => t[1] - e[1] || Ma(e[0], t[0]));
	return {
		known: n,
		unknown: r.reduce((e, [, t]) => e + t, 0),
		tools: r
	};
}
var Ms = [
	["helps", "helps"],
	["none", "no detectable effect"],
	["hurts", "hurts"],
	["noverdict", "no verdict"],
	["untested", "not tested"]
];
function Ns(e, t) {
	return Array.isArray(e) ? e.slice(-t) : [];
}
function Ps(e, t) {
	let n = String(e || "").replace(/^\d{4}-/, "");
	return e === t ? `${n} so far` : n;
}
function Fs(e, t) {
	return new Set([...e.skills.values()].filter((e) => Ha(e, t)).map((e) => e.name));
}
function Is(e, t, n, r) {
	let i = [
		"helps",
		"none",
		"hurts",
		"noverdict",
		"untested",
		"total"
	], a = Ns(e.weeks, r).map((e) => ({
		week: e.week,
		start: e.start,
		helps: 0,
		none: 0,
		hurts: 0,
		noverdict: 0,
		untested: 0,
		total: 0
	}));
	for (let [i, o] of Object.entries(e.runs || {})) {
		if (!n.has(i)) continue;
		let e = t ? ja(t.skills, i) : null, s = ts(e ? e.with_without : null).kind, c = Ns(o, r);
		a = a.map((e, t) => {
			let n = typeof c[t] == "number" ? c[t] : 0;
			return {
				...e,
				[s]: e[s] + n,
				total: e.total + n
			};
		});
	}
	let o = Object.fromEntries(i.map((e) => [e, a.reduce((t, n) => t + n[e], 0)]));
	return {
		rows: a,
		totals: o
	};
}
function Ls(e, t, n) {
	let r = (e.weeks || []).length;
	if (r < 2 * n) return null;
	let i = 0;
	for (let [a, o] of Object.entries(e.runs || {})) if (t.has(a)) for (let e of o.slice(r - 2 * n, r - n)) i += typeof e == "number" ? e : 0;
	return i;
}
function Rs(e, t, n = 40) {
	let r = e.reduce((e, t) => e + (t > 0 ? t : 0), 0);
	if (!(t > 0) || r === 0) return e.map(() => 0);
	let i = Math.max(1, Math.min(n, Math.round(r / t * n))), a = e.map((e) => e > 0 ? e / r * i : 0), o = a.map(Math.floor), s = i - o.reduce((e, t) => e + t, 0), c = a.map((e, t) => [e - Math.floor(e), t]).sort((e, t) => t[0] - e[0]), l = (e, t) => {
		o = o.map((n, r) => r === e ? n + t : n);
	};
	for (let [, t] of c) {
		if (s <= 0) break;
		e[t] > 0 && (l(t, 1), --s);
	}
	return e.forEach((e, t) => {
		if (e > 0 && o[t] === 0) {
			let e = o.indexOf(Math.max(...o));
			o[e] > 1 && (l(e, -1), l(t, 1));
		}
	}), o;
}
var zs = [
	[0, "none"],
	[1, "1"],
	[2, "2 to 4"],
	[5, "5 to 9"],
	[10, "10 to 19"],
	[20, "20 or more"]
];
function Bs(e) {
	let t = 0;
	return zs.forEach(([n], r) => {
		e >= n && (t = r);
	}), e > 0 ? t : 0;
}
function Vs(e, t, n) {
	let r = [];
	for (let [i, a] of Object.entries(e.runs || {})) {
		if (!t.has(i)) continue;
		let e = Ns(a, n), o = e.reduce((e, t) => e + t, 0), s = Ns(a, 4).reduce((e, t) => e + t, 0), c = a.length >= 8 ? a.slice(-8, -4).reduce((e, t) => e + t, 0) : null, l = 0;
		for (let e = a.length - 1; e >= 0 && a[e] === 0; --e) l += 1;
		r.push({
			name: i,
			runs: e,
			total: o,
			recent: s,
			before: c,
			quiet: l === a.length ? null : l
		});
	}
	return r.filter((e) => e.total > 0 || e.recent > 0 || e.before > 0).sort((e, t) => t.total - e.total || Ma(e.name, t.name));
}
function Hs(e) {
	return e.before === null || e.before === 0 ? null : Math.round((e.recent - e.before) / e.before * 100);
}
function Us(e, t = 4) {
	return {
		rising: e.filter((e) => e.recent > 0 && (e.before === 0 || (Hs(e) ?? 0) > 0)).sort((e, t) => (t.before === 0 ? 1e400 : Hs(t)) - (e.before === 0 ? 1e400 : Hs(e)) || t.recent - e.recent).slice(0, t),
		fading: e.filter((e) => e.before > 0 && e.recent < e.before).sort((e, t) => Hs(e) - Hs(t) || t.before - e.before).slice(0, t)
	};
}
function Ws(e) {
	return typeof e == "number" ? e < 1e4 ? `${(e / 1e3).toFixed(1)} s` : e < 12e4 ? `${Math.round(e / 1e3)} s` : `${Math.round(e / 6e4)} min` : "-";
}
var Gs = /^[a-z0-9][a-z0-9-]{0,40}$/, Ks = "unknown";
function qs(e) {
	return e && Array.isArray(e.snags) ? e.snags.filter((e) => e && typeof e.skill == "string") : [];
}
function Js(e) {
	return typeof e.tool == "string" && e.tool ? e.tool : Ks;
}
function Ys(e, { skill: t = "", agent: n = "" } = {}) {
	return e.filter((e) => (!t || e.skill === t) && (!n || Js(e) === n));
}
function Xs(e) {
	let t = (t) => {
		let n = new Map();
		for (let r of e) n.set(t(r), (n.get(t(r)) || 0) + 1);
		return [...n.entries()].sort((e, t) => t[1] - e[1] || Ma(e[0], t[0]));
	};
	return {
		skills: t((e) => e.skill),
		agents: t(Js)
	};
}
function Zs(e) {
	let t = new Map();
	for (let n of e) t.has(n.skill) || t.set(n.skill, []), t.get(n.skill).push(n);
	let n = (e) => e.reduce((e, t) => String(t.ts) > e ? String(t.ts) : e, "");
	return [...t.entries()].map(([e, t]) => ({
		skill: e,
		snags: [...t].sort((e, t) => Ma(String(t.ts), String(e.ts)))
	})).sort((e, t) => Ma(n(t.snags), n(e.snags)) || Ma(e.skill, t.skill));
}
// src/app/core.tsx
var q = Da, Qs = (0, v.createContext)(null);
function J() {
	let e = (0, v.useContext)(Qs);
	if (!e) throw Error("outside the app");
	return e;
}
function $s(e) {
	let t = q.formatRoute(e);
	if (typeof t != "string" || !t.startsWith("#/")) throw Error("not a route of this page");
	return t;
}
function Y({ to: e, className: t, children: n, label: r, log: i, current: a }) {
	return (0, x.jsx)("a", {
		href: $s(e),
		className: t ?? "sh-link",
		"aria-label": r,
		"aria-current": a ? "page" : void 0,
		onClick: () => G(i ?? "link.open", { to: $s(e) }),
		children: n
	});
}
var ec = {
	hurts: "negative",
	helps: "positive",
	none: "neutral",
	noverdict: "caution",
	untested: "pending",
	ok: "positive"
}, tc = (e) => ec[e] || "neutral";
function nc({ kind: e, word: t, size: n = "sm", className: r }) {
	return (0, x.jsx)("span", {
		"data-verdict": e,
		className: "inline-flex shrink-0",
		children: (0, x.jsx)(Hr, {
			tone: tc(e),
			label: t,
			size: n,
			icon: e === "ok" ? Le : void 0,
			className: r
		})
	});
}
var rc = {
	DUPLICATE: "Duplicate",
	FORK: "Fork",
	PARSE: "Parse error",
	UNREADABLE: "Unreadable",
	HURTS: "Hurts"
}, ic = {
	HURTS: "bg-hurts-bg text-hurts",
	DUPLICATE: "bg-dup-bg text-dup",
	FORK: "bg-fork-bg text-fork",
	PARSE: "bg-caution-bg text-caution",
	UNREADABLE: "bg-hurts-bg text-hurts"
};
function ac({ kind: e }) {
	return (0, x.jsxs)("span", {
		"data-finding": e,
		className: V("inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide", ic[e] || "bg-muted text-muted-foreground"),
		children: [e === "HURTS" && (0, x.jsx)($t, {
			className: "size-3",
			"aria-hidden": !0
		}), rc[e] || e]
	});
}
function oc({ children: e, className: t }) {
	return (0, x.jsx)("span", {
		className: V("inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground", t),
		children: e
	});
}
function sc({ iso: e }) {
	let { text: t, exact: n } = q.whenText(e, new Date());
	return (0, x.jsx)("time", {
		dateTime: e || void 0,
		title: n || void 0,
		children: t
	});
}
function cc(e) {
	return e >= 1e3 ? `${(e / 1e3).toFixed(e >= 1e4 ? 0 : 1)}k` : String(e);
}
function lc({ interval: e, rate: t, kind: n, noise: r, className: i }) {
	return (0, x.jsx)(Ea, {
		value: t,
		low: e ? e[0] : null,
		high: e ? e[1] : null,
		band: r,
		tone: tc(n),
		decorative: !0,
		className: V("w-full", i)
	});
}
function uc({ text: e, label: t, name: n = "command" }) {
	let [r, i] = (0, v.useState)("Copy"), [a, o] = (0, v.useState)("");
	(0, v.useEffect)(() => {
		if (r === "Copy") return;
		let e = setTimeout(() => i("Copy"), 2e3);
		return () => clearTimeout(e);
	}, [r]);
	let s = null, c = () => {
		let e = window.getSelection();
		if (!s || !e) return;
		let t = document.createRange();
		t.selectNodeContents(s), e.removeAllRanges(), e.addRange(t);
	};
	return (0, x.jsxs)("div", {
		className: "group relative min-w-0",
		children: [
			(0, x.jsx)("pre", {
				ref: (e) => {
					s = e;
				},
				tabIndex: 0,
				"aria-label": t,
				"data-snippet": n,
				className: "sh-pre pr-20",
				children: e
			}),
			(0, x.jsxs)("button", {
				type: "button",
				onClick: async () => {
					let t = await q.copyText(e, {
						clipboard: navigator.clipboard,
						legacy: () => (c(), document.execCommand("copy"))
					});
					G("copy", {
						what: n,
						copied: t === "copied"
					}), t === "copied" ? (o(""), i("Copied")) : (c(), o("Selected. Press Ctrl+C (Cmd+C on a Mac)."));
				},
				"data-copy": "button",
				className: "absolute right-2 top-2 inline-flex h-7 items-center gap-1 rounded-full bg-card px-2.5 text-xs font-medium shadow-sm ring-1 ring-border hover:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				children: [r === "Copied" ? (0, x.jsx)(Le, {
					className: "size-3.5 text-helps",
					"aria-hidden": !0
				}) : (0, x.jsx)(rt, {
					className: "size-3.5",
					"aria-hidden": !0
				}), r]
			}),
			(0, x.jsx)("span", {
				className: "sr-only",
				role: "status",
				"aria-live": "polite",
				children: r === "Copied" ? "Copied." : ""
			}),
			a && (0, x.jsx)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				"data-copy": "hint",
				children: a
			})
		]
	});
}
function dc({ title: e, eyebrow: t, actions: n, children: r, className: i, id: a, tone: o }) {
	return (0, x.jsxs)("section", {
		"aria-labelledby": a,
		className: V("sh-card wb-enter min-w-0 p-5", o === "hurts" && "ring-1 ring-hurts/40", i),
		children: [(e || t || n) && (0, x.jsxs)("header", {
			className: "mb-4 flex flex-wrap items-start gap-3",
			children: [(0, x.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [t && (0, x.jsx)("p", {
					className: "sh-mono-label mb-1",
					children: t
				}), e && (0, x.jsx)("h2", {
					id: a,
					tabIndex: -1,
					className: "font-display text-lg font-bold tracking-tight",
					children: e
				})]
			}), n]
		}), r]
	});
}
function fc({ rows: e }) {
	return (0, x.jsx)("dl", {
		className: "grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-[minmax(9rem,max-content)_1fr]",
		children: e.filter(Boolean).map((e, t) => {
			let [n, r] = e;
			return (0, x.jsxs)("div", {
				className: "contents",
				children: [(0, x.jsx)("dt", {
					className: "font-mono text-xs text-muted-foreground sm:pt-0.5",
					children: n
				}), (0, x.jsx)("dd", {
					className: "min-w-0 break-words",
					children: r
				})]
			}, t);
		})
	});
}
function X({ children: e, className: t }) {
	return (0, x.jsx)("p", {
		className: V("text-sm text-muted-foreground", t),
		children: e
	});
}
function pc({ paths: e }) {
	let [t, n] = (0, v.useState)(!1);
	if (!e || e.length === 0) return null;
	let r = t || e.length <= 4 ? e : e.slice(0, 3);
	return (0, x.jsxs)("ul", {
		className: "mt-2 space-y-1",
		children: [r.map((e) => (0, x.jsx)("li", { children: (0, x.jsx)("code", {
			className: "sh-code",
			children: e
		}) }, e)), r.length < e.length && (0, x.jsx)("li", { children: (0, x.jsxs)("button", {
			type: "button",
			className: "text-xs font-medium text-primary hover:underline",
			onClick: () => {
				G("paths.more", { n: e.length }), n(!0);
			},
			children: [e.length - 3, " more"]
		}) })]
	});
}
var mc = "This page was made without the local measures (a published site leaves them out). Run skill-hall ui on this machine to see them.";
function hc({ name: e, value: t, options: n, onChange: r, label: i }) {
	return (0, x.jsx)("div", {
		role: "group",
		"aria-label": i,
		className: "inline-flex max-w-full flex-wrap gap-1 rounded-full bg-muted p-1",
		children: n.map(([n, i]) => (0, x.jsx)("button", {
			type: "button",
			"aria-pressed": n === t,
			"data-filter": String(n),
			onClick: () => {
				G(`${e}.choose`, { value: n }), r(n);
			},
			className: V("inline-flex h-8 items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", n === t && "bg-card text-foreground shadow-sm"),
			children: i
		}, String(n)))
	});
}
function gc({ value: e, options: t, label: n }) {
	return (0, x.jsx)("nav", {
		"aria-label": n,
		className: "inline-flex max-w-full flex-wrap gap-1 rounded-full bg-muted p-1",
		children: t.map(([t, n, r]) => (0, x.jsx)("a", {
			href: $s(r),
			"aria-current": t === e ? "page" : void 0,
			"data-filter": t,
			onClick: () => G("tab.open", { to: $s(r) }),
			className: V("inline-flex h-8 items-center rounded-full px-3 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", t === e && "bg-card text-foreground shadow-sm"),
			children: n
		}, t))
	});
}
// node_modules/@base-ui/react/use-render/useRender.mjs
function _c(e) {
	return oa(e.defaultTagName ?? "div", e, e);
}
// src/hooks/use-mobile.ts
var vc = 768;
function yc() {
	let [e, t] = v.useState(void 0);
	return v.useEffect(() => {
		let e = window.matchMedia("(max-width: 767px)"), n = () => {
			t(window.innerWidth < vc);
		};
		return e.addEventListener("change", n), t(window.innerWidth < vc), () => e.removeEventListener("change", n);
	}, []), !!e;
}
// node_modules/@base-ui/react/field/control/FieldControlDataAttributes.mjs
var bc = "data-valid", xc = "data-invalid", Sc = {
	badInput: !1,
	customError: !1,
	patternMismatch: !1,
	rangeOverflow: !1,
	rangeUnderflow: !1,
	stepMismatch: !1,
	tooLong: !1,
	tooShort: !1,
	typeMismatch: !1,
	valid: null,
	valueMissing: !1
}, Cc = {
	disabled: !1,
	valid: null,
	touched: !1,
	dirty: !1,
	filled: !1,
	focused: !1
}, wc = { valid(e) {
	return e === null ? null : e ? { [bc]: "" } : { [xc]: "" };
} }, Tc = {
	invalid: void 0,
	name: void 0,
	validityData: {
		state: Sc,
		errors: [],
		error: "",
		value: "",
		initialValue: null
	},
	setValidityData: W,
	disabled: void 0,
	setTouched: W,
	setDirty: W,
	setFilled: W,
	setFocused: W,
	focusOwnerRef: { current: void 0 },
	validationMode: "onSubmit",
	shouldValidateOnChange: () => !1,
	state: Cc,
	registerFieldControl: W,
	validation: {
		getValidationProps: (e, t = na) => t,
		inputRef: { current: null },
		registeredInputs: new Map(),
		registerInput: W,
		getInputControl: () => null,
		commit: async () => {},
		change: W
	}
}, Ec = v.createContext(Tc);
function Dc(e = !0) {
	let t = v.useContext(Ec);
	if (t.setValidityData === W && !e) throw Error(Li(28));
	return t;
}
// node_modules/@base-ui/react/internals/form-context/FormContext.mjs
var Oc = v.createContext({
	elementRef: { current: null },
	formRef: { current: { fields: new Map() } },
	errors: {},
	clearErrors: W,
	validationMode: "onSubmit",
	submitCountRef: { current: 0 }
});
function kc() {
	return v.useContext(Oc);
}
// node_modules/@base-ui/utils/useForcedRerendering.mjs
function Ac() {
	let [, e] = v.useState({});
	return v.useCallback(() => {
		e({});
	}, []);
}
// node_modules/@base-ui/utils/useId.mjs
var jc = 0;
function Mc(e, t = "mui") {
	let n = v.useRef(void 0), r = Ac(), i = e ?? n.current;
	return v.useEffect(() => {
		n.current ?? (jc += 1, n.current = `${t}-${jc}`, e ?? r());
	}, [
		e,
		t,
		r
	]), i;
}
var Nc = mi.useId;
function Pc(e, t) {
	if (Nc !== void 0) {
		let n = Nc();
		return e ?? (t ? `${t}-${n}` : n);
	}
	return Mc(e, t);
}
// node_modules/@base-ui/react/internals/useBaseUiId.mjs
function Fc(e) {
	return Pc(e, "base-ui");
}
// node_modules/@base-ui/react/internals/labelable-provider/LabelableContext.mjs
var Ic = v.createContext({
	controlId: void 0,
	registerControlId: W,
	resetControlId: W,
	labelId: void 0,
	setLabelId: W,
	messageIds: [],
	setMessageIds: W,
	getDescriptionProps: (e) => e
});
function Lc() {
	return v.useContext(Ic);
}
// node_modules/@base-ui/react/internals/labelable-provider/useAriaLabelledBy.mjs
function Rc(e, t, n, r = !0, i, a) {
	let [o, s] = v.useState(), c = Fc(i ? `${i}-label` : void 0), l = !!a?.trim(), u = e ?? (l ? void 0 : t) ?? o;
	return U(() => {
		let i = e || t || l || !r ? void 0 : zc(n.current, c);
		o !== i && s(i);
	}), u;
}
function zc(e, t) {
	let n = Bc(e);
	if (n) return !n.id && t && (n.id = t), n.id || void 0;
}
function Bc(e) {
	if (!e) return;
	let t = e.parentElement;
	if (t && t.tagName === "LABEL") return t;
	let n = e.id;
	if (n) {
		let t = e.nextElementSibling;
		if (t && t.htmlFor === n) return t;
	}
	let r = e.labels;
	return r && r[0];
}
// node_modules/@base-ui/react/internals/labelable-provider/useLabelableId.mjs
function Vc(e = {}) {
	let { id: t, enabled: n = !0 } = e, { controlId: r, registerControlId: i, resetControlId: a } = Lc(), o = Fc(), s = gi(() => Symbol()), c = v.useRef(!1), l = v.useRef(!1), u = H(() => {
		c.current && i !== W && (c.current = !1, i(s.current, void 0));
	});
	return U(() => {
		if (!n || i === W) {
			u();
			return;
		}
		let e;
		if (t !== void 0) l.current = !0, e = t;
		else if (l.current) e = o;
		else {
			a();
			return;
		}
		e === void 0 ? u() : (c.current = !0, i(s.current, e));
	}, [
		t,
		n,
		i,
		a,
		o,
		s,
		u
	]), U(() => u, [u]), (n ? r : void 0) ?? t ?? o;
}
// node_modules/@base-ui/utils/platform/shared.mjs
function Hc() {
	return typeof navigator > "u" ? {
		userAgent: "",
		platform: "",
		maxTouchPoints: 0
	} : {
		userAgent: navigator.userAgent,
		platform: navigator.platform ?? "",
		maxTouchPoints: navigator.maxTouchPoints ?? 0
	};
}
var { userAgent: Uc, platform: Wc, maxTouchPoints: Gc } = Hc(), Kc = Uc.toLowerCase(), qc = Wc.toLowerCase(), Jc = /^i(os$|p)/.test(qc) || qc === "macintel" && Gc > 1, Yc = "android", Xc = qc === Yc || Kc.includes(Yc), Zc = !Jc && qc.startsWith("mac");
qc.startsWith("win"), !Xc && /^(linux|chrome os)/.test(qc);
var Qc = Zc || Jc, $c = typeof CSS < "u" && !!CSS.supports?.("-webkit-backdrop-filter:none");
!$c && Kc.includes("firefox"), !$c && Kc.includes("chrom");
// node_modules/@base-ui/utils/platform/screen-reader.mjs
var el = Qc, tl = /jsdom|happydom/.test(Kc);
// node_modules/@base-ui/utils/shadowDom.mjs
function nl(e) {
	let t = e.activeElement;
	for (; t?.shadowRoot?.activeElement != null;) t = t.shadowRoot.activeElement;
	return t;
}
function Z(e, t) {
	if (!e || !t) return !1;
	let n = t.getRootNode?.();
	if (e.contains(t)) return !0;
	if (n && Xr(n)) {
		let n = t;
		for (; n;) {
			if (e === n) return !0;
			n = n.parentNode || n.host;
		}
	}
	return !1;
}
function rl(e, t) {
	let n = e;
	for (; n;) {
		if (Jr(n) && n.matches(t)) return n;
		n = n.assignedSlot ?? n.parentNode ?? (Xr(n) ? n.host : null);
	}
	return null;
}
function il(e) {
	return "composedPath" in e ? e.composedPath()[0] ?? e.target : e.target;
}
// node_modules/@base-ui/react/floating-ui-react/utils/constants.mjs
var al = "data-base-ui-focusable", ol = "input:not([type='hidden']):not([disabled]),[contenteditable]:not([contenteditable='false']),textarea:not([disabled])", sl = "data-starting-style", cl = "data-ending-style", ll = { [sl]: "" }, ul = { [cl]: "" }, dl = { transitionStatus(e) {
	return e === "starting" ? ll : e === "ending" ? ul : null;
} }, fl = "data-open", pl = "data-closed", ml = "data-anchor-hidden", hl = "data-popup-open", gl = "data-pressed", _l = { [hl]: "" }, vl = {
	[hl]: "",
	[gl]: ""
}, yl = { [fl]: "" }, bl = { [pl]: "" }, xl = { [ml]: "" }, Sl = { open(e) {
	return e ? _l : null;
} }, Cl = { open(e) {
	return e ? vl : null;
} }, wl = {
	open(e) {
		return e ? yl : bl;
	},
	anchorHidden(e) {
		return e ? xl : null;
	}
}, Tl = {
	...wl,
	...dl
}, El = "data-trigger-disabled";
// node_modules/@base-ui/react/floating-ui-react/utils/element.mjs
function Dl(e, t) {
	if (!Jr(e)) return !1;
	let n = e;
	if (t.hasElement(n)) return !n.hasAttribute(El);
	for (let [, e] of t.entries()) if (Z(e, n)) return !e.hasAttribute(El);
	return !1;
}
function Ol(e, t) {
	if (t == null) return !1;
	if ("composedPath" in e) return e.composedPath().includes(t);
	let n = e;
	return n.target != null && t.contains(n.target);
}
function kl(e) {
	return e.matches("html,body");
}
function Al(e) {
	return Yr(e) && e.matches("input:not([type='hidden']):not([disabled]),[contenteditable]:not([contenteditable='false']),textarea:not([disabled])");
}
function jl(e) {
	return rl(e, `button,a[href],[role="button"],select,[tabindex]:not([tabindex="-1"]),${ol}`) != null;
}
function Ml(e) {
	return e ? e.getAttribute("role") === "combobox" && Al(e) : !1;
}
function Nl(e) {
	if (!e || tl) return !0;
	try {
		return e.matches(":focus-visible");
	} catch {
		return !0;
	}
}
function Pl(e) {
	return e ? e.hasAttribute("data-base-ui-focusable") ? e : e.querySelector("[data-base-ui-focusable]") || e : null;
}
// node_modules/@base-ui/react/floating-ui-react/utils/nodes.mjs
function Fl(e, t, n = !0) {
	return e.filter((e) => e.parentId === t).flatMap((t) => [...!n || t.context?.open ? [t] : [], ...Fl(e, t.id, n)]);
}
function Il(e, t) {
	let n = [], r = e.find((e) => e.id === t)?.parentId;
	for (; r;) {
		let t = e.find((e) => e.id === r);
		r = t?.parentId, t && (n = n.concat(t));
	}
	return n;
}
// node_modules/@base-ui/react/floating-ui-react/utils/event.mjs
function Ll(e) {
	e.preventDefault(), e.stopPropagation();
}
function Rl(e) {
	return "nativeEvent" in e;
}
function zl(e) {
	return e.pointerType === "" && e.isTrusted ? !0 : Xc && e.pointerType ? e.type === "click" && e.buttons === 1 : e.detail === 0 && !e.pointerType;
}
function Bl(e) {
	return tl ? !1 : !Xc && e.width === 0 && e.height === 0 || e.type === "pointerdown" && e.width === 1 && e.height === 1 && e.pressure === 0 && e.detail === 0 && e.pointerType === "mouse" && (Xc || e.buttons === 0) || e.width < 1 && e.height < 1 && e.pressure === 0 && e.detail === 0 && e.pointerType === "touch";
}
function Vl(e, t) {
	let n = ["mouse", "pen"];
	return t || n.push("", void 0), n.includes(e);
}
function Hl(e) {
	let t = e.type;
	return t === "click" || t === "mousedown" || t === "keydown" || t === "keyup";
}
// node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
var Ul = Math.min, Wl = Math.max, Gl = Math.round, Kl = Math.floor, ql = (e) => ({
	x: e,
	y: e
}), Jl = {
	left: "right",
	right: "left",
	bottom: "top",
	top: "bottom"
};
function Yl(e, t, n) {
	return Wl(e, Ul(t, n));
}
function Xl(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function Zl(e) {
	return e.split("-")[0];
}
function Ql(e) {
	return e.split("-")[1];
}
function $l(e) {
	return e === "x" ? "y" : "x";
}
function eu(e) {
	return e === "y" ? "height" : "width";
}
function tu(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function nu(e) {
	return $l(tu(e));
}
function ru(e, t, n) {
	n === void 0 && (n = !1);
	let r = Ql(e), i = nu(e), a = eu(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
	return t.reference[a] > t.floating[a] && (o = fu(o)), [o, fu(o)];
}
function iu(e) {
	let t = fu(e);
	return [
		au(e),
		t,
		au(t)
	];
}
function au(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
var ou = ["left", "right"], su = ["right", "left"], cu = ["top", "bottom"], lu = ["bottom", "top"];
function uu(e, t, n) {
	switch (e) {
		case "top":
		case "bottom": return n ? t ? su : ou : t ? ou : su;
		case "left":
		case "right": return t ? cu : lu;
		default: return [];
	}
}
function du(e, t, n, r) {
	let i = Ql(e), a = uu(Zl(e), n === "start", r);
	return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(au)))), a;
}
function fu(e) {
	let t = Zl(e);
	return Jl[t] + e.slice(t.length);
}
function pu(e) {
	return {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function mu(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : pu(e);
}
function hu(e) {
	let { x: t, y: n, width: r, height: i } = e;
	return {
		width: r,
		height: i,
		top: n,
		left: t,
		right: t + r,
		bottom: n + i,
		x: t,
		y: n
	};
}
// node_modules/@base-ui/react/floating-ui-react/utils/composite.mjs
function gu(e) {
	return e.visibility === "hidden" || e.visibility === "collapse";
}
function _u(e, t = e ? ci(e) : null) {
	return !e || !e.isConnected || !t || gu(t) ? !1 : typeof e.checkVisibility == "function" ? e.checkVisibility() : t.display !== "none" && t.display !== "contents";
}
// node_modules/@base-ui/react/floating-ui-react/utils/tabbable.mjs
var vu = "a[href],button,input,select,textarea,summary,details,iframe,object,embed,[tabindex],[contenteditable]:not([contenteditable=\"false\"]),audio[controls],video[controls]";
function yu(e) {
	let t = e.assignedSlot;
	if (t) return t;
	if (e.parentElement) return e.parentElement;
	let n = e.getRootNode();
	return Xr(n) ? n.host : null;
}
function bu(e) {
	for (let t of Array.from(e.children)) if (Wr(t) === "summary") return t;
	return null;
}
function xu(e, t) {
	let n = bu(t);
	return !!n && (e === n || Z(n, e));
}
function Su(e) {
	let t = e ? Wr(e) : "";
	return e != null && e.matches(vu) && (t !== "summary" || e.parentElement != null && Wr(e.parentElement) === "details" && bu(e.parentElement) === e) && (t !== "details" || bu(e) == null) && (t !== "input" || e.type !== "hidden");
}
function Cu(e) {
	if (!Su(e) || !e.isConnected || e.matches(":disabled")) return !1;
	for (let t = e; t; t = yu(t)) {
		let n = t !== e, r = Wr(t) === "slot";
		if (t.hasAttribute("inert") || n && Wr(t) === "details" && !t.open && !xu(e, t) || t.hasAttribute("hidden") || !r && !wu(t, n)) return !1;
	}
	return !0;
}
function wu(e, t) {
	let n = ci(e);
	return t ? n.display !== "none" : _u(e, n);
}
function Tu(e) {
	let t = e.tabIndex;
	if (t < 0) {
		let t = Wr(e);
		if (t === "details" || t === "audio" || t === "video" || Yr(e) && e.isContentEditable) return 0;
	}
	return t;
}
function Eu(e) {
	if (Wr(e) !== "input") return null;
	let t = e;
	return t.type === "radio" && t.name !== "" ? t : null;
}
function Du(e, t) {
	let n = Eu(e);
	if (!n) return !0;
	let r = t.find((e) => {
		let t = Eu(e);
		return t?.name === n.name && t.form === n.form && t.checked;
	});
	return r ? r === n : t.find((e) => {
		let t = Eu(e);
		return t?.name === n.name && t.form === n.form;
	}) === n;
}
function Ou(e) {
	if (Yr(e) && Wr(e) === "slot") {
		let t = e.assignedElements({ flatten: !0 });
		if (t.length > 0) return t;
	}
	return Yr(e) && e.shadowRoot ? Array.from(e.shadowRoot.children) : Array.from(e.children);
}
function ku(e, t) {
	Ou(e).forEach((e) => {
		Su(e) && t.push(e), ku(e, t);
	});
}
function Au(e, t, n) {
	Ou(e).forEach((e) => {
		Yr(e) && e.matches(t) && n.push(e), Au(e, t, n);
	});
}
function ju(e) {
	return Cu(e) && Tu(e) >= 0;
}
function Mu(e) {
	let t = [];
	return ku(e, t), t.filter(Cu);
}
function Nu(e) {
	let t = Mu(e);
	return t.filter((e) => Tu(e) >= 0 && Du(e, t));
}
function Pu(e, t) {
	let n = Nu(e), r = n.length;
	if (r === 0) return;
	let i = nl(Vi(e)), a = n.indexOf(i);
	return n[a === -1 ? t === 1 ? 0 : r - 1 : a + t];
}
function Fu(e) {
	return Pu(Vi(e).body, 1) || e;
}
function Iu(e) {
	return Pu(Vi(e).body, -1) || e;
}
function Lu(e, t, n) {
	if (!e) return null;
	let r = [];
	ku(Vi(e).body, r);
	let i = r.indexOf(e);
	if (i === -1) return null;
	let a = r.filter(Cu);
	for (let e = 1; e < r.length; e += 1) {
		let o = r[(i + t * e + r.length) % r.length];
		if (!Z(n, o) && ju(o) && Du(o, a)) return o;
	}
	return r[i];
}
function Ru(e, t) {
	let n = t || e.currentTarget, r = e.relatedTarget;
	return !r || !Z(n, r);
}
function zu(e) {
	Nu(e).forEach((e) => {
		e.dataset.tabindex = e.getAttribute("tabindex") || "", e.setAttribute("tabindex", "-1");
	});
}
function Bu(e) {
	let t = [];
	Au(e, "[data-tabindex]", t), t.forEach((e) => {
		let t = e.dataset.tabindex;
		delete e.dataset.tabindex, t ? e.setAttribute("tabindex", t) : e.removeAttribute("tabindex");
	});
}
// node_modules/@base-ui/utils/useOnMount.mjs
function Vu(e) {
	v.useEffect(e, ta);
}
// node_modules/@base-ui/utils/useTimeout.mjs
var Hu = 0, Uu = class e {
	static create() {
		return new e();
	}
	currentId = Hu;
	start(e, t) {
		this.clear(), this.currentId = setTimeout(() => {
			this.currentId = Hu, t();
		}, e);
	}
	isStarted() {
		return this.currentId !== Hu;
	}
	clear = () => {
		this.currentId !== Hu && (clearTimeout(this.currentId), this.currentId = Hu);
	};
	disposeEffect = () => this.clear;
};
function Wu() {
	let e = gi(Uu.create).current;
	return Vu(e.disposeEffect), e;
}
// node_modules/@base-ui/utils/useAnimationFrame.mjs
var Gu = null;
globalThis.requestAnimationFrame;
var Ku = new class {
	callbacks = [];
	callbacksCount = 0;
	nextId = 1;
	startId = 1;
	isScheduled = !1;
	tick = (e) => {
		this.isScheduled = !1;
		let t = this.callbacks, n = this.callbacksCount;
		if (this.callbacks = [], this.callbacksCount = 0, this.startId = this.nextId, n > 0) for (let n = 0; n < t.length; n += 1) t[n]?.(e);
	};
	request(e) {
		let t = this.nextId;
		return this.nextId += 1, this.callbacks.push(e), this.callbacksCount += 1, this.isScheduled ||= (requestAnimationFrame(this.tick), !0), t;
	}
	cancel(e) {
		let t = e - this.startId;
		t < 0 || t >= this.callbacks.length || this.callbacks[t] !== null && (this.callbacks[t] = null, --this.callbacksCount);
	}
}(), qu = class e {
	static create() {
		return new e();
	}
	static request(e) {
		return Ku.request(e);
	}
	static cancel(e) {
		return Ku.cancel(e);
	}
	currentId = Gu;
	request(e) {
		this.cancel(), this.currentId = Ku.request(() => {
			this.currentId = Gu, e();
		});
	}
	cancel = () => {
		this.currentId !== Gu && (Ku.cancel(this.currentId), this.currentId = Gu);
	};
	disposeEffect = () => this.cancel;
};
function Ju() {
	let e = gi(qu.create).current;
	return Vu(e.disposeEffect), e;
}
// node_modules/@base-ui/react/utils/resolveRef.mjs
function Yu(e) {
	return e == null ? e : "current" in e ? e.current : e;
}
// node_modules/@base-ui/react/utils/getFiniteAnimations.mjs
function Xu(e, t) {
	return e.getAnimations(t).filter((e) => {
		let t = e.effect?.getTiming();
		return t?.duration !== 1e400 && t?.iterations !== 1e400;
	});
}
// node_modules/@base-ui/react/internals/useAnimationsFinished.mjs
var Q = l(h(), 1), Zu = null;
function Qu(e) {
	if (!Zu) {
		let e = [];
		Zu = e, queueMicrotask(() => {
			Zu = null, Q.flushSync(() => {
				for (let t of e) t();
			});
		});
	}
	Zu.push(e);
}
function $u(e, t = !1, n = !1) {
	let r = Ju();
	return H((i, a = null) => {
		r.cancel();
		let o = Yu(e);
		if (o == null) return;
		let s = o, c = () => {
			n ? Qu(() => {
				a?.aborted || i();
			}) : Q.flushSync(i);
		};
		if (typeof s.getAnimations != "function" || globalThis.BASE_UI_ANIMATIONS_DISABLED) {
			i();
			return;
		}
		function l() {
			Promise.all(Xu(s).map((e) => e.finished.then(W))).then(() => {
				a?.aborted || c();
			}, () => {
				a?.aborted || (Xu(s).some((e) => e.pending || e.playState !== "finished") ? l() : c());
			});
		}
		if (t) {
			let e = sl;
			if (!s.hasAttribute(e)) {
				r.request(l);
				return;
			}
			let t = new MutationObserver(() => {
				s.hasAttribute(e) || (t.disconnect(), l());
			});
			t.observe(s, {
				attributes: !0,
				attributeFilter: [e]
			}), a?.addEventListener("abort", () => t.disconnect(), { once: !0 });
		} else r.request(l);
	});
}
// node_modules/@base-ui/react/internals/useOpenChangeComplete.mjs
function ed(e) {
	let { enabled: t = !0, open: n, ref: r, batch: i = !1, onComplete: a } = e, o = H(a), s = $u(r, n, i);
	v.useEffect(() => {
		if (!t) return;
		let e = new AbortController();
		return s(o, e.signal), () => {
			e.abort();
		};
	}, [
		t,
		n,
		o,
		s
	]);
}
// node_modules/@base-ui/react/internals/useTransitionStatus.mjs
function td(e, t = !1, n = !1, r = !1) {
	let [i, a] = v.useState(e && t ? "idle" : void 0), [o, s] = v.useState(e && !r);
	return e && !o && (s(!0), a("starting")), !e && o && i !== "ending" && !n && a("ending"), !e && !o && i === "ending" && a(void 0), U(() => {
		if (!e && o && i !== "ending" && n) {
			let e = qu.request(() => {
				a("ending");
			});
			return () => {
				qu.cancel(e);
			};
		}
	}, [
		e,
		o,
		i,
		n
	]), U(() => {
		if (!e || t || i === void 0) return;
		let n = qu.request(() => {
			a(void 0);
		});
		return () => {
			qu.cancel(n);
		};
	}, [
		t,
		e,
		i
	]), U(() => {
		if (!e || !t) return;
		e && o && i !== "idle" && a("starting");
		let n = qu.request(() => {
			a("idle");
		});
		return () => {
			qu.cancel(n);
		};
	}, [
		t,
		e,
		o,
		i
	]), {
		mounted: o,
		setMounted: s,
		transitionStatus: i
	};
}
// node_modules/@base-ui/react/internals/field-root-context/useSetFieldFocused.mjs
function nd(e, t, n) {
	let { setFocused: r, focusOwnerRef: i } = Dc(), a = H((t) => {
		(t ? !e : i.current === a) && (i.current = t && a, n?.(t), r(t));
	});
	return U(() => {
		let e = t.current;
		return e?.getRootNode()?.activeElement === e && a(!0), () => a(!1);
	}, [
		e,
		t,
		a
	]), a;
}
// node_modules/@base-ui/react/internals/field-register-control/useRegisterFieldControl.mjs
function rd(e, t, n, r, i = !0, a) {
	let { registerFieldControl: o } = Dc(), s = gi(() => Symbol());
	U(() => {
		let c = s.current;
		i ? o(c, {
			controlRef: e,
			getValue: r,
			id: t,
			name: a,
			value: n
		}) : o(c, void 0);
	}, [
		e,
		i,
		r,
		t,
		a,
		o,
		s,
		n
	]), U(() => {
		let e = s.current;
		return () => {
			o(e, void 0);
		};
	}, [o, s]);
}
// node_modules/@base-ui/react/internals/useValueChanged.mjs
function id(e, t) {
	let n = v.useRef(e), r = H(t);
	U(() => {
		n.current !== e && r(n.current), n.current = e;
	}, [e, r]);
}
// node_modules/@base-ui/react/internals/createBaseUIEventDetails.mjs
function ad(e, t, n, r) {
	let i = !1, a = !1, o = r ?? na;
	return {
		reason: e,
		event: t ?? new Event("base-ui"),
		cancel() {
			i = !0;
		},
		allowPropagation() {
			a = !0;
		},
		get isCanceled() {
			return i;
		},
		get isPropagationAllowed() {
			return a;
		},
		trigger: n,
		...o
	};
}
// node_modules/@base-ui/react/internals/reason-parts.mjs
var od = "none", sd = "trigger-press", cd = "trigger-hover", ld = "trigger-focus", ud = "outside-press", dd = "close-press", fd = "focus-out", pd = "escape-key", md = "disabled", hd = "imperative-action", gd = v.forwardRef(function(e, t) {
	let { render: n, className: r, id: i, name: a, value: o, disabled: s = !1, onValueChange: c, defaultValue: l, autoFocus: u = !1, style: d, ...f } = e, { state: p, name: m, disabled: h, setTouched: g, setDirty: _, validityData: y, setFilled: b, validationMode: x, validation: S } = Dc(), { clearErrors: C, elementRef: w, submitCountRef: T } = kc(), E = h || s, D = m ?? a, O = {
		...p,
		disabled: E
	}, { labelId: k } = Lc(), A = Vc({ id: i }), j = o !== void 0, M = o == null ? void 0 : String(o), N = H(() => S.inputRef.current?.value);
	rd(S.inputRef, A, M, N, !E, a), U(() => {
		let e = M ?? S.inputRef.current?.value;
		e !== void 0 && b(e !== "");
	}, [
		M,
		l,
		S.inputRef,
		b
	]), id(M, () => {
		M !== void 0 && (C(D), _(M !== (y.initialValue ?? "")), S.change(M));
	});
	let ee = v.useRef(null), P = nd(E, ee), F = Wu();
	return oa("input", e, {
		ref: [t, ee],
		state: O,
		props: [
			{
				id: A,
				disabled: E,
				name: D,
				ref: S.inputRef,
				"aria-labelledby": k,
				autoFocus: u,
				...j ? { value: o } : { defaultValue: l },
				onChange(e) {
					let t = e.currentTarget.value, n = ad(od, e.nativeEvent);
					c?.(t, n), j || (_(t !== (y.initialValue ?? "")), b(t !== ""), !e.nativeEvent.defaultPrevented && !n.isCanceled && (C(D), S.change(t)));
				},
				onFocus() {
					P(!0);
				},
				onBlur(e) {
					if (g(!0), P(!1), x === "onBlur") {
						let t = e.currentTarget.value;
						S.commit(t), j && queueMicrotask(() => {
							let e = S.inputRef.current?.value;
							e !== void 0 && e !== t && e !== (y.initialValue ?? "") && S.commit(e);
						});
					}
				},
				onKeyDown(e) {
					if (e.currentTarget.tagName === "INPUT" && e.key === "Enter") {
						g(!0);
						let t = e.currentTarget.value, n = e.currentTarget.form;
						if (n && n === w.current && !e.defaultPrevented) {
							let t = e.currentTarget, n = T.current;
							F.start(0, () => {
								T.current === n && S.commit(t.value);
							});
						} else S.commit(t);
					}
				}
			},
			f,
			(e) => S.getValidationProps(E, e)
		],
		stateAttributesMapping: wc
	});
}), _d = v.forwardRef(function(e, t) {
	return (0, x.jsx)(gd, {
		ref: t,
		...e
	});
});
// src/components/ui/input.tsx
function vd({ className: e, type: t, ...n }) {
	return (0, x.jsx)(_d, {
		type: t,
		"data-slot": "input",
		className: V("dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 h-8 rounded-lg border bg-transparent px-2.5 py-1 text-base transition-colors file:h-6 file:text-sm file:font-medium focus-visible:ring-3 aria-invalid:ring-3 md:text-sm w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50", e),
		...n
	});
}
// node_modules/@base-ui/react/dialog/root/DialogRootContext.mjs
var yd = v.createContext(void 0);
function bd(e) {
	let t = v.useContext(yd);
	if (!e && t === void 0) throw Error(Li(27));
	return t;
}
// node_modules/@base-ui/react/dialog/backdrop/DialogBackdrop.mjs
var xd = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, forceRender: a = !1, ...o } = e, s = bd(), c = s.useState("open"), l = s.useState("nested"), u = s.useState("mounted");
	return oa("div", e, {
		state: {
			open: c,
			transitionStatus: s.useState("transitionStatus")
		},
		ref: [s.context.backdropRef, t],
		stateAttributesMapping: Tl,
		props: [{
			role: "presentation",
			hidden: !u,
			style: {
				userSelect: "none",
				WebkitUserSelect: "none"
			}
		}, o],
		enabled: a || !l
	});
}), Sd = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, disabled: a = !1, nativeButton: o = !0, ...s } = e, c = bd(), l = c.useState("open"), { getButtonProps: u, buttonRef: d } = Ui({
		disabled: a,
		native: o
	}), f = { disabled: a };
	function p(e) {
		l && c.setOpen(!1, ad(dd, e.nativeEvent));
	}
	return oa("button", e, {
		state: f,
		ref: [t, d],
		props: [
			{ onClick: p },
			s,
			u
		]
	});
}), Cd = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, id: a, ...o } = e, s = bd(), c = Fc(a);
	return s.useSyncedValueWithCleanup("descriptionElementId", c), oa("p", e, {
		ref: t,
		props: [{ id: c }, o]
	});
});
// node_modules/@base-ui/react/floating-ui-react/hooks/useHoverShared.mjs
function wd(e, t) {
	return t != null && !Vl(t) ? 0 : typeof e == "function" ? e() : e;
}
function Td(e, t, n) {
	let r = wd(e, n);
	return typeof r == "number" ? r : r?.[t];
}
function Ed(e) {
	return typeof e == "function" ? e() : e;
}
function Dd(e, t) {
	return t || e === "click" || e === "mousedown";
}
function Od(e) {
	return e?.includes("mouse") && e !== "mousedown";
}
// node_modules/@base-ui/react/floating-ui-react/components/FloatingDelayGroup.mjs
var kd = v.createContext({
	hasProvider: !1,
	timeoutMs: 0,
	delayRef: { current: 0 },
	initialDelayRef: { current: 0 },
	timeout: new Uu(),
	currentIdRef: { current: null },
	currentContextRef: { current: null }
});
function Ad(e, t) {
	e.current = t.current;
}
function jd(e, t = { open: !1 }) {
	let { open: n } = t, r = e.useState("floatingId"), { currentIdRef: i, delayRef: a, timeoutMs: o, initialDelayRef: s, currentContextRef: c, hasProvider: l, timeout: u } = v.useContext(kd), [d, f] = v.useState(!1), p = v.useRef(n);
	return U(() => {
		p.current = n;
	}, [n]), U(() => {
		function t() {
			c.current?.setIsInstantPhase(!1), i.current = null, c.current = null, a.current = s.current, u.clear();
		}
		if (i.current && !n && i.current === r) {
			if (f(!1), o) {
				let n = r;
				return u.start(o, () => {
					e.select("open") || i.current && i.current !== n || t();
				}), () => {
					(p.current || i.current !== n) && u.clear();
				};
			}
			t();
		}
	}, [
		n,
		r,
		i,
		a,
		o,
		s,
		c,
		u,
		e
	]), U(() => {
		if (!n) return;
		let t = c.current, o = i.current;
		u.clear(), c.current = {
			onOpenChange: e.setOpen,
			setIsInstantPhase: f
		}, i.current = r, a.current = {
			open: 0,
			close: Td(s.current, "close")
		}, o !== null && o !== r ? (f(!0), t?.setIsInstantPhase(!0), t?.onOpenChange(!1, ad(od))) : (f(!1), t?.setIsInstantPhase(!1));
	}, [
		n,
		r,
		e,
		i,
		a,
		s,
		c,
		u
	]), U(() => () => {
		if (i.current === r) {
			if (c.current = null, !p.current) return;
			i.current = null, Ad(a, s), u.clear();
		}
	}, [
		c,
		i,
		a,
		r,
		s,
		u
	]), v.useMemo(() => ({
		activeIdRef: i,
		hasProvider: l,
		delayRef: a,
		isInstantPhase: d
	}), [
		i,
		l,
		a,
		d
	]);
}
// node_modules/@base-ui/utils/addEventListener.mjs
function $(e, t, n, r) {
	return e.addEventListener(t, n, r), () => {
		e.removeEventListener(t, n, r);
	};
}
// node_modules/@base-ui/utils/mergeCleanups.mjs
function Md(...e) {
	return () => {
		for (let t = 0; t < e.length; t += 1) {
			let n = e[t];
			n && n();
		}
	};
}
// node_modules/@base-ui/utils/useValueAsRef.mjs
function Nd(e) {
	let t = gi(Pd, e).current;
	return t.next = e, U(t.effect), t;
}
function Pd(e) {
	let t = {
		current: e,
		next: e,
		effect: () => {
			t.current = t.next;
		}
	};
	return t;
}
// node_modules/@base-ui/utils/visuallyHidden.mjs
var Fd = {
	clipPath: "inset(50%)",
	overflow: "hidden",
	whiteSpace: "nowrap",
	border: 0,
	padding: 0,
	width: 1,
	height: 1,
	margin: -1
}, Id = {
	...Fd,
	position: "fixed",
	margin: 0,
	top: 0,
	left: 0
}, Ld = {
	...Fd,
	position: "absolute"
}, Rd = v.forwardRef(function(e, t) {
	let [n, r] = v.useState();
	U(() => {
		el && $c && r("button");
	}, []);
	let i = {
		tabIndex: 0,
		role: n
	};
	return (0, x.jsx)("span", {
		...e,
		ref: t,
		style: Id,
		"aria-hidden": !n || void 0,
		...i,
		"data-base-ui-focus-guard": ""
	});
});
// node_modules/@base-ui/react/floating-ui-react/utils/createAttribute.mjs
function zd(e) {
	return `data-base-ui-${e}`;
}
// node_modules/@base-ui/react/floating-ui-react/utils/enqueueFocus.mjs
var Bd = 0;
function Vd(e, t = {}) {
	let { preventScroll: n = !1, sync: r = !1, shouldFocus: i } = t;
	cancelAnimationFrame(Bd);
	function a() {
		(!i || i()) && e?.focus({ preventScroll: n });
	}
	if (r) return a(), W;
	let o = requestAnimationFrame(a);
	return Bd = o, () => {
		Bd === o && (cancelAnimationFrame(o), Bd = 0);
	};
}
// node_modules/@base-ui/react/floating-ui-react/utils/markOthers.mjs
var Hd = "data-base-ui-inert", Ud = new WeakMap(), Wd = new WeakSet(), Gd = new WeakMap(), Kd = 0;
function qd(e) {
	return e ? Xr(e) ? e.host : qd(e.parentNode) : null;
}
var Jd = (e, t) => t.map((t) => {
	if (e.contains(t)) return t;
	let n = qd(t);
	return e.contains(n) ? n : null;
}).filter((e) => e != null), Yd = (e) => {
	let t = new Set();
	return e.forEach((e) => {
		let n = e;
		for (; n && !t.has(n);) t.add(n), n = n.parentNode;
	}), t;
}, Xd = (e, t, n) => {
	let r = [], i = (e) => {
		e && !n.has(e) && Array.from(e.children).forEach((e) => {
			Wr(e) !== "script" && (t.has(e) ? i(e) : r.push(e));
		});
	};
	return i(e), r;
};
function Zd(e, t, n, { mark: r = !0 }) {
	let i = Jd(t, e), a = r ? Xd(t, Yd(i), new Set(i)) : [], o = [], s = [];
	if (n) {
		let e = Jd(t, Array.from(t.querySelectorAll("[aria-live]"))), n = i.concat(e);
		Xd(t, Yd(n), new Set(n)).forEach((e) => {
			let t = e.getAttribute("aria-hidden"), n = t !== null && t !== "false", r = (Ud.get(e) || 0) + 1;
			Ud.set(e, r), o.push(e), r === 1 && n && Wd.add(e), n || e.setAttribute("aria-hidden", "true");
		});
	}
	return r && a.forEach((e) => {
		let t = (Gd.get(e) || 0) + 1;
		Gd.set(e, t), s.push(e), t === 1 && e.setAttribute(Hd, "");
	}), Kd += 1, () => {
		o.forEach((e) => {
			let t = (Ud.get(e) || 0) - 1;
			Ud.set(e, t), t || (Wd.has(e) || e.removeAttribute("aria-hidden"), Wd.delete(e));
		}), r && s.forEach((e) => {
			let t = (Gd.get(e) || 0) - 1;
			Gd.set(e, t), t || e.removeAttribute(Hd);
		}), --Kd, Kd || (Ud = new WeakMap(), Wd = new WeakSet(), Gd = new WeakMap());
	};
}
function Qd(e, t = {}) {
	let { ariaHidden: n = !1, mark: r = !0 } = t;
	return Zd(e, Vi(e[0]).body, n, { mark: r });
}
// node_modules/@base-ui/react/internals/constants.mjs
var $d = { style: { transition: "none" } }, ef = "data-base-ui-click-trigger", tf = { fallbackAxisSide: "end" }, nf = {
	clipPath: "inset(50%)",
	position: "fixed",
	top: 0,
	left: 0
}, rf = v.createContext(null), af = () => v.useContext(rf), of = zd("portal");
function sf(e = {}) {
	let { ref: t, container: n, componentProps: r = na, elementProps: i } = e, a = Pc(), o = af()?.portalNode, [s, c] = v.useState(null), [l, u] = v.useState(null), d = H((e) => {
		e !== null && u(e);
	}), f = v.useRef(null);
	U(() => {
		if (n === null) {
			f.current && (f.current = null, u(null), c(null));
			return;
		}
		let e = (n && (qr(n) ? n : n.current)) ?? o ?? document.body;
		e == null ? f.current && (f.current = null, u(null), c(null)) : f.current !== e && (f.current = e, u(null), c(e));
	}, [n, o]);
	let p = oa("div", r, {
		ref: [t, d],
		props: [{
			id: a,
			[of]: ""
		}, i]
	}), m = s && p ? Q.createPortal(p, s) : null;
	return {
		node: l,
		nodeId: v.isValidElement(p) ? p.props.id : void 0,
		subtree: m
	};
}
var cf = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, children: a, container: o, portalOwnerRole: s, ...c } = e, { node: l, nodeId: u, subtree: d } = sf({
		container: o,
		ref: t,
		componentProps: e,
		elementProps: c
	}), f = v.useRef(null), p = v.useRef(null), m = v.useRef(null), h = v.useRef(null), [g, _] = v.useState(null), y = v.useRef(!1), b = g?.modal, S = g?.open, C = !!g && !g.modal && g.open && !!l;
	v.useEffect(() => {
		if (!l || b) return;
		function e(e) {
			l && e.relatedTarget && Ru(e) && (e.type === "focusin" ? y.current &&= (Bu(l), !1) : (zu(l), y.current = !0));
		}
		return Md($(l, "focusin", e, !0), $(l, "focusout", e, !0));
	}, [l, b]), U(() => {
		l && S === !0 && y.current && (Bu(l), y.current = !1);
	}, [S, l]);
	let w = v.useMemo(() => ({
		beforeOutsideRef: f,
		afterOutsideRef: p,
		beforeInsideRef: m,
		afterInsideRef: h,
		portalNode: l,
		setFocusManagerState: _
	}), [l]);
	return (0, x.jsxs)(v.Fragment, { children: [d, (0, x.jsxs)(rf.Provider, {
		value: w,
		children: [
			C && l && (0, x.jsx)(Rd, {
				"data-type": "outside",
				ref: f,
				onFocus: (e) => {
					Ru(e, l) ? m.current?.focus() : Iu(g ? g.domReference : null)?.focus();
				}
			}),
			C && l && (0, x.jsx)("span", {
				role: s,
				"aria-owns": u,
				style: nf
			}),
			l && Q.createPortal(a, l),
			C && l && (0, x.jsx)(Rd, {
				"data-type": "outside",
				ref: p,
				onFocus: (e) => {
					Ru(e, l) ? h.current?.focus() : (Fu(g ? g.domReference : null)?.focus(), g?.closeOnFocusOut && g?.onOpenChange(!1, ad("focus-out", e.nativeEvent)));
				}
			})
		]
	})] });
});
// node_modules/@base-ui/react/floating-ui-react/utils/createEventEmitter.mjs
function lf() {
	let e = new Map();
	return {
		emit(t, n) {
			e.get(t)?.forEach((e) => e(n));
		},
		on(t, n) {
			e.has(t) || e.set(t, new Set()), e.get(t).add(n);
		},
		off(t, n) {
			e.get(t)?.delete(n);
		}
	};
}
// node_modules/@base-ui/react/floating-ui-react/components/FloatingTreeStore.mjs
var uf = class {
	nodesRef = { current: [] };
	events = lf();
	addNode(e) {
		this.nodesRef.current.push(e);
	}
	removeNode(e) {
		let t = this.nodesRef.current.findIndex((t) => t === e);
		t !== -1 && this.nodesRef.current.splice(t, 1);
	}
}, df = v.createContext(null), ff = v.createContext(null), pf = () => v.useContext(df)?.id || null, mf = (e) => {
	let t = v.useContext(ff);
	return e ?? t;
};
function hf(e) {
	let t = Pc(), n = mf(e), r = pf();
	return U(() => {
		if (!t) return;
		let e = {
			id: t,
			parentId: r
		};
		return n?.addNode(e), () => {
			n?.removeNode(e);
		};
	}, [
		n,
		t,
		r
	]), t;
}
function gf(e) {
	let { children: t, id: n } = e, r = pf();
	return (0, x.jsx)(df.Provider, {
		value: v.useMemo(() => ({
			id: n,
			parentId: r
		}), [n, r]),
		children: t
	});
}
function _f(e) {
	let { children: t, externalTree: n } = e, r = gi(() => n ?? new uf()).current;
	return (0, x.jsx)(ff.Provider, {
		value: r,
		children: t
	});
}
// node_modules/@base-ui/react/floating-ui-react/components/FloatingFocusManager.mjs
function vf(e, t) {
	let n = Gr(il(e));
	return e instanceof n.KeyboardEvent ? "keyboard" : e instanceof n.FocusEvent ? t || "keyboard" : "pointerType" in e ? e.pointerType || (zl(e) ? "keyboard" : t || "mouse") : "touches" in e ? "touch" : e instanceof n.MouseEvent ? t || (e.detail === 0 ? "keyboard" : "mouse") : "";
}
var yf = 20, bf = [];
function xf() {
	bf = bf.filter((e) => e.deref()?.isConnected);
}
function Sf(e) {
	xf(), e && Wr(e) !== "body" && (bf.push(new WeakRef(e)), bf.length > yf && (bf = bf.slice(-20)));
}
function Cf() {
	return xf(), bf[bf.length - 1]?.deref();
}
function wf(e) {
	return e ? ju(e) ? e : Nu(e)[0] || e : null;
}
function Tf(e) {
	if (e.hasAttribute("tabindex") && !e.hasAttribute("data-tabindex") || !e.getAttribute("role")?.includes("dialog")) return;
	let t = Mu(e).filter((e) => {
		let t = e.getAttribute("data-tabindex") || "";
		return ju(e) || e.hasAttribute("data-tabindex") && !t.startsWith("-");
	}), n = e.getAttribute("tabindex");
	t.length === 0 ? n !== "0" && (e.setAttribute("tabindex", "0"), e.setAttribute("data-tabindex", "0")) : (n !== "-1" || e.hasAttribute("data-tabindex") && e.getAttribute("data-tabindex") !== "-1") && (e.setAttribute("tabindex", "-1"), e.setAttribute("data-tabindex", "-1"));
}
function Ef(e) {
	let { context: t, children: n, disabled: r = !1, initialFocus: i = !0, returnFocus: a = !0, explicitReturnFocus: o, restoreFocus: s = !1, modal: c = !0, closeOnFocusOut: l = !0, openInteractionType: u = "", nextFocusableElement: d, previousFocusableElement: f, beforeContentFocusGuardRef: p, externalTree: m, getInsideElements: h } = e, g = t.useState("open"), _ = t.useState("domReferenceElement"), y = t.useState("floatingElement"), { events: b, dataRef: S } = t.context, C = H(() => S.current.floatingContext?.nodeId), w = i === !1, T = Ml(_) && w, E = Nd(i), D = Nd(a), O = Nd(o), k = Nd(u), A = Nd(g), j = mf(m), M = af(), N = v.useRef(!1), ee = v.useRef(!1), P = v.useRef(!1), F = v.useRef(null), te = v.useRef(""), ne = v.useRef(""), re = v.useRef(null), ie = v.useRef(null), ae = Ki(re, p, M?.beforeInsideRef), oe = Ki(ie, M?.afterInsideRef), se = Wu(), ce = Wu(), le = Ju(), ue = M != null, I = Pl(y), de = H((e = I) => e ? Nu(e) : []), fe = H(() => h?.().filter((e) => e != null) ?? []);
	v.useEffect(() => {
		if (r || !c) return;
		function e(e) {
			e.key === "Tab" && Z(I, nl(Vi(I))) && de().length === 0 && !T && Ll(e);
		}
		return $(Vi(I), "keydown", e);
	}, [
		r,
		I,
		c,
		T,
		de
	]), v.useEffect(() => {
		if (r || !g) return;
		let e = Vi(I);
		function t() {
			P.current = !1;
		}
		function n(e) {
			let t = il(e), n = fe(), r = Z(y, t) || Z(_, t) || Z(M?.portalNode, t) || n.some((e) => e === t || Z(e, t));
			P.current = !r, ne.current = e.pointerType || "keyboard", rl(t, "[data-base-ui-click-trigger]") && (ee.current = !0, ce.start(0, () => {
				ee.current = !1;
			}));
		}
		function i() {
			ne.current = "keyboard";
		}
		return Md($(e, "pointerdown", n, !0), $(e, "pointerup", t, !0), $(e, "pointercancel", t, !0), $(e, "keydown", i, !0), t);
	}, [
		r,
		y,
		_,
		I,
		g,
		M,
		ce,
		fe
	]), v.useEffect(() => {
		if (r || !l) return;
		let e = Vi(I);
		function n() {
			ee.current = !0, ce.start(0, () => {
				ee.current = !1;
			});
		}
		function i(e) {
			let t = il(e);
			ju(t) && (F.current = t);
		}
		function a(n) {
			let r = n.relatedTarget, i = n.currentTarget, a = il(n);
			c && r == null && a != null && Z(y, a) && Sf(a), queueMicrotask(() => {
				let o = C(), l = t.context.triggerElements, u = fe(), p = r?.hasAttribute(zd("focus-guard")) && [
					re.current,
					ie.current,
					M?.beforeInsideRef.current,
					M?.afterInsideRef.current,
					M?.beforeOutsideRef.current,
					M?.afterOutsideRef.current,
					Yu(f),
					Yu(d)
				].includes(r), m = !(Z(_, r) || Z(y, r) || Z(r, y) || Z(M?.portalNode, r) || u.some((e) => e === r || Z(e, r)) || l.hasMatchingElement((e) => Z(e, r)) || p || j && (Fl(j.nodesRef.current, o).find((e) => Z(e.context?.elements.floating, r) || Z(e.context?.elements.domReference, r)) || Il(j.nodesRef.current, o).find((e) => [e.context?.elements.floating, Pl(e.context?.elements.floating)].includes(r) || e.context?.elements.domReference === r)));
				if (i === _ && I && Tf(I), s && i !== _ && !_u(a) && nl(e) === e.body) {
					if (Yr(I) && (I.focus(), s === "popup")) {
						le.request(() => {
							I.focus();
						});
						return;
					}
					let e = de(), t = F.current, n = (t && e.includes(t) ? t : null) || e[e.length - 1] || I;
					Yr(n) && n.focus();
				}
				S.current.insideReactTree ? S.current.insideReactTree = !1 : (T || !c) && r && m && !ee.current && (T || r !== Cf()) && (N.current = !0, t.setOpen(!1, ad(fd, n)));
			});
		}
		function o() {
			P.current || (S.current.insideReactTree = !0, se.start(0, () => {
				S.current.insideReactTree = !1;
			}));
		}
		let u = Yr(_) ? _ : null;
		if (y || u) return Md(u && $(u, "focusout", a), u && $(u, "pointerdown", n), y && $(y, "focusin", i), y && $(y, "focusout", a), y && M && $(y, "focusout", o, !0));
	}, [
		r,
		_,
		y,
		I,
		c,
		j,
		M,
		t,
		l,
		s,
		de,
		T,
		C,
		S,
		se,
		ce,
		le,
		d,
		f,
		fe
	]), v.useEffect(() => {
		if (r || !y || !g) return;
		let e = Array.from(M?.portalNode?.querySelectorAll(`[${zd("portal")}]`) || []), t = (j ? Il(j.nodesRef.current, C()) : []).find((e) => Ml(e.context?.elements.domReference || null))?.context?.elements.domReference, n = Qd([
			y,
			...e,
			re.current,
			ie.current,
			M?.beforeOutsideRef.current,
			M?.afterOutsideRef.current,
			...fe(),
			t,
			Yu(f),
			Yu(d),
			T ? _ : null
		].filter((e) => e != null), {
			ariaHidden: c || T,
			mark: !1
		}), i = Qd([y, ...e].filter((e) => e != null));
		return () => {
			i(), n();
		};
	}, [
		g,
		r,
		_,
		y,
		c,
		M,
		T,
		j,
		C,
		d,
		f,
		fe
	]), U(() => {
		if (!g || r || !Yr(I)) return;
		te.current = "", ne.current = "";
		let e = Vi(I), t = nl(e);
		queueMicrotask(() => {
			let n = E.current, r = typeof n == "function" ? n(k.current || "") : n;
			if (r === void 0 || r === !1 || Z(I, t)) return;
			let i = null, a = () => (i ??= de(I), i[0] || I), o;
			o = r === !0 || r === null ? a() : Yu(r), o ||= a();
			let s = Z(I, nl(e)), c = S.current.openEvent, l = c?.type === "mousedown" && zl(c);
			Vd(o, {
				sync: l,
				preventScroll: o === I,
				shouldFocus() {
					if (!A.current) return !1;
					if (s) return !0;
					let t = nl(e);
					return !(t !== o && Z(I, t));
				}
			});
		});
	}, [
		r,
		g,
		I,
		de,
		E,
		k,
		A,
		S
	]);
	let pe = v.useRef(null);
	U(() => {
		if (r || !I) {
			pe.current = null;
			return;
		}
		pe.current &&= (pe.current.cancelled = !0, null);
		let e = Vi(I), t = nl(e), n = k.current == null;
		Sf(t);
		function i(e) {
			if (e.open || (te.current = vf(e.nativeEvent, ne.current)), (e.reason === "focus-out" && e.triggerElement?.hasAttribute(zd("focus-guard")) || e.reason === "trigger-hover" && e.nativeEvent.type === "mouseleave") && (N.current = !0), e.reason === "outside-press") {
				if (e.nested) N.current = !1;
				else if (zl(e.nativeEvent) || Bl(e.nativeEvent)) N.current = !1;
				else {
					let e = !1;
					Vi(I).createElement("div").focus({ get preventScroll() {
						return e = !0, !1;
					} }), e ? N.current = !1 : N.current = !0;
				}
			}
		}
		b.on("openchange", i);
		function a(e) {
			let r = D.current, i = typeof r == "function" ? r(e) : r;
			if (i === void 0 || i === !1) return null;
			i === null && (i = !0);
			let a = _?.isConnected ? _ : null, o = t?.isConnected && Wr(t) !== "body" ? t : null, s = n ? o || a : a || o;
			return s ||= Cf() || null, typeof i == "boolean" ? s : Yu(i) || s || null;
		}
		return () => {
			b.off("openchange", i);
			let t = nl(e), n = fe(), r = Z(y, t) || n.some((e) => e === t || Z(e, t)) || j && Fl(j.nodesRef.current, C(), !1).some((e) => Z(e.context?.elements.floating, t)), o = D.current, s = te.current, c = a(s), l = { cancelled: !1 };
			pe.current = l, queueMicrotask(() => {
				pe.current === l && (pe.current = null);
				let n = wf(c), i = O.current ?? typeof o != "boolean";
				if (!l.cancelled && o && !N.current && Yr(n) && (i || n === t || t === e.body || r)) {
					let e = { preventScroll: !0 };
					s === "keyboard" && (e.focusVisible = !0), n.focus(e);
				}
				N.current = !1;
			});
		};
	}, [
		r,
		y,
		I,
		D,
		O,
		k,
		b,
		j,
		_,
		C,
		fe
	]), U(() => {
		if (!$c || g || !y) return;
		let e = nl(Vi(y));
		Yr(e) && Al(e) && Z(y, e) && e.blur();
	}, [g, y]), U(() => {
		if (!r && M) return M.setFocusManagerState({
			modal: c,
			closeOnFocusOut: l,
			open: g,
			onOpenChange: t.setOpen,
			domReference: _
		}), () => {
			M.setFocusManagerState(null);
		};
	}, [
		r,
		M,
		c,
		g,
		t,
		l,
		_
	]), U(() => {
		if (!r && I) return Tf(I), () => {
			queueMicrotask(xf);
		};
	}, [r, I]);
	let L = !r && (!c || !T) && (ue || c);
	return (0, x.jsxs)(v.Fragment, { children: [
		L && (0, x.jsx)(Rd, {
			"data-type": "inside",
			ref: ae,
			onFocus: (e) => {
				if (c) {
					let e = de();
					Vd(e[e.length - 1]);
				} else M?.portalNode && (N.current = !1, Ru(e, M.portalNode) ? Fu(_)?.focus() : Yu(f ?? M.beforeOutsideRef)?.focus());
			}
		}),
		n,
		L && (0, x.jsx)(Rd, {
			"data-type": "inside",
			ref: oe,
			onFocus: (e) => {
				c ? Vd(de()[0]) : M?.portalNode && (l && (N.current = !0), Ru(e, M.portalNode) ? Iu(_)?.focus() : Yu(d ?? M.afterOutsideRef)?.focus());
			}
		})
	] });
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useClick.mjs
function Df(e, t = {}) {
	let { enabled: n = !0, event: r = "click", toggle: i = !0, ignoreMouse: a = !1, stickIfOpen: o = !0, touchOpenDelay: s = 0, reason: c = sd } = t, l = e.context.dataRef, u = v.useRef(void 0), d = Ju(), f = Wu(), p = v.useMemo(() => {
		function t(t, n, r, i) {
			let a = ad(c, n, r);
			t && i === "touch" && s > 0 ? f.start(s, () => {
				e.setOpen(!0, a);
			}) : e.setOpen(t, a);
		}
		function n(t, n, r) {
			let a = l.current.openEvent, s = e.select("domReferenceElement") !== n;
			return t && s || !t || !i ? !0 : a && (typeof o == "function" ? o() : o) ? !r(a.type) : !1;
		}
		return {
			onPointerDown(e) {
				u.current = Vl(e.pointerType, !0) && Bl(e.nativeEvent) ? "virtual" : e.pointerType;
			},
			onMouseDown(i) {
				let o = u.current, s = i.nativeEvent, c = e.select("open");
				if (i.button !== 0 || r === "click" || Vl(o, !0) && a) return;
				let l = n(c, i.currentTarget, (e) => e === "click" || e === "mousedown"), f = il(s), p = Al(f);
				if (p || o === "virtual") {
					t(l, s, p ? f : i.currentTarget, o);
					return;
				}
				let m = i.currentTarget;
				d.request(() => {
					t(l, s, m, o);
				});
			},
			onClick(i) {
				if (r === "mousedown-only") return;
				let o = u.current;
				r === "mousedown" && o ? u.current = void 0 : Vl(o, !0) && a || t(n(e.select("open"), i.currentTarget, (e) => e === "click" || e === "mousedown" || e === "keydown" || e === "keyup"), i.nativeEvent, i.currentTarget, o);
			},
			onKeyDown() {
				u.current = void 0;
			}
		};
	}, [
		l,
		r,
		a,
		c,
		e,
		o,
		i,
		d,
		f,
		s
	]);
	return v.useMemo(() => n ? { reference: p } : na, [n, p]);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useClientPoint.mjs
function Of(e, t) {
	let n = null, r = null, i = !1;
	return {
		contextElement: e || void 0,
		getBoundingClientRect() {
			let a = e?.getBoundingClientRect() || {
				width: 0,
				height: 0,
				x: 0,
				y: 0
			}, o = t.axis === "x" || t.axis === "both", s = t.axis === "y" || t.axis === "both", c = ["mouseenter", "mousemove"].includes(t.dataRef.current.openEvent?.type || "") && t.pointerType !== "touch", l = t.axis === "y" ? a.width : 0, u = t.axis === "x" ? a.height : 0, d = a.x, f = a.y;
			return n == null && t.x && o && (n = a.x - t.x), r == null && t.y && s && (r = a.y - t.y), d -= n || 0, f -= r || 0, (!i || c) && (d = o && t.x != null ? t.x : d, f = s && t.y != null ? t.y : f), i = !0, {
				width: l,
				height: u,
				x: d,
				y: f,
				top: f,
				right: d + l,
				bottom: f + u,
				left: d
			};
		}
	};
}
function kf(e) {
	return e != null && e.clientX != null;
}
function Af(e, t = {}) {
	let { enabled: n = !0, axis: r = "both" } = t, i = e.useState("open"), a = e.useState("floatingElement"), o = e.useState("domReferenceElement"), s = e.context.dataRef, c = v.useRef(!1), l = v.useRef(null), [u, d] = v.useState(), [f, p] = v.useState([]), m = H((t) => {
		e.set("positionReference", t);
	}), h = H((t, n, i) => {
		c.current || (!s.current.openEvent || kf(s.current.openEvent)) && e.set("positionReference", Of(i ?? o, {
			x: t,
			y: n,
			axis: r,
			dataRef: s,
			pointerType: u
		}));
	}), g = H((e) => {
		i ? l.current || (h(e.clientX, e.clientY, e.currentTarget), p([])) : h(e.clientX, e.clientY, e.currentTarget);
	}), _ = Vl(u) ? a : i;
	v.useEffect(() => {
		if (!n) {
			m(o);
			return;
		}
		if (!_) return;
		function e() {
			l.current?.(), l.current = null;
		}
		let t = Gr(a);
		function r(t) {
			let n = il(t);
			Z(a, n) ? e() : h(t.clientX, t.clientY);
		}
		return !s.current.openEvent || kf(s.current.openEvent) ? l.current = $(t, "mousemove", r) : m(o), e;
	}, [
		_,
		n,
		a,
		s,
		o,
		e,
		h,
		m,
		f
	]), v.useEffect(() => () => {
		e.set("positionReference", null);
	}, [e]), v.useEffect(() => {
		n && !a && (c.current = !1);
	}, [n, a]), v.useEffect(() => {
		!n && i && (c.current = !0);
	}, [n, i]);
	let y = v.useMemo(() => {
		function e(e) {
			d(e.pointerType);
		}
		return {
			onPointerDown: e,
			onPointerEnter: e,
			onMouseMove: g,
			onMouseEnter: g
		};
	}, [g]);
	return v.useMemo(() => n ? {
		reference: y,
		trigger: y
	} : {}, [n, y]);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useDismiss.mjs
function jf() {
	return !1;
}
function Mf(e) {
	return {
		escapeKey: typeof e == "boolean" ? e : e?.escapeKey ?? !1,
		outsidePress: typeof e == "boolean" ? e : e?.outsidePress ?? !0
	};
}
function Nf(e, t = {}) {
	let { enabled: n = !0, escapeKey: r = !0, outsidePress: i = !0, outsidePressEvent: a = "sloppy", referencePress: o = jf, bubbles: s, externalTree: c } = t, l = e.useState("open"), u = e.useState("floatingElement"), { dataRef: d, events: f } = e.context, p = mf(c), m = H(typeof i == "function" ? i : () => !1), h = typeof i == "function" ? m : i, g = h !== !1, _ = H(() => a), { escapeKey: y, outsidePress: b } = Mf(s), x = v.useRef(!1), S = v.useRef(!1), C = v.useRef(!1), w = v.useRef(!1), T = v.useRef(!1), E = v.useRef(""), D = v.useRef(null), O = Wu(), k = Wu(), A = Wu(), j = H(() => {
		k.clear(), d.current.insideReactTree = !1;
	}), M = H((e) => {
		let t = d.current.floatingContext?.nodeId;
		return (p ? Fl(p.nodesRef.current, t) : []).some((t) => t.context?.open && !t.context.dataRef.current[e]);
	}), N = H((t) => Ol(t, e.select("floatingElement")) || Ol(t, e.select("domReferenceElement"))), ee = H((t) => {
		o() && e.setOpen(!1, ad(sd, t.nativeEvent));
	}), P = H((t) => {
		if (!l || !n || !r || t.key !== "Escape") return;
		let i = Rl(t) ? t.nativeEvent : t;
		if (T.current || i.isComposing || !y && M("__escapeKeyBubbles")) return;
		let a = ad(pd, i);
		e.setOpen(!1, a), a.isCanceled || t.preventDefault(), !y && !a.isPropagationAllowed && t.stopPropagation();
	}), F = H(() => {
		d.current.insideReactTree = !0, k.start(0, j);
	}), te = H((t) => {
		if (!l || !n || t.button !== 0) return;
		let r = il(t.nativeEvent);
		Z(e.select("floatingElement"), r) && (x.current || (x.current = !0, S.current = !1));
	}), ne = H((e) => {
		l && n && (e.defaultPrevented || e.nativeEvent.defaultPrevented) && x.current && (S.current = !0);
	});
	v.useEffect(() => {
		function e(e) {
			e.open || (w.current = !1);
		}
		return f.on("openchange", e), () => {
			f.off("openchange", e);
		};
	}, [f]), v.useEffect(() => j, [j]), v.useEffect(() => {
		if (!l || !n) return l || (w.current = !1, T.current = !1, E.current = "", D.current = null), j;
		d.current.__escapeKeyBubbles = y, d.current.__outsidePressBubbles = b;
		let t = new Uu(), i = Vi(u);
		function a() {
			A.clear(), T.current = !0;
		}
		function o() {
			T.current = !0, A.start($c ? 5 : 0, () => {
				T.current = !1;
			});
		}
		function s() {
			C.current = !0, t.start(0, () => {
				C.current = !1;
			});
		}
		function c() {
			x.current = !1, S.current = !1;
		}
		function f() {
			let e = E.current, t = e === "pen" || !e ? "mouse" : e, n = _(), r = typeof n == "function" ? n() : n;
			return typeof r == "string" ? r : r[t];
		}
		function m(e) {
			let t = f();
			return t === "intentional" && e.type !== "click" || t === "sloppy" && e.type === "click";
		}
		function v(e) {
			let t = d.current.floatingContext?.nodeId, n = p && Fl(p.nodesRef.current, t).some((t) => Ol(e, t.context?.elements.floating));
			return N(e) || n;
		}
		function k(n) {
			if (m(n)) {
				n.type !== "click" && !N(n) && (t.clear(), C.current = !1), j();
				return;
			}
			if (d.current.insideReactTree) {
				j();
				return;
			}
			let r = il(n), i = `[${zd("inert")}]`, a = Jr(r) ? r.getRootNode() : null, o = Array.from((Xr(a) ? a : Vi(e.select("floatingElement"))).querySelectorAll(i)), s = e.context.triggerElements;
			if (r && (s.hasElement(r) || s.hasMatchingElement((e) => Z(e, r)))) return;
			let c = Jr(r) ? r : null;
			for (; c && !si(c);) {
				let e = ui(c);
				if (si(e) || !Jr(e)) break;
				c = e;
			}
			if (!(o.length && Jr(r) && !kl(r) && !Z(r, e.select("floatingElement")) && o.every((e) => !Z(c, e)))) {
				if (Yr(r) && !("touches" in n)) {
					let e = si(r), t = ci(r), i = /auto|scroll/, a = e || i.test(t.overflowX), o = e || i.test(t.overflowY), s = a && r.clientWidth > 0 && r.scrollWidth > r.clientWidth, c = o && r.clientHeight > 0 && r.scrollHeight > r.clientHeight, l = t.direction === "rtl", u = c && (l ? n.offsetX <= r.offsetWidth - r.clientWidth : n.offsetX > r.clientWidth), d = s && n.offsetY > r.clientHeight;
					if (u || d) return;
				}
				if (!v(n)) {
					if (f() === "intentional") {
						if (n.detail !== 0 && !zl(n) && !w.current) return;
						if (C.current) {
							t.clear(), C.current = !1;
							return;
						}
					}
					typeof h == "function" && !h(n) || M("__outsidePressBubbles") || (e.setOpen(!1, ad(ud, n)), j());
				}
			}
		}
		function ee(t) {
			f() === "sloppy" && t.pointerType !== "touch" && e.select("open") && n && !N(t) && k(t);
		}
		function F(t) {
			if (f() !== "sloppy" || !e.select("open") || !n || N(t)) return;
			let r = t.touches[0];
			r && (D.current = {
				startTime: Date.now(),
				startX: r.clientX,
				startY: r.clientY,
				dismissOnTouchEnd: !1,
				dismissOnMouseDown: !0
			}, O.start(1e3, () => {
				D.current && (D.current.dismissOnTouchEnd = !1, D.current.dismissOnMouseDown = !1);
			}));
		}
		function te(e, t) {
			let n = il(e);
			if (!n) return;
			let r = $(n, e.type, () => {
				t(e), r();
			});
		}
		function ne(e) {
			E.current = "touch", te(e, F);
		}
		function re(e) {
			O.clear(), e.type === "pointerdown" && (e.button === 0 && (w.current = !0), E.current = e.pointerType), (e.type !== "mousedown" || !D.current || D.current.dismissOnMouseDown) && te(e, (e) => {
				e.type === "pointerdown" ? ee(e) : k(e);
			});
		}
		function ie(e) {
			if (e.type === "pointercancel" && (w.current = !1), !x.current) return;
			let n = S.current;
			c(), f() === "intentional" && (e.type === "pointercancel" ? n && s() : v(e) || (n ? s() : (typeof h != "function" || h(e)) && (t.clear(), C.current = !0, j())));
		}
		function ae(e) {
			if (f() !== "sloppy" || !D.current || N(e)) return;
			let t = e.touches[0];
			if (!t) return;
			let n = Math.abs(t.clientX - D.current.startX), r = Math.abs(t.clientY - D.current.startY), i = Math.sqrt(n * n + r * r);
			i > 5 && (D.current.dismissOnTouchEnd = !0), i > 10 && (k(e), O.clear(), D.current = null);
		}
		function oe(e) {
			te(e, ae);
		}
		function se(e) {
			f() === "sloppy" && D.current && !N(e) && (D.current.dismissOnTouchEnd && k(e), O.clear(), D.current = null);
		}
		function ce(e) {
			te(e, se);
		}
		let le = Md(r && Md($(i, "keydown", P), $(i, "compositionstart", a), $(i, "compositionend", o)), g && Md($(i, "click", re, !0), $(i, "pointerdown", re, !0), $(i, "pointerup", ie, !0), $(i, "pointercancel", ie, !0), $(i, "mousedown", re, !0), $(i, "mouseup", ie, !0), $(i, "touchstart", ne, {
			capture: !0,
			passive: !0
		}), $(i, "touchmove", oe, {
			capture: !0,
			passive: !0
		}), $(i, "touchend", ce, {
			capture: !0,
			passive: !0
		})));
		return () => {
			le(), t.clear(), c(), C.current = !1;
		};
	}, [
		d,
		u,
		r,
		g,
		h,
		l,
		n,
		y,
		b,
		P,
		j,
		_,
		M,
		N,
		p,
		e,
		O,
		A
	]);
	let re = v.useMemo(() => ({
		onKeyDown: P,
		onPointerDown: ee,
		onClick: ee
	}), [P, ee]), ie = v.useMemo(() => ({
		onKeyDown: P,
		onPointerDown: ne,
		onMouseDown: ne,
		onClickCapture: F,
		onMouseDownCapture(e) {
			F(), te(e);
		},
		onPointerDownCapture(e) {
			F(), te(e);
		},
		onMouseUpCapture: F,
		onTouchEndCapture: F,
		onTouchMoveCapture: F
	}), [
		P,
		F,
		te,
		ne
	]);
	return v.useMemo(() => n ? {
		reference: re,
		floating: ie,
		trigger: re
	} : {}, [
		n,
		re,
		ie
	]);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useSyncedFloatingRootContext.mjs
function Pf(e) {
	let { popupStore: t, treatPopupAsFloatingElement: n = !1, floatingRootContext: r, floatingId: i, nested: a, onOpenChange: o } = e, s = t.useState("open"), c = t.useState("activeTriggerElement"), l = t.useState(n ? "popupElement" : "positionerElement"), u = o;
	return t.useSyncedValue("floatingId", i), U(() => {
		let e = {
			open: s,
			floatingId: i,
			referenceElement: c,
			floatingElement: l
		};
		Jr(c) && (e.domReferenceElement = c), r.state.positionReference === r.state.referenceElement && (e.positionReference = c), r.update(e);
	}, [
		s,
		i,
		c,
		l,
		r
	]), r.context.onOpenChange = u, r.context.nested = a, r;
}
// node_modules/@base-ui/react/internals/useUnmountAfterClose.mjs
function Ff(e) {
	let { open: t, ref: n, preventUnmountOnClose: r, setPreventUnmountOnClose: i, onUnmount: a, animateInitialOpen: o } = e, s = H(i), { mounted: c, setMounted: l, transitionStatus: u } = td(t, !1, !1, o), d = !t && r;
	U(() => {
		t && s(!1);
	}, [t, s]);
	let f = v.useRef(c), p = v.useRef(!1), m = Ac(), h = () => {
		f.current = !1, l(!1), a();
	};
	U(() => {
		f.current = c, p.current && (p.current = !1, !t && c && h());
	});
	let g = H(() => {
		f.current && (t ? (p.current = !0, m()) : h());
	});
	return ed({
		enabled: c && !t && !d,
		open: t,
		ref: n,
		onComplete() {
			t || g();
		}
	}), {
		mounted: c,
		transitionStatus: u,
		preventUnmountingOnClose: d,
		forceUnmount: g
	};
}
// node_modules/@base-ui/react/utils/popups/popupStoreUtils.mjs
var If = {
	tabIndex: -1,
	[al]: ""
};
function Lf(e) {
	return (t) => t !== "touch" || e.current;
}
function Rf(e, t = !1) {
	let n = Pc(), r = pf() != null, i = gi(() => e(n, r)).current;
	return Pf({
		popupStore: i,
		treatPopupAsFloatingElement: t,
		floatingRootContext: i.state.floatingRootContext,
		floatingId: n,
		nested: r,
		onOpenChange: i.setOpen
	}), i;
}
function zf({ handle: e, store: t }) {
	return U(() => e.attachStore(t), [e, t]), null;
}
function Bf(e) {
	let t = e.context.triggerElements.size;
	e.select("open") && e.state.triggerCount !== t && e.set("triggerCount", t);
}
function Vf(e, t) {
	let n = v.useRef(null);
	return H((r) => {
		let i = n.current;
		if (i !== null) {
			if (i.element === r && i.store === t && i.id === e) return;
			n.current = null;
			let a = i.store;
			a.context.triggerElements.getById(i.id) === i.element && (a.context.triggerElements.delete(i.id), Bf(a));
		}
		r !== null && e !== void 0 && (n.current = {
			store: t,
			id: e,
			element: r
		}, t.context.triggerElements.add(e, r), Bf(t));
	});
}
function Hf(e, t, n, r = !1) {
	let i = e.preventUnmountingOnClose;
	t ? i = !1 : r && (i = !0);
	let a = n?.id ?? null, o = e.activeTriggerId, s = e.activeTriggerElement;
	return (a || t) && (o = a, s = n ?? null), {
		open: t,
		preventUnmountingOnClose: i,
		activeTriggerId: o,
		activeTriggerElement: s,
		openedWithoutTrigger: t ? n == null : e.openedWithoutTrigger
	};
}
function Uf(e) {
	let t = !1;
	return e.preventUnmountOnClose = () => {
		t = !0;
	}, () => t;
}
function Wf(e, t, n, r = {}) {
	let i = n.reason, a = i === cd, o = t && i === "trigger-focus", s = !t && (i === "trigger-press" || i === "escape-key"), c = Uf(n);
	if (e.context.onOpenChange?.(t, n), n.isCanceled) return;
	r.onBeforeDispatch?.(), e.state.floatingRootContext.dispatchOpenChange(t, n);
	let l = () => {
		let i = Hf(e.state, t, n.trigger, c()), l = {
			...r.extraState,
			...i
		};
		o ? l.instantType = "focus" : s ? l.instantType = "dismiss" : a && (l.instantType = void 0), e.update(l);
	};
	a ? Q.flushSync(l) : l();
}
function Gf(e, t, n, r) {
	let i = n.useState("isMountedByTrigger", e), a = Vf(e, n), o = H((t) => {
		let i = n.select("open"), a = n.select("activeTriggerId");
		if (a === e) {
			let e = {
				activeTriggerElement: t,
				...i ? r : null
			};
			n.update(e);
		} else if (a == null && i && !n.state.openedWithoutTrigger) {
			let i = {
				activeTriggerId: e ?? null,
				activeTriggerElement: t,
				...r
			};
			n.update(i);
		}
	}), s = H((e) => {
		a(e), e && o(e);
	});
	return U(() => (s(t.current), () => s(null)), [
		s,
		t,
		n,
		e
	]), U(() => {
		if (i) {
			let e = {
				activeTriggerElement: t.current,
				...r
			};
			n.update(e);
		}
	}, [
		i,
		n,
		t,
		...Object.values(r)
	]), {
		registerTrigger: s,
		isMountedByThisTrigger: i
	};
}
function Kf(e, t = {}) {
	let { closeOnActiveTriggerUnmount: n = !1 } = t, r = v.useRef(null), i = e.useState("open");
	U(() => {
		if (!i) {
			r.current = null, e.state.triggerCount !== 0 && e.set("triggerCount", 0), e.state.openedWithoutTrigger && e.set("openedWithoutTrigger", !1);
			return;
		}
		let t = e.context.triggerElements.size, a = {};
		e.state.triggerCount !== t && (a.triggerCount = t);
		let o = e.select("activeTriggerId"), s = null;
		if (o) {
			let t = e.context.triggerElements.getById(o);
			if (t) r.current = o, t !== e.state.activeTriggerElement && (a.activeTriggerElement = t);
			else {
				for (let [t, n] of e.context.triggerElements.entries()) if (n === e.state.activeTriggerElement) {
					a.activeTriggerId = t, a.activeTriggerElement = n, r.current = t;
					break;
				}
				a.activeTriggerId === void 0 && (r.current === o ? s = o : r.current = null);
			}
		} else r.current = null;
		if (!s && !o && !e.state.openedWithoutTrigger && t === 1) {
			let t = e.context.triggerElements.entries().next();
			if (!t.done) {
				let [e, n] = t.value;
				a.activeTriggerId = e, a.activeTriggerElement = n, r.current = e;
			}
		}
		(a.triggerCount !== void 0 || a.activeTriggerId !== void 0 || a.activeTriggerElement !== void 0) && e.update(a), s && n && queueMicrotask(() => {
			if (e.select("open") && e.select("activeTriggerId") === s && !e.context.triggerElements.getById(s)) {
				let t = ad(od);
				e.setOpen(!1, t), t.isCanceled || e.update({
					activeTriggerId: null,
					activeTriggerElement: null
				});
			}
		});
	}, [
		i,
		e,
		e.useState("triggerCount"),
		e.useState("activeTriggerId"),
		e.useState("activeTriggerElement"),
		n
	]);
}
function qf(e, t, n, r) {
	let { mounted: i, transitionStatus: a, forceUnmount: o } = Ff({
		open: e,
		ref: t.context.popupRef,
		preventUnmountOnClose: t.useState("preventUnmountingOnClose"),
		setPreventUnmountOnClose: (e) => t.set("preventUnmountingOnClose", e),
		animateInitialOpen: r,
		onUnmount() {
			t.update({
				activeTriggerId: null,
				activeTriggerElement: null,
				mounted: !1,
				preventUnmountingOnClose: !1
			}), n?.(), t.context.onOpenChangeComplete?.(!1);
		}
	});
	return gi(() => (t.set("mounted", i), null)), t.useSyncedValues({
		mounted: i,
		transitionStatus: a
	}), {
		forceUnmount: o,
		transitionStatus: a
	};
}
function Jf(e, t) {
	e.useSyncedValues(t), U(() => () => {
		e.update({
			activeTriggerProps: na,
			inactiveTriggerProps: na,
			popupProps: na
		});
	}, [e]);
}
function Yf(e, t) {
	U(() => {
		!t && e.state.openMethod !== null && e.set("openMethod", null);
	}, [t, e]), U(() => () => {
		e.state.openMethod !== null && e.set("openMethod", null);
	}, [e]);
}
// node_modules/@base-ui/react/utils/popups/popupTriggerMap.mjs
var Xf = class {
	idMap = new Map();
	add(e, t) {
		this.idMap.set(e, t);
	}
	delete(e) {
		this.idMap.delete(e);
	}
	hasElement(e) {
		for (let t of this.idMap.values()) if (t === e) return !0;
		return !1;
	}
	hasMatchingElement(e) {
		for (let t of this.idMap.values()) if (e(t)) return !0;
		return !1;
	}
	getById(e) {
		return this.idMap.get(e);
	}
	entries() {
		return this.idMap.entries();
	}
	elements() {
		return this.idMap.values();
	}
	get size() {
		return this.idMap.size;
	}
}, Zf = o(((e) => {
	var t = d();
	function n(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}
	var r = typeof Object.is == "function" ? Object.is : n, i = t.useState, a = t.useEffect, o = t.useLayoutEffect, s = t.useDebugValue;
	function c(e, t) {
		var n = t(), r = i({ inst: {
			value: n,
			getSnapshot: t
		} }), c = r[0].inst, u = r[1];
		return o(function() {
			c.value = n, c.getSnapshot = t, l(c) && u({ inst: c });
		}, [
			e,
			n,
			t
		]), a(function() {
			return l(c) && u({ inst: c }), e(function() {
				l(c) && u({ inst: c });
			});
		}, [e]), s(n), n;
	}
	function l(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !r(e, n);
		} catch {
			return !0;
		}
	}
	function u(e, t) {
		return t();
	}
	var f = typeof window > "u" || window.document === void 0 || window.document.createElement === void 0 ? u : c;
	e.useSyncExternalStore = t.useSyncExternalStore === void 0 ? f : t.useSyncExternalStore;
})), Qf = o(((e, t) => {
	t.exports = Zf();
})), $f = o(((e) => {
	var t = d(), n = Qf();
	function r(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}
	var i = typeof Object.is == "function" ? Object.is : r, a = n.useSyncExternalStore, o = t.useRef, s = t.useEffect, c = t.useMemo, l = t.useDebugValue;
	e.useSyncExternalStoreWithSelector = function(e, t, n, r, u) {
		var d = o(null);
		if (d.current === null) {
			var f = {
				hasValue: !1,
				value: null
			};
			d.current = f;
		} else f = d.current;
		d = c(function() {
			function e(e) {
				if (!a) {
					if (a = !0, o = e, e = r(e), u !== void 0 && f.hasValue) {
						var t = f.value;
						if (u(t, e)) return s = t;
					}
					return s = e;
				}
				if (t = s, i(o, e)) return t;
				var n = r(e);
				return u !== void 0 && u(t, n) ? (o = e, t) : (o = e, s = n);
			}
			var a = !1, o, s, c = n === void 0 ? null : n;
			return [function() {
				return e(t());
			}, c === null ? void 0 : function() {
				return e(c());
			}];
		}, [
			t,
			n,
			r,
			u
		]);
		var p = a(e, d[0], d[1]);
		return s(function() {
			f.hasValue = !0, f.value = p;
		}, [p]), l(p), p;
	};
})), ep = o(((e, t) => {
	t.exports = $f();
})), tp = [], np = void 0;
function rp() {
	return np;
}
function ip(e) {
	tp.push(e);
}
function ap(e) {
	let t = (t, n) => {
		let r = gi(sp).current, i;
		try {
			np = r;
			for (let e of tp) e.before(r);
			i = e(t, n);
			for (let e of tp) e.after(r);
			r.didInitialize = !0;
		} finally {
			np = void 0;
		}
		return i;
	};
	return t.displayName = e.displayName || e.name, t;
}
function op(e) {
	return v.forwardRef(ap(e));
}
function sp() {
	return { didInitialize: !1 };
}
// node_modules/@base-ui/utils/store/useStore.mjs
var cp = Qf(), lp = ep(), up = $i(19) ? pp : mp;
function dp(e, t, n, r, i) {
	return up(e, t, n, r, i);
}
function fp(e, t, n, r, i) {
	let a = v.useCallback(() => t(e.getSnapshot(), n, r, i), [
		e,
		t,
		n,
		r,
		i
	]);
	return (0, cp.useSyncExternalStore)(e.subscribe, a, a);
}
ip({
	before(e) {
		e.syncIndex = 0, e.didInitialize || (e.syncTick = 1, e.syncHooks = [], e.didChangeStore = !0, e.getSnapshot = () => {
			let t = !1;
			for (let n = 0; n < e.syncHooks.length; n += 1) {
				let r = e.syncHooks[n], i = r.selector(r.store.state, r.a1, r.a2, r.a3);
				Object.is(r.value, i) || (t = !0, r.value = i);
			}
			return t && (e.syncTick += 1), e.syncTick;
		});
	},
	after(e) {
		e.syncHooks.length > 0 && (e.didChangeStore && (e.didChangeStore = !1, e.subscribe = (t) => {
			let n = new Set();
			for (let t of e.syncHooks) n.add(t.store);
			let r = [];
			for (let e of n) r.push(e.subscribe(t));
			return () => {
				for (let e of r) e();
			};
		}), (0, cp.useSyncExternalStore)(e.subscribe, e.getSnapshot, e.getSnapshot));
	}
});
function pp(e, t, n, r, i) {
	let a = rp();
	if (!a) return fp(e, t, n, r, i);
	let o = a.syncIndex;
	a.syncIndex += 1;
	let s;
	return a.didInitialize ? (s = a.syncHooks[o], s.store === e && s.selector === t && Object.is(s.a1, n) && Object.is(s.a2, r) && Object.is(s.a3, i) || (s.store !== e && (a.didChangeStore = !0), s.store = e, s.selector = t, s.a1 = n, s.a2 = r, s.a3 = i, s.value = t(e.getSnapshot(), n, r, i))) : (s = {
		store: e,
		selector: t,
		a1: n,
		a2: r,
		a3: i,
		value: t(e.getSnapshot(), n, r, i)
	}, a.syncHooks.push(s)), s.value;
}
function mp(e, t, n, r, i) {
	return (0, lp.useSyncExternalStoreWithSelector)(e.subscribe, e.getSnapshot, e.getSnapshot, (e) => t(e, n, r, i));
}
// node_modules/@base-ui/utils/store/Store.mjs
var hp = class {
	static create(e) {
		return new this(e);
	}
	constructor(e) {
		this.state = e, this.listeners = new Set(), this.updateTick = 0;
	}
	subscribe = (e) => (this.listeners.add(e), () => {
		this.listeners.delete(e);
	});
	getSnapshot = () => this.state;
	setState(e) {
		if (this.state === e) return;
		this.state = e, this.updateTick += 1;
		let t = this.updateTick;
		for (let n of this.listeners) {
			if (t !== this.updateTick) return;
			n(e);
		}
	}
	update(e) {
		for (let t in e) if (!Object.is(this.state[t], e[t])) {
			this.setState({
				...this.state,
				...e
			});
			return;
		}
	}
	set(e, t) {
		Object.is(this.state[e], t) || this.setState({
			...this.state,
			[e]: t
		});
	}
	notifyAll() {
		let e = { ...this.state };
		this.setState(e);
	}
	use(e, t, n, r) {
		return dp(this, e, t, n, r);
	}
}, gp = class extends hp {
	constructor(e, t = {}, n) {
		super(e), this.context = t, this.selectors = n;
	}
	useSyncedValue(e, t) {
		v.useDebugValue(e);
		let n = this;
		U(() => {
			n.state[e] !== t && n.set(e, t);
		}, [
			n,
			e,
			t
		]);
	}
	useSyncedValueWithCleanup(e, t) {
		let n = this;
		U(() => (n.state[e] !== t && n.set(e, t), () => {
			n.set(e, void 0);
		}), [
			n,
			e,
			t
		]);
	}
	useSyncedValues(e) {
		let t = this;
		U(() => {
			t.update(e);
		}, [t, ...Object.values(e)]);
	}
	useControlledProp(e, t) {
		v.useDebugValue(e);
		let n = this, r = t !== void 0;
		U(() => {
			r && !Object.is(n.state[e], t) && n.setState({
				...n.state,
				[e]: t
			});
		}, [
			n,
			e,
			t,
			r
		]);
	}
	select(e, t, n, r) {
		return (0, this.selectors[e])(this.state, t, n, r);
	}
	useState(e, t, n, r) {
		return v.useDebugValue(e), dp(this, this.selectors[e], t, n, r);
	}
	useContextCallback(e, t) {
		v.useDebugValue(e);
		let n = H(t ?? W);
		this.context[e] = n;
	}
	useStateSetter(e) {
		let t = v.useRef(void 0);
		return t.current === void 0 && (t.current = (t) => {
			this.set(e, t);
		}), t.current;
	}
	observe(e, t) {
		let n;
		n = typeof e == "function" ? e : this.selectors[e];
		let r = n(this.state);
		return t(r, r, this), this.subscribe((e) => {
			let i = n(e);
			if (!Object.is(r, i)) {
				let e = r;
				r = i, t(i, e, this);
			}
		});
	}
}, _p = {
	open: (e) => e.open,
	transitionStatus: (e) => e.transitionStatus,
	domReferenceElement: (e) => e.domReferenceElement,
	referenceElement: (e) => e.positionReference ?? e.referenceElement,
	floatingElement: (e) => e.floatingElement,
	floatingId: (e) => e.floatingId
}, vp = class extends gp {
	constructor(e) {
		let { syncOnly: t, nested: n, onOpenChange: r, triggerElements: i, ...a } = e;
		super({
			...a,
			positionReference: a.referenceElement,
			domReferenceElement: a.referenceElement
		}, {
			onOpenChange: r,
			dataRef: { current: {} },
			events: lf(),
			nested: n,
			triggerElements: i
		}, _p), this.syncOnly = t;
	}
	syncOpenEvent = (e, t) => {
		(!e || !this.state.open || t != null && Hl(t)) && (this.context.dataRef.current.openEvent = e ? t : void 0);
	};
	dispatchOpenChange = (e, t) => {
		this.syncOpenEvent(e, t.event);
		let n = {
			open: e,
			reason: t.reason,
			nativeEvent: t.event,
			nested: this.context.nested,
			triggerElement: t.trigger
		};
		this.context.events.emit("openchange", n);
	};
	setOpen = (e, t) => {
		this.syncOnly || this.dispatchOpenChange(e, t), this.context.onOpenChange?.(e, t);
	};
};
// node_modules/@base-ui/react/utils/popups/store.mjs
function yp(e, t, n = !1) {
	return {
		open: !1,
		openProp: void 0,
		mounted: !1,
		transitionStatus: void 0,
		floatingRootContext: new vp({
			open: !1,
			transitionStatus: void 0,
			floatingElement: null,
			referenceElement: null,
			triggerElements: e,
			floatingId: t,
			syncOnly: !0,
			nested: n,
			onOpenChange: void 0
		}),
		floatingId: t,
		triggerCount: 0,
		preventUnmountingOnClose: !1,
		payload: void 0,
		activeTriggerId: null,
		activeTriggerElement: null,
		openedWithoutTrigger: !1,
		triggerIdProp: void 0,
		popupElement: null,
		positionerElement: null,
		activeTriggerProps: na,
		inactiveTriggerProps: na,
		popupProps: na
	};
}
var bp = (e) => e.triggerIdProp ?? e.activeTriggerId, xp = (e) => e.openProp ?? e.open, Sp = (e) => (e.popupElement?.id ?? e.floatingId) || void 0;
function Cp(e, t) {
	return t !== void 0 && xp(e) && bp(e) === t;
}
function wp(e, t) {
	return Cp(e, t) ? !0 : t !== void 0 && xp(e) && bp(e) == null && !e.openedWithoutTrigger && e.triggerCount === 1;
}
var Tp = {
	open: xp,
	mounted: (e) => e.mounted,
	transitionStatus: (e) => xp(e) && !e.mounted ? "starting" : e.transitionStatus,
	floatingRootContext: (e) => e.floatingRootContext,
	triggerCount: (e) => e.triggerCount,
	preventUnmountingOnClose: (e) => e.preventUnmountingOnClose,
	payload: (e) => e.payload,
	activeTriggerId: bp,
	activeTriggerElement: (e) => e.mounted ? e.activeTriggerElement : null,
	popupId: Sp,
	isTriggerActive: (e, t) => t !== void 0 && bp(e) === t,
	isOpenedByTrigger: (e, t) => Cp(e, t),
	isMountedByTrigger: (e, t) => t !== void 0 && bp(e) === t && e.mounted,
	triggerProps: (e, t) => t ? e.activeTriggerProps : e.inactiveTriggerProps,
	triggerPopupId: (e, t) => wp(e, t) ? Sp(e) : void 0,
	popupProps: (e) => e.popupProps,
	popupElement: (e) => e.popupElement,
	positionerElement: (e) => e.positionerElement
};
// node_modules/@base-ui/react/utils/popups/usePopupHandleStore.mjs
function Ep(e) {
	let t = v.useCallback((t) => e === void 0 ? W : e.subscribeStore(t), [e]), n = v.useCallback(() => e === void 0 ? void 0 : e.store, [e]);
	return (0, cp.useSyncExternalStore)(t, n, () => e?.serverStore);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useFocus.mjs
var Dp = Zc && $c;
function Op(e, t = {}) {
	let { enabled: n = !0, delay: r } = t, { events: i, dataRef: a } = e.context, o = v.useRef(!1), s = v.useRef(null), c = v.useRef(!0), l = Wu();
	v.useEffect(() => {
		let t = e.select("domReferenceElement");
		if (!n) return;
		let r = Gr(t);
		function i() {
			let t = e.select("domReferenceElement");
			!e.select("open") && Yr(t) && t === nl(Vi(t)) && (o.current = !0, s.current = t);
		}
		function a() {
			c.current = !0;
		}
		function l() {
			c.current = !1;
		}
		return Md($(r, "blur", i), Dp && $(r, "keydown", a, !0), Dp && $(r, "pointerdown", l, !0));
	}, [e, n]), v.useEffect(() => {
		if (!n) return;
		function t(t) {
			if (t.reason === "trigger-press" || t.reason === "escape-key") {
				let t = e.select("domReferenceElement");
				Jr(t) && (s.current = t, o.current = !0);
			}
		}
		return i.on("openchange", t), () => {
			i.off("openchange", t);
		};
	}, [
		i,
		n,
		e
	]);
	let u = v.useMemo(() => {
		function t() {
			o.current = !1, s.current = null;
		}
		return {
			onMouseLeave() {
				t();
			},
			onFocus(n) {
				let i = n.currentTarget;
				if (o.current) {
					if (s.current === i) return;
					t();
				}
				let a = il(n.nativeEvent);
				if (Jr(a)) {
					if (Dp && !n.relatedTarget) {
						if (!c.current && !Al(a)) return;
					} else if (!Nl(a)) return;
				}
				let u = Dl(n.relatedTarget, e.context.triggerElements), { nativeEvent: d, currentTarget: f } = n;
				e.select("open") && u || !r ? e.setOpen(!0, ad(ld, d, f)) : l.start(r, () => {
					o.current || e.setOpen(!0, ad(ld, d, f));
				});
			},
			onBlur(n) {
				t();
				let r = n.relatedTarget, i = n.nativeEvent, o = Jr(r) && r.hasAttribute(zd("focus-guard")) && r.getAttribute("data-type") === "outside";
				l.start(0, () => {
					let t = e.select("domReferenceElement"), n = nl(Vi(t));
					!r && n === t || Z(a.current.floatingContext?.refs.floating.current, n) || Z(t, n) || o || Dl(r ?? n, e.context.triggerElements) || e.setOpen(!1, ad(ld, i));
				});
			}
		};
	}, [
		a,
		r,
		e,
		l
	]);
	return v.useMemo(() => n ? {
		reference: u,
		trigger: u
	} : {}, [n, u]);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useHoverInteractionSharedState.mjs
var kp = class e {
	pointerType = void 0;
	interactedInside = !1;
	handler = void 0;
	blockMouseMove = !0;
	performedPointerEventsMutation = !1;
	pointerEventsScopeElement = null;
	pointerEventsReferenceElement = null;
	pointerEventsFloatingElement = null;
	restTimeoutPending = !1;
	openChangeTimeout = new Uu();
	restTimeout = new Uu();
	handleCloseOptions = void 0;
	static create() {
		return new e();
	}
	dispose = () => {
		this.openChangeTimeout.clear(), this.restTimeout.clear();
	};
	disposeEffect = () => this.dispose;
}, Ap = new WeakMap();
function jp(e) {
	if (!e.performedPointerEventsMutation) return;
	let t = e.pointerEventsScopeElement;
	t && Ap.get(t) === e && (e.pointerEventsScopeElement?.style.removeProperty("pointer-events"), e.pointerEventsReferenceElement?.style.removeProperty("pointer-events"), e.pointerEventsFloatingElement?.style.removeProperty("pointer-events"), Ap.delete(t)), e.performedPointerEventsMutation = !1, e.pointerEventsScopeElement = null, e.pointerEventsReferenceElement = null, e.pointerEventsFloatingElement = null;
}
function Mp(e, t) {
	let { scopeElement: n, referenceElement: r, floatingElement: i } = t, a = Ap.get(n);
	a && a !== e && jp(a), jp(e), e.performedPointerEventsMutation = !0, e.pointerEventsScopeElement = n, e.pointerEventsReferenceElement = r, e.pointerEventsFloatingElement = i, Ap.set(n, e), n.style.pointerEvents = "none", r.style.pointerEvents = "auto", i.style.pointerEvents = "auto";
}
function Np(e) {
	let t = e.context.dataRef.current, n = gi(() => t.hoverInteractionState ?? kp.create()).current;
	return t.hoverInteractionState ||= n, Vu(t.hoverInteractionState.disposeEffect), t.hoverInteractionState;
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useHoverFloatingInteraction.mjs
function Pp(e, t = {}) {
	let { enabled: n = !0, closeDelay: r = 0, nodeId: i } = t, a = e.useState("open"), o = e.useState("floatingElement"), s = e.useState("domReferenceElement"), { dataRef: c } = e.context, l = mf(), u = pf(), d = Np(e), f = Wu(), p = H(() => Dd(c.current.openEvent?.type, d.interactedInside)), m = H(() => Od(c.current.openEvent?.type)), h = H(() => {
		jp(d);
	});
	U(() => {
		a || (d.pointerType = void 0, d.restTimeoutPending = !1, d.interactedInside = !1, h());
	}, [
		a,
		d,
		h
	]), v.useEffect(() => h, [h]), U(() => {
		if (n && a && d.handleCloseOptions?.blockPointerEvents && m() && Jr(s) && o) {
			let e = s, t = o, n = Vi(o), r = l?.nodesRef.current.find((e) => e.id === u)?.context?.elements.floating;
			r && (r.style.pointerEvents = "");
			let i = d.pointerEventsScopeElement === t ? null : d.pointerEventsScopeElement, a = r === t ? null : r, c = d.handleCloseOptions?.getScope?.() ?? i ?? a ?? rl(e, "[data-rootownerid]") ?? n.body;
			return Mp(d, {
				scopeElement: c,
				referenceElement: e,
				floatingElement: t
			}), () => {
				h();
			};
		}
	}, [
		n,
		a,
		s,
		o,
		d,
		m,
		l,
		u,
		h
	]), v.useEffect(() => {
		if (!n) return;
		function t() {
			return !!(l && u && Fl(l.nodesRef.current, u).length > 0);
		}
		function a(t) {
			let n = Td(r, "close", d.pointerType), i = () => {
				e.setOpen(!1, ad(cd, t)), l?.events.emit("floating.closed", t);
			};
			n ? d.openChangeTimeout.start(n, i) : (d.openChangeTimeout.clear(), i());
		}
		function s(e) {
			let t = il(e);
			jl(t) ? d.interactedInside = rl(t, "[aria-haspopup]") != null : d.interactedInside = !1;
		}
		function g() {
			d.openChangeTimeout.clear(), f.clear(), l?.events.off("floating.closed", v), h();
		}
		function _(n) {
			if (t() && l) {
				l.events.on("floating.closed", v);
				return;
			}
			if (Dl(n.relatedTarget, e.context.triggerElements)) return;
			let r = c.current.floatingContext?.nodeId ?? i, o = n.relatedTarget;
			l && r && Jr(o) && Fl(l.nodesRef.current, r, !1).some((e) => Z(e.context?.elements.floating, o)) || (d.handler ? d.handler(n) : (h(), m() && !p() && a(n)));
		}
		function v(n) {
			l && u && !t() && f.start(0, () => {
				l.events.off("floating.closed", v), e.setOpen(!1, ad(cd, n)), l.events.emit("floating.closed", n);
			});
		}
		let y = o;
		return Md(y && $(y, "mouseenter", g), y && $(y, "mouseleave", _), y && $(y, "pointerdown", s, !0), () => {
			l?.events.off("floating.closed", v);
		});
	}, [
		n,
		o,
		e,
		c,
		r,
		i,
		m,
		p,
		h,
		d,
		l,
		u,
		f
	]);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useHoverReferenceInteraction.mjs
var Fp = { current: null };
function Ip(e, t = {}) {
	let { enabled: n = !0, delay: r = 0, handleClose: i = null, mouseOnly: a = !1, restMs: o = 0, move: s = !0, triggerElementRef: c = Fp, externalTree: l, isActiveTrigger: u = !0, getHandleCloseContext: d, isClosing: f, shouldOpen: p, guardStaleOpen: m = !1 } = t, { dataRef: h, events: g } = e.context, _ = mf(l), y = Np(e), b = v.useRef(!1), x = Nd(i), S = Nd(r), C = Nd(o), w = Nd(n), T = Nd(p), E = Nd(f), D = H(() => Dd(h.current.openEvent?.type, y.interactedInside)), O = H(() => T.current?.() !== !1), k = H((t, n, r) => {
		let i = e.context.triggerElements;
		if (i.hasElement(n)) return !t || !Z(t, n);
		if (!Jr(r)) return !1;
		let a = r;
		return i.hasMatchingElement((e) => Z(e, a)) && (!t || !Z(t, a));
	}), A = H(() => {
		y.handler &&= (Vi(e.select("domReferenceElement")).removeEventListener("mousemove", y.handler), void 0);
	}), j = H(() => {
		jp(y);
	});
	return u && (y.handleCloseOptions = i?.__options), v.useEffect(() => A, [A]), v.useEffect(() => {
		if (!n) return;
		function e(e) {
			e.open ? b.current = !1 : (b.current = e.reason === cd, A(), y.openChangeTimeout.clear(), y.restTimeout.clear(), y.blockMouseMove = !0, y.restTimeoutPending = !1);
		}
		return g.on("openchange", e), () => {
			g.off("openchange", e);
		};
	}, [
		n,
		g,
		y,
		A
	]), v.useEffect(() => {
		if (!n) return;
		function t(t, n = !0) {
			let r = Td(S.current, "close", y.pointerType);
			r ? y.openChangeTimeout.start(r, () => {
				e.setOpen(!1, ad(cd, t)), _?.events.emit("floating.closed", t);
			}) : n && (y.openChangeTimeout.clear(), e.setOpen(!1, ad(cd, t)), _?.events.emit("floating.closed", t));
		}
		let r = c.current ?? (u ? e.select("domReferenceElement") : null);
		if (!Jr(r)) return;
		function i(t) {
			if (y.openChangeTimeout.clear(), y.blockMouseMove = !1, a && !Vl(y.pointerType)) return;
			let n = Ed(C.current), r = Td(S.current, "open", y.pointerType), i = il(t), o = t.currentTarget ?? null, s = e.select("domReferenceElement"), c = o;
			if (Jr(i) && !e.context.triggerElements.hasElement(i)) {
				for (let t of e.context.triggerElements.elements()) if (Z(t, i)) {
					c = t;
					break;
				}
			}
			Jr(o) && Jr(s) && !e.context.triggerElements.hasElement(o) && Z(o, s) && (c = s);
			let l = c != null && k(s, c, i), u = e.select("open"), d = E.current?.() ?? e.select("transitionStatus") === "ending", f = !u && d && b.current, p = !l && Jr(c) && Jr(s) && Z(s, c) && f, m = n > 0 && !r, h = l && (u || f) || p, g = !u || l;
			h ? O() && e.setOpen(!0, ad(cd, t, c)) : m || (r ? y.openChangeTimeout.start(r, () => {
				g && O() && e.setOpen(!0, ad(cd, t, c));
			}) : g && O() && e.setOpen(!0, ad(cd, t, c)));
		}
		function o(n) {
			if (D()) {
				j();
				return;
			}
			A();
			let r = Vi(e.select("domReferenceElement"));
			y.restTimeout.clear(), y.restTimeoutPending = !1;
			let i = h.current.floatingContext ?? d?.();
			if (!Dl(n.relatedTarget, e.context.triggerElements)) {
				if (x.current && i) {
					e.select("open") || y.openChangeTimeout.clear();
					let a = c.current;
					y.handler = x.current({
						...i,
						tree: _,
						x: n.clientX,
						y: n.clientY,
						onClose() {
							j(), A(), w.current && !D() && a === e.select("domReferenceElement") && t(n, !0);
						}
					}), r.addEventListener("mousemove", y.handler), y.handler(n);
				} else y.pointerType === "touch" && Z(e.select("floatingElement"), n.relatedTarget) || t(n);
			}
		}
		function l(e) {
			Z(r, e.relatedTarget) || (y.openChangeTimeout.clear(), y.restTimeout.clear(), y.restTimeoutPending = !1);
		}
		let f = m ? $(r, "mouseout", l) : void 0;
		return s ? Md($(r, "mousemove", i, { once: !0 }), $(r, "mouseenter", i), $(r, "mouseleave", o), f) : Md($(r, "mouseenter", i), $(r, "mouseleave", o), f);
	}, [
		A,
		j,
		h,
		S,
		e,
		n,
		x,
		y,
		u,
		k,
		D,
		a,
		s,
		C,
		c,
		_,
		w,
		d,
		E,
		O,
		m
	]), v.useMemo(() => {
		if (!n) return;
		function t(e) {
			y.pointerType = e.pointerType;
		}
		return {
			onPointerDown: t,
			onPointerEnter: t,
			onMouseMove(t) {
				let { nativeEvent: n } = t, r = t.currentTarget, i = e.select("domReferenceElement"), o = e.select("open"), s = k(i, r, t.target);
				if (a && !Vl(y.pointerType)) return;
				if (o && s && y.handleCloseOptions?.blockPointerEvents) {
					let t = e.select("floatingElement");
					if (t) {
						let e = y.handleCloseOptions?.getScope?.() ?? r.ownerDocument.body;
						Mp(y, {
							scopeElement: e,
							referenceElement: r,
							floatingElement: t
						});
					}
				}
				let c = Ed(C.current);
				if (o && !s || c === 0 || !s && y.restTimeoutPending && t.movementX ** 2 + t.movementY ** 2 < 2) return;
				y.restTimeout.clear();
				function l() {
					if (y.restTimeoutPending = !1, D()) return;
					let t = e.select("open");
					!y.blockMouseMove && (!t || s) && O() && e.setOpen(!0, ad(cd, n, r));
				}
				y.pointerType === "touch" ? Q.flushSync(() => {
					l();
				}) : s && o ? l() : (y.restTimeoutPending = !0, y.restTimeout.start(c, l));
			}
		};
	}, [
		n,
		y,
		D,
		k,
		a,
		e,
		C,
		O
	]);
}
// node_modules/@base-ui/react/floating-ui-react/safePolygon.mjs
var Lp = .1, Rp = Lp * Lp, zp = .5;
function Bp(e, t, n, r, i, a) {
	return r >= t != a >= t && e <= (i - n) * (t - r) / (a - r) + n;
}
function Vp(e, t, n, r, i, a, o, s, c, l) {
	let u = !1;
	return Bp(e, t, n, r, i, a) && (u = !u), Bp(e, t, i, a, o, s) && (u = !u), Bp(e, t, o, s, c, l) && (u = !u), Bp(e, t, c, l, n, r) && (u = !u), u;
}
function Hp(e, t, n) {
	return e >= n.x && e <= n.x + n.width && t >= n.y && t <= n.y + n.height;
}
function Up(e, t, n, r, i, a) {
	return e >= Math.min(n, i) && e <= Math.max(n, i) && t >= Math.min(r, a) && t <= Math.max(r, a);
}
function Wp(e = {}) {
	let { blockPointerEvents: t = !1 } = e, n = new Uu(), r = ({ x: e, y: t, placement: r, elements: i, onClose: a, nodeId: o, tree: s }) => {
		let c = r?.split("-")[0], l = !1, u = null, d = null, f = typeof performance < "u" ? performance.now() : 0;
		function p(e, t) {
			let n = performance.now(), r = n - f;
			if (u === null || d === null || r === 0) return u = e, d = t, f = n, !1;
			let i = e - u, a = t - d, o = i * i + a * a, s = r * r * Rp;
			return u = e, d = t, f = n, o < s;
		}
		function m() {
			n.clear(), a();
		}
		return function(r) {
			n.clear();
			let a = i.domReference, u = i.floating;
			if (!a || !u || c == null || e == null || t == null) return;
			let { clientX: d, clientY: f } = r, h = il(r), g = r.type === "mouseleave", _ = Z(u, h), v = Z(a, h);
			if (_ && (l = !0, !g)) return;
			if (v && (l = !1, !g)) {
				l = !0;
				return;
			}
			if (g && Jr(r.relatedTarget) && Z(u, r.relatedTarget)) return;
			function y() {
				return !!(s && Fl(s.nodesRef.current, o).length > 0);
			}
			function b() {
				y() || m();
			}
			if (y()) return;
			let x = a.getBoundingClientRect(), S = u.getBoundingClientRect(), C = e > S.right - S.width / 2, w = t > S.bottom - S.height / 2, T = S.width > x.width, E = S.height > x.height, D = (T ? x : S).left, O = (T ? x : S).right, k = (E ? x : S).top, A = (E ? x : S).bottom;
			if (c === "top" && t >= x.bottom - 1 || c === "bottom" && t <= x.top + 1 || c === "left" && e >= x.right - 1 || c === "right" && e <= x.left + 1) {
				b();
				return;
			}
			let j = !1;
			switch (c) {
				case "top":
					j = Up(d, f, D, x.top + 1, O, S.bottom - 1);
					break;
				case "bottom":
					j = Up(d, f, D, S.top + 1, O, x.bottom - 1);
					break;
				case "left":
					j = Up(d, f, S.right - 1, A, x.left + 1, k);
					break;
				case "right": j = Up(d, f, x.right - 1, A, S.left + 1, k);
			}
			if (j) return;
			if (l && !Hp(d, f, x) || !g && p(d, f)) {
				b();
				return;
			}
			let M = !1;
			switch (c) {
				case "top": {
					let n = T ? zp / 2 : zp * 4, r = T || C ? e + n : e - n, i = T ? e - n : C ? e + n : e - n, a = t + zp + 1, o = C || T ? S.bottom - zp : S.top, s = C ? T ? S.bottom - zp : S.top : S.bottom - zp;
					M = Vp(d, f, r, a, i, a, S.left, o, S.right, s);
					break;
				}
				case "bottom": {
					let n = T ? zp / 2 : zp * 4, r = T || C ? e + n : e - n, i = T ? e - n : C ? e + n : e - n, a = t - zp, o = C || T ? S.top + zp : S.bottom, s = C ? T ? S.top + zp : S.bottom : S.top + zp;
					M = Vp(d, f, r, a, i, a, S.left, o, S.right, s);
					break;
				}
				case "left": {
					let n = E ? zp / 2 : zp * 4, r = E || w ? t + n : t - n, i = E ? t - n : w ? t + n : t - n, a = e + zp + 1, o = w || E ? S.right - zp : S.left, s = w ? E ? S.right - zp : S.left : S.right - zp;
					M = Vp(d, f, o, S.top, s, S.bottom, a, r, a, i);
					break;
				}
				case "right": {
					let n = E ? zp / 2 : zp * 4, r = E || w ? t + n : t - n, i = E ? t - n : w ? t + n : t - n, a = e - zp, o = w || E ? S.left + zp : S.right, s = w ? E ? S.left + zp : S.right : S.left + zp;
					M = Vp(d, f, a, r, a, i, o, S.top, s, S.bottom);
					break;
				}
			}
			M ? l || n.start(40, b) : b();
		};
	};
	return r.__options = {
		...e,
		blockPointerEvents: t
	}, r;
}
// node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function Gp(e, t, n) {
	let { reference: r, floating: i } = e, a = tu(t), o = nu(t), s = eu(o), c = Zl(t), l = a === "y", u = r.x + r.width / 2 - i.width / 2, d = r.y + r.height / 2 - i.height / 2, f = r[s] / 2 - i[s] / 2, p;
	switch (c) {
		case "top":
			p = {
				x: u,
				y: r.y - i.height
			};
			break;
		case "bottom":
			p = {
				x: u,
				y: r.y + r.height
			};
			break;
		case "right":
			p = {
				x: r.x + r.width,
				y: d
			};
			break;
		case "left":
			p = {
				x: r.x - i.width,
				y: d
			};
			break;
		default: p = {
			x: r.x,
			y: r.y
		};
	}
	let m = Ql(t);
	return m && (p[o] += f * (m === "end" ? 1 : -1) * (n && l ? -1 : 1)), p;
}
async function Kp(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = Xl(t, e), p = mu(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = hu(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = await (i.isElement == null ? void 0 : i.isElement(_)) && await (i.getScale == null ? void 0 : i.getScale(_)) || {
		x: 1,
		y: 1
	}, y = hu(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
		elements: o,
		rect: g,
		offsetParent: _,
		strategy: s
	}) : g);
	return {
		top: (h.top - y.top + p.top) / v.y,
		bottom: (y.bottom - h.bottom + p.bottom) / v.y,
		left: (h.left - y.left + p.left) / v.x,
		right: (y.right - h.right + p.right) / v.x
	};
}
var qp = 50, Jp = async (e, t, n) => {
	let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
		...o,
		detectOverflow: Kp
	}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
		reference: e,
		floating: t,
		strategy: i
	}), { x: u, y: d } = Gp(l, r, c), f = r, p = 0, m = {};
	for (let n = 0; n < a.length; n++) {
		let h = a[n];
		if (!h) continue;
		let { name: g, fn: _ } = h, { x: v, y, data: b, reset: x } = await _({
			x: u,
			y: d,
			initialPlacement: r,
			placement: f,
			strategy: i,
			middlewareData: m,
			rects: l,
			platform: s,
			elements: {
				reference: e,
				floating: t
			}
		});
		u = v ?? u, d = y ?? d, m[g] = {
			...m[g],
			...b
		}, x && p < qp && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}) : x.rects), {x: u, y: d} = Gp(l, f, c)), n = -1);
	}
	return {
		x: u,
		y: d,
		placement: f,
		strategy: i,
		middlewareData: m
	};
}, Yp = function(e) {
	return e === void 0 && (e = {}), {
		name: "flip",
		options: e,
		async fn(t) {
			var n;
			let { placement: r, middlewareData: i, rects: a, initialPlacement: o, platform: s, elements: c } = t, { mainAxis: l = !0, crossAxis: u = !0, fallbackPlacements: d, fallbackStrategy: f = "bestFit", fallbackAxisSideDirection: p = "none", flipAlignment: m = !0, ...h } = Xl(e, t);
			if ((n = i.arrow) != null && n.alignmentOffset) return {};
			let g = Zl(r), _ = tu(o), v = Zl(o) === o, y = await (s.isRTL == null ? void 0 : s.isRTL(c.floating)), b = d || (v || !m ? [fu(o)] : iu(o)), x = p !== "none";
			!d && x && b.push(...du(o, m, p, y));
			let S = [o, ...b], C = await s.detectOverflow(t, h), w = [], T = i.flip?.overflows || [];
			if (l && w.push(C[g]), u) {
				let e = ru(r, a, y);
				w.push(C[e[0]], C[e[1]]);
			}
			if (T = [...T, {
				placement: r,
				overflows: w
			}], !w.every((e) => e <= 0)) {
				let e = (i.flip?.index || 0) + 1, t = S[e];
				if (t && (u !== "alignment" || _ === tu(t) || T.every((e) => tu(e.placement) !== _ || e.overflows[0] > 0))) return {
					data: {
						index: e,
						overflows: T
					},
					reset: { placement: t }
				};
				let n = T.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
				if (!n) switch (f) {
					case "bestFit": {
						let e = T.filter((e) => {
							if (x) {
								let t = tu(e.placement);
								return t === _ || t === "y";
							}
							return !0;
						}).map((e) => [e.placement, e.overflows.filter((e) => e > 0).reduce((e, t) => e + t, 0)]).sort((e, t) => e[1] - t[1])[0]?.[0];
						e && (n = e);
						break;
					}
					case "initialPlacement": n = o;
				}
				if (r !== n) return { reset: { placement: n } };
			}
			return {};
		}
	};
}, Xp = new Set(["left", "top"]);
async function Zp(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = Zl(n), s = Ql(n), c = tu(n) === "y", l = Xp.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = Xl(t, e), { mainAxis: f, crossAxis: p, alignmentAxis: m } = typeof d == "number" ? {
		mainAxis: d,
		crossAxis: 0,
		alignmentAxis: null
	} : {
		mainAxis: d.mainAxis || 0,
		crossAxis: d.crossAxis || 0,
		alignmentAxis: d.alignmentAxis
	};
	return s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var Qp = function(e) {
	return e === void 0 && (e = 0), {
		name: "offset",
		options: e,
		async fn(t) {
			var n;
			let { x: r, y: i, placement: a, middlewareData: o } = t, s = await Zp(t, e);
			return a === o.offset?.placement && (n = o.arrow) != null && n.alignmentOffset ? {} : {
				x: r + s.x,
				y: i + s.y,
				data: {
					...s,
					placement: a
				}
			};
		}
	};
}, $p = function(e) {
	return e === void 0 && (e = {}), {
		name: "shift",
		options: e,
		async fn(t) {
			let { x: n, y: r, placement: i, platform: a } = t, { mainAxis: o = !0, crossAxis: s = !1, limiter: c = { fn: (e) => {
				let { x: t, y: n } = e;
				return {
					x: t,
					y: n
				};
			} }, ...l } = Xl(e, t), u = {
				x: n,
				y: r
			}, d = await a.detectOverflow(t, l), f = tu(i), p = $l(f), m = u[p], h = u[f], g = (e, t) => Yl(t + d[e === "y" ? "top" : "left"], t, t - d[e === "y" ? "bottom" : "right"]);
			o && (m = g(p, m)), s && (h = g(f, h));
			let _ = c.fn({
				...t,
				[p]: m,
				[f]: h
			});
			return {
				..._,
				data: {
					x: _.x - n,
					y: _.y - r,
					enabled: {
						[p]: o,
						[f]: s
					}
				}
			};
		}
	};
}, em = function(e) {
	return e === void 0 && (e = {}), {
		options: e,
		fn(t) {
			let { x: n, y: r, placement: i, rects: a, middlewareData: o } = t, { offset: s = 0, mainAxis: c = !0, crossAxis: l = !0 } = Xl(e, t), u = {
				x: n,
				y: r
			}, d = tu(i), f = $l(d), p = u[f], m = u[d], h = Xl(s, t), g = typeof h == "number" ? {
				mainAxis: h,
				crossAxis: 0
			} : {
				mainAxis: h.mainAxis ?? 0,
				crossAxis: h.crossAxis ?? 0
			};
			if (c) {
				let e = f === "y" ? "height" : "width", t = a.reference[f] - a.floating[e] + g.mainAxis, n = a.reference[f] + a.reference[e] - g.mainAxis;
				p < t ? p = t : p > n && (p = n);
			}
			if (l) {
				let e = f === "y" ? "width" : "height", t = Xp.has(Zl(i)), n = a.reference[d] - a.floating[e] + (t && o.offset?.[d] || 0) + (t ? 0 : g.crossAxis), r = a.reference[d] + a.reference[e] + (t ? 0 : o.offset?.[d] || 0) - (t ? g.crossAxis : 0);
				m < n ? m = n : m > r && (m = r);
			}
			return {
				[f]: p,
				[d]: m
			};
		}
	};
}, tm = function(e) {
	return e === void 0 && (e = {}), {
		name: "size",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = Xl(e, t), c = await i.detectOverflow(t, s), l = Zl(n), u = Ql(n), d = tu(n) === "y", { width: f, height: p } = r.floating, m, h;
			l === "top" || l === "bottom" ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
			let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = Ul(p - c[m], g), y = Ul(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
			b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * Wl(c.left, c.right) : S = p - 2 * Wl(c.top, c.bottom)), await o({
				...t,
				availableWidth: C,
				availableHeight: S
			});
			let w = await i.getDimensions(a.floating);
			return f !== w.width || p !== w.height ? { reset: { rects: !0 } } : {};
		}
	};
};
// node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function nm(e) {
	let t = ci(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = Yr(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = Gl(n) !== a || Gl(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function rm(e) {
	return Jr(e) ? e : e.contextElement;
}
function im(e) {
	let t = rm(e);
	if (!Yr(t)) return ql(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = nm(t), o = (a ? Gl(n.width) : n.width) / r, s = (a ? Gl(n.height) : n.height) / i;
	return o && Number.isFinite(o) || (o = 1), s && Number.isFinite(s) || (s = 1), {
		x: o,
		y: s
	};
}
var am = ql(0);
function om(e) {
	let t = Gr(e);
	return !oi() || !t.visualViewport ? am : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function sm(e, t, n) {
	return t === void 0 && (t = !1), !!n && t && n === Gr(e);
}
function cm(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = rm(e), o = ql(1);
	t && (r ? Jr(r) && (o = im(r)) : o = im(e));
	let s = sm(a, n, r) ? om(a) : ql(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = Gr(a), t = Jr(r) ? Gr(r) : r, n = e, i = pi(n);
		for (; i && t !== n;) {
			let e = im(i), t = i.getBoundingClientRect(), r = ci(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = Gr(i), i = pi(n);
		}
	}
	return hu({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function lm(e, t) {
	let n = li(e).scrollLeft;
	return t ? t.left + n : cm(Kr(e)).left + n;
}
function um(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - lm(e, n),
		y: n.top + t.scrollTop
	};
}
function dm(e) {
	let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = Kr(r), s = t ? $r(t.floating) : !1;
	if (r === o || s && a) return n;
	let c = {
		scrollLeft: 0,
		scrollTop: 0
	}, l = ql(1), u = ql(0), d = Yr(r);
	if ((d || !a) && ((Wr(r) !== "body" || Zr(o)) && (c = li(r)), d)) {
		let e = cm(r);
		l = im(r), u.x = e.x + r.clientLeft, u.y = e.y + r.clientTop;
	}
	let f = o && !d && !a ? um(o, c) : ql(0);
	return {
		width: n.width * l.x,
		height: n.height * l.y,
		x: n.x * l.x - c.scrollLeft * l.x + u.x + f.x,
		y: n.y * l.y - c.scrollTop * l.y + u.y + f.y
	};
}
function fm(e) {
	return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function pm(e) {
	let t = li(e), n = e.ownerDocument.body, r = Wl(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = Wl(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + lm(e), o = -t.scrollTop;
	return ci(n).direction === "rtl" && (a += Wl(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
var mm = 25;
function hm(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = Gr(e), a = Kr(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !oi() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	if (lm(a) <= 0) {
		let e = a.ownerDocument, t = e.body, n = getComputedStyle(t), r = e.compatMode === "CSS1Compat" && parseFloat(n.marginLeft) + parseFloat(n.marginRight) || 0, i = Math.abs(a.clientWidth - t.clientWidth - r), o = getComputedStyle(a).scrollbarGutter === "stable both-edges" ? i / 2 : i;
		o <= mm && (s -= o);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function gm(e, t) {
	let n = cm(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = im(e);
	return {
		width: e.clientWidth * a.x,
		height: e.clientHeight * a.y,
		x: i * a.x,
		y: r * a.y
	};
}
function _m(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = hm(e, n, t);
	else if (t === "document") r = pm(Kr(e));
	else if (Jr(t)) r = gm(t, n);
	else {
		let n = om(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return hu(r);
}
function vm(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = fi(e, [], !1).filter((e) => Jr(e) && Wr(e) !== "body"), i = null, a = ci(e).position === "fixed", o = a ? ui(e) : e;
	for (; Jr(o) && !si(o);) {
		let e = ci(o), t = ii(o), n = i ? i.position : a ? "fixed" : "";
		!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, o = ui(o);
	}
	return t.set(e, r), r;
}
function ym(e) {
	let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? $r(t) ? [] : vm(t, this._c) : [].concat(n), r], o = _m(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
	for (let e = 1; e < a.length; e++) {
		let n = _m(t, a[e], i);
		s = Wl(n.top, s), c = Ul(n.right, c), l = Ul(n.bottom, l), u = Wl(n.left, u);
	}
	return {
		width: c - u,
		height: l - s,
		x: u,
		y: s
	};
}
function bm(e) {
	let { width: t, height: n } = nm(e);
	return {
		width: t,
		height: n
	};
}
function xm(e, t, n) {
	let r = Yr(t), i = Kr(t), a = n === "fixed", o = cm(e, !0, a, t), s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = ql(0);
	if ((r || !a) && ((Wr(t) !== "body" || Zr(i)) && (s = li(t)), r)) {
		let e = cm(t, !0, a, t);
		c.x = e.x + t.clientLeft, c.y = e.y + t.clientTop;
	}
	!r && i && (c.x = lm(i));
	let l = i && !r && !a ? um(i, s) : ql(0);
	return {
		x: o.left + s.scrollLeft - c.x - l.x,
		y: o.top + s.scrollTop - c.y - l.y,
		width: o.width,
		height: o.height
	};
}
function Sm(e) {
	return ci(e).position === "static";
}
function Cm(e, t) {
	if (!Yr(e) || ci(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return Kr(e) === n && (n = n.ownerDocument.body), n;
}
function wm(e, t) {
	let n = Gr(e);
	if ($r(e)) return n;
	if (!Yr(e)) {
		let t = ui(e);
		for (; t && !si(t);) {
			if (Jr(t) && !Sm(t)) return t;
			t = ui(t);
		}
		return n;
	}
	let r = Cm(e, t);
	for (; r && Qr(r) && Sm(r);) r = Cm(r, t);
	return r && si(r) && Sm(r) && !ii(r) ? n : r || ai(e) || n;
}
var Tm = async function(e) {
	let t = this.getOffsetParent || wm, n = await (0, this.getDimensions)(e.floating);
	return {
		reference: xm(e.reference, await t(e.floating), e.strategy),
		floating: {
			x: 0,
			y: 0,
			width: n.width,
			height: n.height
		}
	};
};
function Em(e) {
	return ci(e).direction === "rtl";
}
var Dm = {
	convertOffsetParentRelativeRectToViewportRelativeRect: dm,
	getDocumentElement: Kr,
	getClippingRect: ym,
	getOffsetParent: wm,
	getElementRects: Tm,
	getClientRects: fm,
	getDimensions: bm,
	getScale: im,
	isElement: Jr,
	isRTL: Em
};
function Om(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function km(e, t, n) {
	let r = null, i, a = Kr(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = Kl(d), h = Kl(a.clientWidth - (u + f)), g = Kl(a.clientHeight - (d + p)), _ = Kl(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: Wl(0, Ul(1, c)) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!Om(l, e.getBoundingClientRect())) return s();
			if (n !== c) {
				if (!y) return s();
				n ? s(!1, n) : i = setTimeout(() => {
					s(!1, 1e-7);
				}, 1e3);
			}
			y = !1;
		}
		try {
			r = new IntersectionObserver(b, {
				...v,
				root: a.ownerDocument
			});
		} catch {
			r = new IntersectionObserver(b, v);
		}
		r.observe(e);
	}
	let c = Gr(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function Am(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = rm(e), u = i || a ? [...l ? fi(l) : [], ...t ? fi(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? km(l, n, a) : null, f = -1, p = null;
	o && (p = new ResizeObserver((e) => {
		let [r] = e;
		r && r.target === l && p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		})), n();
	}), l && !c && p.observe(l), t && p.observe(t));
	let m, h = c ? cm(e) : null;
	c && g();
	function g() {
		let t = cm(e);
		h && !Om(h, t) && n(), h = t, m = requestAnimationFrame(g);
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && cancelAnimationFrame(m);
	};
}
var jm = Qp, Mm = $p, Nm = Yp, Pm = tm, Fm = em, Im = (e, t, n) => {
	let r = new Map(), i = n ?? {}, a = {
		...Dm,
		...i.platform,
		_c: r
	};
	return Jp(e, t, {
		...i,
		platform: a
	});
}, Lm = typeof document < "u" ? v.useLayoutEffect : function() {};
function Rm(e, t) {
	if (e === t) return !0;
	if (typeof e != typeof t) return !1;
	if (typeof e == "function" && e.toString() === t.toString()) return !0;
	let n, r, i;
	if (e && t && typeof e == "object") {
		if (Array.isArray(e)) {
			if (n = e.length, n !== t.length) return !1;
			for (r = n; r-- !== 0;) if (!Rm(e[r], t[r])) return !1;
			return !0;
		}
		if (i = Object.keys(e), n = i.length, n !== Object.keys(t).length) return !1;
		for (r = n; r-- !== 0;) if (!{}.hasOwnProperty.call(t, i[r])) return !1;
		for (r = n; r-- !== 0;) {
			let n = i[r];
			if (!(n === "_owner" && e.$$typeof) && !Rm(e[n], t[n])) return !1;
		}
		return !0;
	}
	return e !== e && t !== t;
}
function zm(e) {
	return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function Bm(e, t) {
	let n = zm(e);
	return Math.round(t * n) / n;
}
function Vm(e) {
	let t = v.useRef(e);
	return Lm(() => {
		t.current = e;
	}), t;
}
function Hm(e) {
	e === void 0 && (e = {});
	let { placement: t = "bottom", strategy: n = "absolute", middleware: r = [], platform: i, elements: { reference: a, floating: o } = {}, transform: s = !0, whileElementsMounted: c, open: l } = e, [u, d] = v.useState({
		x: 0,
		y: 0,
		strategy: n,
		placement: t,
		middlewareData: {},
		isPositioned: !1
	}), [f, p] = v.useState(r);
	Rm(f, r) || p(r);
	let [m, h] = v.useState(null), [g, _] = v.useState(null), y = v.useCallback((e) => {
		e !== C.current && (C.current = e, h(e));
	}, []), b = v.useCallback((e) => {
		e !== w.current && (w.current = e, _(e));
	}, []), x = a || m, S = o || g, C = v.useRef(null), w = v.useRef(null), T = v.useRef(u), E = c != null, D = Vm(c), O = Vm(i), k = Vm(l), A = v.useCallback(() => {
		if (!C.current || !w.current) return;
		let e = {
			placement: t,
			strategy: n,
			middleware: f
		};
		O.current && (e.platform = O.current), Im(C.current, w.current, e).then((e) => {
			let t = {
				...e,
				isPositioned: k.current !== !1
			};
			j.current && !Rm(T.current, t) && (T.current = t, Q.flushSync(() => {
				d(t);
			}));
		});
	}, [
		f,
		t,
		n,
		O,
		k
	]);
	Lm(() => {
		l === !1 && T.current.isPositioned && (T.current.isPositioned = !1, d((e) => ({
			...e,
			isPositioned: !1
		})));
	}, [l]);
	let j = v.useRef(!1);
	Lm(() => (j.current = !0, () => {
		j.current = !1;
	}), []), Lm(() => {
		if (x && (C.current = x), S && (w.current = S), x && S) {
			if (D.current) return D.current(x, S, A);
			A();
		}
	}, [
		x,
		S,
		A,
		D,
		E
	]);
	let M = v.useMemo(() => ({
		reference: C,
		floating: w,
		setReference: y,
		setFloating: b
	}), [y, b]), N = v.useMemo(() => ({
		reference: x,
		floating: S
	}), [x, S]), ee = v.useMemo(() => {
		let e = {
			position: n,
			left: 0,
			top: 0
		};
		if (!N.floating) return e;
		let t = Bm(N.floating, u.x), r = Bm(N.floating, u.y);
		return s ? {
			...e,
			transform: "translate(" + t + "px, " + r + "px)",
			...zm(N.floating) >= 1.5 && { willChange: "transform" }
		} : {
			position: n,
			left: t,
			top: r
		};
	}, [
		n,
		s,
		N.floating,
		u.x,
		u.y
	]);
	return v.useMemo(() => ({
		...u,
		update: A,
		refs: M,
		elements: N,
		floatingStyles: ee
	}), [
		u,
		A,
		M,
		N,
		ee
	]);
}
var Um = (e, t) => {
	let n = jm(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, Wm = (e, t) => {
	let n = Mm(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, Gm = (e, t) => ({
	fn: Fm(e).fn,
	options: [e, t]
}), Km = (e, t) => {
	let n = Nm(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, qm = (e, t) => {
	let n = Pm(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, Jm = v.createContext(void 0);
function Ym() {
	let e = v.useContext(Jm);
	if (e === void 0) throw Error(Li(26));
	return e;
}
var Xm = new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End"
]), Zm = "--nested-dialogs", Qm = "data-nested-dialog-open", $m = {
	...wl,
	...dl,
	nestedDialogOpen(e) {
		return e ? { [Qm]: "" } : null;
	}
}, eh = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, finalFocus: a, initialFocus: o, ...s } = e, c = bd(), l = c.useState("descriptionElementId"), u = c.useState("disablePointerDismissal"), d = c.useState("floatingRootContext"), f = c.useState("popupProps"), p = c.useState("modal"), m = c.useState("mounted"), h = c.useState("nested"), g = c.useState("nestedOpenDialogCount"), _ = c.useState("open"), v = c.useState("openMethod"), y = c.useState("titleElementId"), b = c.useState("transitionStatus"), S = c.useState("role"), C = d.useState("floatingId");
	Ym(), ed({
		open: _,
		ref: c.context.popupRef,
		onComplete() {
			_ && c.context.onOpenChangeComplete?.(!0);
		}
	});
	let w = o === void 0 ? Lf(c.context.popupRef) : o, T = g > 0, E = c.useStateSetter("popupElement"), D = oa("div", e, {
		state: {
			open: _,
			nested: h,
			transitionStatus: b,
			nestedDialogOpen: T
		},
		props: [
			f,
			{
				id: C,
				"aria-labelledby": y,
				"aria-describedby": l,
				role: S,
				...If,
				hidden: !m,
				onKeyDown(e) {
					Xm.has(e.key) && e.stopPropagation();
				},
				style: { [Zm]: g }
			},
			s
		],
		ref: [
			t,
			c.context.popupRef,
			E
		],
		stateAttributesMapping: $m
	});
	return (0, x.jsx)(Ef, {
		context: d,
		openInteractionType: v,
		disabled: !m,
		closeOnFocusOut: !u,
		initialFocus: w,
		returnFocus: a,
		modal: p !== !1,
		restoreFocus: "popup",
		children: D
	});
});
// node_modules/@base-ui/utils/inertValue.mjs
function th(e) {
	return $i(19) ? e : e ? "true" : void 0;
}
// node_modules/@base-ui/react/utils/InternalBackdrop.mjs
var nh = v.forwardRef(function(e, t) {
	let { cutout: n, ...r } = e, i;
	if (n) {
		let e = n.getBoundingClientRect();
		i = `polygon(0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,${e.left}px ${e.top}px,${e.left}px ${e.bottom}px,${e.right}px ${e.bottom}px,${e.right}px ${e.top}px,${e.left}px ${e.top}px)`;
	}
	return (0, x.jsx)("div", {
		ref: t,
		role: "presentation",
		"data-base-ui-inert": "",
		...r,
		style: {
			position: "fixed",
			inset: 0,
			userSelect: "none",
			WebkitUserSelect: "none",
			clipPath: i
		}
	});
}), rh = v.forwardRef(function(e, t) {
	let { keepMounted: n = !1, ...r } = e, i = bd(), a = i.useState("mounted"), o = i.useState("modal"), s = i.useState("open");
	return a || n ? (0, x.jsx)(Jm.Provider, {
		value: n,
		children: (0, x.jsxs)(cf, {
			ref: t,
			...r,
			children: [a && o === !0 && (0, x.jsx)(nh, {
				ref: i.context.internalBackdropRef,
				inert: th(!s)
			}), e.children]
		})
	}) : null;
}), ih = {}, ah = {}, oh = "";
function sh(e, t) {
	return Zr(e) ? e : t;
}
function ch(e, t, n) {
	return /hidden|clip/.test(e.getComputedStyle(sh(t, n)).overflowY);
}
function lh(e) {
	if (typeof document > "u") return !1;
	let t = Vi(e);
	return Gr(t).innerWidth - t.documentElement.clientWidth > 0;
}
function uh(e) {
	if (!(typeof CSS < "u" && CSS.supports && CSS.supports("scrollbar-gutter", "stable")) || typeof document > "u") return !1;
	let t = Vi(e), n = t.documentElement, r = sh(n, t.body), i = r.style.overflowY, a = n.style.scrollbarGutter;
	n.style.scrollbarGutter = "stable", r.style.overflowY = "scroll";
	let o = r.offsetWidth;
	r.style.overflowY = "hidden";
	let s = r.offsetWidth;
	return r.style.overflowY = i, n.style.scrollbarGutter = a, o === s;
}
function dh(e) {
	let t = Vi(e), n = sh(t.documentElement, t.body), r = {
		overflowY: n.style.overflowY,
		overflowX: n.style.overflowX
	};
	return Object.assign(n.style, {
		overflowY: "hidden",
		overflowX: "hidden"
	}), () => {
		Object.assign(n.style, r);
	};
}
function fh(e) {
	let t = Vi(e), n = t.documentElement, r = t.body, i = Gr(n), a = 0, o = 0, s = !1, c = qu.create();
	if ($c && (i.visualViewport?.scale ?? 1) !== 1) return () => {};
	function l() {
		let t = i.getComputedStyle(n), c = i.getComputedStyle(r), l = (t.scrollbarGutter || "").includes("both-edges") ? "stable both-edges" : "stable";
		a = n.scrollTop, o = n.scrollLeft, ih = {
			scrollbarGutter: n.style.scrollbarGutter,
			overflowY: n.style.overflowY,
			overflowX: n.style.overflowX
		}, oh = n.style.scrollBehavior, ah = {
			position: r.style.position,
			height: r.style.height,
			width: r.style.width,
			boxSizing: r.style.boxSizing,
			overflowY: r.style.overflowY,
			overflowX: r.style.overflowX,
			scrollBehavior: r.style.scrollBehavior
		};
		let u = n.scrollHeight > n.clientHeight, d = n.scrollWidth > n.clientWidth, f = t.overflowY === "scroll" || c.overflowY === "scroll", p = t.overflowX === "scroll" || c.overflowX === "scroll", m = Math.max(0, i.innerWidth - r.clientWidth), h = Math.max(0, i.innerHeight - r.clientHeight), g = parseFloat(c.marginTop) + parseFloat(c.marginBottom), _ = parseFloat(c.marginLeft) + parseFloat(c.marginRight), v = sh(n, r);
		(s = uh(e)) ? (n.style.scrollbarGutter = l, v.style.overflowY = "hidden", v.style.overflowX = "hidden") : (Object.assign(n.style, {
			scrollbarGutter: l,
			overflowY: "hidden",
			overflowX: "hidden"
		}), (u || f) && (n.style.overflowY = "scroll"), (d || p) && (n.style.overflowX = "scroll"), Object.assign(r.style, {
			position: "relative",
			height: g || h ? `calc(100dvh - ${g + h}px)` : "100dvh",
			width: _ || m ? `calc(100vw - ${_ + m}px)` : "100vw",
			boxSizing: "border-box",
			overflowY: "hidden",
			overflowX: "hidden",
			scrollBehavior: "unset"
		}), r.scrollTop = a, r.scrollLeft = o, n.setAttribute("data-base-ui-scroll-locked", ""), n.style.scrollBehavior = "unset");
	}
	function u() {
		Object.assign(n.style, ih), Object.assign(r.style, ah), s || (n.scrollTop = a, n.scrollLeft = o, n.removeAttribute("data-base-ui-scroll-locked"), n.style.scrollBehavior = oh);
	}
	function d() {
		u(), c.request(l);
	}
	l();
	let f = $(i, "resize", d);
	return () => {
		c.cancel(), u(), typeof i.removeEventListener == "function" && f();
	};
}
var ph = new class {
	lockCount = 0;
	restore = null;
	timeoutLock = Uu.create();
	timeoutUnlock = Uu.create();
	acquire(e) {
		return this.lockCount += 1, this.lockCount === 1 && this.restore === null && this.timeoutLock.start(0, () => this.lock(e)), this.release;
	}
	release = () => {
		--this.lockCount, this.lockCount === 0 && this.restore && this.timeoutUnlock.start(0, this.unlock);
	};
	unlock = () => {
		this.lockCount === 0 && this.restore && (this.restore?.(), this.restore = null);
	};
	lock(e) {
		if (this.lockCount === 0 || this.restore !== null) return;
		let t = Vi(e), n = t.documentElement, r = t.body, i = Gr(n);
		if (ch(i, n, r)) {
			let t = new i.MutationObserver(() => {
				ch(i, n, r) || (t.disconnect(), this.restore = null, this.lock(e));
			}), a = { attributes: !0 };
			t.observe(n, a), t.observe(r, a), this.restore = () => t.disconnect();
			return;
		}
		let a = Jc || !lh(e);
		this.restore = a ? dh(e) : fh(e);
	}
}();
function mh(e = !0, t = null) {
	U(() => {
		if (e) return ph.acquire(t);
	}, [e, t]);
}
// node_modules/@base-ui/react/dialog/root/useDialogRoot.mjs
function hh({ store: e, parentContext: t, isDrawer: n }) {
	let r = e.useState("open"), i = e.useState("mounted"), a = e.useState("disablePointerDismissal"), o = e.useState("modal"), s = e.useState("popupElement"), c = e.useState("floatingRootContext"), [l, u] = v.useState(0), [d, f] = v.useState(0), p = l === 0, m = Nf(c, {
		outsidePressEvent() {
			return e.context.internalBackdropRef.current || e.context.backdropRef.current ? "intentional" : {
				mouse: o === "trap-focus" ? "sloppy" : "intentional",
				touch: "sloppy"
			};
		},
		outsidePress(t) {
			if (!e.context.outsidePressEnabledRef.current || "button" in t && t.button !== 0) return !1;
			if ("touches" in t) {
				if (t.type === "touchend") {
					if (t.changedTouches.length !== 1 || t.touches.length !== 0) return !1;
				} else if (t.touches.length !== 1) return !1;
			}
			let n = il(t);
			if (p && !a) {
				if (o) {
					let t = e.context.internalBackdropRef.current, r = e.context.backdropRef.current;
					return t || r ? t === n || r === n || Z(n, s) && !n?.hasAttribute("data-base-ui-portal") : !0;
				}
				return !0;
			}
			return !1;
		},
		escapeKey: p
	});
	return mh(r && o === !0, s), e.useContextCallback("onNestedDialogOpen", (t, n) => {
		(e.select("open") || e.select("mounted")) && (u(t), f(n));
	}), U(() => {
		!r && !i && (u(0), f(0));
	}, [r, i]), U(() => (t?.onNestedDialogOpen && r && t.onNestedDialogOpen(l + 1, d + +!!n), () => {
		t?.onNestedDialogOpen && r && t.onNestedDialogOpen(0, 0);
	}), [
		n,
		r,
		l,
		d,
		t
	]), Jf(e, {
		activeTriggerProps: m.reference,
		inactiveTriggerProps: m.trigger,
		popupProps: m.floating,
		nestedOpenDialogCount: l,
		nestedOpenDrawerCount: d
	}), null;
}
// node_modules/@base-ui/react/dialog/store/DialogStore.mjs
var gh = {
	...Tp,
	modal: (e) => e.modal,
	nested: (e) => e.nested,
	nestedOpenDialogCount: (e) => e.nestedOpenDialogCount,
	nestedOpenDrawerCount: (e) => e.nestedOpenDrawerCount,
	disablePointerDismissal: (e) => e.disablePointerDismissal,
	openMethod: (e) => e.openMethod,
	descriptionElementId: (e) => e.descriptionElementId,
	titleElementId: (e) => e.titleElementId,
	viewportElement: (e) => e.viewportElement,
	role: (e) => e.role
}, _h = class extends gp {
	constructor(e, t, n) {
		let r = new Xf(), i = vh(e, r, t, n);
		super(i, yh(r), gh);
	}
	setOpen = (e, t) => {
		t.preventUnmountOnClose = () => {
			this.set("preventUnmountingOnClose", !0);
		}, !e && t.trigger == null && this.state.activeTriggerId != null && (t.trigger = this.state.activeTriggerElement ?? void 0), this.context.onOpenChange?.(e, t), t.isCanceled || (this.state.floatingRootContext.dispatchOpenChange(e, t), this.update(Hf(this.state, e, t.trigger)));
	};
};
function vh(e, t, n, r = !1) {
	return {
		...yp(t, n, r),
		modal: !0,
		disablePointerDismissal: !1,
		viewportElement: null,
		descriptionElementId: void 0,
		titleElementId: void 0,
		openMethod: null,
		nested: !1,
		nestedOpenDialogCount: 0,
		nestedOpenDrawerCount: 0,
		role: "dialog",
		...e
	};
}
function yh(e) {
	return {
		popupRef: v.createRef(),
		backdropRef: v.createRef(),
		internalBackdropRef: v.createRef(),
		outsidePressEnabledRef: { current: !0 },
		triggerElements: e,
		onOpenChange: void 0,
		onOpenChangeComplete: void 0
	};
}
// node_modules/@base-ui/react/dialog/root/useRenderDialogRoot.mjs
function bh(e, t) {
	let { children: n, open: r, defaultOpen: i = !1, onOpenChange: a, onOpenChangeComplete: o, disablePointerDismissal: s = !1, modal: c = !0, actionsRef: l, handle: u, triggerId: d, defaultTriggerId: f = null } = t, p = e === "drawer", m = e === "alert-dialog", h = m ? !0 : c, g = m || s, _ = m ? "alertdialog" : "dialog", y = bd(!0), b = {
		modal: h,
		disablePointerDismissal: g,
		nested: y != null,
		role: _
	}, S = Rf((e, t) => new _h({
		open: i,
		openProp: r,
		activeTriggerId: f,
		triggerIdProp: d,
		...b
	}, e, t), !0);
	S.useControlledProp("openProp", r), S.useControlledProp("triggerIdProp", d), S.useSyncedValues(b), S.useContextCallback("onOpenChange", a), S.useContextCallback("onOpenChangeComplete", o);
	let C = S.useState("open"), w = S.useState("mounted"), T = S.useState("payload");
	Yf(S, C), Kf(S);
	let { forceUnmount: E } = qf(C, S);
	v.useImperativeHandle(l, () => ({
		unmount: E,
		close: () => S.setOpen(!1, ad(hd))
	}), [E, S]);
	let D = C || w || u != null;
	return (0, x.jsxs)(yd.Provider, {
		value: S,
		children: [
			u && (0, x.jsx)(zf, {
				handle: u,
				store: S
			}),
			D && (0, x.jsx)(hh, {
				store: S,
				parentContext: y?.context,
				isDrawer: p
			}),
			typeof n == "function" ? n({ payload: T }) : n
		]
	});
}
// node_modules/@base-ui/react/dialog/root/DialogRoot.mjs
var xh = ap(function(e) {
	return bh("dialog", e);
}), Sh = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, id: a, ...o } = e, s = bd(), c = Fc(a);
	return s.useSyncedValueWithCleanup("titleElementId", c), oa("h2", e, {
		ref: t,
		props: [{ id: c }, o]
	});
});
// node_modules/@base-ui/utils/useEnhancedClickHandler.mjs
function Ch(e) {
	let t = v.useRef(""), n = v.useCallback((n) => {
		n.defaultPrevented || (t.current = n.pointerType, e(n, n.pointerType));
	}, [e]);
	return {
		onClick: v.useCallback((n) => {
			n.detail === 0 ? e(n, "keyboard") : ("pointerType" in n ? e(n, n.pointerType) : e(n, t.current), t.current = "");
		}, [e]),
		onPointerDown: n
	};
}
// node_modules/@base-ui/react/utils/useOpenInteractionType.mjs
function wh(e, t) {
	let { onClick: n, onPointerDown: r } = Ch(H((n, r) => {
		(typeof e == "function" ? e() : e) || t(r || (Jc ? "touch" : ""));
	}));
	return v.useMemo(() => ({
		onClick: n,
		onPointerDown: r
	}), [n, r]);
}
// src/components/ui/sheet.tsx
function Th({ ...e }) {
	return (0, x.jsx)(xh, {
		"data-slot": "sheet",
		...e
	});
}
function Eh({ ...e }) {
	return (0, x.jsx)(rh, {
		"data-slot": "sheet-portal",
		...e
	});
}
function Dh({ className: e, ...t }) {
	return (0, x.jsx)(xd, {
		"data-slot": "sheet-overlay",
		className: V("bg-black/10 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 z-50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0", e),
		...t
	});
}
function Oh({ className: e, children: t, side: n = "right", showCloseButton: r = !0, ...i }) {
	return (0, x.jsxs)(Eh, { children: [(0, x.jsx)(Dh, {}), (0, x.jsxs)(eh, {
		"data-slot": "sheet-content",
		"data-side": n,
		className: V("bg-popover text-popover-foreground fixed z-50 flex flex-col gap-4 bg-clip-padding text-sm shadow-lg transition duration-200 ease-in-out data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem]", e),
		...i,
		children: [t, r && (0, x.jsxs)(Sd, {
			"data-slot": "sheet-close",
			render: (0, x.jsx)(va, {
				variant: "ghost",
				className: "absolute top-3 right-3",
				size: "icon-sm"
			}),
			children: [(0, x.jsx)(rn, {}), (0, x.jsx)("span", {
				className: "sr-only",
				children: "Close"
			})]
		})]
	})] });
}
function kh({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "sheet-header",
		className: V("gap-0.5 p-4 flex flex-col", e),
		...t
	});
}
function Ah({ className: e, ...t }) {
	return (0, x.jsx)(Sh, {
		"data-slot": "sheet-title",
		className: V("text-foreground text-base font-medium ", e),
		...t
	});
}
function jh({ className: e, ...t }) {
	return (0, x.jsx)(Cd, {
		"data-slot": "sheet-description",
		className: V("text-muted-foreground text-sm", e),
		...t
	});
}
// node_modules/@base-ui/react/tooltip/root/TooltipRootContext.mjs
var Mh = v.createContext(void 0);
function Nh(e) {
	let t = v.useContext(Mh);
	if (t === void 0 && !e) throw Error(Li(72));
	return t;
}
// node_modules/@base-ui/react/tooltip/store/TooltipStore.mjs
var Ph = {
	...Tp,
	disabled: (e) => e.disabled,
	instantType: (e) => e.instantType,
	isInstantPhase: (e) => e.isInstantPhase,
	trackCursorAxis: (e) => e.trackCursorAxis,
	disableHoverablePopup: (e) => e.disableHoverablePopup,
	lastOpenChangeReason: (e) => e.openChangeReason,
	closeOnClick: (e) => e.closeOnClick,
	appliedTriggerProps: (e, t) => t ? e.activeTriggerProps : void 0,
	closeDelay: (e) => e.closeDelay,
	adaptiveOrigin: (e) => e.adaptiveOrigin
}, Fh = class extends gp {
	constructor(e, t, n) {
		let r = new Xf();
		super(Ih(e, r, t, n), Lh(r), Ph);
	}
	setOpen = (e, t) => {
		Wf(this, e, t, { extraState: { openChangeReason: t.reason } });
	};
	cancelPendingOpen(e) {
		this.state.floatingRootContext.dispatchOpenChange(!1, ad(sd, e));
	}
};
function Ih(e, t, n, r = !1) {
	return {
		...yp(t, n, r),
		disabled: !1,
		instantType: void 0,
		isInstantPhase: !1,
		trackCursorAxis: "none",
		disableHoverablePopup: !1,
		openChangeReason: null,
		closeOnClick: !0,
		closeDelay: 0,
		adaptiveOrigin: void 0,
		...e
	};
}
function Lh(e) {
	return {
		popupRef: v.createRef(),
		onOpenChange: void 0,
		onOpenChangeComplete: void 0,
		triggerElements: e
	};
}
// node_modules/@base-ui/react/tooltip/root/TooltipRoot.mjs
var Rh = ap(function(e) {
	let { disabled: t = !1, defaultOpen: n = !1, open: r, disableHoverablePopup: i = !1, trackCursorAxis: a = "none", actionsRef: o, onOpenChange: s, onOpenChangeComplete: c, handle: l, triggerId: u, defaultTriggerId: d = null, children: f } = e, p = Rf((e, t) => new Fh({
		open: n,
		openProp: r,
		activeTriggerId: d,
		triggerIdProp: u
	}, e, t));
	p.useControlledProp("openProp", r), p.useControlledProp("triggerIdProp", u), p.useContextCallback("onOpenChange", s), p.useContextCallback("onOpenChangeComplete", c);
	let m = p.useState("open"), h = !t && m, g = p.useState("activeTriggerId"), _ = p.useState("mounted"), y = p.useState("payload");
	p.useSyncedValues({
		trackCursorAxis: a,
		disableHoverablePopup: i,
		disabled: t
	}), Kf(p, { closeOnActiveTriggerUnmount: !0 });
	let { forceUnmount: b, transitionStatus: S } = qf(h, p), C = p.useState("isInstantPhase"), w = p.useState("instantType"), T = p.useState("lastOpenChangeReason"), E = v.useRef(null);
	U(() => {
		m && t && p.setOpen(!1, ad(md));
	}, [
		m,
		t,
		p
	]), U(() => {
		S === "ending" && T === "none" || S !== "ending" && C ? (w !== "delay" && (E.current = w), p.set("instantType", "delay")) : E.current !== null && (p.set("instantType", E.current), E.current = null);
	}, [
		S,
		C,
		T,
		w,
		p
	]), U(() => {
		h && (g ?? p.set("payload", void 0));
	}, [
		p,
		g,
		h
	]), v.useImperativeHandle(o, () => ({
		unmount: b,
		close: () => p.setOpen(!1, ad(hd))
	}), [b, p]);
	let D = h || _ || !t && a !== "none";
	return (0, x.jsxs)(Mh.Provider, {
		value: p,
		children: [
			l && (0, x.jsx)(zf, {
				handle: l,
				store: p
			}),
			D && (0, x.jsx)(zh, {
				store: p,
				disabled: t,
				trackCursorAxis: a
			}),
			typeof f == "function" ? f({ payload: y }) : f
		]
	});
});
function zh({ store: e, disabled: t, trackCursorAxis: n }) {
	let r = e.useState("floatingRootContext"), i = Nf(r, {
		enabled: !t,
		referencePress: () => e.select("closeOnClick")
	}), a = Af(r, {
		enabled: !t && n !== "none",
		axis: n === "none" ? void 0 : n
	}), o = v.useMemo(() => Ci(a.reference, i.reference), [a.reference, i.reference]);
	return Jf(e, {
		activeTriggerProps: o,
		inactiveTriggerProps: o,
		popupProps: i.floating ?? na
	}), null;
}
// node_modules/@base-ui/react/tooltip/provider/TooltipProviderContext.mjs
var Bh = v.createContext(void 0);
function Vh() {
	return v.useContext(Bh);
}
// node_modules/@base-ui/react/tooltip/trigger/TooltipTrigger.mjs
var Hh = "data-base-ui-tooltip-trigger";
function Uh(e) {
	let t = il(e);
	return Jr(t) ? t : null;
}
var Wh = op(function(e, t) {
	let { render: n, className: r, style: i, handle: a, payload: o, disabled: s, delay: c, closeOnClick: l = !0, closeDelay: u, id: d, ...f } = e, p = Nh(!0), m = Ep(a) ?? p;
	if (!m) throw Error(Li(82));
	let h = Fc(d), g = m.useState("isTriggerActive", h), _ = m.useState("isOpenedByTrigger", h), y = m.useState("floatingRootContext"), b = v.useRef(null), x = u ?? 0, { registerTrigger: S, isMountedByThisTrigger: C } = Gf(h, b, m, {
		payload: o,
		closeOnClick: l,
		closeDelay: x
	}), w = Vh(), { activeIdRef: T, delayRef: E, isInstantPhase: D, hasProvider: O } = jd(y, { open: _ }), k = Np(y);
	m.useSyncedValue("isInstantPhase", D);
	let A = m.useState("disabled"), j = s ?? A, M = Nd(j), N = m.useState("trackCursorAxis"), ee = m.useState("disableHoverablePopup"), P = v.useRef(!1), F = Wu(), te = v.useRef(void 0);
	function ne() {
		return O && T.current != null ? 0 : c ?? w ?? 600;
	}
	function re(e) {
		let t = b.current;
		if (!t || !e) return !1;
		let n = rl(e, `[${Hh}]`);
		return n !== null && n !== t && Z(t, n);
	}
	function ie(e) {
		let t = re(e);
		return P.current = t, t && (k.openChangeTimeout.clear(), k.restTimeout.clear(), k.restTimeoutPending = !1, F.clear()), t;
	}
	let ae = Ip(y, {
		enabled: !j,
		mouseOnly: !0,
		move: !1,
		handleClose: !ee && N !== "both" ? Wp() : null,
		restMs: ne,
		delay() {
			return u == null && O ? { close: Td(E.current, "close") } : { close: x };
		},
		triggerElementRef: b,
		isActiveTrigger: g,
		isClosing: () => m.select("transitionStatus") === "ending",
		shouldOpen() {
			return !P.current;
		}
	}), oe = Op(y, { enabled: !j }).reference, se = (e) => {
		let t = P.current, n = Uh(e), r = ie(n), i = b.current, a = i && n && Z(i, n);
		if (r && m.select("open") && m.select("lastOpenChangeReason") === "trigger-hover") m.setOpen(!1, ad(cd, e));
		else if (t && !r && a && !M.current && !m.select("open") && i && Vl(te.current)) {
			let t = () => {
				P.current || M.current || m.select("open") || m.setOpen(!0, ad(cd, e, i));
			}, n = ne();
			n === 0 ? (F.clear(), t()) : F.start(n, t);
		}
	}, ce = m.useState("appliedTriggerProps", C || N !== "none");
	return oa("button", e, {
		state: { open: _ },
		ref: [
			t,
			S,
			b
		],
		props: [
			ae,
			oe,
			ce,
			{
				onMouseOver(e) {
					se(e.nativeEvent);
				},
				onFocus(e) {
					re(Uh(e.nativeEvent)) && e.preventBaseUIHandler();
				},
				onMouseLeave() {
					P.current = !1, F.clear(), te.current = void 0;
				},
				onPointerEnter(e) {
					te.current = e.pointerType;
				},
				onPointerDown(e) {
					te.current = e.pointerType, m.set("closeOnClick", l), l && !m.select("open") && m.cancelPendingOpen(e.nativeEvent);
				},
				onClick(e) {
					l && !m.select("open") && m.cancelPendingOpen(e.nativeEvent);
				},
				id: h,
				[El]: j ? "" : void 0,
				[Hh]: j ? void 0 : ""
			},
			f
		],
		stateAttributesMapping: Sl
	});
}), Gh = v.createContext(void 0);
function Kh() {
	let e = v.useContext(Gh);
	if (e === void 0) throw Error(Li(70));
	return e;
}
// node_modules/@base-ui/react/utils/FloatingPortalLite.mjs
var qh = v.forwardRef(function(e, t) {
	let { children: n, container: r, className: i, render: a, style: o, ...s } = e, { node: c, subtree: l } = sf({
		container: r,
		ref: t,
		componentProps: e,
		elementProps: s
	});
	return !l && !c ? null : (0, x.jsxs)(v.Fragment, { children: [l, c && Q.createPortal(n, c)] });
}), Jh = v.forwardRef(function(e, t) {
	let { keepMounted: n = !1, ...r } = e;
	return Nh().useState("mounted") || n ? (0, x.jsx)(Gh.Provider, {
		value: n,
		children: (0, x.jsx)(qh, {
			ref: t,
			...r
		})
	}) : null;
}), Yh = v.createContext(void 0);
function Xh() {
	let e = v.useContext(Yh);
	if (e === void 0) throw Error(Li(71));
	return e;
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useFloating.mjs
function Zh(e) {
	let { nodeId: t, externalTree: n, rootContext: r } = e, i = r.useState("referenceElement"), a = r.useState("floatingElement"), o = r.useState("domReferenceElement"), s = r.useState("open"), c = r.useState("floatingId"), [l, u] = v.useState(null), d = v.useRef(null), f = mf(n), p = v.useMemo(() => ({
		reference: i,
		floating: a,
		domReference: o
	}), [
		i,
		a,
		o
	]), m = Hm({
		...e,
		elements: {
			...p,
			...l && { reference: l }
		}
	}), h = v.useCallback((e) => {
		let t = Jr(e) ? {
			getBoundingClientRect: () => e.getBoundingClientRect(),
			getClientRects: () => e.getClientRects(),
			contextElement: e
		} : e;
		u(t), m.refs.setReference(t);
	}, [m.refs]), g = v.useMemo(() => ({
		...m.refs,
		setPositionReference: h,
		domReference: d
	}), [m.refs, h]), _ = v.useMemo(() => ({
		...m.elements,
		domReference: o
	}), [m.elements, o]), y = v.useMemo(() => ({
		...m,
		dataRef: r.context.dataRef,
		open: s,
		onOpenChange: r.setOpen,
		events: r.context.events,
		floatingId: c,
		refs: g,
		elements: _,
		nodeId: t,
		rootStore: r
	}), [
		m,
		g,
		_,
		t,
		r,
		s,
		c
	]);
	return U(() => {
		o && (d.current = o);
	}, [o]), U(() => {
		r.context.dataRef.current.floatingContext = y;
		let e = f?.nodesRef.current.find((e) => e.id === t);
		e && (e.context = y);
	}), v.useMemo(() => ({
		...m,
		context: y,
		refs: g,
		elements: _,
		rootStore: r
	}), [
		m,
		g,
		_,
		y,
		r
	]);
}
// node_modules/@base-ui/react/internals/direction-context/DirectionContext.mjs
var Qh = v.createContext(void 0);
function $h() {
	return v.useContext(Qh)?.direction ?? "ltr";
}
// node_modules/@base-ui/react/floating-ui-react/middleware/arrow.mjs
var eg = (e) => ({
	name: "arrow",
	options: e,
	async fn(t) {
		let { x: n, y: r, placement: i, rects: a, platform: o, elements: s, middlewareData: c } = t, { element: l, padding: u = 0 } = Xl(e, t) || {};
		if (l == null) return {};
		let d = mu(u), f = {
			x: n,
			y: r
		}, p = nu(i), m = eu(p), h = await o.getDimensions(l), g = p === "y", _ = g ? "top" : "left", v = g ? "bottom" : "right", y = g ? "clientHeight" : "clientWidth", b = a.reference[m] + a.reference[p] - f[p] - a.floating[m], x = f[p] - a.reference[p], S = s.floating[y] || a.floating[m], C = b / 2 - x / 2, w = S / 2 - h[m] / 2 - 1, T = Math.min(d[_], w), E = Math.min(d[v], w), D = T, O = S - h[m] - E, k = S / 2 - h[m] / 2 + C, A = Yl(D, k, O), j = !c.arrow && Ql(i) != null && k !== A && a.reference[m] / 2 - (k < D ? T : E) - h[m] / 2 < 0, M = j ? k < D ? k - D : k - O : 0;
		return {
			[p]: f[p] + M,
			data: {
				[p]: A,
				centerOffset: k - A - M,
				...j && { alignmentOffset: M }
			},
			reset: j
		};
	}
}), tg = (e, t) => {
	let { name: n, fn: r } = eg(e);
	return {
		name: n,
		fn: r,
		options: [e, t]
	};
}, ng = {
	name: "hide",
	async fn(e) {
		let { width: t, height: n, x: r, y: i } = e.rects.reference, a = t === 0 && n === 0 && r === 0 && i === 0, o = await e.platform.detectOverflow(e, { elementContext: "reference" });
		return { data: { referenceHidden: o.top - n >= 0 || o.right - t >= 0 || o.bottom - n >= 0 || o.left - t >= 0 || a } };
	}
}, rg = {
	sideX: "left",
	sideY: "top"
}, ig = "--available-width", ag = "--available-height", og = "--anchor-width", sg = "--anchor-height", cg = "--transform-origin", lg = ig, ug = ag;
function dg(e, t, n) {
	let r = e === "inline-start" || e === "inline-end";
	return {
		top: "top",
		right: r ? n ? "inline-start" : "inline-end" : "right",
		bottom: "bottom",
		left: r ? n ? "inline-end" : "inline-start" : "left"
	}[t];
}
function fg(e, t, n) {
	let { rects: r, placement: i } = e;
	return {
		side: dg(t, Zl(i), n),
		align: Ql(i) || "center",
		anchor: {
			width: r.reference.width,
			height: r.reference.height
		},
		positioner: {
			width: r.floating.width,
			height: r.floating.height
		}
	};
}
function pg(e) {
	return mg(e, Zh);
}
function mg(e, t) {
	let { anchor: n, positionMethod: r = "absolute", side: i = "bottom", sideOffset: a = 0, align: o = "center", alignOffset: s = 0, collisionBoundary: c, collisionPadding: l = 5, sticky: u = !1, arrowPadding: d = 5, disableAnchorTracking: f = !1, inline: p, keepMounted: m = !1, floatingRootContext: h, mounted: g, collisionAvoidance: _, shift: y, nodeId: b, adaptiveOrigin: x, lazyFlip: S = !1, externalTree: C } = e, w = _.side || "flip", T = _.align || "flip", E = _.fallbackAxisSide || "end", D = y?.crossAxis ?? !1, O = y?.rootBoundary, k = typeof n == "function" ? n : void 0, A = H(k), j = k ? A : n, M = Nd(n), N = Nd(g), ee = $h() === "rtl", [P, F] = v.useState(null);
	!g && P !== null && F(null);
	let te = S === "placement", ne = P ? Zl(P) : null, re = P && te ? Ql(P) || "center" : null, ie = ne || {
		top: "top",
		right: "right",
		bottom: "bottom",
		left: "left",
		"inline-end": ee ? "left" : "right",
		"inline-start": ee ? "right" : "left"
	}[i], ae = re || o, oe = ae === "center" ? ie : `${ie}-${ae}`, se = l;
	typeof se == "number" ? se = {
		top: se,
		right: se,
		bottom: se,
		left: se
	} : se &&= {
		top: se.top || 0,
		right: se.right || 0,
		bottom: se.bottom || 0,
		left: se.left || 0
	};
	let ce = +(i === "bottom"), le = +(i === "top"), ue = +(i === "right"), I = +(i === "left"), de = {
		boundary: c === "clipping-ancestors" ? "clippingAncestors" : c,
		padding: se
	}, fe = v.useRef(null), pe = Nd(a), L = Nd(s), me = typeof a == "function" ? 0 : a, he = typeof s == "function" ? 0 : s, ge = [];
	p && ge.push(p), ge.push(Um((e) => {
		let t = fg(e, i, ee), n = typeof pe.current == "function" ? pe.current(t) : pe.current, r = typeof L.current == "function" ? L.current(t) : L.current;
		return {
			mainAxis: n,
			crossAxis: r,
			alignmentAxis: r
		};
	}, [
		me,
		he,
		ee,
		i
	]));
	let _e = T === "none" && w !== "shift", R = !_e && (u || D || w === "shift"), ve = w === "none" ? null : Km({
		...de,
		padding: {
			top: se.top + 1 + ce,
			right: se.right + 1 + I,
			bottom: se.bottom + 1 + le,
			left: se.left + 1 + ue
		},
		mainAxis: !D && w === "flip",
		crossAxis: T === "flip" && "alignment",
		fallbackAxisSideDirection: E
	}), ye = _e ? null : Wm({
		...de,
		rootBoundary: O,
		mainAxis: T !== "none",
		crossAxis: R,
		limiter: u || D ? void 0 : Gm((e) => {
			if (!fe.current) return {};
			let { width: t, height: n } = fe.current.getBoundingClientRect(), r = tu(Zl(e.placement)), i = r === "y" ? t : n, a = r === "y" ? se.left + se.right : se.top + se.bottom;
			return { offset: i / 2 + a / 2 };
		})
	}, [
		de,
		u,
		D,
		O,
		se,
		T
	]);
	w === "shift" || T === "shift" || ae === "center" ? ge.push(ye, ve) : ge.push(ve, ye), ge.push(qm({
		...de,
		apply({ elements: { floating: e }, availableWidth: t, availableHeight: n, rects: r }) {
			if (!N.current) return;
			let i = e.style;
			i.setProperty(lg, `${t}px`), i.setProperty(ug, `${n}px`);
			let a = Gr(e).devicePixelRatio || 1, { x: o, y: s, width: c, height: l } = r.reference, u = (Math.round((o + c) * a) - Math.round(o * a)) / a, d = (Math.round((s + l) * a) - Math.round(s * a)) / a;
			i.setProperty(og, `${u}px`), i.setProperty(sg, `${d}px`);
		}
	}), tg((e) => ({
		element: fe.current || Vi(e.elements.floating).createElement("div"),
		padding: fe.current ? d : 0
	}), [d]), {
		name: "transformOrigin",
		fn(e) {
			let { elements: { floating: t }, middlewareData: n, placement: r, platform: o, rects: s, y: c } = e, l = Zl(r), u = Ql(r), d = tu(l) === "y", f = fe.current, p = typeof a == "function" ? a(fg(e, i, ee)) : a, m;
			m = !f && u && Math.abs(d ? n.shift?.x || 0 : n.shift?.y || 0) <= 1 ? u === "start" === (d && o.isRTL?.(t) === !0) ? "100%" : "0%" : `${(d ? n.arrow?.x || 0 : n.arrow?.y || 0) + (d ? f?.clientWidth || 0 : f?.clientHeight || 0) / 2}px`;
			let h = l === "top" || l === "left" ? `calc(100% + ${p}px)` : `${-p}px`;
			return R && d && Math.abs(n.shift?.y || 0) > p && (h = `${s.reference.y + s.reference.height / 2 - c}px`), t.style.setProperty(cg, d ? `${m} ${h}` : `${h} ${m}`), {};
		}
	}, ng, x), U(() => {
		!g && h && h.update({
			referenceElement: null,
			floatingElement: null,
			domReferenceElement: null,
			positionReference: null
		});
	}, [g, h]);
	let be = v.useMemo(() => ({
		ancestorScroll: !f,
		elementResize: !f && typeof ResizeObserver < "u",
		layoutShift: !f && typeof IntersectionObserver < "u"
	}), [f]), { refs: xe, elements: Se, x: Ce, y: we, middlewareData: Te, update: Ee, placement: De, context: Oe, isPositioned: ke, floatingStyles: Ae } = t({
		rootContext: h,
		open: m ? g : void 0,
		placement: oe,
		middleware: ge,
		strategy: r,
		whileElementsMounted: m ? void 0 : (...e) => Am(...e, be),
		nodeId: b,
		externalTree: C
	}), { sideX: je, sideY: Me } = Te.adaptiveOrigin || rg, Ne = ke ? r : "fixed", Pe = v.useMemo(() => {
		let e;
		return e = ke ? x ? {
			position: Ne,
			[je]: Ce,
			[Me]: we
		} : {
			...Ae,
			position: Ne
		} : {
			position: Ne,
			top: 0,
			left: 0
		}, e[lg] = "100vw", e[ug] = "100vh", ke || (e.opacity = 0), e;
	}, [
		x,
		Ne,
		je,
		Ce,
		Me,
		we,
		Ae,
		ke
	]), Fe = v.useRef(null);
	U(() => {
		if (!g) return;
		let e = M.current, t = typeof e == "function" ? e() : e, n = (hg(t) ? t.current : t) || null;
		n !== Fe.current && (xe.setPositionReference(n), Fe.current = n);
	}, [
		g,
		xe,
		j,
		M
	]), v.useEffect(() => {
		if (!g) return;
		let e = M.current;
		typeof e != "function" && hg(e) && e.current !== Fe.current && (xe.setPositionReference(e.current), Fe.current = e.current);
	}, [
		g,
		xe,
		j,
		M
	]), v.useEffect(() => {
		if (m && g && Se.reference && Se.floating) return Am(Se.reference, Se.floating, Ee, be);
	}, [
		m,
		g,
		Se,
		Ee,
		be
	]);
	let Ie = Zl(De), Le = dg(i, Ie, ee), Re = Ql(De) || "center", ze = !!Te.hide?.referenceHidden;
	U(() => {
		S && g && ke && (Ie !== ie || te && Re !== ae) && F(De);
	}, [
		S,
		te,
		g,
		ke,
		De,
		Ie,
		Re,
		ie,
		ae
	]);
	let Be = v.useMemo(() => ({
		position: "absolute",
		top: Te.arrow?.y,
		left: Te.arrow?.x
	}), [Te.arrow]), Ve = Te.arrow?.centerOffset !== 0;
	return v.useMemo(() => ({
		positionerStyles: Pe,
		arrowStyles: Be,
		arrowRef: fe,
		arrowUncentered: Ve,
		side: Le,
		align: Re,
		physicalSide: Ie,
		anchorHidden: ze,
		refs: xe,
		context: Oe,
		isPositioned: ke,
		update: Ee
	}), [
		Pe,
		Be,
		fe,
		Ve,
		Le,
		Re,
		Ie,
		ze,
		xe,
		Oe,
		ke,
		Ee
	]);
}
function hg(e) {
	return e != null && "current" in e;
}
// node_modules/@base-ui/react/internals/getDisabledMountTransitionStyles.mjs
function gg(e) {
	return e === "starting" ? $d : na;
}
// node_modules/@base-ui/react/utils/usePositioner.mjs
function _g(e, t, { styles: n, transitionStatus: r, props: i, refs: a, hidden: o, inert: s = !1 }) {
	let c = { ...n };
	return s && (c.pointerEvents = "none"), oa("div", e, {
		state: t,
		ref: a,
		props: [
			{
				role: "presentation",
				hidden: o,
				style: c
			},
			gg(r),
			i
		],
		stateAttributesMapping: wl
	});
}
// node_modules/@base-ui/react/tooltip/positioner/TooltipPositioner.mjs
var vg = v.forwardRef(function(e, t) {
	let { render: n, className: r, anchor: i, positionMethod: a = "absolute", side: o = "top", align: s = "center", sideOffset: c = 0, alignOffset: l = 0, collisionBoundary: u = "clipping-ancestors", collisionPadding: d = 5, arrowPadding: f = 5, sticky: p = !1, disableAnchorTracking: m = !1, collisionAvoidance: h = tf, style: g, ..._ } = e, y = Nh(), b = Kh(), S = y.useState("open"), C = y.useState("mounted"), w = y.useState("trackCursorAxis"), T = y.useState("disableHoverablePopup"), E = y.useState("floatingRootContext"), D = y.useState("instantType"), O = y.useState("transitionStatus"), k = pg({
		anchor: i,
		positionMethod: a,
		floatingRootContext: E,
		mounted: C,
		side: o,
		sideOffset: c,
		align: s,
		alignOffset: l,
		collisionBoundary: u,
		collisionPadding: d,
		sticky: p,
		arrowPadding: f,
		disableAnchorTracking: m,
		keepMounted: b,
		collisionAvoidance: h,
		adaptiveOrigin: y.useState("adaptiveOrigin")
	}), A = _g(e, v.useMemo(() => ({
		open: S,
		side: k.side,
		align: k.align,
		anchorHidden: k.anchorHidden,
		instant: w === "none" ? D : "tracking-cursor"
	}), [
		S,
		k.side,
		k.align,
		k.anchorHidden,
		w,
		D
	]), {
		styles: k.positionerStyles,
		transitionStatus: O,
		props: _,
		refs: [t, y.useStateSetter("positionerElement")],
		hidden: !C,
		inert: !S || w === "both" || T
	});
	return (0, x.jsx)(Yh.Provider, {
		value: k,
		children: A
	});
}), yg = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e, o = Nh(), { side: s, align: c } = Xh(), l = o.useState("open"), u = o.useState("instantType"), d = o.useState("transitionStatus"), f = o.useState("popupProps"), p = o.useState("floatingRootContext"), m = o.useState("disabled"), h = o.useState("closeDelay");
	ed({
		open: l,
		ref: o.context.popupRef,
		onComplete() {
			l && o.context.onOpenChangeComplete?.(!0);
		}
	}), Pp(p, {
		enabled: !m,
		closeDelay: h
	});
	let g = o.useStateSetter("popupElement");
	return oa("div", e, {
		state: {
			open: l,
			side: s,
			align: c,
			instant: u,
			transitionStatus: d
		},
		ref: [
			t,
			o.context.popupRef,
			g
		],
		props: [
			If,
			f,
			gg(d),
			a
		],
		stateAttributesMapping: Tl
	});
}), bg = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e, o = Nh(), { arrowRef: s, side: c, align: l, arrowUncentered: u, arrowStyles: d } = Xh();
	return oa("div", e, {
		state: {
			open: o.useState("open"),
			side: c,
			align: l,
			uncentered: u,
			instant: o.useState("instantType")
		},
		ref: [t, s],
		props: [{
			style: d,
			"aria-hidden": !0
		}, a],
		stateAttributesMapping: wl
	});
});
// src/components/ui/tooltip.tsx
function xg({ ...e }) {
	return (0, x.jsx)(Rh, {
		"data-slot": "tooltip",
		...e
	});
}
function Sg({ ...e }) {
	return (0, x.jsx)(Wh, {
		"data-slot": "tooltip-trigger",
		...e
	});
}
function Cg({ className: e, side: t = "top", sideOffset: n = 4, align: r = "center", alignOffset: i = 0, children: a, ...o }) {
	return (0, x.jsx)(Jh, { children: (0, x.jsx)(vg, {
		align: r,
		alignOffset: i,
		side: t,
		sideOffset: n,
		className: "isolate z-50",
		children: (0, x.jsxs)(yg, {
			"data-slot": "tooltip-content",
			className: V("data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 w-fit max-w-xs origin-(--transform-origin) bg-foreground text-background", e),
			...o,
			children: [a, (0, x.jsx)(bg, { className: "size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 z-50 bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5" })]
		})
	}) });
}
// src/components/ui/sidebar.tsx
var wg = "sidebar_state", Tg = 604800, Eg = "16rem", Dg = "18rem", Og = "3rem", kg = "b", Ag = v.createContext(null);
function jg() {
	let e = v.useContext(Ag);
	if (!e) throw Error("useSidebar must be used within a SidebarProvider.");
	return e;
}
function Mg({ defaultOpen: e = !0, open: t, onOpenChange: n, className: r, style: i, children: a, ...o }) {
	let s = yc(), [c, l] = v.useState(!1), [u, d] = v.useState(e), f = t ?? u, p = v.useCallback((e) => {
		let t = typeof e == "function" ? e(f) : e;
		n ? n(t) : d(t), document.cookie = `${wg}=${t}; path=/; max-age=${Tg}`;
	}, [n, f]), m = v.useCallback(() => s ? l((e) => !e) : p((e) => !e), [
		s,
		p,
		l
	]);
	v.useEffect(() => {
		let e = (e) => {
			e.key === kg && (e.metaKey || e.ctrlKey) && (e.preventDefault(), m());
		};
		return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
	}, [m]);
	let h = f ? "expanded" : "collapsed", g = v.useMemo(() => ({
		state: h,
		open: f,
		setOpen: p,
		isMobile: s,
		openMobile: c,
		setOpenMobile: l,
		toggleSidebar: m
	}), [
		h,
		f,
		p,
		s,
		c,
		l,
		m
	]);
	return (0, x.jsx)(Ag.Provider, {
		value: g,
		children: (0, x.jsx)("div", {
			"data-slot": "sidebar-wrapper",
			style: {
				"--sidebar-width": Eg,
				"--sidebar-width-icon": Og,
				...i
			},
			className: V("group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar", r),
			...o,
			children: a
		})
	});
}
function Ng({ side: e = "left", variant: t = "sidebar", collapsible: n = "offcanvas", className: r, children: i, dir: a, ...o }) {
	let { isMobile: s, state: c, openMobile: l, setOpenMobile: u } = jg();
	return n === "none" ? (0, x.jsx)("div", {
		"data-slot": "sidebar",
		className: V("flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground", r),
		...o,
		children: i
	}) : s ? (0, x.jsx)(Th, {
		open: l,
		onOpenChange: u,
		...o,
		children: (0, x.jsxs)(Oh, {
			dir: a,
			"data-sidebar": "sidebar",
			"data-slot": "sidebar",
			"data-mobile": "true",
			className: "w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden",
			style: { "--sidebar-width": Dg },
			side: e,
			children: [(0, x.jsxs)(kh, {
				className: "sr-only",
				children: [(0, x.jsx)(Ah, { children: "Sidebar" }), (0, x.jsx)(jh, { children: "Displays the mobile sidebar." })]
			}), (0, x.jsx)("div", {
				className: "flex h-full w-full flex-col",
				children: i
			})]
		})
	}) : (0, x.jsxs)("div", {
		className: "group peer hidden text-sidebar-foreground md:block",
		"data-state": c,
		"data-collapsible": c === "collapsed" ? n : "",
		"data-variant": t,
		"data-side": e,
		"data-slot": "sidebar",
		children: [(0, x.jsx)("div", {
			"data-slot": "sidebar-gap",
			className: V("transition-[width] duration-200 ease-linear relative w-(--sidebar-width) bg-transparent", "group-data-[collapsible=offcanvas]:w-0", "group-data-[side=right]:rotate-180", t === "floating" || t === "inset" ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)")
		}), (0, x.jsx)("div", {
			"data-slot": "sidebar-container",
			"data-side": e,
			className: V("fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)] md:flex", t === "floating" || t === "inset" ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l", r),
			...o,
			children: (0, x.jsx)("div", {
				"data-sidebar": "sidebar",
				"data-slot": "sidebar-inner",
				className: "bg-sidebar group-data-[variant=floating]:ring-sidebar-border group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:shadow-sm group-data-[variant=floating]:ring-1 flex size-full flex-col",
				children: i
			})
		})]
	});
}
function Pg({ className: e, onClick: t, ...n }) {
	let { toggleSidebar: r } = jg();
	return (0, x.jsxs)(va, {
		"data-sidebar": "trigger",
		"data-slot": "sidebar-trigger",
		variant: "ghost",
		size: "icon-sm",
		className: V("", e),
		onClick: (e) => {
			t?.(e), r();
		},
		...n,
		children: [(0, x.jsx)(jt, { className: "" }), (0, x.jsx)("span", {
			className: "sr-only",
			children: "Toggle Sidebar"
		})]
	});
}
function Fg({ className: e, ...t }) {
	return (0, x.jsx)("main", {
		"data-slot": "sidebar-inset",
		className: V("bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2 relative flex w-full flex-1 flex-col", e),
		...t
	});
}
function Ig({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "sidebar-header",
		"data-sidebar": "header",
		className: V("gap-2 p-2 flex flex-col", e),
		...t
	});
}
function Lg({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "sidebar-footer",
		"data-sidebar": "footer",
		className: V("gap-2 p-2 flex flex-col", e),
		...t
	});
}
function Rg({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "sidebar-content",
		"data-sidebar": "content",
		className: V("no-scrollbar gap-0 flex min-h-0 flex-1 flex-col overflow-auto group-data-[collapsible=icon]:overflow-hidden", e),
		...t
	});
}
function zg({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "sidebar-group",
		"data-sidebar": "group",
		className: V("p-2 relative flex w-full min-w-0 flex-col", e),
		...t
	});
}
function Bg({ className: e, render: t, ...n }) {
	return _c({
		defaultTagName: "div",
		props: Ci({ className: V("text-sidebar-foreground/70 ring-sidebar-ring h-8 rounded-md px-2 text-xs font-medium transition-[margin,opacity] duration-200 ease-linear group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0 focus-visible:ring-2 [&>svg]:size-4 flex shrink-0 items-center outline-hidden [&>svg]:shrink-0", e) }, n),
		render: t,
		state: {
			slot: "sidebar-group-label",
			sidebar: "group-label"
		}
	});
}
function Vg({ className: e, ...t }) {
	return (0, x.jsx)("ul", {
		"data-slot": "sidebar-menu",
		"data-sidebar": "menu",
		className: V("gap-0 flex w-full min-w-0 flex-col", e),
		...t
	});
}
function Hg({ className: e, ...t }) {
	return (0, x.jsx)("li", {
		"data-slot": "sidebar-menu-item",
		"data-sidebar": "menu-item",
		className: V("group/menu-item relative", e),
		...t
	});
}
var Ug = ga("ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground gap-2 rounded-md p-2 text-left text-sm transition-[width,height,padding] group-has-data-[sidebar=menu-action]/menu-item:pr-8 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! focus-visible:ring-2 data-active:font-medium peer/menu-button group/menu-button flex w-full items-center overflow-hidden outline-hidden disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate", {
	variants: {
		variant: {
			default: "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
			outline: "bg-background hover:bg-sidebar-accent hover:text-sidebar-accent-foreground shadow-[0_0_0_1px_var(--sidebar-border)] hover:shadow-[0_0_0_1px_var(--sidebar-accent)]"
		},
		size: {
			default: "h-8 text-sm",
			sm: "h-7 text-xs",
			lg: "h-12 text-sm group-data-[collapsible=icon]:p-0!"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
function Wg({ render: e, isActive: t = !1, variant: n = "default", size: r = "default", tooltip: i, className: a, ...o }) {
	let { isMobile: s, state: c } = jg(), l = _c({
		defaultTagName: "button",
		props: Ci({ className: V(Ug({
			variant: n,
			size: r
		}), a) }, o),
		render: i ? (0, x.jsx)(Sg, { render: e }) : e,
		state: {
			slot: "sidebar-menu-button",
			sidebar: "menu-button",
			size: r,
			active: t
		}
	});
	return i ? (typeof i == "string" && (i = { children: i }), (0, x.jsxs)(xg, { children: [l, (0, x.jsx)(Cg, {
		side: "right",
		align: "center",
		hidden: c !== "collapsed" || s,
		...i
	})] })) : l;
}
function Gg({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "sidebar-menu-badge",
		"data-sidebar": "menu-badge",
		className: V("text-sidebar-foreground peer-hover/menu-button:text-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent-foreground pointer-events-none absolute right-1 flex h-5 min-w-5 rounded-md px-1 text-xs font-medium peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 flex items-center justify-center tabular-nums select-none group-data-[collapsible=icon]:hidden", e),
		...t
	});
}
// node_modules/@base-ui/utils/useControlled.mjs
function Kg({ controlled: e, default: t, name: n, state: r = "value" }) {
	let { current: i } = v.useRef(e !== void 0), [a, o] = v.useState(() => t);
	return [i && e !== void 0 ? e : a, v.useCallback((e) => {
		i || o(e);
	}, [])];
}
// node_modules/@base-ui/react/switch/root/SwitchRootContext.mjs
var qg = v.createContext(void 0);
function Jg() {
	let e = v.useContext(qg);
	if (e === void 0) throw Error(Li(63));
	return e;
}
// node_modules/@base-ui/react/switch/root/SwitchRootDataAttributes.mjs
var Yg = "data-checked", Xg = "data-unchecked", Zg = {
	...wc,
	checked(e) {
		return e ? { [Yg]: "" } : { [Xg]: "" };
	}
}, Qg = v.forwardRef(function(e, t) {
	let { checked: n, className: r, defaultChecked: i, "aria-labelledby": a, form: o, id: s, inputRef: c, name: l, nativeButton: u = !1, onCheckedChange: d, readOnly: f = !1, required: p = !1, disabled: m = !1, render: h, uncheckedValue: g, value: _, style: y, ...b } = e, { clearErrors: S } = kc(), { state: C, setTouched: w, setDirty: T, validityData: E, setFilled: D, validationMode: O, disabled: k, name: A, validation: j } = Dc(), { labelId: M } = Lc(), N = k || m, ee = A ?? l, P = v.useRef(null), F = Ki(P, c, j.inputRef), te = v.useRef(null), ne = nd(N, te), re = Fc(), ie = Vc({ id: s }), ae = u ? void 0 : ie, [oe, se] = Kg({
		controlled: n,
		default: !!i,
		name: "Switch",
		state: "checked"
	});
	rd(te, re, oe, void 0, !N, l), U(() => {
		D(oe);
	}, [oe, D]), id(oe, () => {
		S(ee), T(oe !== E.initialValue), j.change(oe);
	});
	let { getButtonProps: ce, buttonRef: le } = Ui({
		disabled: N,
		native: u
	}), ue = Rc(a, M, P, !u, ae, b["aria-label"]), I = {
		id: u ? ie : re,
		role: "switch",
		"aria-checked": oe,
		"aria-readonly": f || void 0,
		"aria-required": p || void 0,
		"aria-labelledby": ue,
		onFocus() {
			ne(!0);
		},
		onBlur() {
			let e = P.current;
			e && !N && (w(!0), ne(!1), O === "onBlur" && j.commit(e.checked));
		},
		onClick(e) {
			if (f || N) return;
			e.preventDefault();
			let t = P.current;
			t && Hi(t, e);
		}
	}, de = {
		...j.getValidationProps(N),
		checked: oe,
		disabled: N,
		form: o,
		id: ae,
		name: ee,
		required: p,
		style: ee ? Ld : Id,
		tabIndex: -1,
		type: "checkbox",
		"aria-hidden": !0,
		ref: F,
		onChange(e) {
			if (e.nativeEvent.defaultPrevented) return;
			if (f) {
				e.preventDefault();
				return;
			}
			let t = e.currentTarget.checked, n = ad(od, e.nativeEvent);
			d?.(t, n), n.isCanceled || se(t);
		},
		onClick(e) {
			e.stopPropagation();
		},
		onFocus() {
			te.current?.focus();
		},
		..._ === void 0 ? na : { value: _ }
	}, fe = v.useMemo(() => ({
		...C,
		checked: oe,
		disabled: N,
		readOnly: f,
		required: p
	}), [
		C,
		oe,
		N,
		f,
		p
	]), pe = oa("span", e, {
		state: fe,
		ref: [
			t,
			te,
			le
		],
		props: [
			I,
			b,
			ce,
			(e) => j.getValidationProps(N, e)
		],
		stateAttributesMapping: Zg
	});
	return (0, x.jsxs)(qg.Provider, {
		value: fe,
		children: [
			pe,
			!oe && ee && g !== void 0 && (0, x.jsx)("input", {
				type: "hidden",
				form: o,
				name: ee,
				value: g,
				disabled: N
			}),
			(0, x.jsx)("input", {
				...de,
				suppressHydrationWarning: !0
			})
		]
	});
}), $g = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e;
	return oa("span", e, {
		state: Jg(),
		ref: t,
		stateAttributesMapping: Zg,
		props: a
	});
});
// src/components/ui/switch.tsx
function e_({ className: e, size: t = "default", ...n }) {
	return (0, x.jsx)(Qg, {
		"data-slot": "switch",
		"data-size": t,
		className: V("data-checked:bg-primary data-unchecked:bg-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 dark:data-unchecked:bg-input/80 shrink-0 rounded-full border border-transparent focus-visible:ring-3 aria-invalid:ring-3 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:border-transparent data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] peer group/switch relative inline-flex items-center transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-disabled:cursor-not-allowed data-disabled:opacity-50", e),
		...n,
		children: (0, x.jsx)($g, {
			"data-slot": "switch-thumb",
			className: "bg-background dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground rounded-full group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 pointer-events-none block ring-0 transition-transform"
		})
	});
}
// src/components/workbench/theme-toggle.tsx
var t_ = "wb-theme", n_ = "relative after:absolute after:-inset-1 after:content-['']";
function r_() {
	try {
		let e = localStorage.getItem(t_);
		if (e) return e === "dark";
	} catch {}
	return typeof window < "u" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}
function i_() {
	typeof document < "u" && document.documentElement.classList.toggle("dark", r_());
}
function a_() {
	let [e, t] = (0, v.useState)(r_);
	return (0, v.useEffect)(() => {
		document.documentElement.classList.toggle("dark", e);
	}, [e]), (0, x.jsxs)("label", {
		className: "flex items-center gap-2 text-sm text-muted-foreground",
		children: [
			(0, x.jsx)(kt, {
				className: "size-4",
				"aria-hidden": !0
			}),
			(0, x.jsx)("span", {
				className: "sr-only",
				children: "Dark mode"
			}),
			(0, x.jsx)(e_, {
				className: n_,
				checked: e,
				onCheckedChange: (e) => {
					t(e);
					try {
						localStorage.setItem(t_, e ? "dark" : "light");
					} catch {}
					G("theme.toggle", { dark: e });
				}
			})
		]
	});
}
// src/components/workbench/app-shell.tsx
function o_({ className: e }) {
	return (0, x.jsx)(Pg, {
		className: V("-ml-1.5 size-8 shrink-0 md:hidden", e),
		"aria-label": "Open navigation",
		onClick: () => G("nav.toggle")
	});
}
function s_({ brand: e, status: t, groups: n, active: r, onNavigate: i, actions: a, nav: o, footer: s, header: c, aside: l, trigger: u = "shell", children: d }) {
	return (0, v.useEffect)(i_, []), (0, x.jsxs)(Mg, { children: [(0, x.jsxs)(Ng, {
		className: "border-r-0",
		children: [
			(0, x.jsxs)(Ig, {
				className: "px-4 pb-2 pt-5",
				children: [(0, x.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [(0, x.jsx)("span", {
						className: "wb-glow grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground",
						children: (0, x.jsx)(Gt, { className: "size-4" })
					}), (0, x.jsxs)("div", {
						className: "leading-tight",
						children: [(0, x.jsx)("div", {
							className: "font-display text-lg font-bold tracking-tight",
							children: e
						}), t && (0, x.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: t
						})]
					})]
				}), a && !o && (0, x.jsx)("div", {
					className: "flex gap-2 pt-4",
					children: a
				})]
			}),
			(0, x.jsx)(Rg, {
				className: "px-1",
				children: o ?? n.map((e) => (0, x.jsxs)(zg, { children: [(0, x.jsx)(Bg, {
					className: "text-xs font-medium",
					children: e.label
				}), (0, x.jsx)(Vg, { children: e.items.map(({ id: e, label: t, icon: n, count: a }) => (0, x.jsxs)(Hg, { children: [(0, x.jsxs)(Wg, {
					isActive: e === r,
					onClick: () => {
						G("nav.open", { id: e }), i?.(e);
					},
					className: "h-9 text-muted-foreground hover:text-foreground data-[active=true]:bg-background data-[active=true]:font-medium data-[active=true]:text-foreground data-[active=true]:shadow-sm",
					children: [
						(0, x.jsx)(n, { className: V(e === r && "text-primary") }),
						" ",
						(0, x.jsx)("span", { children: t })
					]
				}), a !== void 0 && (0, x.jsx)(Gg, {
					className: "text-xs font-normal tabular-nums text-muted-foreground",
					children: a
				})] }, e)) })] }, e.label))
			}),
			s && (0, x.jsx)(Lg, {
				className: "p-3",
				children: s
			})
		]
	}), (0, x.jsx)(Fg, {
		className: "wb-wash min-w-0",
		children: (0, x.jsxs)("div", {
			className: "flex-1 px-4 pb-8 md:px-8",
			children: [
				u === "shell" && (0, x.jsx)("div", {
					className: "pt-3 md:hidden",
					children: (0, x.jsx)(o_, {})
				}),
				c,
				(0, x.jsxs)("div", {
					className: V("grid grid-cols-1 gap-6 pt-4", l && "xl:grid-cols-[minmax(0,1fr)_360px]"),
					children: [(0, x.jsx)("div", {
						className: "min-w-0 space-y-6",
						children: d
					}), l && (0, x.jsx)("div", {
						className: "min-w-0",
						children: l
					})]
				})
			]
		})
	})] });
}
// src/components/workbench/page-header.tsx
function c_({ crumbs: e = [], title: t, actions: n, lead: r }) {
	return (0, x.jsxs)("header", {
		className: "flex flex-wrap items-center gap-x-3 gap-y-3 pb-2 pt-4 md:pt-6",
		children: [(0, x.jsxs)("div", {
			className: "min-w-0 flex-1 md:flex-none",
			children: [(r || e.length > 0) && (0, x.jsxs)("div", {
				className: "flex min-w-0 items-center gap-1",
				children: [r, e.length > 0 && (0, x.jsx)("nav", {
					"aria-label": "Breadcrumb",
					className: "flex min-w-0 items-center gap-1 text-[13px] text-muted-foreground",
					children: e.map((e, t) => (0, x.jsxs)(v.Fragment, { children: [t > 0 && (0, x.jsx)(Ve, {
						className: "size-3 shrink-0 opacity-60",
						"aria-hidden": !0
					}), (0, x.jsx)("span", {
						className: "truncate",
						children: e
					})] }, e))
				})]
			}), (0, x.jsx)("h1", {
				className: "text-balance font-display text-2xl font-semibold tracking-tight",
				children: t
			})]
		}), n && (0, x.jsx)("div", {
			className: "flex w-full items-center gap-3 md:ml-auto md:w-auto",
			children: n
		})]
	});
}
// node_modules/cmdk/dist/chunk-NZJY6EH4.mjs
var l_ = 1, u_ = .9, d_ = .8, f_ = .17, p_ = .1, m_ = .999, h_ = .9999, g_ = .99, __ = /[\\\/_+.#"@\[\(\{&]/, v_ = /[\\\/_+.#"@\[\(\{&]/g, y_ = /[\s-]/, b_ = /[\s-]/g;
function x_(e, t, n, r, i, a, o) {
	if (a === t.length) return i === e.length ? l_ : g_;
	var s = `${i},${a}`;
	if (o[s] !== void 0) return o[s];
	for (var c = r.charAt(a), l = n.indexOf(c, i), u = 0, d, f, p, m; l >= 0;) d = x_(e, t, n, r, l + 1, a + 1, o), d > u && (l === i ? d *= l_ : __.test(e.charAt(l - 1)) ? (d *= d_, p = e.slice(i, l - 1).match(v_), p && i > 0 && (d *= m_ ** +p.length)) : y_.test(e.charAt(l - 1)) ? (d *= u_, m = e.slice(i, l - 1).match(b_), m && i > 0 && (d *= m_ ** +m.length)) : (d *= f_, i > 0 && (d *= m_ ** +(l - i))), e.charAt(l) !== t.charAt(a) && (d *= h_)), (d < p_ && n.charAt(l - 1) === r.charAt(a + 1) || r.charAt(a + 1) === r.charAt(a) && n.charAt(l - 1) !== r.charAt(a)) && (f = x_(e, t, n, r, l + 1, a + 2, o), f * p_ > d && (d = f * p_)), d > u && (u = d), l = n.indexOf(c, l + 1);
	return o[s] = u, u;
}
function S_(e) {
	return e.toLowerCase().replace(b_, " ");
}
function C_(e, t, n) {
	return e = n && n.length > 0 ? `${e + " " + n.join(" ")}` : e, x_(e, t, S_(e), S_(t), 0, 0, {});
}
// node_modules/@radix-ui/utils/dist/can-use-dom.mjs
var w_ = !!(typeof window < "u" && window.document && window.document.createElement), T_ = Object.defineProperty, E_ = (e, t) => T_(e, "name", {
	value: t,
	configurable: !0
});
function D_(e, t, { checkForDefaultPrevented: n = !0 } = {}) {
	return E_(function(r) {
		if (e?.(r), n === !1 || !r || !r.defaultPrevented) return t?.(r);
	}, "handleEvent");
}
E_(D_, "composeEventHandlers");
function O_(e) {
	if (!w_) throw Error("Cannot access window outside of the DOM");
	return e?.ownerDocument?.defaultView ?? window;
}
E_(O_, "getOwnerWindow");
function k_(e) {
	if (!w_) throw Error("Cannot access document outside of the DOM");
	return e?.ownerDocument ?? document;
}
E_(k_, "getOwnerDocument");
function A_(e, t = !1) {
	let { activeElement: n } = k_(e);
	if (!n?.nodeName) return null;
	if (j_(n) && n.contentDocument) return A_(n.contentDocument.body, t);
	if (t) {
		let e = n.getAttribute("aria-activedescendant");
		if (e) {
			let t = k_(n).getElementById(e);
			if (t) return t;
		}
	}
	return n;
}
E_(A_, "getActiveElement");
function j_(e) {
	return e.tagName === "IFRAME";
}
E_(j_, "isFrame");
// node_modules/@radix-ui/react-compose-refs/dist/index.mjs
var M_ = Object.defineProperty, N_ = (e, t) => M_(e, "name", {
	value: t,
	configurable: !0
});
function P_(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
N_(P_, "setRef");
function F_(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = P_(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : P_(e[t], null);
			}
		};
	};
}
N_(F_, "composeRefs");
function I_(...e) {
	return v.useCallback(F_(...e), e);
}
N_(I_, "useComposedRefs");
// node_modules/@radix-ui/react-context/dist/index.mjs
var L_ = Object.defineProperty, R_ = (e, t) => L_(e, "name", {
	value: t,
	configurable: !0
});
function z_(e, t) {
	let n = v.createContext(t);
	n.displayName = e + "Context";
	let r = R_((e) => {
		let { children: t, ...r } = e, i = v.useMemo(() => r, Object.values(r));
		return (0, x.jsx)(n.Provider, {
			value: i,
			children: t
		});
	}, "Provider");
	r.displayName = e + "Provider";
	function i(r, i = {}) {
		let { optional: a = !1 } = i, o = v.useContext(n);
		if (o) return o;
		if (t !== void 0) return t;
		if (!a) throw Error(`\`${r}\` must be used within \`${e}\``);
	}
	return R_(i, "useContext"), [r, i];
}
R_(z_, "createContext");
function B_(e, t = []) {
	let n = [];
	function r(t, r) {
		let i = v.createContext(r);
		i.displayName = t + "Context";
		let a = n.length;
		n = [...n, r];
		let o = R_((t) => {
			let { scope: n, children: r, ...o } = t, s = n?.[e]?.[a] || i, c = v.useMemo(() => o, Object.values(o));
			return (0, x.jsx)(s.Provider, {
				value: c,
				children: r
			});
		}, "Provider");
		o.displayName = t + "Provider";
		function s(n, o, s = {}) {
			let { optional: c = !1 } = s, l = o?.[e]?.[a] || i, u = v.useContext(l);
			if (u) return u;
			if (r !== void 0) return r;
			if (!c) throw Error(`\`${n}\` must be used within \`${t}\``);
		}
		return R_(s, "useContext"), [o, s];
	}
	R_(r, "createContext");
	let i = R_(() => {
		let t = n.map((e) => v.createContext(e));
		return R_(function(n) {
			let r = n?.[e] || t;
			return v.useMemo(() => ({ [`__scope${e}`]: {
				...n,
				[e]: r
			} }), [n, r]);
		}, "useScope");
	}, "createScope");
	return i.scopeName = e, [r, V_(i, ...t)];
}
R_(B_, "createContextScope");
function V_(...e) {
	let t = e[0];
	if (e.length === 1) return t;
	let n = R_(() => {
		let n = e.map((e) => ({
			useScope: e(),
			scopeName: e.scopeName
		}));
		return R_(function(e) {
			let r = n.reduce((t, { useScope: n, scopeName: r }) => {
				let i = n(e)[`__scope${r}`];
				return {
					...t,
					...i
				};
			}, {});
			return v.useMemo(() => ({ [`__scope${t.scopeName}`]: r }), [r]);
		}, "useComposedScopes");
	}, "createScope");
	return n.scopeName = t.scopeName, n;
}
R_(V_, "composeContextScopes");
// node_modules/@radix-ui/react-use-layout-effect/dist/index.mjs
var H_ = globalThis?.document ? v.useLayoutEffect : () => {}, U_ = Object.defineProperty, W_ = (e, t) => U_(e, "name", {
	value: t,
	configurable: !0
}), G_ = v.useId || (() => void 0), K_ = 0;
function q_(e) {
	let [t, n] = v.useState(G_());
	return H_(() => {
		e || n((e) => e ?? String(K_++));
	}, [e]), e || (t ? `radix-${t}` : "");
}
W_(q_, "useId");
// node_modules/@radix-ui/react-use-effect-event/dist/index.mjs
var J_ = Object.defineProperty, Y_ = (e, t) => J_(e, "name", {
	value: t,
	configurable: !0
}), X_ = v.useEffectEvent, Z_ = v.useInsertionEffect;
function Q_(e) {
	if (typeof X_ == "function") return X_(e);
	let t = v.useRef(() => {
		throw Error("Cannot call an event handler while rendering.");
	});
	return typeof Z_ == "function" ? Z_(() => {
		t.current = e;
	}) : H_(() => {
		t.current = e;
	}), v.useMemo(() => ((...e) => t.current?.(...e)), []);
}
Y_(Q_, "useEffectEvent");
// node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
var $_ = Object.defineProperty, e1 = (e, t) => $_(e, "name", {
	value: t,
	configurable: !0
}), t1 = v.useInsertionEffect || H_;
function n1({ prop: e, defaultProp: t, onChange: n = e1(() => {}, "onChange"), caller: r }) {
	let [i, a, o] = r1({
		defaultProp: t,
		onChange: n
	}), s = e !== void 0;
	return [s ? e : i, v.useCallback((t) => {
		if (s) {
			let n = i1(t) ? t(e) : t;
			n !== e && o.current?.(n);
		} else a(t);
	}, [
		s,
		e,
		a,
		o
	])];
}
e1(n1, "useControllableState");
function r1({ defaultProp: e, onChange: t }) {
	let [n, r] = v.useState(e), i = v.useRef(n), a = v.useRef(t);
	return t1(() => {
		a.current = t;
	}, [t]), v.useEffect(() => {
		i.current !== n && (a.current?.(n), i.current = n);
	}, [n, i]), [
		n,
		r,
		a
	];
}
e1(r1, "useUncontrolledState");
function i1(e) {
	return typeof e == "function";
}
e1(i1, "isFunction");
var a1 = Symbol("RADIX:SYNC_STATE");
function o1(e, t, n, r) {
	let { prop: i, defaultProp: a, onChange: o, caller: s } = t, c = i !== void 0, l = Q_(o), u = [{
		...n,
		state: a
	}];
	r && u.push(r);
	let [d, f] = v.useReducer((t, n) => {
		if (n.type === a1) return {
			...t,
			state: n.state
		};
		let r = e(t, n);
		return c && !Object.is(r.state, t.state) && l(r.state), r;
	}, ...u), p = d.state, m = v.useRef(p);
	v.useEffect(() => {
		m.current !== p && (m.current = p, c || l(p));
	}, [
		p,
		m,
		c
	]);
	let h = v.useMemo(() => i === void 0 ? d : {
		...d,
		state: i
	}, [d, i]);
	return v.useEffect(() => {
		c && !Object.is(i, d.state) && f({
			type: a1,
			state: i
		});
	}, [
		i,
		d.state,
		c
	]), [h, f];
}
e1(o1, "useControllableStateReducer");
// node_modules/@radix-ui/utils/dist/type-checking.mjs
var s1 = Object.defineProperty, c1 = (e, t) => s1(e, "name", {
	value: t,
	configurable: !0
});
function l1(e) {
	return !(!e || {}.toString.call(e) !== "[object Function]");
}
c1(l1, "isFunction");
function u1(e) {
	return typeof e == "object" && !!e && "then" in e;
}
c1(u1, "isPromiseLike");
// node_modules/@radix-ui/utils/dist/react.mjs
var d1 = Object.defineProperty, f1 = (e, t) => d1(e, "name", {
	value: t,
	configurable: !0
}), p1 = v.use, m1 = Symbol.for("react.lazy");
function h1(e) {
	return typeof e == "object" && !!e && "$$typeof" in e && e.$$typeof === m1 && "_payload" in e && u1(e._payload);
}
f1(h1, "isLazyComponent");
function g1(e) {
	let t = e;
	for (; h1(t) && typeof p1 == "function";) t = p1(t._payload);
	return t;
}
f1(g1, "useUnwrappedLazy");
// node_modules/@radix-ui/react-slot/dist/index.mjs
var _1 = Object.defineProperty, v1 = (e, t) => _1(e, "name", {
	value: t,
	configurable: !0
}), y1 = v.use;
function b1(e) {
	let t = v.forwardRef((t, n) => {
		let { children: r, ...i } = t, a = null, o = !1, s = [];
		r = g1(r), v.Children.forEach(r, (e) => {
			if (E1(e)) {
				o = !0;
				let t = e, n = "child" in t.props ? t.props.child : t.props.children;
				for (; h1(n) && typeof y1 == "function";) n = y1(n._payload);
				a = C1(t, n), s.push(a?.props?.children);
			} else s.push(e);
		}), a ? a = v.cloneElement(a, void 0, s) : !o && v.Children.count(r) === 1 && v.isValidElement(r) && (a = r);
		let c = a ? T1(a) : void 0, l = I_(n, c);
		if (!a) {
			if (r || r === 0) throw Error(o ? k1(e) : O1(e));
			return r;
		}
		let u = w1(i, a.props ?? {});
		return a.type !== v.Fragment && (u.ref = n ? l : c), v.cloneElement(a, u);
	});
	return t.displayName = `${e}.Slot`, t;
}
v1(b1, "createSlot");
var x1 = Symbol.for("radix.slottable");
function S1(e) {
	let t = v1((e) => "child" in e ? e.children(e.child) : e.children, "Slottable");
	return t.displayName = `${e}.Slottable`, t.__radixId = x1, t;
}
v1(S1, "createSlottable");
var C1 = v1((e, t) => "child" in e.props ? v.isValidElement(t) ? v.cloneElement(t, void 0, e.props.children(t.props.children)) : null : v.isValidElement(t) ? t : null, "getSlottableElementFromSlottable");
function w1(e, t) {
	let n = { ...t };
	for (let r in t) {
		let i = e[r], a = t[r];
		/^on[A-Z]/.test(r) ? i && a ? n[r] = (...e) => {
			let t = a(...e);
			return i(...e), t;
		} : i && (n[r] = i) : r === "style" ? n[r] = {
			...i,
			...a
		} : r === "className" ? n[r] = [i, a].filter(Boolean).join(" ") : r === "aria-describedby" && (n[r] = D1(a, i));
	}
	return {
		...e,
		...n
	};
}
v1(w1, "mergeProps");
function T1(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
v1(T1, "getElementRef");
function E1(e) {
	return v.isValidElement(e) && typeof e.type == "function" && "__radixId" in e.type && e.type.__radixId === x1;
}
v1(E1, "isSlottable");
function D1(...e) {
	let t = new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
v1(D1, "concatAriaDescribedby");
var O1 = v1((e) => `${e} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), k1 = v1((e) => `${e} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), A1 = Object.defineProperty, j1 = (e, t) => A1(e, "name", {
	value: t,
	configurable: !0
}), M1 = [
	"a",
	"button",
	"div",
	"form",
	"h2",
	"h3",
	"img",
	"input",
	"label",
	"li",
	"nav",
	"ol",
	"p",
	"select",
	"span",
	"svg",
	"ul"
].reduce((e, t) => {
	let n = b1(`Primitive.${t}`), r = v.forwardRef((e, r) => {
		let { asChild: i, ...a } = e, o = i ? n : t;
		return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), (0, x.jsx)(o, {
			...a,
			ref: r
		});
	});
	return r.displayName = `Primitive.${t}`, {
		...e,
		[t]: r
	};
}, {});
function N1(e, t) {
	e && Q.flushSync(() => e.dispatchEvent(t));
}
j1(N1, "dispatchDiscreteCustomEvent");
// node_modules/@radix-ui/react-use-callback-ref/dist/index.mjs
var P1 = Object.defineProperty, F1 = (e, t) => P1(e, "name", {
	value: t,
	configurable: !0
}), I1 = v.useInsertionEffect;
function L1(e) {
	let t = v.useRef(e);
	return typeof I1 == "function" ? I1(() => {
		t.current = e;
	}) : H_(() => {
		t.current = e;
	}), v.useMemo(() => ((...e) => t.current?.(...e)), []);
}
F1(L1, "useCallbackRef");
// node_modules/@radix-ui/react-dismissable-layer/dist/index.mjs
var R1 = Object.defineProperty, z1 = (e, t) => R1(e, "name", {
	value: t,
	configurable: !0
}), B1 = "dismissableLayer.update", V1 = "dismissableLayer.pointerDownOutside", H1 = "dismissableLayer.focusOutside", U1, W1 = v.createContext({
	layers: new Set(),
	layersWithOutsidePointerEventsDisabled: new Set(),
	branches: new Set(),
	dismissableSurfaces: new Set()
}), G1 = v.forwardRef(z1(function(e, t) {
	let { disableOutsidePointerEvents: n = !1, deferPointerDownOutside: r = !1, onEscapeKeyDown: i, onPointerDownOutside: a, onFocusOutside: o, onInteractOutside: s, onDismiss: c, ...l } = e, u = v.useContext(W1), [d, f] = v.useState(null), p = d?.ownerDocument ?? globalThis?.document, [, m] = v.useState({}), h = I_(t, f), g = Array.from(u.layers), [_] = [...u.layersWithOutsidePointerEventsDisabled].slice(-1), y = _ ? g.indexOf(_) : -1, b = d ? g.indexOf(d) : -1, S = u.layersWithOutsidePointerEventsDisabled.size > 0 || n, C = b >= y, w = v.useRef(!1), T = Y1((e) => {
		a?.(e), s?.(e), e.defaultPrevented || c?.();
	}, {
		ownerDocument: p,
		deferPointerDownOutside: r,
		isDeferredPointerDownOutsideRef: w,
		dismissableSurfaces: u.dismissableSurfaces,
		shouldHandlePointerDownOutside: v.useCallback((e) => {
			if (!(e instanceof Node)) return !1;
			let t = [...u.branches].some((t) => t.contains(e));
			return C && !t;
		}, [u.branches, C])
	}), E = X1((e) => {
		if (r && w.current) return;
		let t = e.target;
		[...u.branches].some((e) => e.contains(t)) || (o?.(e), s?.(e), e.defaultPrevented || c?.());
	}, p), D = d ? b === g.length - 1 : !1, O = L1((e) => {
		e.key === "Escape" && (e.isComposing || e.keyCode === 229 || (i?.(e), !e.defaultPrevented && c && (e.preventDefault(), c())));
	});
	return v.useEffect(() => {
		if (D) return p.addEventListener("keydown", O, { capture: !0 }), () => p.removeEventListener("keydown", O, { capture: !0 });
	}, [
		p,
		D,
		O
	]), v.useEffect(() => {
		if (d) return n && (u.layersWithOutsidePointerEventsDisabled.size === 0 && (U1 = p.body.style.pointerEvents, p.body.style.pointerEvents = "none"), u.layersWithOutsidePointerEventsDisabled.add(d)), u.layers.add(d), Z1(), () => {
			n && (u.layersWithOutsidePointerEventsDisabled.delete(d), u.layersWithOutsidePointerEventsDisabled.size === 0 && (p.body.style.pointerEvents = U1));
		};
	}, [
		d,
		p,
		n,
		u
	]), v.useEffect(() => () => {
		d && (u.layers.delete(d), u.layersWithOutsidePointerEventsDisabled.delete(d), Z1());
	}, [d, u]), v.useEffect(() => {
		let e = z1(() => m({}), "handleUpdate");
		return document.addEventListener(B1, e), () => document.removeEventListener(B1, e);
	}, []), (0, x.jsx)(M1.div, {
		...l,
		ref: h,
		style: {
			pointerEvents: S ? C ? "auto" : "none" : void 0,
			...e.style
		},
		onFocusCapture: D_(e.onFocusCapture, E.onFocusCapture),
		onBlurCapture: D_(e.onBlurCapture, E.onBlurCapture),
		onPointerDownCapture: D_(e.onPointerDownCapture, T.onPointerDownCapture)
	});
}, "DismissableLayer")), K1 = z1(() => {}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function q1() {
	let e = v.useContext(W1), [t, n] = v.useState(null);
	return v.useEffect(() => {
		if (t) return e.dismissableSurfaces.add(t), t.addEventListener("click", K1), () => {
			e.dismissableSurfaces.delete(t), t.removeEventListener("click", K1);
		};
	}, [t, e.dismissableSurfaces]), n;
}
z1(q1, "useDismissableLayerSurface");
var J1 = z1(() => !0, "IS_TRUE");
function Y1(e, t) {
	let { ownerDocument: n = globalThis?.document, deferPointerDownOutside: r = !1, isDeferredPointerDownOutsideRef: i, dismissableSurfaces: a, shouldHandlePointerDownOutside: o = J1 } = t, s = L1(e), c = v.useRef(!1), l = v.useRef(!1), u = v.useRef(new Map()), d = v.useRef((e) => {});
	return v.useEffect(() => {
		let e = !0, t = new Set();
		function f() {
			l.current = !1, i.current = !1, u.current.clear();
		}
		z1(f, "resetOutsideInteraction");
		function p() {
			return Array.from(u.current.values()).some(Boolean);
		}
		z1(p, "isOutsideInteractionIntercepted");
		function m(e) {
			if (!l.current) return;
			let n = e.target;
			if (n instanceof Node && [...a].some((e) => e.contains(n)) || u.current.set(e.type, !0), e.type === "click") {
				let n = window.setTimeout(() => {
					t.delete(n), l.current && d.current(e);
				}, 0);
				t.add(n);
			}
		}
		z1(m, "handleInteractionCapture");
		function h(e) {
			l.current && u.current.set(e.type, !1);
		}
		z1(h, "handleInteractionBubble");
		let g = z1((t) => {
			if (t.target && !c.current) {
				let a = function() {
					n.removeEventListener("click", d.current);
					let e = p();
					f(), e || Q1(V1, s, m, { discrete: !0 });
				};
				if (z1(a, "handleAndDispatchPointerDownOutsideEvent"), !o(t.target)) {
					n.removeEventListener("click", d.current), f(), c.current = !1;
					return;
				}
				let m = { originalEvent: t };
				l.current = !0, i.current = r && t.button === 0, u.current.clear(), !r || t.button !== 0 ? a() : (n.removeEventListener("click", d.current), d.current = (t) => {
					t.isTrusted ? a() : queueMicrotask(() => {
						e && l.current && a();
					});
				}, n.addEventListener("click", d.current, { once: !0 }));
			} else n.removeEventListener("click", d.current), f();
			c.current = !1;
		}, "handlePointerDown"), _ = [
			"pointerup",
			"mousedown",
			"mouseup",
			"touchstart",
			"touchend",
			"click"
		];
		for (let e of _) n.addEventListener(e, m, !0), n.addEventListener(e, h);
		let v = window.setTimeout(() => {
			t.delete(v), n.addEventListener("pointerdown", g);
		}, 0);
		return t.add(v), () => {
			e = !1, f();
			for (let e of t) window.clearTimeout(e);
			n.removeEventListener("pointerdown", g), n.removeEventListener("click", d.current);
			for (let e of _) n.removeEventListener(e, m, !0), n.removeEventListener(e, h);
		};
	}, [
		n,
		s,
		r,
		i,
		a,
		o
	]), { onPointerDownCapture: z1(() => c.current = !0, "onPointerDownCapture") };
}
z1(Y1, "usePointerDownOutside");
function X1(e, t = globalThis?.document) {
	let n = L1(e), r = v.useRef(!1);
	return v.useEffect(() => {
		let e = z1((e) => {
			e.target && !r.current && Q1(H1, n, { originalEvent: e }, { discrete: !1 });
		}, "handleFocus");
		return t.addEventListener("focusin", e), () => t.removeEventListener("focusin", e);
	}, [t, n]), {
		onFocusCapture: z1(() => r.current = !0, "onFocusCapture"),
		onBlurCapture: z1(() => r.current = !1, "onBlurCapture")
	};
}
z1(X1, "useFocusOutside");
function Z1() {
	let e = new CustomEvent(B1);
	document.dispatchEvent(e);
}
z1(Z1, "dispatchUpdate");
function Q1(e, t, n, { discrete: r }) {
	let i = n.originalEvent.target, a = new CustomEvent(e, {
		bubbles: !1,
		cancelable: !0,
		detail: n
	});
	t && i.addEventListener(e, t, { once: !0 }), r ? N1(i, a) : i.dispatchEvent(a);
}
z1(Q1, "handleAndDispatchCustomEvent");
// node_modules/@radix-ui/react-focus-scope/dist/index.mjs
var $1 = Object.defineProperty, e0 = (e, t) => $1(e, "name", {
	value: t,
	configurable: !0
}), t0 = "focusScope.autoFocusOnMount", n0 = "focusScope.autoFocusOnUnmount", r0 = {
	bubbles: !1,
	cancelable: !0
}, i0 = v.forwardRef(e0(function(e, t) {
	let { loop: n = !1, trapped: r = !1, branches: i, onMountAutoFocus: a, onUnmountAutoFocus: o, ...s } = e, [c, l] = v.useState(null), u = L1(a), d = L1(o), f = v.useRef(null), p = I_(t, l), m = v.useRef(i);
	v.useEffect(() => {
		m.current = i;
	});
	let h = v.useCallback((e) => {
		if (!e) return !1;
		if (c?.contains(e)) return !0;
		let t = m.current;
		return t ? t.some((t) => t.contains(e)) : !1;
	}, [c]), g = v.useRef({
		paused: !1,
		pause() {
			this.paused = !0;
		},
		resume() {
			this.paused = !1;
		}
	}).current;
	v.useEffect(() => {
		if (!r) return;
		function e(e) {
			if (g.paused || !c) return;
			let t = e.target;
			h(t) ? f.current = t : h0(f.current, { select: !0 });
		}
		e0(e, "handleFocusIn");
		function t(e) {
			if (g.paused || !c) return;
			let t = e.relatedTarget;
			t !== null && (h(t) || h0(f.current, { select: !0 }));
		}
		e0(t, "handleFocusOut");
		function n(e) {
			if (document.activeElement === document.body && !h(f.current)) {
				for (let t of e) if (t.removedNodes.length > 0) {
					h0(c);
					return;
				}
			}
		}
		e0(n, "handleMutations"), document.addEventListener("focusin", e), document.addEventListener("focusout", t);
		let i = new MutationObserver(n);
		return c && i.observe(c, {
			childList: !0,
			subtree: !0
		}), () => {
			document.removeEventListener("focusin", e), document.removeEventListener("focusout", t), i.disconnect();
		};
	}, [
		r,
		c,
		g.paused,
		h
	]), v.useEffect(() => {
		if (c) {
			g0.add(g);
			let e = document.activeElement;
			if (!c.contains(e)) {
				let t = new CustomEvent(t0, r0);
				c.addEventListener(t0, u), c.dispatchEvent(t), t.defaultPrevented || (l0(y0(d0(c)), { select: !0 }), document.activeElement === e && h0(c));
			}
			return () => {
				c.removeEventListener(t0, u);
				let t = c.ownerDocument, n = CustomEvent;
				setTimeout(() => {
					let r = new n(n0, r0);
					c.addEventListener(n0, d), c.dispatchEvent(r), r.defaultPrevented || h0(e ?? t.body, { select: !0 }), c.removeEventListener(n0, d), g0.remove(g);
				}, 0);
			};
		}
	}, [
		c,
		u,
		d,
		g
	]);
	let _ = v.useCallback((e) => {
		if (!n && !r || g.paused || e.nativeEvent.isComposing || e.keyCode === 229) return;
		let t = e.key === "Tab" && !e.altKey && !e.ctrlKey && !e.metaKey, i = document.activeElement;
		if (t && i) {
			let t = e.currentTarget, [r, a] = u0(t);
			r && a ? !e.shiftKey && i === a ? (e.preventDefault(), n && h0(r, { select: !0 })) : e.shiftKey && i === r && (e.preventDefault(), n && h0(a, { select: !0 })) : i === t && e.preventDefault();
		}
	}, [
		n,
		r,
		g.paused
	]);
	return (0, x.jsx)(M1.div, {
		tabIndex: -1,
		...s,
		ref: p,
		onKeyDown: _
	});
}, "FocusScope")), a0 = v.createContext(null);
function o0({ registry: e, children: t }) {
	return e ? (0, x.jsx)(a0.Provider, {
		value: e,
		children: t
	}) : t;
}
e0(o0, "FocusScopeBranchProvider");
function s0() {
	let [e, t] = v.useState([]);
	return {
		nodes: e,
		registry: v.useMemo(() => ({
			add: e0((e) => t((t) => t.includes(e) ? t : [...t, e]), "add"),
			remove: e0((e) => t((t) => t.filter((t) => t !== e)), "remove")
		}), [])
	};
}
e0(s0, "useFocusScopeBranchRegistry");
function c0(e) {
	let t = v.useContext(a0);
	v.useEffect(() => {
		if (e && t) return t.add(e), () => t.remove(e);
	}, [e, t]);
}
e0(c0, "useFocusScopeBranch");
function l0(e, { select: t = !1 } = {}) {
	let n = document.activeElement;
	for (let r of e) if (h0(r, { select: t }), document.activeElement !== n) return;
}
e0(l0, "focusFirst");
function u0(e) {
	let t = d0(e);
	return [f0(t, e), f0(t.reverse(), e)];
}
e0(u0, "getTabbableEdges");
function d0(e) {
	let t = [], n = e.ownerDocument.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: e0((e) => {
		let t = e.tagName === "INPUT" && e.type === "hidden";
		return e.disabled || e.hidden || t ? NodeFilter.FILTER_SKIP : e.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	}, "acceptNode") });
	for (; n.nextNode();) t.push(n.currentNode);
	return t;
}
e0(d0, "getTabbableCandidates");
function f0(e, t) {
	let n = typeof t.checkVisibility == "function" && t.checkVisibility({ checkVisibilityCSS: !0 });
	for (let r of e) if (!(n ? !r.checkVisibility({ checkVisibilityCSS: !0 }) : p0(r, { upTo: t }))) return r;
}
e0(f0, "findVisible");
function p0(e, { upTo: t }) {
	if (getComputedStyle(e).visibility === "hidden") return !0;
	for (; e;) {
		if (t !== void 0 && e === t) return !1;
		if (getComputedStyle(e).display === "none") return !0;
		e = e.parentElement;
	}
	return !1;
}
e0(p0, "isHidden");
function m0(e) {
	return e.tagName === "INPUT" && typeof e.select == "function";
}
e0(m0, "isSelectableInput");
function h0(e, { select: t = !1 } = {}) {
	if (e && e.focus) {
		let n = (e.ownerDocument ?? document).activeElement;
		e.focus({ preventScroll: !0 }), e !== n && m0(e) && t && e.select();
	}
}
e0(h0, "focus");
var g0 = _0();
function _0() {
	let e = [];
	return {
		add(t) {
			let n = e[0];
			t !== n && n?.pause(), e = v0(e, t), e.unshift(t);
		},
		remove(t) {
			e = v0(e, t), e[0]?.resume();
		}
	};
}
e0(_0, "createFocusScopesStack");
function v0(e, t) {
	let n = [...e], r = n.indexOf(t);
	return r !== -1 && n.splice(r, 1), n;
}
e0(v0, "arrayRemove");
function y0(e) {
	return e.filter((e) => e.tagName !== "A");
}
e0(y0, "removeLinks");
// node_modules/@radix-ui/react-portal/dist/index.mjs
var b0 = Object.defineProperty, x0 = v.forwardRef(((e, t) => b0(e, "name", {
	value: t,
	configurable: !0
}))(function(e, t) {
	let { container: n, ...r } = e, [i, a] = v.useState(!1);
	H_(() => a(!0), []);
	let o = n || i && globalThis?.document?.body;
	return o ? Q.createPortal((0, x.jsx)(M1.div, {
		...r,
		ref: t
	}), o) : null;
}, "Portal")), S0 = Object.defineProperty, C0 = (e, t) => S0(e, "name", {
	value: t,
	configurable: !0
});
function w0(e, t) {
	return v.useReducer((e, n) => t[e][n] ?? e, e);
}
C0(w0, "useStateMachine");
var T0 = C0((e) => {
	let { present: t, children: n } = e, r = E0(t), i = typeof n == "function" ? n({ present: r.isPresent }) : v.Children.only(n), a = O0(r.ref, A0(i));
	return typeof n == "function" || r.isPresent ? v.cloneElement(i, { ref: a }) : null;
}, "Presence");
function E0(e) {
	let [t, n] = v.useState(), r = v.useRef(null), i = v.useRef(e), a = v.useRef("none"), o = v.useRef(void 0), [s, c] = w0(e ? "mounted" : "unmounted", {
		mounted: {
			UNMOUNT: "unmounted",
			ANIMATION_OUT: "unmountSuspended"
		},
		unmountSuspended: {
			MOUNT: "mounted",
			ANIMATION_END: "unmounted"
		},
		unmounted: { MOUNT: "mounted" }
	});
	return v.useEffect(() => {
		s === "mounted" ? (a.current = o.current ?? k0(r.current), o.current = void 0) : a.current = "none";
	}, [s]), H_(() => {
		let t = r.current, n = i.current;
		if (n !== e) {
			let r = a.current, s = k0(t);
			e ? (o.current = s, c("MOUNT")) : s === "none" || t?.display === "none" ? c("UNMOUNT") : c(n && r !== s ? "ANIMATION_OUT" : "UNMOUNT"), i.current = e;
		}
	}, [e, c]), H_(() => {
		if (t) {
			let e, n = t.ownerDocument.defaultView ?? window, o = C0((a) => {
				let o = k0(r.current).includes(CSS.escape(a.animationName));
				if (a.target === t && o && (c("ANIMATION_END"), !i.current)) {
					let r = t.style.animationFillMode;
					t.style.animationFillMode = "forwards", e = n.setTimeout(() => {
						t.style.animationFillMode === "forwards" && (t.style.animationFillMode = r);
					});
				}
			}, "handleAnimationEnd"), s = C0((e) => {
				e.target === t && (a.current = k0(r.current));
			}, "handleAnimationStart");
			return t.addEventListener("animationstart", s), t.addEventListener("animationcancel", o), t.addEventListener("animationend", o), () => {
				n.clearTimeout(e), t.removeEventListener("animationstart", s), t.removeEventListener("animationcancel", o), t.removeEventListener("animationend", o);
			};
		}
		c("ANIMATION_END");
	}, [t, c]), {
		isPresent: ["mounted", "unmountSuspended"].includes(s),
		ref: v.useCallback((e) => {
			if (e) {
				let t = getComputedStyle(e);
				r.current = t, o.current = k0(t);
			} else r.current = null;
			n(e);
		}, [])
	};
}
C0(E0, "usePresence");
function D0(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
C0(D0, "setRef");
function O0(...e) {
	let t = v.useRef(e);
	return t.current = e, v.useCallback((e) => {
		let n = t.current, r = !1, i = n.map((t) => {
			let n = D0(t, e);
			return !r && typeof n == "function" && (r = !0), n;
		});
		if (r) return () => {
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				typeof t == "function" ? t() : D0(n[e], null);
			}
		};
	}, []);
}
C0(O0, "useStableComposedRefs");
function k0(e) {
	return e?.animationName || "none";
}
C0(k0, "getAnimationName");
function A0(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
C0(A0, "getElementRef");
// node_modules/@radix-ui/react-focus-guards/dist/index.mjs
var j0 = Object.defineProperty, M0 = (e, t) => j0(e, "name", {
	value: t,
	configurable: !0
}), N0 = 0, P0 = null;
function F0(e) {
	return I0(), e.children;
}
M0(F0, "FocusGuards");
function I0() {
	v.useEffect(() => {
		P0 ||= {
			start: L0(),
			end: L0()
		};
		let { start: e, end: t } = P0;
		return document.body.firstElementChild !== e && document.body.insertAdjacentElement("afterbegin", e), document.body.lastElementChild !== t && document.body.insertAdjacentElement("beforeend", t), N0++, () => {
			N0 === 1 && (P0?.start.remove(), P0?.end.remove(), P0 = null), N0 = Math.max(0, N0 - 1);
		};
	}, []);
}
M0(I0, "useFocusGuards");
function L0() {
	let e = document.createElement("span");
	return e.setAttribute("data-radix-focus-guard", ""), e.tabIndex = 0, e.style.outline = "none", e.style.opacity = "0", e.style.position = "fixed", e.style.pointerEvents = "none", e;
}
M0(L0, "createFocusGuard");
// node_modules/tslib/tslib.es6.mjs
var R0 = function() {
	return R0 = Object.assign || function(e) {
		for (var t, n = 1, r = arguments.length; n < r; n++) for (var i in t = arguments[n]) Object.prototype.hasOwnProperty.call(t, i) && (e[i] = t[i]);
		return e;
	}, R0.apply(this, arguments);
};
function z0(e, t) {
	var n = {};
	for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && t.indexOf(r) < 0 && (n[r] = e[r]);
	if (e != null && typeof Object.getOwnPropertySymbols == "function") for (var i = 0, r = Object.getOwnPropertySymbols(e); i < r.length; i++) t.indexOf(r[i]) < 0 && Object.prototype.propertyIsEnumerable.call(e, r[i]) && (n[r[i]] = e[r[i]]);
	return n;
}
function B0(e, t, n) {
	if (n || arguments.length === 2) for (var r = 0, i = t.length, a; r < i; r++) (a || !(r in t)) && (a ||= Array.prototype.slice.call(t, 0, r), a[r] = t[r]);
	return e.concat(a || Array.prototype.slice.call(t));
}
// node_modules/react-remove-scroll-bar/dist/es2015/constants.js
var V0 = "right-scroll-bar-position", H0 = "width-before-scroll-bar", U0 = "with-scroll-bars-hidden", W0 = "--removed-body-scroll-bar-size";
// node_modules/use-callback-ref/dist/es2015/assignRef.js
function G0(e, t) {
	return typeof e == "function" ? e(t) : e && (e.current = t), e;
}
// node_modules/use-callback-ref/dist/es2015/useRef.js
function K0(e, t) {
	var n = (0, v.useState)(function() {
		return {
			value: e,
			callback: t,
			facade: {
				get current() {
					return n.value;
				},
				set current(e) {
					var t = n.value;
					t !== e && (n.value = e, n.callback(e, t));
				}
			}
		};
	})[0];
	return n.callback = t, n.facade;
}
// node_modules/use-callback-ref/dist/es2015/useMergeRef.js
var q0 = typeof window < "u" ? v.useLayoutEffect : v.useEffect, J0 = new WeakMap();
function Y0(e, t) {
	var n = K0(t || null, function(t) {
		return e.forEach(function(e) {
			return G0(e, t);
		});
	});
	return q0(function() {
		var t = J0.get(n);
		if (t) {
			var r = new Set(t), i = new Set(e), a = n.current;
			r.forEach(function(e) {
				i.has(e) || G0(e, null);
			}), i.forEach(function(e) {
				r.has(e) || G0(e, a);
			});
		}
		J0.set(n, e);
	}, [e]), n;
}
// node_modules/use-sidecar/dist/es2015/medium.js
function X0(e) {
	return e;
}
function Z0(e, t) {
	t === void 0 && (t = X0);
	var n = [], r = !1;
	return {
		read: function() {
			if (r) throw Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
			return n.length ? n[n.length - 1] : e;
		},
		useMedium: function(e) {
			var i = t(e, r);
			return n.push(i), function() {
				n = n.filter(function(e) {
					return e !== i;
				});
			};
		},
		assignSyncMedium: function(e) {
			for (r = !0; n.length;) {
				var t = n;
				n = [], t.forEach(e);
			}
			n = {
				push: function(t) {
					return e(t);
				},
				filter: function() {
					return n;
				}
			};
		},
		assignMedium: function(e) {
			r = !0;
			var t = [];
			if (n.length) {
				var i = n;
				n = [], i.forEach(e), t = n;
			}
			var a = function() {
				var n = t;
				t = [], n.forEach(e);
			}, o = function() {
				return Promise.resolve().then(a);
			};
			o(), n = {
				push: function(e) {
					t.push(e), o();
				},
				filter: function(e) {
					return t = t.filter(e), n;
				}
			};
		}
	};
}
function Q0(e) {
	e === void 0 && (e = {});
	var t = Z0(null);
	return t.options = R0({
		async: !0,
		ssr: !1
	}, e), t;
}
// node_modules/use-sidecar/dist/es2015/exports.js
var $0 = function(e) {
	var t = e.sideCar, n = z0(e, ["sideCar"]);
	if (!t) throw Error("Sidecar: please provide `sideCar` property to import the right car");
	var r = t.read();
	if (!r) throw Error("Sidecar medium not found");
	return v.createElement(r, R0({}, n));
};
$0.isSideCarExport = !0;
function ev(e, t) {
	return e.useMedium(t), $0;
}
// node_modules/react-remove-scroll/dist/es2015/medium.js
var tv = Q0(), nv = function() {}, rv = v.forwardRef(function(e, t) {
	var n = v.useRef(null), r = v.useState({
		onScrollCapture: nv,
		onWheelCapture: nv,
		onTouchMoveCapture: nv
	}), i = r[0], a = r[1], o = e.forwardProps, s = e.children, c = e.className, l = e.removeScrollBar, u = e.enabled, d = e.shards, f = e.sideCar, p = e.noRelative, m = e.noIsolation, h = e.inert, g = e.allowPinchZoom, _ = e.as, y = _ === void 0 ? "div" : _, b = e.gapMode, x = z0(e, [
		"forwardProps",
		"children",
		"className",
		"removeScrollBar",
		"enabled",
		"shards",
		"sideCar",
		"noRelative",
		"noIsolation",
		"inert",
		"allowPinchZoom",
		"as",
		"gapMode"
	]), S = f, C = Y0([n, t]), w = R0(R0({}, x), i);
	return v.createElement(v.Fragment, null, u && v.createElement(S, {
		sideCar: tv,
		removeScrollBar: l,
		shards: d,
		noRelative: p,
		noIsolation: m,
		inert: h,
		setCallbacks: a,
		allowPinchZoom: !!g,
		lockRef: n,
		gapMode: b
	}), o ? v.cloneElement(v.Children.only(s), R0(R0({}, w), { ref: C })) : v.createElement(y, R0({}, w, {
		className: c,
		ref: C
	}), s));
});
rv.defaultProps = {
	enabled: !0,
	removeScrollBar: !0,
	inert: !1
}, rv.classNames = {
	fullWidth: H0,
	zeroRight: V0
};
// node_modules/get-nonce/dist/es2015/index.js
var iv = function() {
	if (typeof __webpack_nonce__ < "u") return __webpack_nonce__;
};
// node_modules/react-style-singleton/dist/es2015/singleton.js
function av() {
	if (!document) return null;
	var e = document.createElement("style");
	e.type = "text/css";
	var t = iv();
	return t && e.setAttribute("nonce", t), e;
}
function ov(e, t) {
	e.styleSheet ? e.styleSheet.cssText = t : e.appendChild(document.createTextNode(t));
}
function sv(e) {
	(document.head || document.getElementsByTagName("head")[0]).appendChild(e);
}
var cv = function() {
	var e = 0, t = null;
	return {
		add: function(n) {
			e == 0 && (t = av()) && (ov(t, n), sv(t)), e++;
		},
		remove: function() {
			e--, !e && t && (t.parentNode && t.parentNode.removeChild(t), t = null);
		}
	};
}, lv = function() {
	var e = cv();
	return function(t, n) {
		v.useEffect(function() {
			return e.add(t), function() {
				e.remove();
			};
		}, [t && n]);
	};
}, uv = function() {
	var e = lv();
	return function(t) {
		return e(t.styles, t.dynamic), null;
	};
}, dv = {
	left: 0,
	top: 0,
	right: 0,
	gap: 0
}, fv = function(e) {
	return parseInt(e || "", 10) || 0;
}, pv = function(e) {
	var t = window.getComputedStyle(document.body), n = t[e === "padding" ? "paddingLeft" : "marginLeft"], r = t[e === "padding" ? "paddingTop" : "marginTop"], i = t[e === "padding" ? "paddingRight" : "marginRight"];
	return [
		fv(n),
		fv(r),
		fv(i)
	];
}, mv = function(e) {
	if (e === void 0 && (e = "margin"), typeof window > "u") return dv;
	var t = pv(e), n = document.documentElement.clientWidth, r = window.innerWidth;
	return {
		left: t[0],
		top: t[1],
		right: t[2],
		gap: Math.max(0, r - n + t[2] - t[0])
	};
}, hv = uv(), gv = "data-scroll-locked", _v = function(e, t, n, r) {
	var i = e.left, a = e.top, o = e.right, s = e.gap;
	return n === void 0 && (n = "margin"), `
  .${U0} {
   overflow: hidden ${r};
   padding-right: ${s}px ${r};
  }
  body[${gv}] {
    overflow: hidden ${r};
    overscroll-behavior: contain;
    ${[
		t && `position: relative ${r};`,
		n === "margin" && `
    padding-left: ${i}px;
    padding-top: ${a}px;
    padding-right: ${o}px;
    margin-left:0;
    margin-top:0;
    margin-right: ${s}px ${r};
    `,
		n === "padding" && `padding-right: ${s}px ${r};`
	].filter(Boolean).join("")}
  }
  
  .${V0} {
    right: ${s}px ${r};
  }
  
  .${H0} {
    margin-right: ${s}px ${r};
  }
  
  .${V0} .${V0} {
    right: 0 ${r};
  }
  
  .${H0} .${H0} {
    margin-right: 0 ${r};
  }
  
  body[${gv}] {
    ${W0}: ${s}px;
  }
`;
}, vv = function() {
	var e = parseInt(document.body.getAttribute("data-scroll-locked") || "0", 10);
	return isFinite(e) ? e : 0;
}, yv = function() {
	v.useEffect(function() {
		return document.body.setAttribute(gv, (vv() + 1).toString()), function() {
			var e = vv() - 1;
			e <= 0 ? document.body.removeAttribute(gv) : document.body.setAttribute(gv, e.toString());
		};
	}, []);
}, bv = function(e) {
	var t = e.noRelative, n = e.noImportant, r = e.gapMode, i = r === void 0 ? "margin" : r;
	yv();
	var a = v.useMemo(function() {
		return mv(i);
	}, [i]);
	return v.createElement(hv, { styles: _v(a, !t, i, n ? "" : "!important") });
}, xv = !1;
if (typeof window < "u") try {
	var Sv = Object.defineProperty({}, "passive", { get: function() {
		return xv = !0, !0;
	} });
	window.addEventListener("test", Sv, Sv), window.removeEventListener("test", Sv, Sv);
} catch {
	xv = !1;
}
var Cv = xv ? { passive: !1 } : !1, wv = function(e) {
	return e.tagName === "TEXTAREA";
}, Tv = function(e, t) {
	if (!(e instanceof Element)) return !1;
	var n = window.getComputedStyle(e);
	return n[t] !== "hidden" && !(n.overflowY === n.overflowX && !wv(e) && n[t] === "visible");
}, Ev = function(e) {
	return Tv(e, "overflowY");
}, Dv = function(e) {
	return Tv(e, "overflowX");
}, Ov = function(e, t) {
	var n = t.ownerDocument, r = t;
	do {
		if (typeof ShadowRoot < "u" && r instanceof ShadowRoot && (r = r.host), jv(e, r)) {
			var i = Mv(e, r);
			if (i[1] > i[2]) return !0;
		}
		r = r.parentNode;
	} while (r && r !== n.body);
	return !1;
}, kv = function(e) {
	return [
		e.scrollTop,
		e.scrollHeight,
		e.clientHeight
	];
}, Av = function(e) {
	return [
		e.scrollLeft,
		e.scrollWidth,
		e.clientWidth
	];
}, jv = function(e, t) {
	return e === "v" ? Ev(t) : Dv(t);
}, Mv = function(e, t) {
	return e === "v" ? kv(t) : Av(t);
}, Nv = function(e, t) {
	return e === "h" && t === "rtl" ? -1 : 1;
}, Pv = function(e, t, n, r, i) {
	var a = Nv(e, window.getComputedStyle(t).direction), o = a * r, s = n.target, c = t.contains(s), l = !1, u = o > 0, d = 0, f = 0;
	do {
		if (!s) break;
		var p = Mv(e, s), m = p[0], h = p[1] - p[2] - a * m;
		(m || h) && jv(e, s) && (d += h, f += m);
		var g = s.parentNode;
		s = g && g.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? g.host : g;
	} while (!c && s !== document.body || c && (t.contains(s) || t === s));
	return (u && (i && Math.abs(d) < 1 || !i && o > d) || !u && (i && Math.abs(f) < 1 || !i && -o > f)) && (l = !0), l;
}, Fv = function(e) {
	return "changedTouches" in e ? [e.changedTouches[0].clientX, e.changedTouches[0].clientY] : [0, 0];
}, Iv = function(e) {
	return [e.deltaX, e.deltaY];
}, Lv = function(e) {
	return e && "current" in e ? e.current : e;
}, Rv = function(e, t) {
	return e[0] === t[0] && e[1] === t[1];
}, zv = function(e) {
	return `
  .block-interactivity-${e} {pointer-events: none;}
  .allow-interactivity-${e} {pointer-events: all;}
`;
}, Bv = 0, Vv = [];
function Hv(e) {
	var t = v.useRef([]), n = v.useRef([0, 0]), r = v.useRef(), i = v.useState(Bv++)[0], a = v.useState(uv)[0], o = v.useRef(e);
	v.useEffect(function() {
		o.current = e;
	}, [e]), v.useEffect(function() {
		if (e.inert) {
			document.body.classList.add(`block-interactivity-${i}`);
			var t = B0([e.lockRef.current], (e.shards || []).map(Lv), !0).filter(Boolean);
			return t.forEach(function(e) {
				return e.classList.add(`allow-interactivity-${i}`);
			}), function() {
				document.body.classList.remove(`block-interactivity-${i}`), t.forEach(function(e) {
					return e.classList.remove(`allow-interactivity-${i}`);
				});
			};
		}
	}, [
		e.inert,
		e.lockRef.current,
		e.shards
	]);
	var s = v.useCallback(function(e, t) {
		if ("touches" in e && e.touches.length === 2 || e.type === "wheel" && e.ctrlKey) return !o.current.allowPinchZoom;
		var i = Fv(e), a = n.current, s = "deltaX" in e ? e.deltaX : a[0] - i[0], c = "deltaY" in e ? e.deltaY : a[1] - i[1], l, u = e.target, d = Math.abs(s) > Math.abs(c) ? "h" : "v";
		if ("touches" in e && d === "h" && u.type === "range") return !1;
		var f = window.getSelection(), p = f && f.anchorNode;
		if (p && (p === u || p.contains(u))) return !1;
		var m = Ov(d, u);
		if (!m) return !0;
		if (m ? l = d : (l = d === "v" ? "h" : "v", m = Ov(d, u)), !m) return !1;
		if (!r.current && "changedTouches" in e && (s || c) && (r.current = l), !l) return !0;
		var h = r.current || l;
		return Pv(h, t, e, h === "h" ? s : c, !0);
	}, []), c = v.useCallback(function(e) {
		var n = e;
		if (Vv.length && Vv[Vv.length - 1] === a) {
			var r = "deltaY" in n ? Iv(n) : Fv(n), i = t.current.filter(function(e) {
				return e.name === n.type && (e.target === n.target || n.target === e.shadowParent) && Rv(e.delta, r);
			})[0];
			if (i && i.should) n.cancelable && n.preventDefault();
			else if (!i) {
				var c = (o.current.shards || []).map(Lv).filter(Boolean).filter(function(e) {
					return e.contains(n.target);
				});
				(c.length > 0 ? s(n, c[0]) : !o.current.noIsolation) && n.cancelable && n.preventDefault();
			}
		}
	}, []), l = v.useCallback(function(e, n, r, i) {
		var a = {
			name: e,
			delta: n,
			target: r,
			should: i,
			shadowParent: Uv(r)
		};
		t.current.push(a), setTimeout(function() {
			t.current = t.current.filter(function(e) {
				return e !== a;
			});
		}, 1);
	}, []), u = v.useCallback(function(e) {
		n.current = Fv(e), r.current = void 0;
	}, []), d = v.useCallback(function(t) {
		l(t.type, Iv(t), t.target, s(t, e.lockRef.current));
	}, []), f = v.useCallback(function(t) {
		l(t.type, Fv(t), t.target, s(t, e.lockRef.current));
	}, []);
	v.useEffect(function() {
		return Vv.push(a), e.setCallbacks({
			onScrollCapture: d,
			onWheelCapture: d,
			onTouchMoveCapture: f
		}), document.addEventListener("wheel", c, Cv), document.addEventListener("touchmove", c, Cv), document.addEventListener("touchstart", u, Cv), function() {
			Vv = Vv.filter(function(e) {
				return e !== a;
			}), document.removeEventListener("wheel", c, Cv), document.removeEventListener("touchmove", c, Cv), document.removeEventListener("touchstart", u, Cv);
		};
	}, []);
	var p = e.removeScrollBar, m = e.inert;
	return v.createElement(v.Fragment, null, m ? v.createElement(a, { styles: zv(i) }) : null, p ? v.createElement(bv, {
		noRelative: e.noRelative,
		gapMode: e.gapMode
	}) : null);
}
function Uv(e) {
	for (var t = null; e !== null;) e instanceof ShadowRoot && (t = e.host, e = e.host), e = e.parentNode;
	return t;
}
// node_modules/react-remove-scroll/dist/es2015/sidecar.js
var Wv = ev(tv, Hv), Gv = v.forwardRef(function(e, t) {
	return v.createElement(rv, R0({}, e, {
		ref: t,
		sideCar: Wv
	}));
});
Gv.classNames = rv.classNames;
// node_modules/@radix-ui/utils/dist/aria-hidden.mjs
var Kv = Object.defineProperty, qv = (e, t) => Kv(e, "name", {
	value: t,
	configurable: !0
}), Jv = new WeakMap(), Yv = new WeakMap(), Xv = 0, Zv = new Map(), Qv = new Set([
	"link",
	"meta",
	"noscript",
	"script",
	"style",
	"template"
]), $v = "[aria-live], [data-radix-aria-hidden-exclude]", ey = "radix-aria-hidden-exclude-mount", ty = "radix-aria-hidden-exclude-unmount";
function ny(e) {
	e.dispatchEvent(new Event(ey, {
		bubbles: !0,
		composed: !0
	}));
}
qv(ny, "notifyExcludedElementMounted");
function ry(e) {
	e.dispatchEvent(new Event(ty, {
		bubbles: !0,
		composed: !0
	}));
}
qv(ry, "notifyExcludedElementUnmounting");
function iy(e) {
	return e && (e.host || iy(e.parentNode));
}
qv(iy, "unwrapHost");
function ay(e, t) {
	let n = new Set();
	for (let r of t) if (e.contains(r)) n.add(r);
	else {
		let t = iy(r);
		t && e.contains(t) && n.add(t);
	}
	return n;
}
qv(ay, "correctTargets");
function oy(e, t, n, r) {
	let i = ay(t, e), a = Zv.get(n) ?? new WeakMap();
	Zv.set(n, a);
	let o = new Set(), s = new WeakSet(), c = new Set(i);
	for (let e of t.querySelectorAll($v)) c.add(e);
	let l = new Set(), u = new Set(), d = !1;
	return f(t, c), Xv++, t.addEventListener(ey, _), t.addEventListener(ty, v), () => {
		d = !0, t.removeEventListener(ey, _), t.removeEventListener(ty, v);
		for (let e of o) m(e);
		Xv--, Xv || (Jv = new WeakMap(), Yv = new WeakMap(), Zv.clear());
	};
	function f(e, t) {
		l = new Set(), u = new Set(c);
		for (let e of t) y(e);
		b(e), l.clear(), u.clear();
	}
	function p(e) {
		let t = e.getAttribute(r), i = r === "inert" ? t !== null : t !== null && t !== "false", s = (Jv.get(e) || 0) + 1, c = (a.get(e) || 0) + 1;
		Jv.set(e, s), a.set(e, c), o.add(e), s === 1 && i && Yv.set(e, !0), c === 1 && e.setAttribute(n, "true"), i || e.setAttribute(r, "true");
	}
	function m(e) {
		let t = Jv.get(e) - 1, i = a.get(e) - 1;
		Jv.set(e, t), a.set(e, i), o.delete(e), t || (Yv.has(e) || e.removeAttribute(r), Yv.delete(e)), i || e.removeAttribute(n);
	}
	function h(e) {
		for (let t of c) if (e.contains(t)) return !0;
		return !1;
	}
	function g(e) {
		for (let t of c) if (t.contains(e)) return !0;
		return !1;
	}
	function _(e) {
		let n = e.target, r = null, i = !1, a = n;
		for (; a && a !== t;) {
			if (o.has(a)) {
				r = a;
				break;
			}
			s.has(a) && (i = !0), a = a.parentElement;
		}
		r ? (c.add(n), m(r), f(r, [n])) : i && c.add(n);
	}
	function v(e) {
		let n = e.target;
		if (!c.has(n)) return;
		let r = [], i = n.parentElement;
		for (; i && i !== t;) r.push(i), i = i.parentElement;
		queueMicrotask(() => {
			if (d || n.isConnected) return;
			c.delete(n);
			let e = null;
			for (let t of r) if (t.isConnected) {
				if (h(t) || g(t)) break;
				s.has(t) && (e = t);
			}
			if (e) {
				for (let t of o) e.contains(t) && m(t);
				p(e);
			}
		});
	}
	function y(e) {
		e && !l.has(e) && (l.add(e), y(e.parentNode));
	}
	function b(e) {
		if (e && !u.has(e)) {
			s.add(e);
			for (let t of e.children) if (!Qv.has(t.localName)) {
				if (l.has(t)) b(t);
				else try {
					p(t);
				} catch {}
			}
		}
	}
}
qv(oy, "applyAttributeToOthers");
function sy(e, t, n = "data-aria-hidden") {
	return oy(e, t, n, "aria-hidden");
}
qv(sy, "hideOthers");
function cy(e, t, n = "data-inert-ed") {
	return oy(e, t, n, "inert");
}
qv(cy, "inertOthers");
function ly() {
	return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
qv(ly, "supportsInert");
function uy(e, t, n = "data-suppressed") {
	return (ly() ? cy : sy)(e, t, n);
}
qv(uy, "suppressOthers");
// node_modules/@radix-ui/react-dialog/dist/index.mjs
var dy = Object.defineProperty, fy = (e, t) => dy(e, "name", {
	value: t,
	configurable: !0
}), py = "Dialog", [my, hy] = B_(py), [gy, _y] = my(py), vy = fy((e) => {
	let { __scopeDialog: t, children: n, open: r, defaultOpen: i, onOpenChange: a, modal: o = !0 } = e, s = v.useRef(null), c = v.useRef(null), { nodes: l, registry: u } = s0(), [d, f] = n1({
		prop: r,
		defaultProp: i ?? !1,
		onChange: a,
		caller: py
	}), p = q_(), m = q_(), [h, g] = v.useState(p), [_, y] = v.useState(m), [b, S] = v.useState(() => new Set()), [C, w] = v.useState(0);
	return (0, x.jsx)(gy, {
		scope: t,
		triggerRef: s,
		contentRef: c,
		contentId: _ || m,
		setContentId: y,
		titleId: h || p,
		setTitleId: g,
		descriptionIds: b,
		setDescriptionIds: S,
		titlePresent: C > 0,
		descriptionPresent: b.size > 0,
		setTitleCount: w,
		open: d,
		onOpenChange: f,
		onOpenToggle: v.useCallback(() => f((e) => !e), [f]),
		modal: o,
		branchNodes: l,
		branchRegistry: u,
		children: n
	});
}, "Dialog"), yy = "DialogPortal", [by, xy] = my(yy, { forceMount: void 0 }), Sy = fy((e) => {
	let { __scopeDialog: t, forceMount: n, children: r, container: i } = e, a = _y(yy, t);
	return (0, x.jsx)(by, {
		scope: t,
		forceMount: n,
		children: v.Children.map(r, (e) => (0, x.jsx)(T0, {
			present: n || a.open,
			children: (0, x.jsx)(x0, {
				asChild: !0,
				container: i,
				children: e
			})
		}))
	});
}, "DialogPortal"), Cy = "DialogOverlay", wy = v.forwardRef(fy(function(e, t) {
	let n = xy(Cy, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = _y(Cy, e.__scopeDialog);
	return a.modal ? (0, x.jsx)(T0, {
		present: r || a.open,
		children: (0, x.jsx)(Ey, {
			...i,
			ref: t
		})
	}) : null;
}, "DialogOverlay")), Ty = b1("DialogOverlay.RemoveScroll"), Ey = v.forwardRef(fy(function(e, t) {
	let { __scopeDialog: n, ...r } = e, i = _y(Cy, n), a = I_(t, q1());
	return (0, x.jsx)(Gv, {
		as: Ty,
		allowPinchZoom: !0,
		shards: v.useMemo(() => [i.contentRef, ...i.branchNodes.map((e) => ({ current: e }))], [i.contentRef, i.branchNodes]),
		children: (0, x.jsx)(M1.div, {
			"data-state": Ny(i.open),
			...r,
			ref: a,
			style: {
				pointerEvents: "auto",
				...r.style
			}
		})
	});
}, "DialogOverlayImpl")), Dy = "DialogContent", Oy = v.forwardRef(fy(function(e, t) {
	let n = xy(Dy, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = _y(Dy, e.__scopeDialog);
	return (0, x.jsx)(T0, {
		present: r || a.open,
		children: a.modal ? (0, x.jsx)(ky, {
			...i,
			ref: t
		}) : (0, x.jsx)(Ay, {
			...i,
			ref: t
		})
	});
}, "DialogContent")), ky = v.forwardRef(fy(function(e, t) {
	let n = _y(Dy, e.__scopeDialog), r = v.useRef(null), i = I_(t, n.contentRef, r);
	return v.useEffect(() => {
		let e = r.current;
		if (e) {
			let t = e.ownerDocument;
			return sy(new Set([e]), t.body);
		}
	}, []), (0, x.jsx)(jy, {
		...e,
		ref: i,
		trapFocus: n.open,
		disableOutsidePointerEvents: n.open,
		onCloseAutoFocus: D_(e.onCloseAutoFocus, (e) => {
			e.preventDefault(), n.triggerRef.current?.focus();
		}),
		onPointerDownOutside: D_(e.onPointerDownOutside, (e) => {
			let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0;
			(t.button === 2 || n) && e.preventDefault();
		}),
		onFocusOutside: D_(e.onFocusOutside, (e) => e.preventDefault())
	});
}, "DialogContentModal")), Ay = v.forwardRef(fy(function(e, t) {
	let n = _y(Dy, e.__scopeDialog), r = v.useRef(!1), i = v.useRef(!1);
	return (0, x.jsx)(jy, {
		...e,
		ref: t,
		trapFocus: !1,
		disableOutsidePointerEvents: !1,
		onCloseAutoFocus: (t) => {
			e.onCloseAutoFocus?.(t), t.defaultPrevented || (r.current || n.triggerRef.current?.focus(), t.preventDefault()), r.current = !1, i.current = !1;
		},
		onInteractOutside: (t) => {
			e.onInteractOutside?.(t), t.defaultPrevented || (r.current = !0, t.detail.originalEvent.type === "pointerdown" && (i.current = !0));
			let a = t.target;
			n.triggerRef.current?.contains(a) && t.preventDefault(), t.detail.originalEvent.type === "focusin" && i.current && t.preventDefault();
		}
	});
}, "DialogContentNonModal")), jy = v.forwardRef(fy(function(e, t) {
	let { __scopeDialog: n, trapFocus: r, onOpenAutoFocus: i, onCloseAutoFocus: a, "aria-describedby": o, children: s, id: c, ...l } = e, u = _y(Dy, n);
	I0();
	let { setContentId: d } = u;
	return H_(() => (d(Py(c) || void 0), () => d(void 0)), [c, d]), (0, x.jsx)(o0, {
		registry: u.branchRegistry,
		children: (0, x.jsx)(i0, {
			asChild: !0,
			loop: !0,
			trapped: r,
			branches: u.branchNodes,
			onMountAutoFocus: i,
			onUnmountAutoFocus: a,
			children: (0, x.jsx)(G1, {
				role: "dialog",
				id: u.contentId,
				"aria-labelledby": u.titlePresent ? u.titleId : void 0,
				"aria-describedby": u.descriptionPresent ? My(o, ...u.descriptionIds) : o,
				"data-state": Ny(u.open),
				...l,
				ref: t,
				deferPointerDownOutside: !0,
				onDismiss: () => u.onOpenChange(!1),
				children: s
			})
		})
	});
}, "DialogContentImpl"));
function My(...e) {
	let t = new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
fy(My, "concatAriaDescribedby");
function Ny(e) {
	return e ? "open" : "closed";
}
fy(Ny, "getState");
function Py(e) {
	return typeof e == "number" ? String(e) : e;
}
fy(Py, "toValidId");
// node_modules/cmdk/dist/index.mjs
var Fy = "[cmdk-group=\"\"]", Iy = "[cmdk-group-items=\"\"]", Ly = "[cmdk-group-heading=\"\"]", Ry = "[cmdk-item=\"\"]", zy = `${Ry}:not([aria-disabled="true"])`, By = "cmdk-item-select", Vy = "data-value", Hy = (e, t, n) => C_(e, t, n), Uy = v.createContext(void 0), Wy = () => v.useContext(Uy), Gy = v.createContext(void 0), Ky = () => v.useContext(Gy), qy = v.createContext(void 0), Jy = v.forwardRef((e, t) => {
	let n = c2(() => ({
		search: "",
		value: e.value ?? e.defaultValue ?? "",
		selectedItemId: void 0,
		filtered: {
			count: 0,
			items: new Map(),
			groups: new Set()
		}
	})), r = c2(() => new Set()), i = c2(() => new Map()), a = c2(() => new Map()), o = c2(() => new Set()), s = o2(e), { label: c, children: l, value: u, onValueChange: d, filter: f, shouldFilter: p, loop: m, disablePointerSelection: h = !1, vimBindings: g = !0, ..._ } = e, y = q_(), b = q_(), x = q_(), S = v.useRef(null), C = d2();
	s2(() => {
		if (u !== void 0) {
			let e = u.trim();
			n.current.value = e, w.emit();
		}
	}, [u]), s2(() => {
		C(6, A);
	}, []);
	let w = v.useMemo(() => ({
		subscribe: (e) => (o.current.add(e), () => o.current.delete(e)),
		snapshot: () => n.current,
		setState: (e, t, r) => {
			var i, a, o;
			if (!Object.is(n.current[e], t)) {
				if (n.current[e] = t, e === "search") k(), D(), C(1, O);
				else if (e === "value") {
					if (document.activeElement.hasAttribute("cmdk-input") || document.activeElement.hasAttribute("cmdk-root")) {
						let e = document.getElementById(x);
						e ? e.focus() : (i = document.getElementById(y)) == null || i.focus();
					}
					if (C(7, () => {
						n.current.selectedItemId = j()?.id, w.emit();
					}), r || C(5, A), s.current?.value !== void 0) {
						let e = t ?? "";
						(o = (a = s.current).onValueChange) == null || o.call(a, e);
						return;
					}
				}
				w.emit();
			}
		},
		emit: () => {
			o.current.forEach((e) => e());
		}
	}), []), T = v.useMemo(() => ({
		value: (e, t, r) => {
			t !== a.current.get(e)?.value && (a.current.set(e, {
				value: t,
				keywords: r
			}), n.current.filtered.items.set(e, E(t, r)), C(2, () => {
				D(), w.emit();
			}));
		},
		item: (e, t) => (r.current.add(e), t && (i.current.has(t) ? i.current.get(t).add(e) : i.current.set(t, new Set([e]))), C(3, () => {
			k(), D(), n.current.value || O(), w.emit();
		}), () => {
			a.current.delete(e), r.current.delete(e), n.current.filtered.items.delete(e);
			let t = j();
			C(4, () => {
				k(), t?.getAttribute("id") === e && O(), w.emit();
			});
		}),
		group: (e) => (i.current.has(e) || i.current.set(e, new Set()), () => {
			a.current.delete(e), i.current.delete(e);
		}),
		filter: () => s.current.shouldFilter,
		label: c || e["aria-label"],
		getDisablePointerSelection: () => s.current.disablePointerSelection,
		listId: y,
		inputId: x,
		labelId: b,
		listInnerRef: S
	}), []);
	function E(e, t) {
		let r = s.current?.filter ?? Hy;
		return e ? r(e, n.current.search, t) : 0;
	}
	function D() {
		if (!n.current.search || s.current.shouldFilter === !1) return;
		let e = n.current.filtered.items, t = [];
		n.current.filtered.groups.forEach((n) => {
			let r = i.current.get(n), a = 0;
			r.forEach((t) => {
				let n = e.get(t);
				a = Math.max(n, a);
			}), t.push([n, a]);
		});
		let r = S.current;
		M().sort((t, n) => {
			let r = t.getAttribute("id"), i = n.getAttribute("id");
			return (e.get(i) ?? 0) - (e.get(r) ?? 0);
		}).forEach((e) => {
			let t = e.closest(Iy);
			t ? t.appendChild(e.parentElement === t ? e : e.closest(`${Iy} > *`)) : r.appendChild(e.parentElement === r ? e : e.closest(`${Iy} > *`));
		}), t.sort((e, t) => t[1] - e[1]).forEach((e) => {
			let t = S.current?.querySelector(`${Fy}[${Vy}="${encodeURIComponent(e[0])}"]`);
			t?.parentElement.appendChild(t);
		});
	}
	function O() {
		let e = M().find((e) => e.getAttribute("aria-disabled") !== "true")?.getAttribute(Vy);
		w.setState("value", e || void 0);
	}
	function k() {
		if (!n.current.search || s.current.shouldFilter === !1) {
			n.current.filtered.count = r.current.size;
			return;
		}
		n.current.filtered.groups = new Set();
		let e = 0;
		for (let t of r.current) {
			let r = E(a.current.get(t)?.value ?? "", a.current.get(t)?.keywords ?? []);
			n.current.filtered.items.set(t, r), r > 0 && e++;
		}
		for (let [e, t] of i.current) for (let r of t) if (n.current.filtered.items.get(r) > 0) {
			n.current.filtered.groups.add(e);
			break;
		}
		n.current.filtered.count = e;
	}
	function A() {
		var e;
		let t = j();
		t && (t.parentElement?.firstChild === t && ((e = t.closest(Fy)?.querySelector(Ly)) == null || e.scrollIntoView({ block: "nearest" })), t.scrollIntoView({ block: "nearest" }));
	}
	function j() {
		return S.current?.querySelector(`${Ry}[aria-selected="true"]`);
	}
	function M() {
		return Array.from(S.current?.querySelectorAll(zy) || []);
	}
	function N(e) {
		let t = M()[e];
		t && w.setState("value", t.getAttribute(Vy));
	}
	function ee(e) {
		var t;
		let n = j(), r = M(), i = r.findIndex((e) => e === n), a = r[i + e];
		(t = s.current) != null && t.loop && (a = i + e < 0 ? r[r.length - 1] : i + e === r.length ? r[0] : r[i + e]), a && w.setState("value", a.getAttribute(Vy));
	}
	function P(e) {
		let t = j()?.closest(Fy), n;
		for (; t && !n;) t = e > 0 ? i2(t, Fy) : a2(t, Fy), n = t?.querySelector(zy);
		n ? w.setState("value", n.getAttribute(Vy)) : ee(e);
	}
	let F = () => N(M().length - 1), te = (e) => {
		e.preventDefault(), e.metaKey ? F() : e.altKey ? P(1) : ee(1);
	}, ne = (e) => {
		e.preventDefault(), e.metaKey ? N(0) : e.altKey ? P(-1) : ee(-1);
	};
	return v.createElement(M1.div, {
		ref: t,
		tabIndex: -1,
		..._,
		"cmdk-root": "",
		onKeyDown: (e) => {
			var t;
			(t = _.onKeyDown) == null || t.call(_, e);
			let n = e.nativeEvent.isComposing || e.keyCode === 229;
			if (!(e.defaultPrevented || n)) switch (e.key) {
				case "n":
				case "j":
					g && e.ctrlKey && te(e);
					break;
				case "ArrowDown":
					te(e);
					break;
				case "p":
				case "k":
					g && e.ctrlKey && ne(e);
					break;
				case "ArrowUp":
					ne(e);
					break;
				case "Home":
					e.preventDefault(), N(0);
					break;
				case "End":
					e.preventDefault(), F();
					break;
				case "Enter": {
					e.preventDefault();
					let t = j();
					if (t) {
						let e = new Event(By);
						t.dispatchEvent(e);
					}
				}
			}
		}
	}, v.createElement("label", {
		"cmdk-label": "",
		htmlFor: T.inputId,
		id: T.labelId,
		style: m2
	}, c), p2(e, (e) => v.createElement(Gy.Provider, { value: w }, v.createElement(Uy.Provider, { value: T }, e))));
}), Yy = v.forwardRef((e, t) => {
	let n = q_(), r = v.useRef(null), i = v.useContext(qy), a = Wy(), o = o2(e), s = o.current?.forceMount ?? i?.forceMount;
	s2(() => {
		if (!s) return a.item(n, i?.id);
	}, [s]);
	let c = u2(n, r, [
		e.value,
		e.children,
		r
	], e.keywords), l = Ky(), u = l2((e) => e.value && e.value === c.current), d = l2((e) => s || a.filter() === !1 ? !0 : !e.search || e.filtered.items.get(n) > 0);
	v.useEffect(() => {
		let t = r.current;
		if (t && !e.disabled) return t.addEventListener(By, f), () => t.removeEventListener(By, f);
	}, [
		d,
		e.onSelect,
		e.disabled
	]);
	function f() {
		var e, t;
		p(), (t = (e = o.current).onSelect) == null || t.call(e, c.current);
	}
	function p() {
		l.setState("value", c.current, !0);
	}
	if (!d) return null;
	let { disabled: m, value: h, onSelect: g, forceMount: _, keywords: y, ...b } = e;
	return v.createElement(M1.div, {
		ref: F_(r, t),
		...b,
		id: n,
		"cmdk-item": "",
		role: "option",
		"aria-disabled": !!m,
		"aria-selected": !!u,
		"data-disabled": !!m,
		"data-selected": !!u,
		onPointerMove: m || a.getDisablePointerSelection() ? void 0 : p,
		onClick: m ? void 0 : f
	}, e.children);
}), Xy = v.forwardRef((e, t) => {
	let { heading: n, children: r, forceMount: i, ...a } = e, o = q_(), s = v.useRef(null), c = v.useRef(null), l = q_(), u = Wy(), d = l2((e) => i || u.filter() === !1 ? !0 : !e.search || e.filtered.groups.has(o));
	s2(() => u.group(o), []), u2(o, s, [
		e.value,
		e.heading,
		c
	]);
	let f = v.useMemo(() => ({
		id: o,
		forceMount: i
	}), [i]);
	return v.createElement(M1.div, {
		ref: F_(s, t),
		...a,
		"cmdk-group": "",
		role: "presentation",
		hidden: !d || void 0
	}, n && v.createElement("div", {
		ref: c,
		"cmdk-group-heading": "",
		"aria-hidden": !0,
		id: l
	}, n), p2(e, (e) => v.createElement("div", {
		"cmdk-group-items": "",
		role: "group",
		"aria-labelledby": n ? l : void 0
	}, v.createElement(qy.Provider, { value: f }, e))));
}), Zy = v.forwardRef((e, t) => {
	let { alwaysRender: n, ...r } = e, i = v.useRef(null), a = l2((e) => !e.search);
	return !n && !a ? null : v.createElement(M1.div, {
		ref: F_(i, t),
		...r,
		"cmdk-separator": "",
		role: "separator"
	});
}), Qy = v.forwardRef((e, t) => {
	let { onValueChange: n, ...r } = e, i = e.value != null, a = Ky(), o = l2((e) => e.search), s = l2((e) => e.selectedItemId), c = Wy();
	return v.useEffect(() => {
		e.value != null && a.setState("search", e.value);
	}, [e.value]), v.createElement(M1.input, {
		ref: t,
		...r,
		"cmdk-input": "",
		autoComplete: "off",
		autoCorrect: "off",
		spellCheck: !1,
		"aria-autocomplete": "list",
		role: "combobox",
		"aria-expanded": !0,
		"aria-controls": c.listId,
		"aria-labelledby": c.labelId,
		"aria-activedescendant": s,
		id: c.inputId,
		type: "text",
		value: i ? e.value : o,
		onChange: (e) => {
			i || a.setState("search", e.target.value), n?.(e.target.value);
		}
	});
}), $y = v.forwardRef((e, t) => {
	let { children: n, label: r = "Suggestions", ...i } = e, a = v.useRef(null), o = v.useRef(null), s = l2((e) => e.selectedItemId), c = Wy();
	return v.useEffect(() => {
		if (o.current && a.current) {
			let e = o.current, t = a.current, n, r = new ResizeObserver(() => {
				n = requestAnimationFrame(() => {
					let n = e.offsetHeight;
					t.style.setProperty("--cmdk-list-height", n.toFixed(1) + "px");
				});
			});
			return r.observe(e), () => {
				cancelAnimationFrame(n), r.unobserve(e);
			};
		}
	}, []), v.createElement(M1.div, {
		ref: F_(a, t),
		...i,
		"cmdk-list": "",
		role: "listbox",
		tabIndex: -1,
		"aria-activedescendant": s,
		"aria-label": r,
		id: c.listId
	}, p2(e, (e) => v.createElement("div", {
		ref: F_(o, c.listInnerRef),
		"cmdk-list-sizer": ""
	}, e)));
}), e2 = v.forwardRef((e, t) => {
	let { open: n, onOpenChange: r, overlayClassName: i, contentClassName: a, container: o, ...s } = e;
	return v.createElement(vy, {
		open: n,
		onOpenChange: r
	}, v.createElement(Sy, { container: o }, v.createElement(wy, {
		"cmdk-overlay": "",
		className: i
	}), v.createElement(Oy, {
		"aria-label": e.label,
		"cmdk-dialog": "",
		className: a
	}, v.createElement(Jy, {
		ref: t,
		...s
	}))));
}), t2 = v.forwardRef((e, t) => l2((e) => e.filtered.count === 0) ? v.createElement(M1.div, {
	ref: t,
	...e,
	"cmdk-empty": "",
	role: "presentation"
}) : null), n2 = v.forwardRef((e, t) => {
	let { progress: n, children: r, label: i = "Loading...", ...a } = e;
	return v.createElement(M1.div, {
		ref: t,
		...a,
		"cmdk-loading": "",
		role: "progressbar",
		"aria-valuenow": n,
		"aria-valuemin": 0,
		"aria-valuemax": 100,
		"aria-label": i
	}, p2(e, (e) => v.createElement("div", { "aria-hidden": !0 }, e)));
}), r2 = Object.assign(Jy, {
	List: $y,
	Item: Yy,
	Input: Qy,
	Group: Xy,
	Separator: Zy,
	Dialog: e2,
	Empty: t2,
	Loading: n2
});
function i2(e, t) {
	let n = e.nextElementSibling;
	for (; n;) {
		if (n.matches(t)) return n;
		n = n.nextElementSibling;
	}
}
function a2(e, t) {
	let n = e.previousElementSibling;
	for (; n;) {
		if (n.matches(t)) return n;
		n = n.previousElementSibling;
	}
}
function o2(e) {
	let t = v.useRef(e);
	return s2(() => {
		t.current = e;
	}), t;
}
var s2 = typeof window > "u" ? v.useEffect : v.useLayoutEffect;
function c2(e) {
	let t = v.useRef();
	return t.current === void 0 && (t.current = e()), t;
}
function l2(e) {
	let t = Ky(), n = () => e(t.snapshot());
	return v.useSyncExternalStore(t.subscribe, n, n);
}
function u2(e, t, n, r = []) {
	let i = v.useRef(), a = Wy();
	return s2(() => {
		var o;
		let s = (() => {
			for (let e of n) {
				if (typeof e == "string") return e.trim();
				if (typeof e == "object" && "current" in e) return e.current ? e.current.textContent?.trim() : i.current;
			}
		})(), c = r.map((e) => e.trim());
		a.value(e, s, c), (o = t.current) == null || o.setAttribute(Vy, s), i.current = s;
	}), i;
}
var d2 = () => {
	let [e, t] = v.useState(), n = c2(() => new Map());
	return s2(() => {
		n.current.forEach((e) => e()), n.current = new Map();
	}, [e]), (e, r) => {
		n.current.set(e, r), t({});
	};
};
function f2(e) {
	let t = e.type;
	return typeof t == "function" ? t(e.props) : "render" in t ? t.render(e.props) : e;
}
function p2({ asChild: e, children: t }, n) {
	return e && v.isValidElement(t) ? v.cloneElement(f2(t), { ref: t.ref }, n(t.props.children)) : n(t);
}
var m2 = {
	position: "absolute",
	width: "1px",
	height: "1px",
	padding: "0",
	margin: "-1px",
	overflow: "hidden",
	clip: "rect(0, 0, 0, 0)",
	whiteSpace: "nowrap",
	borderWidth: "0"
};
// src/components/ui/dialog.tsx
function h2({ ...e }) {
	return (0, x.jsx)(xh, {
		"data-slot": "dialog",
		...e
	});
}
function g2({ ...e }) {
	return (0, x.jsx)(rh, {
		"data-slot": "dialog-portal",
		...e
	});
}
function _2({ className: e, ...t }) {
	return (0, x.jsx)(xd, {
		"data-slot": "dialog-overlay",
		className: V("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 isolate z-50", e),
		...t
	});
}
function v2({ className: e, children: t, showCloseButton: n = !0, ...r }) {
	return (0, x.jsxs)(g2, { children: [(0, x.jsx)(_2, {}), (0, x.jsxs)(eh, {
		"data-slot": "dialog-content",
		className: V("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 ring-foreground/10 grid max-w-[calc(100%-2rem)] gap-4 rounded-xl p-4 text-sm ring-1 duration-100 sm:max-w-sm fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 outline-none", e),
		...r,
		children: [t, n && (0, x.jsxs)(Sd, {
			"data-slot": "dialog-close",
			render: (0, x.jsx)(va, {
				variant: "ghost",
				className: "absolute top-2 right-2",
				size: "icon-sm"
			}),
			children: [(0, x.jsx)(rn, {}), (0, x.jsx)("span", {
				className: "sr-only",
				children: "Close"
			})]
		})]
	})] });
}
function y2({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "dialog-header",
		className: V("gap-2 flex flex-col", e),
		...t
	});
}
function b2({ className: e, showCloseButton: t = !1, children: n, ...r }) {
	return (0, x.jsxs)("div", {
		"data-slot": "dialog-footer",
		className: V("bg-muted/50 -mx-4 -mb-4 rounded-b-xl border-t p-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", e),
		...r,
		children: [n, t && (0, x.jsx)(Sd, {
			render: (0, x.jsx)(va, { variant: "outline" }),
			children: "Close"
		})]
	});
}
function x2({ className: e, ...t }) {
	return (0, x.jsx)(Sh, {
		"data-slot": "dialog-title",
		className: V("text-base leading-none font-medium ", e),
		...t
	});
}
function S2({ className: e, ...t }) {
	return (0, x.jsx)(Cd, {
		"data-slot": "dialog-description",
		className: V("text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3", e),
		...t
	});
}
// src/components/ui/input-group.tsx
function C2({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "input-group",
		role: "group",
		className: V("group/input-group border-input dark:bg-input/30 has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:border-ring has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-destructive/40 has-disabled:[&:not(:has([popover]_:disabled))]:bg-input/50 dark:has-disabled:[&:not(:has([popover]_:disabled))]:bg-input/80 h-8 rounded-lg border transition-colors in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:[&:not(:has([popover]_:disabled))]:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:ring-3 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-3 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5 relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto", e),
		...t
	});
}
var w2 = ga("text-muted-foreground h-auto gap-2 py-1.5 text-sm font-medium group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4 flex cursor-text items-center justify-center select-none", {
	variants: { align: {
		"inline-start": "pl-2 has-[>button]:ml-[-0.3rem] has-[>kbd]:ml-[-0.15rem] order-first",
		"inline-end": "pr-2 has-[>button]:mr-[-0.3rem] has-[>kbd]:mr-[-0.15rem] order-last",
		"block-start": "px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2 order-first w-full justify-start",
		"block-end": "px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2 order-last w-full justify-start"
	} },
	defaultVariants: { align: "inline-start" }
});
function T2({ className: e, align: t = "inline-start", ...n }) {
	return (0, x.jsx)("div", {
		role: "group",
		"data-slot": "input-group-addon",
		"data-align": t,
		className: V(w2({ align: t }), e),
		onClick: (e) => {
			e.target.closest("button") || e.currentTarget.parentElement?.querySelector("input")?.focus();
		},
		...n
	});
}
// src/components/ui/command.tsx
function E2({ className: e, ...t }) {
	return (0, x.jsx)(r2, {
		"data-slot": "command",
		className: V("bg-popover text-popover-foreground rounded-xl! p-1 flex size-full flex-col overflow-hidden", e),
		...t
	});
}
function D2({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "command-input-wrapper",
		className: "p-1 pb-0",
		children: (0, x.jsxs)(C2, {
			className: "bg-input/30 border-input/30 h-8! rounded-lg! shadow-none! *:data-[slot=input-group-addon]:pl-2!",
			children: [(0, x.jsx)(r2.Input, {
				"data-slot": "command-input",
				className: V("w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50", e),
				...t
			}), (0, x.jsx)(T2, { children: (0, x.jsx)(zt, { className: "size-4 shrink-0 opacity-50" }) })]
		})
	});
}
function O2({ className: e, ...t }) {
	return (0, x.jsx)(r2.List, {
		"data-slot": "command-list",
		className: V("no-scrollbar max-h-72 scroll-py-1 outline-none overflow-x-hidden overflow-y-auto", e),
		...t
	});
}
function k2({ className: e, ...t }) {
	return (0, x.jsx)(r2.Empty, {
		"data-slot": "command-empty",
		className: V("py-6 text-center text-sm", e),
		...t
	});
}
function A2({ className: e, ...t }) {
	return (0, x.jsx)(r2.Group, {
		"data-slot": "command-group",
		className: V("text-foreground **:[[cmdk-group-heading]]:text-muted-foreground overflow-hidden p-1 **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium", e),
		...t
	});
}
function j2({ className: e, children: t, ...n }) {
	return (0, x.jsxs)(r2.Item, {
		"data-slot": "command-item",
		className: V("data-selected:bg-muted data-selected:text-foreground data-selected:*:[svg]:text-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! [&_svg:not([class*='size-'])]:size-4 group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", e),
		...n,
		children: [t, (0, x.jsx)(Le, { className: " ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" })]
	});
}
// node_modules/@base-ui/react/popover/root/PopoverRootContext.mjs
var M2 = v.createContext(void 0);
function N2(e) {
	let t = v.useContext(M2);
	if (t === void 0 && !e) throw Error(Li(47));
	return t;
}
// node_modules/@base-ui/react/popover/store/PopoverStore.mjs
var P2 = {
	...Tp,
	disabled: (e) => e.disabled,
	instantType: (e) => e.instantType === "trigger-change" && !Tp.open(e) ? void 0 : e.instantType,
	openMethod: (e) => e.openMethod,
	openChangeReason: (e) => e.openChangeReason,
	isPressOpenedByTrigger: (e, t) => e.openChangeReason === "trigger-press" && Tp.isOpenedByTrigger(e, t),
	isTouchPressOpen: (e, t) => t && e.openMethod === "touch" && e.openChangeReason === "trigger-press",
	hasTriggerFocusGuards: (e, t) => Tp.isOpenedByTrigger(e, t) && !e.focusManagerModal,
	modal: (e) => e.modal,
	titleElementId: (e) => e.titleElementId,
	descriptionElementId: (e) => e.descriptionElementId,
	openOnHover: (e) => e.openOnHover,
	closeDelay: (e) => e.closeDelay,
	adaptiveOrigin: (e) => e.adaptiveOrigin
}, F2 = class extends gp {
	constructor(e, t, n) {
		let r = new Xf();
		super(I2(e, r, t, n), L2(r), P2);
	}
	setOpen = (e, t) => {
		let n = t.reason === cd, r = t.reason === "trigger-press" && t.event.detail === 0, i = !e && (t.reason === "escape-key" || t.reason == null), a = Uf(t), o = this.select("activeTriggerId");
		if (!e && t.reason === "close-press" && t.trigger == null && o != null && (t.trigger = this.context.triggerElements.getById(o) ?? this.select("activeTriggerElement") ?? void 0), this.context.onOpenChange?.(e, t), t.isCanceled) return;
		this.state.floatingRootContext.dispatchOpenChange(e, t);
		let s = () => {
			let n = Hf(this.state, e, t.trigger, a());
			n.openChangeReason = t.reason, this.update(n);
		};
		n ? (this.context.stickIfOpen = !0, this.context.stickIfOpenTimeout.start(500, () => {
			this.context.stickIfOpen = !1;
		}), Q.flushSync(s)) : s();
		let c;
		r ? c = "click" : i ? c = "dismiss" : t.reason === "focus-out" && (c = "focus"), this.set("instantType", c);
	};
};
function I2(e, t, n, r = !1) {
	let i = {
		...yp(t, n, r),
		disabled: !1,
		modal: !1,
		focusManagerModal: !1,
		instantType: void 0,
		openMethod: null,
		openChangeReason: null,
		titleElementId: void 0,
		descriptionElementId: void 0,
		openOnHover: !1,
		closeDelay: 0,
		adaptiveOrigin: void 0,
		...e
	};
	return i.open && e?.mounted === void 0 && (i.mounted = !0), i;
}
function L2(e) {
	return {
		popupRef: v.createRef(),
		onOpenChange: void 0,
		onOpenChangeComplete: void 0,
		triggerFocusTargetRef: v.createRef(),
		beforeTriggerFocusGuardRef: v.createRef(),
		beforeContentFocusGuardRef: v.createRef(),
		stickIfOpenTimeout: new Uu(),
		stickIfOpen: !0,
		triggerElements: e
	};
}
// node_modules/@base-ui/react/popover/root/PopoverRoot.mjs
var R2 = ap(function({ props: e }) {
	let { children: t, open: n, defaultOpen: r = !1, onOpenChange: i, onOpenChangeComplete: a, modal: o = !1, handle: s, triggerId: c, defaultTriggerId: l = null } = e, u = B2(s, {
		modal: o,
		open: r,
		openProp: n,
		activeTriggerId: l,
		triggerIdProp: c
	});
	u.useControlledProp("openProp", n), u.useControlledProp("triggerIdProp", c);
	let d = u.useState("open"), f = u.useState("mounted"), p = u.useState("payload");
	u.useContextCallback("onOpenChange", i), u.useContextCallback("onOpenChangeComplete", a), Yf(u, d), Kf(u);
	let { forceUnmount: m } = qf(d, u, () => {
		u.context.stickIfOpen = !0, u.set("openChangeReason", null);
	});
	u.useSyncedValues({ modal: o }), v.useEffect(() => {
		d || u.context.stickIfOpenTimeout.clear();
	}, [u, d]), v.useImperativeHandle(e.actionsRef, () => ({
		unmount: m,
		close: () => u.setOpen(!1, ad(hd))
	}), [m, u]);
	let h = d || f || s != null;
	return (0, x.jsxs)(M2.Provider, {
		value: u,
		children: [
			s && (0, x.jsx)(zf, {
				handle: s,
				store: u
			}),
			h && (0, x.jsx)(V2, {
				store: u,
				modal: o
			}),
			typeof t == "function" ? t({ payload: p }) : t
		]
	});
});
function z2(e) {
	return N2(!0) ? (0, x.jsx)(R2, { props: e }) : (0, x.jsx)(_f, { children: (0, x.jsx)(R2, { props: e }) });
}
function B2(e, t) {
	let n = Rf((e, n) => new F2(t, e, n));
	return v.useEffect(() => n.context.stickIfOpenTimeout.disposeEffect(), [n]), n;
}
function V2({ store: e, modal: t }) {
	let n = Nf(e.useState("floatingRootContext"), { outsidePressEvent: {
		mouse: t === "trap-focus" ? "sloppy" : "intentional",
		touch: "sloppy"
	} }), r = n.reference;
	return Jf(e, {
		activeTriggerProps: r,
		inactiveTriggerProps: r,
		popupProps: n.floating
	}), null;
}
// node_modules/@base-ui/react/utils/popups/useTriggerFocusGuards.mjs
function H2(e, t) {
	function n(n, r, i) {
		let a = n.currentTarget;
		Q.flushSync(() => {
			e.setOpen(!1, ad(fd, n.nativeEvent, a));
		}), Lu(a.isConnected ? a : t.current, r, i)?.focus();
	}
	function r(t) {
		n(t, -1, e.select("positionerElement"));
	}
	function i(t) {
		let r = e.select("positionerElement");
		r && Ru(t, r) ? e.context.beforeContentFocusGuardRef.current?.focus() : n(t, 1, r);
	}
	return {
		handlePreFocusGuardFocus: r,
		handleFocusTargetFocus: i
	};
}
// node_modules/@base-ui/react/popover/trigger/PopoverTrigger.mjs
var U2 = op(function(e, t) {
	let { render: n, className: r, style: i, disabled: a = !1, nativeButton: o = !0, handle: s, payload: c, openOnHover: l = !1, delay: u = 300, closeDelay: d = 0, id: f, ...p } = e, m = N2(!0), h = Ep(s) ?? m;
	if (!h) throw Error(Li(74));
	let g = Fc(f), _ = h.useState("isTriggerActive", g), y = h.useState("floatingRootContext"), b = h.useState("isOpenedByTrigger", g), S = h.useState("triggerPopupId", g), C = v.useRef(null), { registerTrigger: w, isMountedByThisTrigger: T } = Gf(g, C, h, {
		payload: c,
		disabled: a,
		openOnHover: l,
		closeDelay: d
	}), E = h.useState("isPressOpenedByTrigger", g), D = h.useState("isTouchPressOpen", l), O = h.useState("hasTriggerFocusGuards", g), k = Ip(y, {
		enabled: !a && l && !D,
		mouseOnly: !0,
		move: !1,
		handleClose: Wp(),
		restMs: u,
		delay: { close: d },
		triggerElementRef: C,
		isActiveTrigger: _,
		isClosing: () => h.select("transitionStatus") === "ending"
	}), A = Df(y, { stickIfOpen: H(() => h.context.stickIfOpen) }), j = wh(() => h.select("open"), (e) => {
		h.set("openMethod", e);
	}), M = h.useState("triggerProps", T), { getButtonProps: N, buttonRef: ee } = Ui({
		disabled: a,
		native: o
	}), P = { open(e) {
		return E ? Cl.open(e) : Sl.open(e);
	} }, { handlePreFocusGuardFocus: F, handleFocusTargetFocus: te } = H2(h, C), ne = oa("button", e, {
		state: {
			disabled: a,
			open: b
		},
		ref: [
			ee,
			t,
			w,
			C
		],
		props: [
			A.reference,
			k,
			M,
			j,
			{
				[ef]: "",
				id: g,
				"aria-haspopup": "dialog",
				"aria-expanded": b,
				"aria-controls": S
			},
			p,
			N
		],
		stateAttributesMapping: P
	}), re = (0, x.jsx)(v.Fragment, { children: ne }, g);
	return O ? (0, x.jsxs)(v.Fragment, { children: [
		(0, x.jsx)(Rd, {
			ref: h.context.beforeTriggerFocusGuardRef,
			onFocus: F
		}),
		re,
		(0, x.jsx)(Rd, {
			ref: h.context.triggerFocusTargetRef,
			onFocus: te
		})
	] }) : re;
}), W2 = v.createContext(void 0);
function G2() {
	let e = v.useContext(W2);
	if (e === void 0) throw Error(Li(45));
	return e;
}
// node_modules/@base-ui/react/popover/portal/PopoverPortal.mjs
var K2 = v.forwardRef(function(e, t) {
	let { keepMounted: n = !1, ...r } = e;
	return N2().useState("mounted") || n ? (0, x.jsx)(W2.Provider, {
		value: n,
		children: (0, x.jsx)(cf, {
			ref: t,
			...r
		})
	}) : null;
}), q2 = v.createContext(void 0);
function J2() {
	let e = v.useContext(q2);
	if (!e) throw Error(Li(46));
	return e;
}
// node_modules/@base-ui/react/internals/useTriggerSwitchTransition.mjs
function Y2(e) {
	let { store: t, domReference: n, positionerElement: r, open: i } = e, a = v.useRef(null), o = v.useRef(null), s = $u(r);
	U(() => {
		i || (o.current?.abort(), o.current = null, t.state.instantType === "trigger-change" && t.set("instantType", void 0));
	}, [i, t]), U(() => {
		let e = n, r = a.current;
		if (e && (a.current = e), !r || !e || e === r || !t.select("open")) return;
		t.set("instantType", void 0);
		let i = new AbortController();
		return o.current = i, s(() => {
			t.select("open") && t.set("instantType", "trigger-change");
		}, i.signal), () => {
			i.abort();
		};
	}, [
		n,
		s,
		t
	]);
}
// node_modules/@base-ui/react/utils/useAnchoredPopupScrollLock.mjs
var X2 = 20;
function Z2(e, t, n, r) {
	let [i, a] = v.useState(!1);
	U(() => {
		if (!e || !t || n == null) {
			a(!1);
			return;
		}
		let r = Vi(n).documentElement.clientWidth, i = n.offsetWidth;
		a(r > 0 && i > 0 && i >= r - X2);
	}, [
		e,
		t,
		n
	]), mh(e && (!t || i), r);
}
// node_modules/@base-ui/react/popover/positioner/PopoverPositioner.mjs
var Q2 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, anchor: a, positionMethod: o, side: s, align: c, sideOffset: l, alignOffset: u, collisionBoundary: d = "clipping-ancestors", collisionPadding: f, arrowPadding: p, sticky: m, disableAnchorTracking: h = !1, collisionAvoidance: g = tf, ..._ } = e, v = N2(), y = G2(), b = hf(), S = v.useState("floatingRootContext"), C = v.useState("mounted"), w = v.useState("open"), T = v.useState("openChangeReason"), E = v.useState("activeTriggerElement"), D = v.useState("modal"), O = v.useState("openMethod"), k = v.useState("positionerElement"), A = v.useState("instantType"), j = v.useState("transitionStatus"), M = pg({
		anchor: a,
		floatingRootContext: S,
		positionMethod: o,
		mounted: C,
		side: s,
		sideOffset: l,
		align: c,
		alignOffset: u,
		arrowPadding: p,
		collisionBoundary: d,
		collisionPadding: f,
		sticky: m,
		disableAnchorTracking: h,
		keepMounted: y,
		nodeId: b,
		collisionAvoidance: g,
		adaptiveOrigin: v.useState("adaptiveOrigin")
	});
	Y2({
		store: v,
		domReference: S.useState("domReferenceElement"),
		positionerElement: k,
		open: w
	});
	let N = D === !0 && T !== "trigger-hover";
	Z2(w && N, O === "touch", k, E);
	let ee = v.useStateSetter("positionerElement"), P = _g(e, {
		open: w,
		side: M.side,
		align: M.align,
		anchorHidden: M.anchorHidden,
		instant: A
	}, {
		styles: M.positionerStyles,
		transitionStatus: j,
		props: _,
		refs: [t, ee],
		hidden: !C,
		inert: !w
	});
	return (0, x.jsxs)(q2.Provider, {
		value: M,
		children: [C && N && (0, x.jsx)(nh, {
			inert: th(!w),
			cutout: E
		}), (0, x.jsx)(gf, {
			id: b,
			children: P
		})]
	});
}), $2 = v.createContext(void 0);
function e4(e) {
	let t = v.useContext($2);
	if (t === void 0 && !e) throw Error(Li(69));
	return t;
}
// node_modules/@base-ui/react/utils/closePart.mjs
var t4 = v.createContext(void 0);
function n4() {
	let [e, t] = v.useState(0), n = H(() => (t((e) => e + 1), () => {
		t((e) => Math.max(0, e - 1));
	}));
	return {
		context: v.useMemo(() => ({ register: n }), [n]),
		hasClosePart: e > 0
	};
}
// node_modules/@base-ui/react/popover/popup/PopoverPopup.mjs
var r4 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, initialFocus: a, finalFocus: o, ...s } = e, c = N2(), l = J2(), u = e4(!0) != null, { context: d, hasClosePart: f } = n4(), p = c.useState("open"), m = c.useState("openMethod"), h = c.useState("instantType"), g = c.useState("transitionStatus"), _ = c.useState("popupProps"), v = c.useState("titleElementId"), y = c.useState("descriptionElementId"), b = c.useState("modal"), S = c.useState("mounted"), C = c.useState("openChangeReason"), w = c.useState("activeTriggerElement"), T = c.useState("floatingRootContext"), E = T.useState("floatingId"), D = c.useState("disabled"), O = c.useState("openOnHover"), k = c.useState("closeDelay");
	ed({
		open: p,
		ref: c.context.popupRef,
		onComplete() {
			p && c.context.onOpenChangeComplete?.(!0);
		}
	}), Pp(T, {
		enabled: O && !D,
		closeDelay: k
	});
	let A = a === void 0 ? Lf(c.context.popupRef) : a, j = b !== !1 && f;
	c.useSyncedValue("focusManagerModal", j);
	let M = c.useStateSetter("popupElement"), N = oa("div", e, {
		state: {
			open: p,
			side: l.side,
			align: l.align,
			instant: h,
			transitionStatus: g
		},
		ref: [
			t,
			c.context.popupRef,
			M
		],
		props: [
			_,
			{
				id: E,
				role: "dialog",
				...If,
				"aria-labelledby": v,
				"aria-describedby": y,
				onKeyDown(e) {
					u && Xm.has(e.key) && e.stopPropagation();
				}
			},
			gg(g),
			s
		],
		stateAttributesMapping: Tl
	});
	return (0, x.jsx)(Ef, {
		context: T,
		openInteractionType: m,
		modal: j,
		disabled: !S || C === "trigger-hover",
		initialFocus: A,
		returnFocus: o,
		restoreFocus: "popup",
		getInsideElements: () => [c.context.beforeTriggerFocusGuardRef.current],
		previousFocusableElement: Yr(w) ? w : void 0,
		nextFocusableElement: c.context.triggerFocusTargetRef,
		beforeContentFocusGuardRef: c.context.beforeContentFocusGuardRef,
		children: (0, x.jsx)(t4.Provider, {
			value: d,
			children: N
		})
	});
});
// src/components/ui/popover.tsx
function i4({ ...e }) {
	return (0, x.jsx)(z2, {
		"data-slot": "popover",
		...e
	});
}
function a4({ ...e }) {
	return (0, x.jsx)(U2, {
		"data-slot": "popover-trigger",
		...e
	});
}
function o4({ className: e, align: t = "center", alignOffset: n = 0, side: r = "bottom", sideOffset: i = 4, ...a }) {
	return (0, x.jsx)(K2, { children: (0, x.jsx)(Q2, {
		align: t,
		alignOffset: n,
		side: r,
		sideOffset: i,
		className: "isolate z-50",
		children: (0, x.jsx)(r4, {
			"data-slot": "popover-content",
			className: V("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 flex flex-col gap-2.5 rounded-lg p-2.5 text-sm shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 w-72 origin-(--transform-origin) outline-hidden", e),
			...a
		})
	}) });
}
// src/components/workbench/picker.tsx
function s4({ name: e, options: t, value: n, onChange: r, placeholder: i = "Choose", label: a, variant: o = "field", search: s, className: c }) {
	let [l, u] = (0, v.useState)(!1), d = t.find((e) => e.value === n), f = [...new Set(t.map((e) => e.group ?? ""))], p = s ?? t.length > 7;
	return (0, x.jsxs)(i4, {
		open: l,
		onOpenChange: u,
		children: [(0, x.jsxs)(a4, {
			"aria-label": typeof a == "string" && o !== "chip" ? `${a}: ${d?.label ?? i}` : void 0,
			className: V("inline-flex min-w-0 items-center gap-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", o === "chip" ? "h-8 rounded-full bg-muted px-3 hover:bg-accent" : "h-9 w-full max-w-md justify-between rounded-md border bg-background px-3 hover:bg-accent/50", c),
			children: [
				d?.icon && (0, x.jsx)(d.icon, { className: "size-4 shrink-0 text-muted-foreground" }),
				a && o === "chip" && (0, x.jsxs)(x.Fragment, { children: [(0, x.jsx)("span", {
					className: "text-muted-foreground",
					children: a
				}), " "] }),
				(0, x.jsx)("span", {
					className: V("truncate", !d && "text-muted-foreground"),
					children: d?.label ?? i
				}),
				(0, x.jsx)(Ue, { className: "ml-auto size-3.5 shrink-0 opacity-50" })
			]
		}), (0, x.jsx)(o4, {
			align: "start",
			className: "w-72 p-0",
			children: (0, x.jsxs)(E2, { children: [p && (0, x.jsx)(D2, { placeholder: "Search" }), (0, x.jsxs)(O2, { children: [(0, x.jsx)(k2, { children: "No match." }), f.map((i) => (0, x.jsx)(A2, {
				heading: i || void 0,
				children: t.filter((e) => (e.group ?? "") === i).map((t) => (0, x.jsxs)(j2, {
					value: `${t.label} ${t.description ?? ""} ${(t.keywords ?? []).join(" ")}`,
					onSelect: () => {
						G(`pick.${e}`, { value: t.value }), r(t.value), u(!1);
					},
					className: "items-start gap-2 py-2",
					children: [
						t.icon ? (0, x.jsx)(t.icon, { className: "mt-0.5 size-4 shrink-0 text-muted-foreground" }) : null,
						(0, x.jsxs)("span", {
							className: "min-w-0 flex-1",
							children: [(0, x.jsx)("span", {
								className: "block truncate",
								children: t.label
							}), t.description && (0, x.jsx)("span", {
								className: "block truncate text-xs text-muted-foreground",
								children: t.description
							})]
						}),
						(0, x.jsx)(Le, { className: V("mt-0.5 size-4 shrink-0", t.value === n ? "opacity-100 text-primary" : "opacity-0") })
					]
				}, t.value))
			}, i || "all"))] })] })
		})]
	});
}
// src/components/workbench/sparkline.tsx
function c4({ data: e, className: t, label: n, series: r, format: i = String }) {
	if (e.length < 2) return null;
	let a = Math.max(...e), o = Math.min(...e), s = (e) => 34 - (e - o) / (a - o || 1) * 30, c = e.map((t, n) => `${n / (e.length - 1) * 120},${s(t)}`).join(" "), l = e[0], u = e[e.length - 1], d = n && `${n}: ${u > l ? "up" : u < l ? "down" : "flat"} from ${i(l)} to ${i(u)}, low ${i(o)}, high ${i(a)}`, f = r ? {
		stroke: `var(--chart-${r})`,
		fill: `var(--chart-${r})`
	} : void 0;
	return (0, x.jsxs)("svg", {
		viewBox: "0 0 120 36",
		preserveAspectRatio: "none",
		className: V("h-9 w-28", t),
		...d ? {
			role: "img",
			"aria-label": d
		} : { "aria-hidden": !0 },
		children: [(0, x.jsx)("polyline", {
			points: `0,36 ${c} 120,36`,
			className: V("stroke-none", !f && "fill-primary/10"),
			style: f && {
				fill: f.fill,
				fillOpacity: .12
			}
		}), (0, x.jsx)("polyline", {
			points: c,
			className: V("fill-none", !f && "stroke-primary"),
			style: f && { stroke: f.stroke },
			strokeWidth: "2",
			strokeLinejoin: "round",
			strokeLinecap: "round",
			vectorEffect: "non-scaling-stroke"
		})]
	});
}
// src/components/workbench/stat-card.tsx
function l4({ stat: e, className: t, style: n }) {
	let { label: r, value: i, detail: a, trend: o, delta: s, live: c, loading: l, error: u } = e, d = i == null || i === "";
	return (0, x.jsxs)("div", {
		className: V("wb-enter wb-lift wb-hover-lift min-w-0 rounded-2xl bg-card p-4 md:p-5", t),
		style: n,
		children: [
			(0, x.jsxs)("div", {
				className: "flex items-start justify-between",
				children: [(0, x.jsx)("div", {
					className: "text-sm font-medium text-muted-foreground",
					children: r
				}), c && (0, x.jsxs)(x.Fragment, { children: [(0, x.jsx)("span", {
					className: "wb-live size-2 rounded-full bg-primary",
					"aria-hidden": !0
				}), (0, x.jsx)("span", {
					className: "sr-only",
					children: "live"
				})] })]
			}),
			(0, x.jsxs)("div", {
				className: "mt-2 flex items-end justify-between gap-3",
				children: [l ? (0, x.jsx)(ba, { label: `Loading ${r}` }) : (0, x.jsx)("div", {
					className: "wb-num shrink-0 whitespace-nowrap font-display text-3xl font-semibold leading-none tracking-tight md:text-4xl",
					"data-empty": d || u ? "" : void 0,
					children: d || u ? "—" : i
				}), o && !l && !u && (0, x.jsx)(c4, {
					data: o,
					className: "w-auto min-w-0 max-w-28 flex-1"
				})]
			}),
			u ? (0, x.jsx)("div", {
				role: "alert",
				className: "mt-3 text-sm text-destructive",
				children: u
			}) : (a || s !== void 0 || d) && !l && (0, x.jsxs)("div", {
				className: "mt-3 flex items-center gap-1 text-sm text-muted-foreground",
				children: [s !== void 0 && s !== 0 && (s > 0 ? (0, x.jsx)(ke, { className: "size-4 text-primary" }) : (0, x.jsx)(ye, { className: "size-4 text-muted-foreground" })), d && !a ? "No data yet" : a]
			})
		]
	});
}
function u4({ stats: e }) {
	return (0, x.jsx)("div", {
		className: V("grid grid-cols-2 gap-3 md:gap-4", e.length === 3 && "lg:grid-cols-3", e.length >= 4 && "lg:grid-cols-4"),
		children: e.map((e, t) => (0, x.jsx)(l4, {
			stat: e,
			style: { animationDelay: `${t * 70}ms` }
		}, String(e.label)))
	});
}
// src/components/workbench/copy.ts
async function d4(e) {
	if (typeof navigator < "u" && navigator.clipboard && window.isSecureContext) try {
		return await navigator.clipboard.writeText(e), !0;
	} catch {}
	if (typeof document > "u") return !1;
	let t = document.createElement("textarea");
	t.value = e, t.setAttribute("readonly", ""), t.setAttribute("aria-hidden", "true"), t.style.position = "fixed", t.style.opacity = "0", t.style.pointerEvents = "none", document.body.appendChild(t);
	let n = document.activeElement;
	t.select();
	let r = !1;
	try {
		r = document.execCommand("copy");
	} catch {
		r = !1;
	}
	return t.remove(), n?.focus?.(), r;
}
// src/components/workbench/issue-list.tsx
var f4 = {
	danger: {
		badge: "bg-[var(--wb-s-red-bg,color-mix(in_oklab,var(--destructive),transparent_88%))] text-[var(--wb-s-red,var(--destructive))]",
		bar: "bg-[var(--wb-s-red,var(--destructive))]",
		icon: $t
	},
	warn: {
		badge: "bg-[var(--wb-s-amber-bg,var(--muted))] text-[var(--wb-s-amber,var(--foreground))]",
		bar: "bg-[var(--wb-s-amber,var(--foreground))]",
		icon: Ye
	},
	info: {
		badge: "bg-[var(--wb-s-blue-bg,var(--muted))] text-[var(--wb-s-blue,var(--foreground))]",
		bar: "bg-[var(--wb-s-blue,var(--primary))]",
		icon: _t
	},
	note: {
		badge: "bg-muted text-muted-foreground",
		bar: "bg-muted-foreground/50",
		icon: _t
	}
};
function p4(e, t = 60) {
	if (e.length <= t) return e;
	let n = e.split("/").map((e) => e.length > 18 ? `${e.slice(0, 8)}…${e.slice(-6)}` : e), r = n.join("/");
	if (r.length <= t || n.length <= 4) return r;
	let i = n.slice(0, 2), a = n.slice(-2);
	return r = [
		...i,
		"…",
		...a
	].join("/");
}
function m4({ path: e }) {
	let [t, n] = (0, v.useState)(!1);
	return (0, x.jsxs)("li", {
		className: "flex min-w-0 items-center gap-1",
		children: [(0, x.jsx)("code", {
			title: e,
			className: "min-w-0 truncate rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs",
			children: p4(e)
		}), (0, x.jsx)(va, {
			type: "button",
			variant: "ghost",
			size: "icon",
			className: "wb-press size-8 shrink-0 text-muted-foreground",
			onClick: () => {
				G("issue.copy-path", { path: e }), d4(e).then((e) => {
					e && (n(!0), setTimeout(() => n(!1), 1400));
				});
			},
			"aria-label": t ? "Copied" : `Copy ${e}`,
			children: t ? (0, x.jsx)(Le, { className: "size-3.5" }) : (0, x.jsx)(rt, { className: "size-3.5" })
		})]
	});
}
function h4({ issue: e, kind: t }) {
	let [n, r] = (0, v.useState)(!1), i = (0, v.useId)(), a = f4[t.tone], o = !!(e.why || e.fix || e.paths?.length || e.actions);
	return (0, x.jsxs)("li", {
		"data-kind": e.kind,
		"data-issue": e.id,
		className: "relative",
		children: [
			(0, x.jsx)("span", {
				"aria-hidden": !0,
				className: V("absolute inset-y-3 left-0 w-0.5 rounded-full", a.bar)
			}),
			(0, x.jsxs)("button", {
				type: "button",
				"aria-expanded": o ? n : void 0,
				"aria-controls": o ? i : void 0,
				disabled: !o,
				onClick: () => {
					G(n ? "issue.close" : "issue.open", {
						id: e.id,
						kind: e.kind
					}), r(!n);
				},
				className: "wb-press grid w-full grid-cols-[1fr_auto] items-start gap-x-3 gap-y-1 px-5 py-3 text-left transition-[background-color] duration-[var(--wb-dur,180ms)] hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:cursor-default disabled:hover:bg-transparent sm:grid-cols-[7.5rem_1fr_auto] sm:items-center",
				children: [
					(0, x.jsxs)("span", {
						className: V("inline-flex w-fit items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-semibold", a.badge),
						children: [(0, x.jsx)(a.icon, {
							className: "size-3",
							"aria-hidden": !0
						}), t.label]
					}),
					(0, x.jsxs)("span", {
						className: "col-span-2 row-start-2 min-w-0 sm:col-span-1 sm:row-start-auto",
						children: [(0, x.jsx)("span", {
							className: "text-pretty text-sm font-medium",
							children: e.title
						}), e.scope && (0, x.jsx)("span", {
							className: "ml-2 inline-flex whitespace-nowrap rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground",
							children: e.scope
						})]
					}),
					o ? (0, x.jsx)(ze, {
						"aria-hidden": !0,
						className: V("col-start-2 row-start-1 size-4 justify-self-end text-muted-foreground transition-transform duration-[var(--wb-dur,180ms)] sm:col-start-auto sm:row-start-auto", n && "rotate-180")
					}) : (0, x.jsx)("span", {})
				]
			}),
			o && n && (0, x.jsxs)("div", {
				id: i,
				className: "space-y-2 px-5 pb-4 text-sm sm:pl-[calc(7.5rem+2rem)]",
				children: [
					e.why && (0, x.jsx)("p", {
						className: "text-muted-foreground",
						children: e.why
					}),
					e.fix && (0, x.jsxs)("p", { children: [(0, x.jsx)("span", {
						className: "font-semibold",
						children: "What to do: "
					}), e.fix] }),
					e.paths && e.paths.length > 0 && (0, x.jsx)("ul", {
						"aria-label": "Where",
						className: "space-y-0.5",
						children: e.paths.map((e) => (0, x.jsx)(m4, { path: e }, e))
					}),
					e.actions && (0, x.jsx)("div", {
						className: "flex flex-wrap gap-x-4 gap-y-1 pt-1 text-sm",
						children: e.actions
					})
				]
			})
		]
	});
}
function g4({ title: e = "Needs attention", id: t, issues: n, kinds: r, limit: i = 6, empty: a, loading: o, error: s, onRetry: c, className: l }) {
	let [u, d] = (0, v.useState)(null), [f, p] = (0, v.useState)(!1), m = Object.keys(r), h = (e) => {
		let t = m.indexOf(e);
		return t < 0 ? m.length : t;
	}, g = n.map((e, t) => [e, t]).sort((e, t) => h(e[0].kind) - h(t[0].kind) || e[1] - t[1]).map(([e]) => e), _ = m.map((e) => [e, g.filter((t) => t.kind === e).length]).filter(([, e]) => e > 0), y = u !== null && _.some(([e]) => e === u) ? u : null, b = y ? g.filter((e) => e.kind === y) : g, S = f ? b : b.slice(0, i), C = {
		label: "Issue",
		tone: "note"
	}, w = (e, t, n) => (0, x.jsxs)("button", {
		type: "button",
		"aria-pressed": y === e,
		onClick: () => {
			G("issues.filter", { kind: e }), d(e), p(!1);
		},
		className: V("wb-press inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-[background-color,color] duration-[var(--wb-dur,180ms)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", y === e ? "border-foreground bg-foreground text-background" : "bg-card text-foreground hover:bg-muted"),
		children: [
			e && (0, x.jsx)("span", {
				"aria-hidden": !0,
				className: V("size-1.5 rounded-full", f4[(r[e] ?? C).tone].bar)
			}),
			t,
			" ",
			(0, x.jsx)("span", {
				className: "wb-num tabular-nums opacity-70",
				children: n
			})
		]
	}, e ?? "all");
	return (0, x.jsxs)("section", {
		"aria-labelledby": t,
		className: V("wb-enter rounded-2xl bg-card ring-1 ring-border", l),
		"data-state": o ? "loading" : s ? "error" : n.length ? "issues" : "clear",
		children: [(0, x.jsxs)("div", {
			className: "flex flex-wrap items-center gap-x-3 gap-y-2 px-5 pb-3 pt-4",
			children: [(0, x.jsx)("h2", {
				id: t,
				tabIndex: -1,
				className: "text-balance font-display text-xl font-bold tracking-tight focus:outline-none",
				children: e
			}), !o && !s && (0, x.jsx)("span", {
				className: "wb-num rounded-full bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums",
				"data-count": t,
				children: n.length
			})]
		}), s ? (0, x.jsx)(xa, {
			name: "issues",
			title: "Issues didn’t load",
			body: s,
			onRetry: c
		}) : o ? (0, x.jsx)(ya, {
			label: "Loading issues",
			rows: 3
		}) : n.length === 0 ? a ?? (0, x.jsx)(zr, {
			icon: (0, x.jsx)(Le, { className: "size-5" }),
			title: "Nothing needs attention",
			body: "Issues show up here as soon as a check finds one."
		}) : (0, x.jsxs)(x.Fragment, { children: [
			_.length > 1 && (0, x.jsxs)("div", {
				role: "group",
				"aria-label": "Show only",
				className: "flex flex-wrap gap-2 px-5 pb-3",
				children: [w(null, "All", n.length), _.map(([e, t]) => w(e, t === 1 ? (r[e] ?? C).label : (r[e] ?? C).plural ?? (r[e] ?? C).label, t))]
			}),
			(0, x.jsx)("ol", {
				className: "divide-y border-t",
				children: S.map((e) => (0, x.jsx)(h4, {
					issue: e,
					kind: r[e.kind] ?? C
				}, e.id))
			}),
			b.length > i && (0, x.jsx)("div", {
				className: "border-t px-5 py-2.5",
				children: (0, x.jsx)("button", {
					type: "button",
					onClick: () => {
						G("issues.more", {
							all: !f,
							n: b.length
						}), p(!f);
					},
					className: "wb-press min-h-8 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
					children: f ? "Show fewer" : `Show all ${b.length}`
				})
			})
		] })]
	});
}
// src/components/workbench/add-folder.tsx
function _4({ name: e = "folder", open: t, onOpenChange: n, title: r = "Add a folder", body: i, label: a = "Folder", placeholder: o = "~/path/to/folder", suggestions: s, optionLabel: c = "Read it as", addLabel: l = "Add", check: u, add: d, footnote: f }) {
	let p = (0, v.useId)(), m = (0, v.useId)(), [h, g] = (0, v.useState)(""), _ = (0, v.useRef)(""), [y, b] = (0, v.useState)({ at: "idle" }), [S, C] = (0, v.useState)(), [w, T] = (0, v.useState)(null), E = () => {
		_.current = "", g(""), b({ at: "idle" }), T(null), C(void 0), n(!1);
	}, D = async (t = h) => {
		let n = t.trim();
		if (!n) T("Type a folder first.");
		else {
			G(`${e}.check`, {}), T(null), b({ at: "checking" });
			try {
				let e = await u(n);
				if (_.current.trim() !== n) return;
				b({
					at: "checked",
					path: n,
					result: e
				}), C(e.suggested ?? e.options?.[0]?.value);
			} catch (e) {
				if (_.current.trim() !== n) return;
				b({ at: "idle" }), T(e instanceof Error ? e.message : "The folder could not be checked.");
			}
		}
	}, O = async () => {
		if (y.at !== "checked" || !y.result.ok) return;
		let t = y.path, n = y;
		G(`${e}.add`, { option: S }), T(null), b({ at: "adding" });
		try {
			await d(t, S), E();
		} catch (e) {
			b(n), T(e instanceof Error ? e.message : "The folder was not added.");
		}
	}, k = y.at === "checked" ? y.result : null, A = y.at === "checking" || y.at === "adding";
	return (0, x.jsx)(h2, {
		open: t,
		onOpenChange: (e) => {
			A || (e ? n(!0) : E());
		},
		children: (0, x.jsxs)(v2, {
			className: "sm:max-w-lg",
			children: [(0, x.jsxs)(y2, { children: [(0, x.jsxs)(x2, {
				className: "flex items-center gap-2",
				children: [(0, x.jsx)(dt, {
					className: "size-4 text-muted-foreground",
					"aria-hidden": !0
				}), r]
			}), i && (0, x.jsx)(S2, { children: i })] }), (0, x.jsxs)("form", {
				className: "space-y-3",
				onSubmit: (e) => {
					e.preventDefault(), A || (k?.ok ? O() : D());
				},
				children: [
					(0, x.jsx)("label", {
						htmlFor: p,
						className: "block text-sm font-medium",
						children: a
					}),
					(0, x.jsxs)("div", {
						className: "flex gap-2",
						children: [(0, x.jsx)(vd, {
							id: p,
							name: `${e}-path`,
							value: h,
							placeholder: o,
							autoComplete: "off",
							spellCheck: !1,
							"aria-describedby": m,
							className: "min-w-0 flex-1 font-mono text-sm",
							disabled: y.at === "adding",
							onChange: (e) => {
								_.current = e.target.value, g(e.target.value), (y.at === "checked" || y.at === "checking") && b({ at: "idle" }), T(null);
							}
						}), (0, x.jsxs)(va, {
							type: "button",
							variant: "outline",
							className: "wb-press shrink-0",
							disabled: A || !h.trim(),
							onClick: () => void D(),
							children: [y.at === "checking" ? (0, x.jsx)(xt, {
								className: "size-4 animate-spin",
								"aria-hidden": !0
							}) : null, "Check"]
						})]
					}),
					(0, x.jsxs)("p", {
						id: m,
						className: "text-xs text-muted-foreground",
						children: [
							"Enter checks the folder. Nothing is written until you choose ",
							l,
							"."
						]
					}),
					s && s.length > 0 && y.at !== "checked" && (0, x.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5 text-xs",
						children: [(0, x.jsx)("span", {
							className: "text-muted-foreground",
							children: "Found on this machine:"
						}), s.map((t) => (0, x.jsx)("button", {
							type: "button",
							onClick: () => {
								G(`${e}.suggestion`, {}), _.current = t, g(t), D(t);
							},
							className: "wb-press min-h-7 rounded-full bg-muted px-2.5 font-mono hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							children: t
						}, t))]
					}),
					(0, x.jsxs)("div", {
						"aria-live": "polite",
						children: [k && (k.ok ? (0, x.jsxs)("div", {
							className: "space-y-2 rounded-xl bg-muted/60 p-3 text-sm",
							"data-check": "ok",
							children: [
								(0, x.jsxs)("p", {
									className: "flex items-center gap-2 font-medium",
									children: [(0, x.jsx)(Ge, {
										className: "size-4 shrink-0 text-[var(--wb-s-green,var(--primary))]",
										"aria-hidden": !0
									}), (0, x.jsx)("code", {
										className: "min-w-0 truncate font-mono text-xs",
										title: k.path,
										children: k.path ?? (y.at === "checked" ? y.path : "")
									})]
								}),
								k.facts && k.facts.length > 0 && (0, x.jsx)("ul", {
									className: "flex flex-wrap gap-x-3 gap-y-1 text-muted-foreground",
									children: k.facts.map((e, t) => (0, x.jsx)("li", { children: e }, t))
								}),
								k.sample && k.sample.length > 0 && (0, x.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: ["e.g. ", (0, x.jsx)("span", {
										className: "font-mono",
										children: k.sample.join(", ")
									})]
								}),
								k.warning && (0, x.jsxs)("p", {
									className: "flex items-start gap-2 text-xs",
									children: [(0, x.jsx)($t, {
										className: "mt-0.5 size-3.5 shrink-0 text-[var(--wb-s-amber,var(--foreground))]",
										"aria-hidden": !0
									}), k.warning]
								}),
								k.options && k.options.length > 1 && (0, x.jsxs)("div", {
									className: "space-y-1 pt-1",
									children: [(0, x.jsx)("span", {
										className: "block text-xs font-medium",
										children: c
									}), (0, x.jsx)(s4, {
										name: `${e}-option`,
										label: c,
										options: k.options,
										value: S,
										onChange: C
									})]
								})
							]
						}) : (0, x.jsxs)("p", {
							role: "alert",
							"data-check": "problem",
							className: "flex items-start gap-2 rounded-xl bg-[var(--wb-s-red-bg,var(--muted))] p-3 text-sm text-[var(--wb-s-red,var(--destructive))]",
							children: [(0, x.jsx)($t, {
								className: "mt-0.5 size-4 shrink-0",
								"aria-hidden": !0
							}), (0, x.jsx)("span", { children: k.problem ?? "This folder cannot be added." })]
						})), w && (0, x.jsx)("p", {
							role: "alert",
							className: "text-sm text-[var(--wb-s-red,var(--destructive))]",
							children: w
						})]
					}),
					f && (0, x.jsx)("div", {
						className: V("border-t pt-3 text-xs text-muted-foreground"),
						children: f
					}),
					(0, x.jsxs)(b2, { children: [(0, x.jsx)(va, {
						type: "button",
						variant: "outline",
						className: "wb-press",
						disabled: A,
						onClick: E,
						children: "Cancel"
					}), (0, x.jsxs)(va, {
						type: "submit",
						className: "wb-press",
						children: [y.at === "adding" && (0, x.jsx)(xt, {
							className: "size-4 animate-spin",
							"aria-hidden": !0
						}), l]
					})] })
				]
			})]
		})
	});
}
// src/app/add-source.tsx
var v4 = [{
	value: "flat",
	label: "Flat",
	description: "<name>/SKILL.md"
}, {
	value: "tiers",
	label: "Tiers",
	description: "<tier>/<name>/SKILL.md"
}], y4 = "skill-hall source add ~/your/skills";
function b4(e) {
	return e instanceof E && [
		404,
		405,
		503
	].includes(e.status) ? Error(`This copy of the page cannot change the configuration. On the machine, run: ${y4}`) : e instanceof Error ? e : Error("The folder could not be checked.");
}
function x4(e) {
	let t = e.layout === "tiers" ? e.tiers : e.flat, n = [`${q.countOf(t, "skill")} ${e.layout === "tiers" ? "in tiers" : ""}`.trim(), e.git ? "in a git repository" : "not in a git repository"], r = t === 0 ? "No SKILL.md found yet. It is added anyway and read on every scan." : e.overlaps.length ? `It overlaps the source ${e.overlaps.join(", ")}: copies in both are read twice.` : e.partial ? "A large folder: the count covers part of it." : void 0;
	return {
		ok: !0,
		path: e.path,
		facts: n,
		sample: e.sample,
		warning: r,
		options: v4,
		suggested: e.layout
	};
}
async function S4(e) {
	for (let t = 0; e && Number.isInteger(e.id) && t < 240; t += 1) {
		let t = await F(e.id).catch(() => null);
		if (!t || ie(t)) break;
		await new Promise((e) => {
			setTimeout(() => e(null), 500);
		});
	}
}
function C4({ variant: e = "default", label: t = "Add a source" }) {
	let [n, r] = (0, v.useState)(!1);
	return (0, x.jsxs)(x.Fragment, { children: [(0, x.jsxs)(va, {
		type: "button",
		variant: e,
		className: "wb-press",
		"data-action": "add-source",
		onClick: () => r(!0),
		children: [
			(0, x.jsx)(dt, {
				className: "size-4",
				"aria-hidden": !0
			}),
			" ",
			t
		]
	}), (0, x.jsx)(_4, {
		name: "source",
		open: n,
		onOpenChange: r,
		title: "Add a source",
		body: "A folder of skills you keep, read on every scan. Where two sources hold a skill of the same name, the one listed first is the reference.",
		label: "Skills folder",
		placeholder: "~/skills",
		optionLabel: "Layout",
		addLabel: "Add and scan",
		check: async (e) => {
			let t;
			try {
				t = await ae(e);
			} catch (e) {
				throw b4(e);
			}
			return t.check ? x4(t.check) : {
				ok: !1,
				problem: t.problem ?? "This folder cannot be added."
			};
		},
		add: async (e, t) => {
			let n;
			try {
				n = await oe(e, t);
			} catch (e) {
				throw b4(e);
			}
			G("source.added", { path: n.added.path }), await S4(n.job), window.location.reload();
		},
		footnote: (0, x.jsxs)(x.Fragment, { children: ["Or from a terminal: ", (0, x.jsx)("code", {
			className: "font-mono",
			children: y4
		})] })
	})] });
}
// src/views/overview.tsx
var w4 = [
	[
		"hurts",
		"hurt",
		"bg-hurts"
	],
	[
		"helps",
		"help",
		"bg-helps"
	],
	[
		"none",
		"no detectable effect",
		"bg-muted-foreground/40"
	],
	[
		"noverdict",
		"no verdict",
		"bg-caution/60"
	],
	[
		"unmeasured",
		"not tested",
		"bg-muted"
	]
];
function T4(e) {
	return e.idx.catalog.skills.filter((t) => !e.tool || t.agent_tools.includes(e.tool)).map((e) => e.name);
}
function E4(e, t) {
	let n = e && e.trends;
	if (!n || !n.runs) return;
	let r = n.weeks.length, i = t.map((e) => q.own(n.runs, e)).filter(Array.isArray);
	return Array.from({ length: r }, (e, t) => i.reduce((e, n) => e + (n[t] || 0), 0)).slice(-12);
}
function D4({ hurting: e }) {
	let t = J();
	return (0, x.jsxs)("section", {
		"aria-labelledby": "harm",
		"data-state": "hurts",
		className: "wb-enter overflow-hidden rounded-2xl bg-card ring-1 ring-hurts/40",
		children: [(0, x.jsxs)("div", {
			className: "flex flex-wrap items-center gap-3 bg-hurts-bg px-5 py-4 text-hurts",
			children: [
				(0, x.jsx)($t, {
					className: "size-5 shrink-0",
					"aria-hidden": !0
				}),
				(0, x.jsx)("h2", {
					id: "harm",
					tabIndex: -1,
					className: "min-w-0 flex-1 basis-56 font-display text-lg font-bold tracking-tight",
					children: e.length === 1 ? "1 skill makes answers worse" : `${e.length} skills make answers worse`
				}),
				(0, x.jsx)("span", {
					className: "font-mono text-xs",
					children: "from their latest with/without tests"
				})
			]
		}), (0, x.jsx)("ul", {
			className: "divide-y",
			children: e.map((e) => {
				let n = q.latestHelpRecord(t.bundle, e.name);
				return (0, x.jsxs)("li", {
					className: "grid gap-3 px-5 py-4 md:grid-cols-[minmax(10rem,1fr)_minmax(10rem,16rem)_auto] md:items-center",
					"data-skill": e.name,
					children: [
						(0, x.jsxs)("div", {
							className: "min-w-0",
							children: [(0, x.jsx)(Y, {
								to: {
									view: "skill",
									name: e.name
								},
								className: "font-semibold hover:underline",
								children: e.name
							}), (0, x.jsxs)("p", {
								className: "mt-0.5 text-xs text-muted-foreground",
								children: [q.helpNumbers(e.cell), e.agent_tools.length ? ` · loaded by ${e.agent_tools.map((e) => q.toolName(t.idx, e)).join(", ")}` : ""]
							})]
						}),
						(0, x.jsx)(lc, {
							interval: e.cell.interval,
							rate: e.cell.win_rate,
							kind: "hurts"
						}),
						(0, x.jsxs)("div", {
							className: "flex flex-wrap gap-3 text-sm",
							children: [n && (0, x.jsx)(Y, {
								to: {
									view: "result",
									name: e.name,
									id: n.id
								},
								children: "Open the result"
							}), (0, x.jsx)(Y, {
								to: {
									view: "setup",
									skill: e.name,
									candidate: !0
								},
								children: "Test a new version"
							})]
						})
					]
				}, e.name);
			})
		})]
	});
}
function O4({ names: e, v: t }) {
	let n = J().bundle.measures;
	if (!t) return (0, x.jsx)(dc, {
		title: "Does each skill help?",
		id: "helps",
		children: (0, x.jsx)(X, { children: mc })
	});
	if (t.unmeasured === e.length) return (0, x.jsx)(dc, {
		title: "Does each skill help?",
		id: "helps",
		children: (0, x.jsx)("div", {
			"data-state": "no-tests",
			children: (0, x.jsx)(zr, {
				icon: (0, x.jsx)(lt, { className: "size-5" }),
				title: "No skill tested yet",
				body: "A with/without test runs each prompt with the skill, without it and with a placebo, and a blind judge says which answers are better.",
				action: (0, x.jsx)(Y, {
					to: { view: "setup" },
					children: "Set up the first test"
				})
			})
		})
	});
	let r = Math.max(1, e.length), i = (n.judge_checks || [])[0], a = q.labelsText(i), o = e.map((e) => ({
		name: e,
		ww: (q.own(n.skills, e) || {}).with_without
	})).filter((e) => e.ww && e.ww.reportable && e.ww.verdict !== "not loaded").sort((e, t) => +(q.verdictKind(t.ww.verdict) === "hurts") - (q.verdictKind(e.ww.verdict) === "hurts") || e.name.localeCompare(t.name));
	return (0, x.jsxs)(dc, {
		title: "Does each skill help?",
		id: "helps",
		eyebrow: `${e.length - t.unmeasured} of ${e.length} tested`,
		children: [
			(0, x.jsx)("div", {
				role: "img",
				"aria-label": w4.map(([e, n]) => `${t[e]} ${n}`).join(", "),
				className: "flex h-3 w-full overflow-hidden rounded-full bg-muted",
				children: w4.filter(([e]) => t[e] > 0).map(([e, , n]) => (0, x.jsx)("span", {
					className: V("h-full", n),
					style: { width: `${t[e] / r * 100}%` }
				}, e))
			}),
			(0, x.jsx)("ul", {
				className: "mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm",
				children: w4.map(([e, n, r]) => (0, x.jsxs)("li", {
					"data-verdict": e,
					className: "inline-flex items-center gap-1.5",
					children: [
						(0, x.jsx)("span", {
							"aria-hidden": !0,
							className: V("size-2.5 rounded-full", r)
						}),
						(0, x.jsx)("strong", {
							className: V("wb-num", e === "hurts" && t[e] > 0 && "text-hurts"),
							children: t[e]
						}),
						(0, x.jsx)("span", {
							className: "text-muted-foreground",
							children: n
						})
					]
				}, e))
			}),
			o.length > 0 && (0, x.jsx)("ul", {
				className: "mt-4 divide-y",
				children: o.slice(0, 6).map((e) => {
					let t = q.helpState(e.ww);
					return (0, x.jsxs)("li", {
						className: "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_9rem_auto]",
						children: [
							(0, x.jsx)(Y, {
								to: {
									view: "skill",
									name: e.name
								},
								className: "truncate font-medium hover:underline",
								children: e.name
							}),
							(0, x.jsx)(lc, {
								interval: e.ww.interval,
								rate: e.ww.win_rate,
								kind: q.verdictKind(e.ww.verdict),
								className: "hidden sm:block"
							}),
							(0, x.jsx)(nc, {
								kind: t.kind,
								word: t.word
							})
						]
					}, e.name);
				})
			}),
			(0, x.jsx)(X, {
				className: "mt-4",
				children: (0, x.jsx)("span", {
					"data-judge": i ? "checked" : "unchecked",
					children: a ? `The judge (${i.judge_model || "Claude Code's default model"}) ${a}.` : "The judge has not been checked against a person's labels yet: skill-hall judge-check measures it."
				})
			})
		]
	});
}
function k4() {
	let e = J(), t = q.nextStep(e.idx, e.tool, e.bundle.measures), n = e.bundle.measures ? q.skillRows(e.idx, e.tool).filter((t) => t.tiers.includes("always-on") && !(q.own(e.bundle.measures.skills, t.name) || {}).with_without) : [], r = e.tool ? q.toolName(e.idx, e.tool) : "", i;
	return i = !t && e.tool && q.counts(e.idx, e.tool).skills === 0 ? (0, x.jsxs)("p", {
		"data-state": "tool-empty",
		children: [
			r,
			" loads no skill on this machine. ",
			(0, x.jsx)(Y, {
				to: { view: "tools" },
				children: "See the folders it reads"
			})
		]
	}) : t ? (0, x.jsxs)("div", {
		className: "space-y-2",
		children: [
			(0, x.jsxs)("p", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					(0, x.jsx)(ac, { kind: t.finding.kind }),
					" ",
					(0, x.jsx)("strong", {
						"data-step": "title",
						children: t.title
					})
				]
			}),
			(0, x.jsx)("p", {
				className: "text-sm",
				children: String(t.action)
			}),
			(0, x.jsx)(pc, { paths: t.where }),
			t.finding.name && e.idx.skills.has(t.finding.name) && (0, x.jsx)("p", {
				className: "pt-1 text-sm",
				children: (0, x.jsxs)(Y, {
					to: {
						view: "skill",
						name: t.finding.name
					},
					children: ["Open ", t.finding.name]
				})
			})
		]
	}) : (0, x.jsxs)("p", {
		"data-state": "all-clear",
		className: "flex items-center gap-2 text-helps",
		children: [(0, x.jsx)(Ge, {
			className: "size-4",
			"aria-hidden": !0
		}), e.tool ? `All clear for ${r}: no duplicate, fork, parse or reading problem.` : "All clear: no duplicate, fork, parse or reading problem."]
	}), (0, x.jsxs)(dc, {
		title: "Next step",
		id: "next-step",
		tone: t && t.finding.kind === "HURTS" ? "hurts" : void 0,
		children: [i, n.length > 0 && (0, x.jsxs)("div", {
			"data-step": "unproven",
			className: "mt-4 rounded-xl bg-caution-bg/60 p-3 text-sm",
			children: [(0, x.jsxs)("p", { children: [
				(0, x.jsxs)("strong", { children: [q.countOf(n.length, "always-on skill"), " with no with/without result"] }),
				" (about ",
				n.reduce((e, t) => e + t.bodyTokens, 0),
				" body tokens, an estimate). The tier rules ask for a result that shows benefit before a skill stays always-on."
			] }), (0, x.jsx)("ul", {
				className: "mt-2 space-y-1",
				children: n.slice(0, 5).map((e) => (0, x.jsxs)("li", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						(0, x.jsx)(Y, {
							to: {
								view: "skill",
								name: e.name
							},
							children: e.name
						}),
						(0, x.jsxs)("span", {
							className: "text-xs text-muted-foreground",
							children: [
								"~",
								e.bodyTokens,
								" tokens"
							]
						}),
						(0, x.jsx)(Y, {
							to: {
								view: "setup",
								skill: e.name
							},
							className: "ml-auto text-xs font-medium text-primary hover:underline",
							children: "Set up its test"
						})
					]
				}, e.name))
			})]
		})]
	});
}
function A4() {
	let e = J(), t = q.evalRecords(e.bundle);
	return (0, x.jsx)(dc, {
		title: "Latest results",
		id: "latest",
		actions: (0, x.jsxs)(Y, {
			to: { view: "evals" },
			className: "inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline",
			children: ["All evals ", (0, x.jsx)(Te, {
				className: "size-3.5",
				"aria-hidden": !0
			})]
		}),
		children: t ? t.length === 0 ? (0, x.jsx)(X, { children: "No results yet: they show here once an evaluation runs." }) : (0, x.jsx)("ul", {
			className: "divide-y",
			children: t.slice(0, 5).map((e) => {
				let t = q.recordState(e);
				return (0, x.jsxs)("li", {
					className: "flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5",
					children: [
						(0, x.jsx)(nc, {
							kind: t.kind,
							word: t.word
						}),
						(0, x.jsx)(Y, {
							to: {
								view: "result",
								name: e.skill,
								id: e.id
							},
							className: "min-w-0 truncate font-medium hover:underline",
							children: e.skill
						}),
						(0, x.jsxs)("span", {
							className: "ml-auto font-mono text-[11px] text-muted-foreground",
							children: [
								e.kind === "new-version" ? "new version" : "with/without",
								" · ",
								(0, x.jsx)(sc, { iso: e.generated_at })
							]
						})
					]
				}, `${e.skill}/${e.id}`);
			})
		}) : (0, x.jsx)(X, { children: mc })
	});
}
function j4() {
	let e = J(), t = q.tierCounts(e.idx), n = Math.max(1, ...t.map(([, e]) => e));
	return (0, x.jsx)(dc, {
		title: "Tiers",
		id: "tiers",
		eyebrow: "always-on, core, domain, experimental, vendor",
		children: t.length === 0 ? (0, x.jsx)(X, { children: "No source is laid out by tiers, so no skill has a tier." }) : (0, x.jsx)("ul", {
			className: "space-y-2",
			children: t.map(([e, t]) => (0, x.jsxs)("li", {
				className: "grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm",
				children: [
					(0, x.jsx)(Y, {
						to: {
							view: "skills",
							query: {
								...q.emptyQuery(),
								tier: e
							}
						},
						className: "truncate font-medium hover:underline",
						children: e
					}),
					(0, x.jsx)("span", {
						className: "h-2 rounded-full bg-muted",
						children: (0, x.jsx)("span", {
							className: "block h-full rounded-full bg-foreground/70",
							style: { width: `${t / n * 100}%` }
						})
					}),
					(0, x.jsx)("span", {
						className: "wb-num text-right font-mono text-xs text-muted-foreground",
						children: t
					})
				]
			}, e))
		})
	});
}
var M4 = {
	HURTS: {
		label: "Hurts answers",
		tone: "danger"
	},
	PARSE: {
		label: "Parse error",
		plural: "Parse errors",
		tone: "warn"
	},
	UNREADABLE: {
		label: "Unreadable",
		tone: "warn"
	},
	DUPLICATE: {
		label: "Duplicate",
		plural: "Duplicates",
		tone: "info"
	},
	FORK: {
		label: "Fork",
		plural: "Forks",
		tone: "note"
	}
}, N4 = {
	HURTS: "makes answers worse",
	DUPLICATE: "duplicate",
	FORK: "fork",
	PARSE: "front matter unreadable",
	UNREADABLE: "unreadable"
};
function P4({ label: e, text: t }) {
	let [n, r] = (0, v.useState)(!1);
	return (0, x.jsxs)(va, {
		type: "button",
		size: "sm",
		variant: "outline",
		className: "wb-press rounded-full",
		title: t,
		"data-fix": "copy",
		onClick: async () => {
			G("attention.copy-fix", { label: e }), await d4(t) && (r(!0), setTimeout(() => r(!1), 2e3));
		},
		children: [
			n ? (0, x.jsx)(Le, {
				className: "size-3.5",
				"aria-hidden": !0
			}) : (0, x.jsx)(rt, {
				className: "size-3.5",
				"aria-hidden": !0
			}),
			n ? "Copied" : e,
			(0, x.jsx)("span", {
				className: "sr-only",
				"aria-live": "polite",
				children: n ? "Copied to the clipboard" : ""
			})
		]
	});
}
function F4() {
	let e = J(), t = [...q.hurtingSkills(e.idx, e.tool, e.bundle.measures), ...q.rankFindings(q.findingsFor(e.idx, e.tool))], n = new Map();
	for (let e of t) {
		let t = e.name || (e.paths || [])[0] || e.message;
		n.set(t, [...n.get(t) || [], e]);
	}
	let r = (e) => e.kind === "HURTS" ? e.agent_tools : e.agent_tool ? [e.agent_tool] : [], i = [...n.entries()].map(([t, n]) => {
		let i = n[0], a = n.map((t) => q.findingAdvice(e.idx, t)), o = i.name && e.idx.skills.has(i.name), s = n.some((e) => e.kind === "HURTS") ? q.latestHelpRecord(e.bundle, i.name) : null, c = [...new Set(n.flatMap(r))], l = n.map((e) => q.fixCommand(e)).filter(Boolean), u = n.length === 1;
		return {
			id: `${i.kind}-${t}`,
			kind: i.kind,
			title: u ? a[0].title : `${i.name}: ${q.countOf(n.length, "problem")} (${n.map((e) => N4[e.kind] || e.kind).join(", ")})`,
			scope: c.length > 2 ? `in ${c.length} agent tools` : c.length ? `in ${c.map((t) => q.toolName(e.idx, t)).join(", ")}` : void 0,
			why: u ? i.kind === "HURTS" ? void 0 : i.message : (0, x.jsx)("ul", {
				className: "list-disc space-y-1 pl-4",
				children: n.map((e, t) => (0, x.jsx)("li", { children: e.message }, t))
			}),
			fix: u ? i.kind === "PARSE" ? "Fix the front matter in the file below, then scan again." : a[0].action : (0, x.jsx)("ul", {
				className: "list-disc space-y-1 pl-4",
				children: a.map((e, t) => (0, x.jsx)("li", { children: String(e.action).replace(`${n[t].message}. `, "") }, t))
			}),
			paths: [...new Set(a.flatMap((e) => e.where))],
			actions: (0, x.jsxs)(x.Fragment, { children: [
				l.map((e, t) => (0, x.jsx)(P4, {
					label: e.label,
					text: e.text
				}, t)),
				o && (0, x.jsxs)(Y, {
					to: {
						view: "skill",
						name: i.name
					},
					children: ["Open ", i.name]
				}),
				n.some((e) => e.kind === "DUPLICATE") && (0, x.jsx)(Y, {
					to: { view: "tools" },
					children: "See the agent tools' folders"
				}),
				i.kind === "UNREADABLE" && (0, x.jsx)(Y, {
					to: { view: "sources" },
					children: "See the sources"
				}),
				s && (0, x.jsx)(Y, {
					to: {
						view: "result",
						name: i.name,
						id: s.id
					},
					children: "Open the result"
				})
			] })
		};
	});
	return (0, x.jsx)("div", {
		"data-count-findings": t.length,
		children: (0, x.jsx)(g4, {
			id: "attention",
			title: "Needs attention",
			issues: i,
			kinds: M4,
			limit: 6,
			empty: (0, x.jsx)("p", {
				"data-state": "all-clear",
				className: "px-5 pb-5 text-sm text-helps",
				children: "Nothing needs attention."
			})
		})
	});
}
function I4() {
	let e = J(), { folders: t, config: n } = q.searchedFolders(e.idx.catalog);
	return (0, x.jsx)(dc, {
		title: "No skills found yet",
		id: "first-run",
		children: (0, x.jsxs)("div", {
			"data-state": "no-skills",
			className: "space-y-3 text-sm",
			children: [
				(0, x.jsxs)("p", { children: [
					"skill-hall looked in ",
					q.countOf(t.length, "folder"),
					" and found no SKILL.md. Add the folder where your skills live; the scan then runs again."
				] }),
				(0, x.jsxs)("ul", {
					"aria-label": "Where the scan looked",
					className: "space-y-1",
					children: [t.map((e) => (0, x.jsxs)("li", { children: [
						(0, x.jsx)("code", {
							className: "sh-code",
							children: e.path
						}),
						" ",
						(0, x.jsx)("span", {
							className: "text-muted-foreground",
							children: e.what
						})
					] }, e.path)), (0, x.jsxs)("li", {
						"data-config": "line",
						children: [
							(0, x.jsx)("code", {
								className: "sh-code",
								children: n.path
							}),
							" ",
							(0, x.jsx)("span", {
								className: "text-muted-foreground",
								children: n.what
							})
						]
					})]
				}),
				(0, x.jsx)(C4, { label: "Add your skills folder" }),
				(0, x.jsxs)("p", { children: [
					"Or add to ",
					(0, x.jsx)("code", {
						className: "sh-code",
						children: n.path
					}),
					", with your own folder:"
				] }),
				(0, x.jsx)(uc, {
					text: q.SOURCE_SNIPPET,
					label: "The lines to add",
					name: "sources"
				})
			]
		})
	});
}
function L4() {
	let e = J();
	if (e.idx.catalog.skills.length === 0) return (0, x.jsx)(fb, {
		title: "Overview",
		crumbs: ["skill-hall"],
		children: (0, x.jsx)(I4, {})
	});
	let t = e.bundle.measures, n = T4(e), r = q.counts(e.idx, e.tool), i = t ? q.verdictCounts(t, n) : null, a = q.hurtingSkills(e.idx, e.tool, t), o = t ? n.reduce((e, n) => e + ((q.own(t.skills, n) || {}).runs || 0), 0) : null, s = i ? n.length - i.unmeasured : 0, c = [
		{
			label: "Hurts answers",
			value: (0, x.jsx)("span", {
				"data-strip": "hurts",
				className: V(i && i.hurts > 0 && "text-hurts"),
				children: i ? i.hurts : "-"
			}),
			detail: i ? i.hurts ? "worse with the skill than without" : "no tested skill hurts" : "no tests on a published copy"
		},
		{
			label: "Helps",
			value: (0, x.jsx)("span", {
				className: V(i && i.helps > 0 && "text-helps"),
				children: i ? i.helps : "-"
			}),
			detail: i ? `${s} of ${n.length} tested` : "-"
		},
		{
			label: "Skills",
			value: (0, x.jsx)("span", {
				"data-strip": "skills",
				children: r.skills
			}),
			detail: `${q.countOf(r.copies, "copy", "copies")} · ${q.countOf(r.variants, "variant")}`
		},
		t ? {
			label: `Runs, ${t.days} days`,
			value: o,
			detail: "from the usage hook",
			trend: E4(t, n)
		} : {
			label: "Copies",
			value: r.copies,
			detail: "in every folder read"
		}
	];
	return (0, x.jsxs)(fb, {
		title: "Overview",
		crumbs: ["skill-hall", e.tool ? q.toolName(e.idx, e.tool) : "all agent tools"],
		actions: (0, x.jsx)(_b, {}),
		lede: e.tool ? `What ${q.toolName(e.idx, e.tool)} loads, read from the folders it uses on this machine.` : "Every skill copy in the configured sources and in the folders each agent tool reads, and whether each one helps.",
		children: [
			a.length > 0 ? (0, x.jsx)(D4, { hurting: a }) : i && s > 0 ? (0, x.jsxs)("p", {
				"data-state": "no-harm",
				className: "wb-enter flex items-center gap-2 rounded-2xl bg-helps-bg px-5 py-3 text-sm font-medium text-helps",
				children: [
					(0, x.jsx)(Ge, {
						className: "size-4",
						"aria-hidden": !0
					}),
					" No tested skill makes answers worse. ",
					i.unmeasured,
					" still have no test."
				]
			}) : null,
			(0, x.jsx)(u4, { stats: c }),
			(0, x.jsx)(F4, {}),
			(0, x.jsxs)("div", {
				className: "grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]",
				children: [(0, x.jsx)(O4, {
					names: n,
					v: i
				}), (0, x.jsx)(k4, {})]
			}),
			(0, x.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-2",
				children: [(0, x.jsx)(A4, {}), (0, x.jsx)(j4, {})]
			}),
			(0, x.jsxs)("details", {
				className: "sh-card group p-5",
				children: [(0, x.jsxs)("summary", {
					className: "flex cursor-pointer items-center gap-2 font-display font-bold",
					onClick: () => void 0,
					children: [(0, x.jsx)(yt, {
						className: "size-4 text-muted-foreground",
						"aria-hidden": !0
					}), " Catalog details"]
				}), (0, x.jsx)("dl", {
					className: "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4",
					children: [
						[
							"Skills",
							r.skills,
							"skills"
						],
						[
							e.tool ? "Copies it loads" : "Copies (folders)",
							r.copies,
							"copies"
						],
						[
							"Variants",
							r.variants,
							"variants"
						],
						[
							"Duplicates",
							r.duplicates,
							"duplicates"
						],
						[
							"Forks",
							r.forks,
							"forks"
						],
						[
							"Parse errors",
							r.parse,
							"parse"
						],
						[
							"Unreadable",
							r.unreadable,
							"unreadable"
						],
						...i ? [[
							"Evaluated",
							`${s} of ${n.length}`,
							"evaluated"
						]] : []
					].map(([e, t, n]) => (0, x.jsxs)("div", {
						className: "rounded-xl bg-muted/60 p-3",
						children: [(0, x.jsx)("dt", {
							className: "sh-mono-label",
							children: e
						}), (0, x.jsx)("dd", {
							className: "wb-num mt-1 font-display text-2xl font-bold",
							"data-count": n,
							children: String(t)
						})]
					}, n))
				})]
			})
		]
	});
}
// src/components/ui/table.tsx
function R4({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "table-container",
		className: "relative w-full overflow-x-auto",
		children: (0, x.jsx)("table", {
			"data-slot": "table",
			className: V("w-full caption-bottom text-sm", e),
			...t
		})
	});
}
function z4({ className: e, ...t }) {
	return (0, x.jsx)("thead", {
		"data-slot": "table-header",
		className: V("[&_tr]:border-b", e),
		...t
	});
}
function B4({ className: e, ...t }) {
	return (0, x.jsx)("tbody", {
		"data-slot": "table-body",
		className: V("[&_tr:last-child]:border-0", e),
		...t
	});
}
function V4({ className: e, ...t }) {
	return (0, x.jsx)("tr", {
		"data-slot": "table-row",
		className: V("hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors has-aria-expanded:bg-muted/50", e),
		...t
	});
}
function H4({ className: e, ...t }) {
	return (0, x.jsx)("th", {
		"data-slot": "table-head",
		className: V("text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0", e),
		...t
	});
}
function U4({ className: e, ...t }) {
	return (0, x.jsx)("td", {
		"data-slot": "table-cell",
		className: V("p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0", e),
		...t
	});
}
// src/components/workbench/data-table.tsx
function W4({ name: e = "table", title: t, rows: n, columns: r, filterOn: i, onOpen: a, actions: o, loading: s, error: c, onRetry: l }) {
	let [u, d] = (0, v.useState)(""), [f, p] = (0, v.useState)(null), m = i ?? r.map((e) => e.key), h = (0, v.useMemo)(() => {
		let e = u.trim().toLowerCase(), t = e ? n.filter((t) => m.some((n) => String(t[n] ?? "").toLowerCase().includes(e))) : n;
		if (!f) return t;
		let r = f.key, i = f.dir === "ascending" ? 1 : -1;
		return [...t].sort((e, t) => {
			let n = e[r], a = t[r];
			return (typeof n == "number" && typeof a == "number" ? n - a : String(n).localeCompare(String(a), void 0, { numeric: !0 })) * i;
		});
	}, [
		n,
		u,
		f,
		m
	]), g = (t) => {
		let n = f?.key === t && f.dir === "ascending" ? "descending" : "ascending";
		G("table.sort", {
			table: e,
			key: t,
			dir: n
		}), p({
			key: t,
			dir: n
		});
	};
	return (0, x.jsxs)("section", {
		className: "wb-enter wb-lift overflow-hidden rounded-2xl bg-card",
		children: [
			(0, x.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3 px-5 pb-3 pt-4",
				children: [
					t && (0, x.jsx)("h2", {
						className: "text-balance mr-auto font-display text-2xl font-bold tracking-tight",
						children: t
					}),
					(0, x.jsxs)("label", {
						className: "relative min-w-0 flex-1 sm:w-64 sm:flex-none",
						children: [
							(0, x.jsx)("span", {
								className: "sr-only",
								children: "Filter"
							}),
							(0, x.jsx)(zt, { className: "absolute left-3 top-2.5 size-4 text-muted-foreground" }),
							(0, x.jsx)(vd, {
								value: u,
								placeholder: "Filter",
								className: "h-9 rounded-full pl-9",
								onChange: (e) => d(e.target.value),
								onBlur: () => u && G("table.filter", {
									table: e,
									q: u,
									rows: h.length
								})
							})
						]
					}),
					o
				]
			}),
			c ? (0, x.jsx)(xa, {
				name: e,
				body: c,
				onRetry: l
			}) : s ? (0, x.jsx)(ya, { label: `Loading ${typeof t == "string" ? t.toLowerCase() : "rows"}` }) : h.length === 0 ? (0, x.jsx)(zr, {
				title: u ? "No matches" : "Nothing yet",
				body: u ? `Nothing matches “${u}”. Clear the filter to see all ${n.length}.` : "Rows appear here as work happens."
			}) : (0, x.jsxs)(R4, { children: [(0, x.jsx)(z4, { children: (0, x.jsx)(V4, {
				className: "hover:bg-transparent",
				children: r.map((e) => (0, x.jsx)(H4, {
					"aria-sort": f?.key === e.key ? f.dir : e.sort ? "none" : void 0,
					className: V("h-9 text-xs font-medium text-muted-foreground", e.align === "right" && "text-right", e.wide && "hidden md:table-cell"),
					children: e.sort ? (0, x.jsxs)("button", {
						type: "button",
						onClick: () => g(e.key),
						className: "inline-flex min-h-6 items-center gap-1 rounded hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						children: [e.label, f?.key === e.key ? f.dir === "ascending" ? (0, x.jsx)(je, { className: "size-3" }) : (0, x.jsx)(xe, { className: "size-3" }) : (0, x.jsx)(De, { className: "size-3 opacity-50" })]
					}) : e.label
				}, e.key))
			}) }), (0, x.jsx)(B4, { children: h.map((t) => (0, x.jsx)(V4, {
				tabIndex: a ? 0 : void 0,
				onClick: a && (() => {
					G("table.open", {
						table: e,
						id: t.id
					}), a(t);
				}),
				onKeyDown: a && ((n) => {
					n.key === "Enter" && (G("table.open", {
						table: e,
						id: t.id
					}), a(t));
				}),
				className: V(a && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"),
				children: r.map((e) => (0, x.jsx)(U4, {
					className: V(e.mono && "font-mono text-xs text-muted-foreground", e.align === "right" && "wb-num text-right", e.wide && "hidden md:table-cell", e.prose && "min-w-64 whitespace-normal"),
					children: e.render ? e.render(t) : String(t[e.key] ?? "")
				}, e.key))
			}, t.id)) })] }),
			(0, x.jsx)("p", {
				className: "border-t px-5 py-2 text-xs tabular-nums text-muted-foreground",
				children: s || c ? "…" : `${h.length} of ${n.length}`
			})
		]
	});
}
// src/views/skills.tsx
var G4 = [
	["all", "All"],
	["hurts", "Hurts"],
	["untested", "No test"],
	["problems", "Problems"],
	["unused", "Unused"]
], K4 = {
	hurts: 0,
	noverdict: 1,
	none: 2,
	helps: 3,
	untested: 4
};
function q4() {
	let e = J(), t = e.bundle.measures, n = !!t && !(t.sources && t.sources.usage_events === 0), r = {
		...q.emptyQuery(),
		...e.route.query || {}
	}, [i, a] = (0, v.useState)("all"), o = q.skillRows(e.idx, e.tool), s = q.filterRows(o, {
		...r,
		q: ""
	}), c = (0, v.useMemo)(() => s.map((n) => {
		let r = t && q.own(t.skills, n.name) || null, i = q.helpState(r ? r.with_without : null);
		return {
			id: n.name,
			name: n.name,
			description: n.description || "",
			verdict: i.word,
			rank: K4[i.kind] ?? 5,
			runs: r && typeof r.runs == "number" ? r.runs : 0,
			bodySize: n.bodyTokens,
			tools: n.tools.map((t) => q.toolName(e.idx, t)).join(", "),
			problems: n.findings.join(" "),
			tiers: n.tiers.join(", "),
			raw: n,
			help: i
		};
	}), [
		s,
		t,
		e.idx
	]), l = {
		all: c.length,
		hurts: c.filter((e) => e.help.kind === "hurts").length,
		untested: c.filter((e) => e.help.kind === "untested").length,
		problems: c.filter((e) => e.raw.findings.length).length,
		unused: n ? c.filter((e) => e.runs === 0).length : 0
	}, u = c.filter((e) => i === "hurts" ? e.help.kind === "hurts" : i === "untested" ? e.help.kind === "untested" : i === "problems" ? e.raw.findings.length > 0 : i !== "unused" || e.runs === 0).sort((e, t) => e.rank - t.rank || e.name.localeCompare(t.name)), d = (t) => e.go({
		view: "skills",
		query: {
			...r,
			...t,
			page: 1
		}
	}, "replace"), f = [
		{
			key: "name",
			label: "Skill",
			sort: !0,
			render: (e) => (0, x.jsxs)("div", {
				className: "min-w-0 max-w-[34rem] whitespace-normal",
				"data-skill": e.name,
				children: [(0, x.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						(0, x.jsx)(Y, {
							to: {
								view: "skill",
								name: e.name
							},
							className: "font-semibold hover:underline",
							children: e.name
						}),
						e.raw.findings.map((e) => (0, x.jsx)(ac, { kind: e }, e)),
						e.raw.tiers.map((e) => (0, x.jsx)(oc, { children: e }, e))
					]
				}), (0, x.jsx)("p", {
					className: "mt-0.5 line-clamp-2 text-xs text-muted-foreground",
					children: e.description || "No description."
				})]
			})
		},
		{
			key: "rank",
			label: "Does it help",
			sort: !0,
			render: (e) => (0, x.jsx)(nc, {
				kind: e.help.kind,
				word: e.help.word
			})
		},
		{
			key: "runs",
			label: t ? `Runs, ${t.days} d` : "Runs",
			sort: !0,
			align: "right",
			mono: !0,
			wide: !0,
			render: (e) => n ? String(e.runs) : "-"
		},
		{
			key: "tools",
			label: "Agent tools",
			wide: !0,
			render: (t) => (0, x.jsx)("span", {
				className: "flex flex-wrap gap-1",
				children: e.catalog.agent_tools.map((e) => (0, x.jsx)("span", {
					"data-loaded": t.raw.tools.includes(e.id) ? e.id : void 0,
					title: `${e.name}${t.raw.tools.includes(e.id) ? " loads it" : " does not load it"}`,
					className: V("rounded px-1.5 py-0.5 font-mono text-[10px]", t.raw.tools.includes(e.id) ? "bg-foreground/85 text-background" : "border border-dashed border-border text-muted-foreground"),
					children: e.name.split(" ")[0]
				}, e.id))
			})
		},
		{
			key: "bodySize",
			label: "Body",
			sort: !0,
			align: "right",
			mono: !0,
			wide: !0,
			render: (e) => `~${cc(e.bodySize)}`
		}
	], p = e.idx.catalog.sources, m = q.tiersOf(o), h = e.idx.skills.size === 0;
	return (0, x.jsxs)(fb, {
		title: "Skills",
		crumbs: ["skill-hall", "skills"],
		actions: (0, x.jsx)(_b, {}),
		lede: e.tool ? `Skills ${q.toolName(e.idx, e.tool)} loads, the ones that hurt first.` : "Every skill on this machine, the ones that hurt first. Pick an agent tool to see only what it loads.",
		children: [
			t && !h && !Object.values(t.skills || {}).some((e) => e && (e.runs > 0 || e.with_without)) && (0, x.jsxs)("p", {
				"data-state": "unmeasured",
				className: "rounded-xl bg-info-bg px-4 py-3 text-sm text-info",
				children: [
					(0, x.jsx)("strong", { children: "No skill has a recorded run or a test yet." }),
					" Runs appear once the usage hook is on (",
					(0, x.jsx)("code", {
						className: "sh-code",
						children: "skill-hall usage install claude-code"
					}),
					"); which skills help shows after a with/without test: ",
					(0, x.jsx)(Y, {
						to: { view: "setup" },
						children: "set one up"
					}),
					"."
				]
			}),
			(0, x.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [(0, x.jsx)(hc, {
					name: "skills.view",
					label: "Show",
					value: i,
					onChange: a,
					options: G4.filter(([e]) => e !== "unused" || n).map(([e, t]) => [e, (0, x.jsxs)(x.Fragment, { children: [
						t,
						" ",
						(0, x.jsx)("span", {
							className: V("font-mono text-[11px]", e === "hurts" && l.hurts > 0 && "text-hurts"),
							children: l[e]
						})
					] })])
				}), (0, x.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					role: "search",
					"aria-label": "Filter the skills",
					children: [
						p.length > 1 && (0, x.jsx)(s4, {
							name: "skills.source",
							label: (0, x.jsx)("span", { children: "Source " }),
							variant: "chip",
							value: String(r.source || ""),
							onChange: (e) => d({ source: e }),
							options: [{
								value: "",
								label: "All sources"
							}, ...p.map((e) => ({
								value: String(e.index),
								label: `${e.index}. ${e.path}`
							}))]
						}),
						m.length > 0 && (0, x.jsx)(s4, {
							name: "skills.tier",
							label: (0, x.jsx)("span", { children: "Tier " }),
							variant: "chip",
							value: r.tier || "",
							onChange: (e) => d({ tier: e }),
							options: [{
								value: "",
								label: "All tiers"
							}, ...m.map((e) => ({
								value: e,
								label: e
							}))]
						}),
						(0, x.jsx)(s4, {
							name: "skills.problem",
							label: (0, x.jsx)("span", { children: "Problem " }),
							variant: "chip",
							value: r.finding || "",
							onChange: (e) => d({ finding: e }),
							options: [
								{
									value: "",
									label: "Any"
								},
								{
									value: "DUPLICATE",
									label: "Duplicate"
								},
								{
									value: "FORK",
									label: "Fork"
								},
								{
									value: "PARSE",
									label: "Parse error"
								},
								{
									value: "none",
									label: "No problem"
								}
							]
						})
					]
				})]
			}),
			(0, x.jsxs)("p", {
				role: "status",
				"aria-live": "polite",
				"data-count": "skills-list",
				className: "sr-only",
				children: [
					u.length,
					" of ",
					q.countOf(o.length, "skill"),
					" shown"
				]
			}),
			o.length > 0 && u.length === 0 ? (0, x.jsxs)("div", {
				className: "sh-card p-10 text-center",
				"data-state": "no-match",
				children: [
					(0, x.jsx)(Ne, {
						className: "mx-auto size-6 text-muted-foreground",
						"aria-hidden": !0
					}),
					(0, x.jsx)("p", {
						className: "mt-2 font-display font-bold",
						children: "No skill matches"
					}),
					(0, x.jsx)("p", {
						className: "mt-1 text-sm",
						children: (0, x.jsx)("button", {
							type: "button",
							className: "sh-link",
							onClick: () => {
								G("skills.clear"), a("all"), e.go({ view: "skills" });
							},
							children: "Clear search and filters"
						})
					})
				]
			}) : h ? (0, x.jsxs)("div", {
				className: "sh-card p-10 text-center",
				"data-state": "no-skills",
				children: [
					(0, x.jsx)(Ne, {
						className: "mx-auto size-6 text-muted-foreground",
						"aria-hidden": !0
					}),
					(0, x.jsx)("p", {
						className: "mt-2 font-display font-bold",
						children: "No skills found yet"
					}),
					(0, x.jsx)("p", {
						className: "mx-auto mt-1 max-w-md text-sm text-muted-foreground",
						children: "skill-hall found no SKILL.md in the agent tools' folders. Add the folder where your skills live; the scan then runs again."
					}),
					(0, x.jsx)("div", {
						className: "mt-4 flex justify-center",
						children: (0, x.jsx)(C4, { label: "Add your skills folder" })
					})
				]
			}) : o.length === 0 ? (0, x.jsxs)("div", {
				className: "sh-card p-10 text-center",
				"data-state": "no-match",
				children: [
					(0, x.jsx)(Ne, {
						className: "mx-auto size-6 text-muted-foreground",
						"aria-hidden": !0
					}),
					(0, x.jsx)("p", {
						className: "mt-2 font-display font-bold",
						children: "No skill here"
					}),
					(0, x.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Try another agent tool with the switch at the top."
					})
				]
			}) : (0, x.jsx)(W4, {
				name: "skills",
				title: `${u.length} ${u.length === 1 ? "skill" : "skills"}`,
				rows: u,
				columns: f,
				filterOn: [
					"name",
					"description",
					"tools",
					"tiers"
				],
				onOpen: (t) => e.go({
					view: "skill",
					name: t.name
				})
			})
		]
	});
}
// src/app/files.ts
var J4 = new Map();
function Y4(e, t) {
	let n = q.bundlePath(e);
	return n ? (J4.has(n) || J4.set(n, fetch(n, {
		cache: "no-store",
		credentials: "same-origin",
		redirect: "error"
	}).then((e) => {
		if (!e.ok) throw Error(`${n}: HTTP ${e.status}`);
		return t(e);
	})), J4.get(n)) : Promise.reject(Error("not a file of this bundle"));
}
var X4 = (e) => Y4(e, (e) => e.text()), Z4 = (e) => Y4(e, (e) => e.json()), Q4 = [
	["tried", "Tried"],
	["expected", "Expected"],
	["got", "Got"],
	["fix", "Suggested fix"]
], $4 = new Set([
	"tried",
	"expected",
	"got"
]), e3 = "skill-hall snag --print-skill";
function t3(e, t) {
	return t === q.SNAG_UNKNOWN_AGENT ? "Agent not recorded" : q.toolName(e, t);
}
function n3({ snag: e, showSkill: t = !1 }) {
	let n = J();
	return (0, x.jsxs)("li", {
		"data-snag": e.id,
		className: "space-y-3 py-4 first:pt-0 last:pb-0",
		children: [
			(0, x.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 text-sm",
				children: [
					t && (0, x.jsx)(Y, {
						to: {
							view: "skill",
							name: e.skill
						},
						className: "font-semibold hover:underline",
						children: e.skill
					}),
					(0, x.jsx)("span", {
						className: "text-muted-foreground",
						children: (0, x.jsx)(sc, { iso: e.ts })
					}),
					(0, x.jsx)(oc, { children: t3(n.idx, e.tool || q.SNAG_UNKNOWN_AGENT) }),
					e.machine && (0, x.jsxs)(oc, { children: ["from ", e.machine] }),
					e.version && (0, x.jsxs)(oc, { children: ["SKILL.md ", e.version] })
				]
			}),
			(0, x.jsx)("dl", {
				className: "grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[minmax(7rem,max-content)_1fr]",
				children: Q4.map(([t, n]) => {
					let r = typeof e[t] == "string" && e[t] ? e[t] : null;
					return !r && !$4.has(t) ? null : (0, x.jsxs)("div", {
						className: "contents",
						"data-field": t,
						children: [(0, x.jsx)("dt", {
							className: "font-mono text-xs text-muted-foreground sm:pt-0.5",
							children: n
						}), (0, x.jsx)("dd", {
							className: "min-w-0 break-words",
							children: r ?? (0, x.jsx)("span", {
								className: "text-muted-foreground",
								children: "left out (empty, or it looked like a secret)"
							})
						})]
					}, t);
				})
			}),
			typeof e.command == "string" && e.command && (0, x.jsxs)("div", {
				className: "space-y-1",
				children: [(0, x.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "To make it a task in the skill's evaluations (its private spec), run:"
				}), (0, x.jsx)(uc, {
					name: "snag-task",
					label: `Turn this snag in ${e.skill} into an evaluation task`,
					text: e.command
				})]
			})
		]
	});
}
function r3() {
	let e = J(), t = e.bundle.measures, n = e.route, r = q.snagList(t), i = typeof n.skill == "string" ? n.skill : "", a = typeof n.agent == "string" ? n.agent : "", o = q.filterSnags(r, {
		skill: i,
		agent: a
	}), s = q.groupSnags(o), c = q.snagFacets(r), l = (t) => e.go({
		view: "snags",
		skill: i,
		agent: a,
		...t
	}, "replace"), u = [{
		value: "",
		label: "All skills",
		description: q.countOf(r.length, "snag")
	}, ...c.skills.map(([e, t]) => ({
		value: e,
		label: e,
		description: q.countOf(t, "snag")
	}))], d = [{
		value: "",
		label: "All agent tools",
		description: q.countOf(r.length, "snag")
	}, ...c.agents.map(([t, n]) => ({
		value: t,
		label: t3(e.idx, t),
		description: q.countOf(n, "snag")
	}))];
	return (0, x.jsxs)(fb, {
		title: "Snags",
		crumbs: ["skill-hall", "snags"],
		lede: (0, x.jsxs)(x.Fragment, { children: ["What agents logged when a skill let them down: what they tried, what they expected, what they got and the fix they suggest. ", t ? `${q.countOf(t.snags_total || 0, "snag")} on record.` : ""] }),
		children: [
			!t && (0, x.jsx)(X, { children: "This page was made without the local measures (a published site leaves them out). Run skill-hall ui on this machine to see them." }),
			t && r.length > 0 && (0, x.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				"data-filters": "snags",
				children: [
					(0, x.jsx)(s4, {
						name: "snag-skill",
						label: (0, x.jsx)("span", { children: "Skill " }),
						variant: "chip",
						options: u,
						value: i,
						onChange: (e) => l({ skill: e }),
						search: u.length > 8,
						className: "max-w-full"
					}),
					(0, x.jsx)(s4, {
						name: "snag-agent",
						label: (0, x.jsx)("span", { children: "Logged by " }),
						variant: "chip",
						options: d,
						value: a,
						onChange: (e) => l({ agent: e }),
						className: "max-w-full"
					}),
					(i || a) && (0, x.jsx)("button", {
						type: "button",
						className: "text-sm font-medium text-primary hover:underline",
						"data-clear": "snags",
						onClick: () => e.go({ view: "snags" }, "replace"),
						children: "Clear filters"
					})
				]
			}),
			t && s.length === 0 && (0, x.jsxs)("div", {
				"data-state": r.length ? "no-match" : "no-snags",
				children: [(0, x.jsx)(zr, {
					icon: (0, x.jsx)(Tt, { className: "size-5" }),
					title: r.length ? "No snag matches" : "No snag yet",
					body: r.length ? "No snag matches these filters." : "Give your agents the log-snag skill: when a skill's instructions are wrong or missing a step, they log a snag here."
				}), !r.length && (0, x.jsx)("div", {
					className: "mx-auto mt-4 max-w-xl",
					children: (0, x.jsx)(uc, {
						name: "log-snag",
						label: "Print the log-snag skill",
						text: "skill-hall snag --print-skill"
					})
				})]
			}),
			s.map((e) => (0, x.jsx)(dc, {
				id: `snags-${e.skill}`,
				eyebrow: q.countOf(e.snags.length, "snag"),
				title: (0, x.jsx)(Y, {
					to: {
						view: "skill",
						name: e.skill
					},
					className: "hover:underline",
					children: e.skill
				}),
				children: (0, x.jsx)("ul", {
					className: "divide-y",
					"data-snags": e.skill,
					children: e.snags.map((e) => (0, x.jsx)(n3, { snag: e }, e.id))
				})
			}, e.skill)),
			t && r.length < (t.snags_total || 0) && (0, x.jsxs)(X, { children: [
				"The newest ",
				r.length,
				" of ",
				t.snags_total,
				" are shown."
			] }),
			t && r.length > 0 && (0, x.jsx)(X, {
				className: "text-xs",
				children: "Snags stay on this machine. A hub gets this machine's snags only after skill-hall config set hub.send_snags true."
			})
		]
	});
}
// src/views/skill.tsx
var i3 = [
	["Usage", "skill-hall usage: the skill-use events an agent tool's hook writes"],
	["Files read", "the read hook (Claude Code): each file in the skill's own folder a run read"],
	["Cost", "skill-hall usage collect: the cost an agent tool reports while the skill is active"],
	["Does it help", "the with/without test: with the skill, without it and with a placebo, judged blind"],
	["Latest new version", "the new-version test (--candidate): the only gate that accepts a skill edit"],
	["Lint", "skill-hall lint: the Agent Skills reference validator, on the skill's reference copy"],
	["Scan", "skill-hall scan: Gitleaks, Bandit and Semgrep over the skill's folder"]
], a3 = {
	user: "user skills",
	synced: "synced from claude.ai",
	plugin: "plugin",
	shared: "shared skills folder",
	global: "global skills",
	builtin: "built in"
};
function o3(e) {
	if (!e) return "not evaluated";
	let t = `${e.verdict}: ${q.helpNumbers(e)}`;
	return e.reportable || (t += " (below the minimum)"), e.vs_placebo && (t += `; against the placebo: ${e.vs_placebo}`), t;
}
function s3(e) {
	if (!e) return "none tested";
	let t = [e.decision];
	if (e.try && t.push(`try ${e.try}`), e.held_out && t.push(`held-out ${e.held_out.passed ? "passed" : "failed"} (use ${e.held_out.use} of ${e.held_out.budget})`), e.judge_check === !1 && t.push("judge check failed"), typeof e.pass_rate_change == "number") {
		let n = Math.round(e.pass_rate_change * 100);
		t.push(`pass rate ${n >= 0 ? "+" : ""}${n} points`);
	}
	return e.cost_flag && t.push("costs more than double"), t.join("; ");
}
function c3(e, t, n, r, i) {
	if (!t) return "not measured yet";
	switch (e) {
		case "Usage": return t.runs ? (0, x.jsxs)(x.Fragment, { children: [
			q.countOf(t.runs, "run"),
			" in ",
			q.countOf(t.sessions, "session"),
			" over ",
			q.countOf(n, "day"),
			"; last ",
			(0, x.jsx)(sc, { iso: t.last_used })
		] }) : `no runs in the last ${q.countOf(n, "day")}`;
		case "Cost": return typeof t.cost_usd == "number" ? `${q.moneyText(t.cost_usd)} over ${q.countOf(n, "day")}, ${q.moneyText(t.cost_per_run_usd)} a run` : "not measured";
		case "Files read": return q.filesReadText(t.files_read, (e) => q.toolName(i, e)) || `no run ended in the last ${q.countOf(n, "day")}`;
		case "Does it help": return o3(t.with_without);
		case "Latest new version": return s3(t.new_version);
		case "Lint": return q.lintText(t.lint, r);
		case "Scan": return q.scanText(t.scan, r);
		default: return "not measured yet";
	}
}
function l3({ skill: e, f: t, insts: n }) {
	let r = J(), i = e.name;
	if (t.kind === "HURTS") {
		let e = q.latestHelpRecord(r.bundle, i);
		return (0, x.jsxs)("div", {
			"data-callout": "hurts",
			className: "wb-enter rounded-2xl bg-hurts-bg p-5 text-hurts ring-1 ring-hurts/30",
			children: [
				(0, x.jsxs)("p", {
					className: "flex items-start gap-2 font-semibold",
					children: [
						(0, x.jsx)($t, {
							className: "mt-0.5 size-4 shrink-0",
							"aria-hidden": !0
						}),
						q.hurtSentence(t.cell, e),
						q.verdictKind(t.cell.vs_placebo) === "hurts" ? " It lost against the placebo too." : ""
					]
				}),
				(0, x.jsx)("p", {
					className: "mt-2 text-sm text-foreground",
					children: "Take it out of the folders that load it, or improve it and test the new version."
				}),
				(0, x.jsxs)("p", {
					className: "mt-3 flex flex-wrap gap-4 text-sm",
					children: [
						e && (0, x.jsx)(Y, {
							to: {
								view: "result",
								name: i,
								id: e.id
							},
							children: "Open the result"
						}),
						(0, x.jsx)(Y, {
							to: {
								view: "setup",
								skill: i,
								candidate: !0
							},
							children: "Test a new version"
						}),
						(0, x.jsx)(Y, {
							to: { view: "improve" },
							children: "Propose an improvement"
						})
					]
				})
			]
		});
	}
	let a;
	if (t.kind === "DUPLICATE") {
		let o = n.find((t) => t.variant === e.reference_variant), s = o && (t.paths || []).includes(o.path) ? o.path : null;
		a = (0, x.jsxs)(x.Fragment, { children: [
			(0, x.jsxs)("p", { children: [
				(0, x.jsxs)("strong", { children: [
					q.toolName(r.idx, t.agent_tool),
					" lists ",
					i,
					" ",
					q.countOf((t.listed_as || t.paths || []).length, "time"),
					"."
				] }),
				" ",
				s ? (0, x.jsxs)(x.Fragment, { children: [
					"Keep the reference copy at ",
					(0, x.jsx)("code", {
						className: "sh-code",
						children: s
					}),
					" and remove or rename the others, or turn off the plugin that brings one in."
				] }) : "Decide which copy it should load, then remove or rename the others, or turn off the plugin that brings one in."
			] }),
			(0, x.jsx)(pc, { paths: t.paths }),
			(0, x.jsx)("p", {
				className: "mt-2 text-sm",
				children: (0, x.jsx)(Y, {
					to: {
						view: "skill",
						name: i,
						tab: "copies"
					},
					children: "See the copies"
				})
			})
		] });
	} else if (t.kind === "FORK") {
		let e = (t.instances || []).map((e) => r.idx.instances.get(e)).filter(Boolean), n = e[0], o = n && q.own(q.own(r.bundle.diffs, i), n.variant);
		a = (0, x.jsxs)(x.Fragment, { children: [
			(0, x.jsxs)("p", { children: [
				(0, x.jsxs)("strong", { children: [
					q.countOf(e.length || 1, "copy", "copies"),
					" ",
					e.length === 1 ? "differs" : "differ",
					" from the reference."
				] }),
				" ",
				"Make it match the reference, or register it as a known fork with the reason it differs."
			] }),
			o && (0, x.jsx)("p", {
				className: "mt-2 text-sm",
				children: (0, x.jsx)(Y, {
					to: {
						view: "diff",
						name: i,
						variant: n.variant
					},
					children: "Compare the copies"
				})
			}),
			e.map((e) => (0, x.jsxs)("details", {
				className: "mt-3",
				children: [
					(0, x.jsx)("summary", {
						className: "cursor-pointer text-sm font-medium",
						onClick: () => G("fork.register.open", { skill: i }),
						children: "Register as a known fork"
					}),
					(0, x.jsx)(X, {
						className: "my-2",
						children: "Add these lines to the configuration file, with the real reason. skill-hall picks them up at the next scan."
					}),
					(0, x.jsx)(uc, {
						text: q.knownForkSnippet(e.path),
						label: "The lines to add to the configuration",
						name: "known-fork"
					})
				]
			}, e.id))
		] });
	} else a = t.kind === "PARSE" ? (0, x.jsxs)(x.Fragment, { children: [
		(0, x.jsxs)("p", { children: [
			(0, x.jsx)("strong", { children: "The front matter cannot be read." }),
			" ",
			t.message
		] }),
		(0, x.jsx)(pc, { paths: t.paths }),
		(0, x.jsx)("p", {
			className: "mt-2 text-sm",
			children: (0, x.jsx)(Y, {
				to: {
					view: "skill",
					name: i,
					tab: "text"
				},
				children: "Open SKILL.md"
			})
		})
	] }) : (0, x.jsx)("p", { children: t.message });
	return (0, x.jsxs)("div", {
		"data-callout": t.kind.toLowerCase(),
		className: "sh-card wb-enter space-y-1 p-5 text-sm",
		children: [(0, x.jsx)("div", {
			className: "mb-2",
			children: (0, x.jsx)(ac, { kind: t.kind })
		}), a]
	});
}
function u3({ name: e, reference: t }) {
	let n = J(), { tiles: r, measured: i } = q.skillTiles(n.bundle.measures, e, t);
	return (0, x.jsxs)("div", {
		className: "space-y-2",
		children: [(0, x.jsx)("div", {
			className: V("grid grid-cols-1 gap-4 sm:grid-cols-2", r.length > 2 && "xl:grid-cols-4"),
			children: r.map((t) => (0, x.jsx)("div", {
				"data-tile": t.key,
				className: "min-w-0",
				children: (0, x.jsx)(l4, {
					className: V("h-full", t.kind === "hurts" && "ring-1 ring-hurts/40"),
					stat: {
						label: t.label,
						value: (0, x.jsx)("span", {
							className: V("text-4xl", t.kind === "hurts" && "text-hurts", t.kind === "helps" && "text-helps"),
							children: t.value
						}),
						detail: (0, x.jsxs)("span", {
							className: "flex min-w-0 flex-wrap items-center gap-2",
							children: [t.kind && (0, x.jsx)(nc, {
								kind: t.kind,
								word: t.word
							}), t.key === "help" && t.kind === "untested" ? (0, x.jsx)(Y, {
								to: {
									view: "setup",
									skill: e
								},
								children: "Set up its test"
							}) : (0, x.jsx)("span", {
								className: "min-w-0",
								children: t.sub
							})]
						})
					}
				})
			}, t.key))
		}), !i && (0, x.jsx)(X, { children: (0, x.jsx)("span", {
			"data-state": "no-measures",
			children: "Use, cost and test results are measured on the machine that runs skill-hall ui; a published page leaves them out."
		}) })]
	});
}
function d3(e, t, n) {
	if (e.tool) {
		let t = q.toolName(e.idx, e.tool), r = n.filter((t) => q.loadedBy(t, e.tool));
		if (r.length === 0) return `${t} does not load this skill.`;
		let i = [...new Set(r.flatMap((t) => t.reached_by.filter((t) => t.agent_tool === e.tool).map((e) => e.listed_as)))];
		return `${t} loads ${r.length} of ${q.countOf(n.length, "copy", "copies")}, listed as ${i.join(", ")}.`;
	}
	return t.agent_tools.length === 0 ? "No agent tool loads this skill; it is listed because it sits in a source." : `Loaded by ${t.agent_tools.map((t) => q.toolName(e.idx, t)).join(", ")}.`;
}
function f3({ skill: e, insts: t, reference: n, more: r }) {
	let i = J(), a = i.bundle.measures, o = a ? q.own(a.skills, e.name) : null, s = (e) => {
		let t = o && (e === "Does it help" ? o.with_without : e === "Latest new version" ? o.new_version : null);
		return t && t.evaluated_at ? t.evaluated_at : "";
	}, c = n && q.own(i.bundle.texts, n.id) || {};
	return (0, x.jsxs)("div", {
		className: "space-y-6",
		children: [
			(0, x.jsx)("p", {
				"data-shown": i.tool || "all",
				className: "text-sm",
				children: d3(i, e, t)
			}),
			r.length > 0 && (0, x.jsxs)("div", {
				className: "space-y-3",
				children: [(0, x.jsx)("h2", {
					className: "font-display text-lg font-bold",
					children: "Also to fix"
				}), r.map((n, r) => (0, x.jsx)(l3, {
					skill: e,
					f: n,
					insts: t
				}, r))]
			}),
			(0, x.jsxs)(dc, {
				title: "Measures",
				id: "measures",
				eyebrow: "what skill-hall recorded",
				children: [!a && (0, x.jsx)(X, {
					className: "mb-3",
					children: "This page was made without the local measures (a published site leaves them out). Run skill-hall ui on this machine to see them."
				}), (0, x.jsx)("dl", {
					className: "divide-y",
					"data-measures": "",
					children: i3.map(([t, n]) => (0, x.jsxs)("div", {
						"data-measure": t,
						className: "grid gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]",
						children: [(0, x.jsx)("dt", {
							className: "text-sm font-medium",
							title: n,
							children: t
						}), (0, x.jsxs)("dd", {
							className: "min-w-0 text-sm",
							children: [a ? c3(t, o, a.days, e.name, i.idx) : (0, x.jsx)("span", {
								className: "text-muted-foreground",
								children: "not measured yet"
							}), s(t) && (0, x.jsxs)("span", {
								className: "block text-xs text-muted-foreground",
								children: ["Last run ", (0, x.jsx)(sc, { iso: s(t) })]
							})]
						})]
					}, t))
				})]
			}),
			(0, x.jsx)(m3, { name: e.name }),
			n && (0, x.jsxs)(dc, {
				title: "Size",
				id: "size",
				eyebrow: "the reference copy",
				children: [(0, x.jsx)(fc, { rows: [
					["SKILL.md", n.not_counted ? "not counted: a link out of the skill's folder" : `${q.countOf(c.lines || 0, "line")}, ${q.countOf(n.skill_md_bytes, "byte")}`],
					["Listing", `about ${n.listing_tokens_estimate} tokens (name and description), an estimate`],
					["Body", n.not_counted ? "not counted" : `about ${n.body_tokens_estimate} tokens, an estimate`],
					["Whole folder", `${q.countOf(n.files, "file")}, ${q.countOf(n.bytes, "byte")}, about ${q.estimateTokens(n.bytes)} tokens`]
				] }), (0, x.jsx)(X, {
					className: "mt-3",
					children: i.idx.catalog.estimates
				})]
			})
		]
	});
}
var p3 = 3;
function m3({ name: e }) {
	let t = J().bundle.measures;
	if (!t) return null;
	let n = q.filterSnags(q.snagList(t), { skill: e }), r = q.own(t.skills, e), i = r && typeof r.snags == "number" ? r.snags : 0;
	return (0, x.jsxs)(dc, {
		title: "Snags",
		id: "skill-snags",
		eyebrow: "what agents logged when this skill let them down",
		actions: n.length > p3 ? (0, x.jsxs)(Y, {
			to: {
				view: "snags",
				skill: e
			},
			className: "text-sm font-medium text-primary hover:underline",
			children: ["All ", n.length]
		}) : void 0,
		children: [(0, x.jsxs)("p", {
			className: "mb-3 text-sm",
			"data-snag-count": i,
			children: [
				q.countOf(i, "snag"),
				" in the last ",
				q.countOf(t.days, "day"),
				n.length > i ? `, ${n.length} on record` : "",
				"."
			]
		}), n.length > 0 ? (0, x.jsx)("ul", {
			className: "divide-y",
			children: n.slice(0, p3).map((e) => (0, x.jsx)(n3, { snag: e }, e.id))
		}) : (0, x.jsxs)(X, { children: [
			"None logged. Agents log one with the log-snag skill (",
			(0, x.jsx)("code", {
				className: "sh-code",
				children: e3
			}),
			" prints it)."
		] })]
	});
}
function h3({ skill: e, insts: t }) {
	let n = J(), r = new Map(e.variants.map((e) => [e.variant, e])), i = new Map(e.variants.flatMap((e) => e.registered_forks.map((e) => [e.instance, e.reason])));
	return (0, x.jsxs)(dc, {
		title: `Copies (${t.length}) and variants (${e.variants.length})`,
		id: "copies",
		eyebrow: "the reference is the copy in the first source; the others are compared with it",
		children: [(0, x.jsx)("ul", {
			className: "divide-y",
			children: t.map((t) => {
				let a = r.get(t.variant), o = a && !a.reference ? q.own(q.own(n.bundle.diffs, e.name), t.variant) : null;
				return (0, x.jsxs)("li", {
					"data-instance": "",
					className: "space-y-2 py-4",
					children: [
						(0, x.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								(0, x.jsx)("span", {
									"data-role": a && a.reference ? "reference" : i.has(t.id) ? "registered" : "differs",
									children: a && a.reference ? (0, x.jsx)(oc, {
										className: "bg-info-bg text-info",
										children: "reference"
									}) : i.has(t.id) ? (0, x.jsx)(oc, {
										className: "bg-fork-bg text-fork",
										children: "registered fork"
									}) : (0, x.jsx)(oc, {
										className: "bg-dup-bg text-dup",
										children: "differs"
									})
								}),
								(0, x.jsx)("code", {
									className: "sh-code",
									children: t.path
								}),
								o && (0, x.jsxs)(Y, {
									to: {
										view: "diff",
										name: e.name,
										variant: t.variant
									},
									className: "ml-auto text-sm font-medium text-primary hover:underline",
									children: [
										"Compare: ",
										o.files_changed,
										" ",
										o.files_changed === 1 ? "file differs" : "files differ"
									]
								})
							]
						}),
						t.parse_error && (0, x.jsxs)("p", {
							className: "flex items-center gap-2 text-sm",
							children: [
								(0, x.jsx)(ac, { kind: "PARSE" }),
								" ",
								t.parse_error
							]
						}),
						(0, x.jsxs)("div", {
							className: "flex flex-wrap gap-1.5 text-xs text-muted-foreground",
							children: [t.reached_by.length ? t.reached_by.map((e, t) => (0, x.jsxs)(oc, {
								className: V(!e.loaded && "line-through"),
								children: [
									q.toolName(n.idx, e.agent_tool),
									" as ",
									e.listed_as,
									e.loaded ? "" : " (another copy wins)"
								]
							}, t)) : (0, x.jsx)("span", { children: "no agent tool" }), t.sources.map((e) => {
								let t = n.idx.sources.get(e.source);
								return (0, x.jsxs)(oc, { children: [
									"source ",
									e.source,
									t ? `: ${t.path}` : "",
									e.tier ? `, tier ${e.tier}` : ""
								] }, e.source);
							})]
						}),
						t.seen_at.filter((e) => e !== t.path).length > 0 && (0, x.jsxs)(X, {
							className: "text-xs",
							children: ["Also reached at: ", t.seen_at.filter((e) => e !== t.path).join(", ")]
						})
					]
				}, t.id);
			})
		}), i.size > 0 && (0, x.jsx)("ul", {
			className: "mt-2 text-xs text-muted-foreground",
			children: [...i.values()].map((e, t) => (0, x.jsxs)("li", { children: ["Registered in known_forks: ", e] }, t))
		})]
	});
}
function g3({ insts: e, value: t, onChange: n }) {
	return e.length < 2 ? null : (0, x.jsxs)("label", {
		className: "flex flex-wrap items-center gap-2 text-sm",
		children: [(0, x.jsx)("span", {
			className: "text-muted-foreground",
			children: "Copy shown"
		}), (0, x.jsx)("select", {
			id: "copy-pick",
			value: t.id,
			className: "h-9 max-w-full rounded-full border bg-card px-3 text-sm",
			onChange: (t) => {
				G("skill.copy.pick", {}), n(e.find((e) => e.id === t.target.value) || e[0]);
			},
			children: e.map((e) => (0, x.jsx)("option", {
				value: e.id,
				children: e.path
			}, e.id))
		})]
	});
}
function _3({ inst: e }) {
	let t = J(), n = q.own(t.bundle.texts, e.id), [r, i] = (0, v.useState)(null), [a, o] = (0, v.useState)("");
	(0, v.useEffect)(() => {
		if (i(null), o(""), !n || !n.file) return;
		let e = !0;
		return X4(n.file).then((t) => e && i(t), (t) => e && o(t.message)), () => {
			e = !1;
		};
	}, [n]);
	let s = Object.entries(e.frontmatter || {}), c = r === null ? [] : q.splitLines(r), l = r === null ? { end: -1 } : q.splitFrontmatter(c);
	return (0, x.jsxs)("div", {
		className: "space-y-6",
		children: [(0, x.jsxs)(dc, {
			title: "Front matter",
			id: "front",
			children: [e.parse_error && !e.withheld && (0, x.jsxs)("p", {
				className: "mb-2 flex items-center gap-2 text-sm",
				children: [(0, x.jsx)(ac, { kind: "PARSE" }), e.parse_error]
			}), e.withheld ? (0, x.jsxs)(X, { children: [
				"Not shown: ",
				e.withheld,
				"."
			] }) : s.length ? (0, x.jsx)(fc, { rows: s.map(([e, t]) => [(0, x.jsx)("code", { children: e }, e), (0, x.jsx)("span", {
				className: "whitespace-pre-wrap",
				children: q.formatValue(t)
			})]) }) : (0, x.jsx)(X, { children: "No front matter could be read." })]
		}), (0, x.jsx)(dc, {
			title: "SKILL.md",
			id: "skill-md",
			eyebrow: e.path,
			children: !n || !n.file ? (0, x.jsx)(X, { children: n && n.withheld ? `Not shown: ${n.withheld}.` : "The text could not be read." }) : a ? (0, x.jsxs)(X, { children: ["The text could not be loaded: ", a] }) : r === null ? (0, x.jsx)(X, { children: (0, x.jsx)("span", {
				role: "status",
				children: "Loading the text..."
			}) }) : (0, x.jsxs)(x.Fragment, { children: [(0, x.jsxs)(X, {
				className: "mb-3",
				children: [
					q.countOf(c.length, "line"),
					"; the shaded lines are the front matter.",
					n.truncated ? ` Cut at ${t.bundle.caps.text_bytes} bytes; the file has ${n.bytes}.` : ""
				]
			}), (0, x.jsx)("pre", {
				tabIndex: 0,
				"aria-label": "SKILL.md, numbered",
				className: "max-h-[70vh] overflow-auto rounded-xl bg-muted/50 py-3 font-mono text-xs leading-relaxed",
				children: c.map((e, t) => (0, x.jsxs)("span", {
					"data-line": t <= l.end ? "fm" : "body",
					className: V("grid grid-cols-[3.5rem_1fr] pr-4", t <= l.end && "bg-info-bg/60"),
					children: [(0, x.jsx)("span", {
						"aria-hidden": !0,
						className: "select-none pr-3 text-right text-muted-foreground/70",
						children: t + 1
					}), (0, x.jsx)("span", {
						className: "whitespace-pre-wrap break-words",
						children: e || " "
					})]
				}, t))
			})] })
		})]
	});
}
function v3({ inst: e }) {
	let t = J(), n = q.own(t.bundle.files, e.id) || {
		items: [],
		total: 0,
		truncated: !1,
		basis: null
	};
	return (0, x.jsxs)(dc, {
		title: `Files (${n.total})`,
		id: "files",
		eyebrow: e.path,
		children: [
			(0, x.jsx)(X, {
				className: "mb-3",
				children: n.basis === "git" ? "The files git lists for this folder, which the variant hash covers." : "The files found by walking the folder, less the ignore list, which the variant hash covers."
			}),
			(0, x.jsx)("ul", {
				className: "divide-y font-mono text-xs",
				children: n.items.map((e) => (0, x.jsxs)("li", {
					className: "flex items-center gap-3 py-2",
					children: [
						(0, x.jsx)("span", {
							className: "min-w-0 flex-1 break-all",
							children: e.path
						}),
						e.link && (0, x.jsx)(oc, { children: "link" }),
						(0, x.jsxs)("span", {
							className: "wb-num text-muted-foreground",
							children: [e.bytes, " B"]
						})
					]
				}, e.path))
			}),
			n.truncated && (0, x.jsxs)(X, {
				className: "mt-3",
				children: [
					"Only the first ",
					n.items.length,
					" of ",
					n.total,
					" files are listed."
				]
			})
		]
	});
}
function y3({ name: e }) {
	let t = J(), n = q.evalRecords(t.bundle);
	if (!n) return (0, x.jsx)(X, { children: mc });
	let r = n.filter((t) => t.skill === e);
	return (0, x.jsx)(dc, {
		title: "Evals",
		id: "skill-evals",
		actions: (0, x.jsxs)("div", {
			className: "flex flex-wrap gap-3 text-sm",
			children: [(0, x.jsx)(Y, {
				to: {
					view: "setup",
					skill: e
				},
				children: "Set up a with/without test"
			}), (0, x.jsx)(Y, {
				to: {
					view: "setup",
					skill: e,
					candidate: !0
				},
				children: "Test a new version"
			})]
		}),
		children: r.length === 0 ? (0, x.jsx)(X, { children: "Nothing about this skill has been evaluated yet." }) : (0, x.jsx)("ul", {
			className: "divide-y",
			children: r.map((t) => {
				let n = q.recordState(t), r = t.kind === "new-version" ? t.comparisons.candidate_vs_current : t.comparisons.vs_without;
				return (0, x.jsxs)("li", {
					className: "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 py-3 sm:grid-cols-[auto_minmax(0,1fr)_12rem]",
					children: [
						(0, x.jsx)(nc, {
							kind: n.kind,
							word: n.word
						}),
						(0, x.jsxs)(Y, {
							to: {
								view: "result",
								name: e,
								id: t.id
							},
							children: [
								t.kind === "new-version" ? "New version" : "With/without",
								", ",
								(0, x.jsx)(sc, { iso: t.generated_at })
							]
						}),
						r && (0, x.jsx)(lc, {
							interval: r.interval,
							rate: r.win_rate,
							kind: n.kind,
							className: "hidden sm:block"
						})
					]
				}, t.id);
			})
		})
	});
}
var b3 = new Map();
function x3() {
	let e = J(), t = e.idx.skills.get(e.route.name), n = t ? t.instances.map((t) => e.idx.instances.get(t)).filter(Boolean) : [], r = t ? n.find((e) => e.variant === t.reference_variant) || n[0] : null, i = t ? n.find((e) => e.id === b3.get(t.name)) || e.tool && n.find((t) => q.loadedBy(t, e.tool)) || r : null, [a, o] = (0, v.useState)(i);
	if ((0, v.useEffect)(() => o(i), [e.route.name]), !t) return (0, x.jsx)(fb, {
		title: "No skill by that name",
		crumbs: ["skill-hall", "skills"],
		children: (0, x.jsxs)("p", { children: [
			"This catalog has no skill named ",
			(0, x.jsx)("code", {
				className: "sh-code",
				children: e.route.name
			}),
			". ",
			(0, x.jsx)(Y, {
				to: { view: "skills" },
				children: "Go to the skills"
			})
		] })
	});
	let s = q.SKILL_TABS.includes(e.route.tab) ? e.route.tab : "overview", c = q.skillActions(e.idx, e.tool, e.bundle.measures, t.name), l = q.sharedBy(e.idx, t), u = [...new Set(c.map((e) => e.kind))], d = e.bundle.measures, f = d ? (q.own(d.skills, t.name) || {}).with_without : null, p = q.helpState(f), m = (e) => {
		b3.set(t.name, e.id), o(e);
	}, h = r && r.withheld ? `No description shown: ${r.withheld}.` : r && r.description ? r.description : "No description.";
	return (0, x.jsxs)(fb, {
		tabTitle: s === "overview" ? t.name : `${t.name}: ${q.SKILL_TAB_LABELS[s]}`,
		crumbs: ["skills", t.name],
		title: (0, x.jsxs)("span", {
			className: "flex flex-wrap items-center gap-3 break-all",
			children: [
				(0, x.jsx)("span", {
					"data-name": "",
					children: t.name
				}),
				" ",
				d && (0, x.jsx)(nc, {
					kind: p.kind,
					word: p.word,
					size: "lg"
				})
			]
		}),
		actions: (0, x.jsxs)("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [(0, x.jsxs)(Y, {
				to: {
					view: "setup",
					skill: t.name,
					candidate: p.kind === "hurts"
				},
				log: "evaluation.new",
				className: "wb-glow inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90",
				children: [
					(0, x.jsx)(lt, {
						className: "size-4",
						"aria-hidden": !0
					}),
					" ",
					p.kind === "hurts" ? "Test a new version" : p.kind === "untested" ? "Set up its test" : "Test again"
				]
			}), (0, x.jsxs)(Y, {
				to: { view: "improve" },
				className: "inline-flex h-9 items-center gap-1.5 rounded-full bg-muted px-4 text-sm font-medium hover:bg-accent",
				children: [(0, x.jsx)(tn, {
					className: "size-4",
					"aria-hidden": !0
				}), " Improve"]
			})]
		}),
		lede: (0, x.jsx)("span", {
			className: "line-clamp-3",
			children: h
		}),
		children: [
			(0, x.jsx)("p", {
				className: "-mt-2",
				children: (0, x.jsxs)(Y, {
					to: { view: "skills" },
					className: "inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
					children: [(0, x.jsx)(Ce, {
						className: "size-3.5",
						"aria-hidden": !0
					}), "All skills"]
				})
			}),
			(u.length > 0 || l) && (0, x.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [u.map((e) => (0, x.jsx)(ac, { kind: e }, e)), l ? (0, x.jsxs)(oc, { children: [
					"shared by ",
					l,
					" agent tools"
				] }) : null]
			}),
			c.length > 0 && (0, x.jsx)(l3, {
				skill: t,
				f: c[0],
				insts: n
			}),
			(0, x.jsx)(u3, {
				name: t.name,
				reference: r
			}),
			f && Array.isArray(f.interval) && (0, x.jsxs)("div", {
				className: "sh-card grid items-center gap-3 p-5 sm:grid-cols-[10rem_minmax(0,1fr)_auto]",
				children: [
					(0, x.jsx)("span", {
						className: "sh-mono-label",
						children: "Blind win rate"
					}),
					(0, x.jsx)(lc, {
						interval: f.interval,
						rate: f.win_rate,
						kind: q.verdictKind(f.verdict)
					}),
					(0, x.jsx)("span", {
						className: "font-mono text-xs text-muted-foreground",
						children: q.helpNumbers(f)
					})
				]
			}),
			(0, x.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [(0, x.jsx)(gc, {
					label: "Parts of this skill's page",
					value: s,
					options: q.SKILL_TABS.map((e) => [
						e,
						q.SKILL_TAB_LABELS[e],
						{
							view: "skill",
							name: t.name,
							tab: e
						}
					])
				}), (0, x.jsx)(_b, {})]
			}),
			(0, x.jsx)("div", {
				id: "skill-panel",
				"data-tab": s,
				children: s === "copies" ? (0, x.jsx)(h3, {
					skill: t,
					insts: n
				}) : s === "text" ? (0, x.jsxs)("div", {
					className: "space-y-4",
					children: [(0, x.jsx)(g3, {
						insts: n,
						value: a || r,
						onChange: m
					}), (0, x.jsx)(_3, { inst: a || r })]
				}) : s === "files" ? (0, x.jsxs)("div", {
					className: "space-y-4",
					children: [(0, x.jsx)(g3, {
						insts: n,
						value: a || r,
						onChange: m
					}), (0, x.jsx)(v3, { inst: a || r })]
				}) : s === "evals" ? (0, x.jsx)(y3, { name: t.name }) : (0, x.jsx)(f3, {
					skill: t,
					insts: n,
					reference: r,
					more: c.slice(1)
				})
			})
		]
	});
}
var S3 = {
	add: "bg-helps-bg/70",
	del: "bg-hurts-bg/70",
	hunk: "bg-info-bg/60 text-info",
	meta: "text-muted-foreground",
	ctx: ""
};
function C3(e, t, n) {
	let r = q.toolName(e.idx, e.tool);
	return t.instances.map((t) => e.idx.instances.get(t)).filter((e) => e && e.variant === n.variant).some((t) => q.loadedBy(t, e.tool)) ? `${r} loads this copy.` : `${r} loads another copy, not this one.`;
}
function w3() {
	let e = J(), t = e.idx.skills.get(e.route.name), n = t && t.variants.find((t) => t.variant === e.route.variant), r = n && q.own(q.own(e.bundle.diffs, t.name), n.variant), [i, a] = (0, v.useState)(null), [o, s] = (0, v.useState)("");
	if ((0, v.useEffect)(() => {
		if (!r) return;
		let e = !0;
		return Z4(r.file).then((t) => e && a(t), (t) => e && s(t.message)), () => {
			e = !1;
		};
	}, [r]), !r) return (0, x.jsx)(fb, {
		title: "No differences recorded",
		crumbs: ["skills", e.route.name || ""],
		children: (0, x.jsxs)("p", { children: ["This catalog has no differences for that copy. ", t && (0, x.jsxs)(Y, {
			to: {
				view: "skill",
				name: t.name
			},
			children: ["Back to ", t.name]
		})] })
	});
	let c = i ? i.files.filter((e) => e.status !== "same") : [];
	return (0, x.jsxs)(fb, {
		title: `Differences in ${t.name}`,
		crumbs: [
			"skills",
			t.name,
			"diff"
		],
		children: [
			e.tool && (0, x.jsx)("p", {
				"data-shown": e.tool,
				className: "-mt-2 text-sm text-muted-foreground",
				children: C3(e, t, n)
			}),
			(0, x.jsx)("p", {
				className: "-mt-2",
				children: (0, x.jsxs)(Y, {
					to: {
						view: "skill",
						name: t.name,
						tab: "copies"
					},
					className: "inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
					children: [
						(0, x.jsx)(Ce, {
							className: "size-3.5",
							"aria-hidden": !0
						}),
						"Back to ",
						t.name
					]
				})
			}),
			o ? (0, x.jsxs)(X, { children: ["The differences could not be loaded: ", o] }) : i ? (0, x.jsxs)(x.Fragment, { children: [(0, x.jsxs)(dc, { children: [(0, x.jsx)(fc, { rows: [["Reference", (0, x.jsx)("code", {
				className: "sh-code",
				children: i.reference.path
			})], ["This copy", (0, x.jsx)("code", {
				className: "sh-code",
				children: i.copy.path
			})]] }), (0, x.jsxs)("p", {
				className: "mt-3 text-sm",
				children: [
					c.length,
					" ",
					c.length === 1 ? "file differs" : "files differ",
					"; ",
					i.files.length - c.length,
					" ",
					i.files.length - c.length === 1 ? "is" : "are",
					" the same.",
					i.truncated ? ` The diff is cut at ${e.bundle.caps.diff_lines} lines.` : ""
				]
			})] }), c.map((e) => {
				let t = q.diffStats(e);
				return (0, x.jsxs)(dc, {
					title: (0, x.jsx)("span", {
						className: "break-all font-mono text-base",
						children: e.path
					}),
					actions: (0, x.jsxs)("span", {
						className: "flex items-center gap-2 font-mono text-xs",
						children: [(0, x.jsx)(oc, { children: e.status }), e.status !== "binary" && (0, x.jsxs)(x.Fragment, { children: [(0, x.jsxs)("span", {
							className: "text-helps",
							children: ["+", t.adds]
						}), (0, x.jsxs)("span", {
							className: "text-hurts",
							children: ["-", t.dels]
						})] })]
					}),
					children: [e.status === "binary" || e.lines.length === 0 && e.sizes ? (0, x.jsxs)(X, { children: [
						"Binary, or too large or too long to compare line by line; sizes ",
						e.sizes?.[0] ?? "absent",
						" and ",
						e.sizes?.[1] ?? "absent",
						" bytes."
					] }) : (0, x.jsx)("pre", {
						tabIndex: 0,
						"aria-label": `Changes to ${e.path}`,
						className: "max-h-[70vh] overflow-auto rounded-xl bg-muted/40 py-2 font-mono text-xs leading-relaxed",
						children: q.diffRows(e.lines).map((e, t) => (0, x.jsx)("span", {
							"data-row": e.kind,
							className: V("block whitespace-pre-wrap break-words px-3", S3[e.kind] || ""),
							children: e.text || " "
						}, t))
					}), e.truncated && (0, x.jsx)(X, {
						className: "mt-2",
						children: "The diff of this file is cut short."
					})]
				}, e.path);
			})] }) : (0, x.jsx)(X, { children: (0, x.jsx)("span", {
				role: "status",
				children: "Loading the differences..."
			}) })
		]
	});
}
// src/views/evals.tsx
var T3 = "This page was made without the local evaluation records (a published site leaves them out). Run skill-hall ui on this machine to see them.";
function E3({ current: e }) {
	return (0, x.jsx)(gc, {
		label: "Evals views",
		value: e,
		options: [[
			"evals",
			"Results",
			{ view: "evals" }
		], [
			"improve",
			"Improve",
			{ view: "improve" }
		]]
	});
}
function D3({ skill: e, candidate: t }) {
	return (0, x.jsxs)(Y, {
		to: {
			view: "setup",
			skill: e || "",
			candidate: !!t
		},
		log: "evaluation.new",
		className: "wb-glow inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90",
		children: [(0, x.jsx)(Ft, {
			className: "size-4",
			"aria-hidden": !0
		}), " New evaluation"]
	});
}
function O3(e) {
	return e.kind === "new-version" ? "new version" : "with/without";
}
function k3() {
	let e = J(), t = q.evalRecords(e.bundle), n = e.route.show || "all";
	if (!t) return (0, x.jsxs)(fb, {
		title: "Evals",
		crumbs: ["skill-hall", "evals"],
		children: [(0, x.jsx)(E3, { current: "evals" }), (0, x.jsx)(X, { children: T3 })]
	});
	let r = q.filterRecords(t, n), i = [["hurts", "Hurts"], ...q.EVAL_FILTERS.filter(([e]) => e !== "hurts")].map(([e, n]) => {
		let r = q.filterRecords(t, e).length;
		return [
			e,
			(0, x.jsxs)(x.Fragment, { children: [
				n,
				" ",
				(0, x.jsx)("span", {
					className: V("font-mono text-[11px]", e === "hurts" && r > 0 && "text-hurts"),
					children: r
				})
			] }),
			{
				view: "evals",
				show: e
			}
		];
	});
	return i.sort((e, t) => e[0] === "all" ? -1 : t[0] === "all" ? 1 : e[0] === "hurts" ? -1 : +(t[0] === "hurts")), (0, x.jsxs)(fb, {
		title: "Evals",
		crumbs: ["skill-hall", "evals"],
		actions: (0, x.jsx)(D3, {}),
		lede: "Every result the evaluator recorded on this machine, newest first: with/without (does a skill help?) and new-version tests (is a candidate no worse than the version in use?).",
		children: [(0, x.jsx)("div", {
			className: "flex flex-wrap items-center gap-3",
			children: (0, x.jsx)(E3, { current: "evals" })
		}), t.length === 0 ? (0, x.jsx)("div", {
			className: "sh-card",
			"data-state": "no-evals",
			children: (0, x.jsx)(zr, {
				title: "No evaluations yet",
				body: "Set one up, run it, and its verdict shows here.",
				action: (0, x.jsx)(Y, {
					to: { view: "setup" },
					children: "Set up the first evaluation"
				})
			})
		}) : (0, x.jsxs)(x.Fragment, { children: [
			(0, x.jsx)(gc, {
				label: "Show",
				value: n,
				options: i
			}),
			(0, x.jsxs)("p", {
				role: "status",
				"aria-live": "polite",
				"data-count": "evals-list",
				className: "sr-only",
				children: [
					r.length,
					" of ",
					q.countOf(t.length, "result"),
					" shown"
				]
			}),
			r.length === 0 ? (0, x.jsx)(X, { children: (0, x.jsxs)("span", {
				"data-state": "filtered-empty",
				children: ["No result of this kind. ", (0, x.jsx)(Y, {
					to: { view: "evals" },
					children: "Show all"
				})]
			}) }) : (0, x.jsx)("ul", {
				className: "sh-card divide-y overflow-hidden",
				"aria-label": "Eval records",
				children: r.map((e) => {
					let t = q.recordState(e);
					return (0, x.jsxs)("li", {
						"data-record": `${e.skill}/${e.id}`,
						className: V("grid gap-x-4 gap-y-2 px-5 py-4 md:grid-cols-[minmax(0,1.3fr)_minmax(9rem,1fr)_8rem_10rem] md:items-center", t.kind === "hurts" && "bg-hurts-bg/40"),
						children: [
							(0, x.jsxs)("div", {
								className: "flex min-w-0 flex-wrap items-center gap-2",
								children: [
									(0, x.jsx)(nc, {
										kind: t.kind,
										word: t.word
									}),
									(0, x.jsx)(Y, {
										to: {
											view: "result",
											name: e.skill,
											id: e.id
										},
										className: "min-w-0 truncate font-semibold hover:underline",
										children: e.skill
									}),
									(0, x.jsx)(oc, { children: O3(e) }),
									e.method.judge_current === !1 && (0, x.jsx)(oc, { children: (0, x.jsx)("span", {
										"data-fact": "older-judge",
										title: "judged with an older judge prompt: judge it again or run it again",
										children: "older judge"
									}) })
								]
							}),
							(0, x.jsx)("div", {
								className: "flex min-w-0 items-center gap-3",
								children: (0, x.jsx)(lc, {
									interval: e.result.interval,
									rate: e.result.win_rate,
									kind: t.kind
								})
							}),
							(0, x.jsx)("span", {
								className: "font-mono text-xs text-muted-foreground",
								children: typeof e.result.win_rate == "number" ? `${q.pctText(e.result.win_rate)} · ${q.rangeText(e.result.interval)}` : "-"
							}),
							(0, x.jsxs)("span", {
								className: "font-mono text-xs text-muted-foreground md:text-right",
								children: [
									e.result.prompts ?? "-",
									" prompts · ",
									(0, x.jsx)(sc, { iso: e.generated_at })
								]
							})
						]
					}, `${e.skill}/${e.id}`);
				})
			}),
			(0, x.jsx)(X, { children: "Each track runs from 0 to 100%: the bar is the 95% interval of the win rate, the dot its value, the dashed line 50%." })
		] })]
	});
}
var A3 = {
	ok: Le,
	fail: rn,
	info: _t,
	unchecked: $e
}, j3 = {
	ok: "bg-helps-bg text-helps",
	fail: "bg-hurts-bg text-hurts",
	info: "bg-muted text-muted-foreground",
	unchecked: "bg-muted text-muted-foreground"
}, M3 = {
	ok: "passed",
	fail: "failed",
	info: "for information",
	unchecked: "unchecked"
};
function N3({ checks: e, label: t }) {
	return (0, x.jsx)("ul", {
		"aria-label": t,
		className: "divide-y",
		children: e.map((e, t) => {
			let n = A3[e.state] || $e;
			return (0, x.jsxs)("li", {
				"data-state": e.state,
				className: "grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-3 py-2.5 sm:grid-cols-[1.75rem_13rem_minmax(0,1fr)]",
				children: [
					(0, x.jsx)("span", {
						className: V("grid size-6 place-items-center rounded-full", j3[e.state]),
						"aria-hidden": !0,
						children: (0, x.jsx)(n, { className: "size-3.5" })
					}),
					(0, x.jsxs)("span", {
						className: "text-sm font-medium",
						children: [(0, x.jsxs)("span", {
							className: "sr-only",
							children: [M3[e.state], ": "]
						}), e.label]
					}),
					(0, x.jsx)("span", {
						className: "col-start-2 text-sm text-muted-foreground sm:col-start-3",
						children: e.detail
					})
				]
			}, t);
		})
	});
}
var P3 = {
	hurts: "bg-hurts-bg text-hurts ring-hurts/40",
	helps: "bg-helps-bg text-helps ring-helps/30",
	none: "bg-muted text-foreground ring-border",
	noverdict: "bg-caution-bg text-caution ring-caution/30"
};
function F3({ rec: e, sentence: t }) {
	let n = q.recordState(e);
	return (0, x.jsxs)("section", {
		"aria-labelledby": "verdict",
		"data-verdict": n.kind,
		className: V("wb-enter rounded-2xl p-6 ring-1", P3[n.kind] || P3.none),
		children: [
			(0, x.jsx)("p", {
				className: "sh-mono-label !text-current",
				children: "Verdict"
			}),
			(0, x.jsx)("h2", {
				id: "verdict",
				className: "mt-1 font-display text-3xl font-bold tracking-tight md:text-4xl",
				children: n.word
			}),
			(0, x.jsx)("p", {
				className: "mt-3 max-w-3xl text-[15px] text-foreground",
				children: t
			}),
			n.why && (0, x.jsxs)("p", {
				className: "mt-2 text-sm text-foreground/80",
				children: [
					"Why: ",
					n.why,
					"."
				]
			})
		]
	});
}
function I3({ rec: e }) {
	let t = [];
	return (e.runner.model || e.runner.backend) && t.push(["agent", e.runner.model || e.runner.backend]), t.push(["k", String(e.method.k ?? "-")]), t.push(["judge", e.method.judge_model || "Claude Code's default model"]), e.runner.version && t.push(["caliper", e.runner.version]), t.push(["sandbox", e.method.sandbox || "not recorded"]), (0, x.jsxs)("div", {
		className: "flex flex-wrap items-center gap-2 text-xs",
		children: [
			(0, x.jsxs)(oc, { children: ["finished ", (0, x.jsx)(sc, { iso: e.generated_at })] }),
			t.map(([e, t]) => (0, x.jsxs)(oc, { children: [
				e,
				" ",
				t
			] }, e)),
			e.method.judge_current === !1 && (0, x.jsx)(oc, { children: (0, x.jsxs)("span", {
				"data-fact": "older-judge",
				children: [
					"judged with an older judge prompt: judge its kept answers again with ",
					(0, x.jsx)("code", { children: "--rejudge" }),
					", or run it again"
				]
			}) }),
			e.method.answers_from && (0, x.jsx)(oc, { children: (0, x.jsxs)("span", {
				"data-fact": "answers-from",
				children: [
					"judged again: the answers of the run of ",
					(0, x.jsx)(sc, { iso: e.method.answers_from }),
					"; no agent ran"
				]
			}) })
		]
	});
}
function L3({ rec: e }) {
	let { rows: t, noise: n } = q.intervalRows(e);
	return (0, x.jsxs)(dc, {
		title: "Blind win rate, with its 95% interval over prompts",
		id: "plot",
		children: [(0, x.jsxs)("div", {
			className: "space-y-4",
			children: [(0, x.jsxs)("div", {
				"aria-hidden": !0,
				className: "grid grid-cols-[7rem_minmax(0,1fr)] gap-3 sm:grid-cols-[9rem_minmax(0,1fr)_9rem]",
				children: [(0, x.jsx)("span", {}), (0, x.jsxs)("span", {
					className: "flex justify-between font-mono text-[10px] text-muted-foreground",
					children: [
						(0, x.jsx)("span", { children: "0%" }),
						(0, x.jsx)("span", { children: "25%" }),
						(0, x.jsx)("span", { children: "50%" }),
						(0, x.jsx)("span", { children: "75%" }),
						(0, x.jsx)("span", { children: "100%" })
					]
				})]
			}), t.map((e) => (0, x.jsxs)("div", {
				role: "img",
				"aria-label": `${e.label}: win rate ${q.pctText(e.rate)}, 95% interval ${q.rangeText(e.interval)}${e.verdict ? `, ${e.verdict}` : ""}`,
				className: "grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[9rem_minmax(0,1fr)_9rem]",
				children: [
					(0, x.jsx)("span", {
						className: "text-sm font-medium",
						children: e.label
					}),
					(0, x.jsx)(lc, {
						interval: e.interval,
						rate: e.rate,
						kind: q.verdictKind(e.verdict),
						noise: n ? n.interval : null,
						className: "h-4"
					}),
					(0, x.jsxs)("span", {
						className: "col-start-2 font-mono text-xs text-muted-foreground sm:col-start-3",
						children: [
							q.pctText(e.rate),
							" · ",
							q.rangeText(e.interval)
						]
					})
				]
			}, e.key))]
		}), (0, x.jsxs)(X, {
			className: "mt-4",
			children: [n ? `Shaded band: the noise between two runs of the same arm, ${q.rangeText(n.interval)}. ` : "No noise band was recorded. ", "Helps: lower bound above 50%. Hurts: upper bound below 50%. Otherwise no detectable effect."]
		})]
	});
}
function R3({ rec: e }) {
	let t = q.recordState(e);
	return (0, x.jsxs)(dc, {
		title: "Can this result be trusted?",
		id: "trust",
		actions: e.result.reportable ? (0, x.jsx)(nc, {
			kind: "ok",
			word: "reportable"
		}) : (0, x.jsx)(nc, {
			kind: "noverdict",
			word: "not reportable"
		}),
		children: [
			t.why && !e.result.reportable && (0, x.jsx)("p", {
				className: "mb-2 text-sm text-caution",
				children: t.why
			}),
			(0, x.jsx)(N3, {
				checks: q.trustChecks(e),
				label: "Checks behind this result"
			}),
			(0, x.jsx)(X, {
				className: "mt-3",
				children: "Controls (the answer-key and never-loaded skills) are separate runs; this record does not say when they last passed."
			})
		]
	});
}
function z3({ rec: e, title: t, order: n }) {
	let r = n.filter((t) => q.own(e.arms, t)).map((t) => ({
		arm: t,
		...e.arms[t]
	})), i = (e, t) => typeof e == "number" && typeof t == "number" && t > 0 ? e / t : null, a = (e, t) => typeof e == "number" ? e.toFixed(t) : "-", o = [
		["Time per attempt", (e) => i(e.wall_seconds, e.attempts) === null ? "-" : `${a(i(e.wall_seconds, e.attempts), 1)} s`],
		["Tokens per attempt", (e) => i(e.tokens, e.attempts) === null ? "-" : String(Math.round(i(e.tokens, e.attempts)))],
		["Loaded skill", (e) => q.pctText(e.activation_rate)],
		["Success", (e) => q.pctText(e.success_rate)],
		["Tool calls", (e) => a(i(e.tool_calls, e.attempts), 1)],
		["Attempts", (e) => typeof e.attempts == "number" ? String(e.attempts) : "-"]
	];
	return (0, x.jsxs)(dc, {
		title: t,
		id: "arms",
		children: [(0, x.jsx)("div", {
			className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3",
			children: r.map((e) => (0, x.jsxs)("div", {
				className: "rounded-xl bg-muted/50 p-4",
				children: [(0, x.jsx)("p", {
					className: "font-display font-bold capitalize",
					children: e.arm
				}), (0, x.jsx)("dl", {
					className: "mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-sm",
					children: o.map(([t, n]) => (0, x.jsxs)("div", {
						className: "contents",
						children: [(0, x.jsx)("dt", {
							className: "text-xs text-muted-foreground",
							children: t
						}), (0, x.jsx)("dd", {
							className: "wb-num text-right font-mono text-xs",
							children: n(e)
						})]
					}, t))
				})]
			}, e.arm))
		}), (0, x.jsx)(X, {
			className: "mt-3",
			children: "No money column: caliper does not record it. Success is caliper's own grading against each task's expect: line."
		})]
	});
}
var B3 = {
	won: "bg-helps",
	lost: "bg-hurts",
	tied: "bg-muted-foreground/50",
	"-": "bg-muted"
};
function V3({ comparison: e, title: t }) {
	let { rows: n, byScore: r, tally: i } = q.promptRows(e);
	return n.length === 0 ? null : (0, x.jsxs)(dc, {
		title: t,
		id: "prompts",
		actions: (0, x.jsxs)("div", {
			className: "flex flex-wrap gap-1.5",
			children: [
				(0, x.jsx)(nc, {
					kind: "helps",
					word: `${i.won} won`
				}),
				(0, x.jsx)(nc, {
					kind: "none",
					word: `${i.tied} tied`
				}),
				(0, x.jsx)(nc, {
					kind: "hurts",
					word: `${i.lost} lost`
				})
			]
		}),
		children: [
			(0, x.jsx)("div", {
				role: "img",
				"data-strip": "prompts",
				"aria-label": `${q.countOf(n.length, "prompt")}, highest score first: ${i.won} won, ${i.tied} tied, ${i.lost} lost`,
				className: "flex flex-wrap gap-1.5",
				children: r.map((e) => (0, x.jsx)("span", {
					"data-result": e.result,
					title: `${e.label}: ${q.pctText(e.score)}, ${e.result === "-" ? "not scored" : e.result}`,
					className: V("size-4 rounded-sm", B3[e.result])
				}, e.label))
			}),
			(0, x.jsxs)("details", {
				className: "mt-4",
				"data-numbers": "",
				children: [(0, x.jsx)("summary", {
					className: "cursor-pointer text-sm font-medium",
					children: "Show the numbers"
				}), (0, x.jsx)("div", {
					className: "mt-2 max-h-80 overflow-auto",
					role: "region",
					tabIndex: 0,
					"aria-label": "Each prompt's score",
					children: (0, x.jsxs)("table", {
						className: "w-full font-mono text-xs",
						children: [(0, x.jsx)("thead", { children: (0, x.jsxs)("tr", { children: [
							(0, x.jsx)("th", {
								scope: "col",
								className: "border-b py-1 text-left font-medium text-muted-foreground",
								children: "Prompt"
							}),
							(0, x.jsx)("th", {
								scope: "col",
								className: "border-b py-1 text-right font-medium text-muted-foreground",
								children: "Score"
							}),
							(0, x.jsx)("th", {
								scope: "col",
								className: "border-b py-1 text-right font-medium text-muted-foreground",
								children: "Result"
							})
						] }) }), (0, x.jsx)("tbody", { children: n.map((e) => (0, x.jsxs)("tr", { children: [
							(0, x.jsx)("th", {
								scope: "row",
								className: "border-b py-1 text-left font-normal",
								children: e.label
							}),
							(0, x.jsx)("td", {
								className: "border-b py-1 text-right",
								children: q.pctText(e.score)
							}),
							(0, x.jsx)("td", {
								className: V("border-b py-1 text-right", e.result === "lost" && "text-hurts", e.result === "won" && "text-helps"),
								children: e.result === "-" ? "not scored" : e.result
							})
						] }, e.label)) })]
					})
				})]
			}),
			(0, x.jsx)(X, {
				className: "mt-3",
				children: "The record keeps no prompt text or answer, so pairs cannot be shown side by side here."
			})
		]
	});
}
function H3() {
	let e = J(), t = q.findRecord(e.bundle, e.route.name, e.route.id);
	if (!t) return (0, x.jsx)(fb, {
		title: "No such result",
		crumbs: ["evals"],
		children: (0, x.jsxs)("p", { children: [
			q.evalRecords(e.bundle) ? "This machine has no result recorded under that name." : T3,
			" ",
			(0, x.jsx)(Y, {
				to: { view: "evals" },
				children: "Go to the evals"
			})
		] })
	});
	let n = t.kind === "new-version", r = n ? t.comparisons.candidate_vs_current : t.comparisons.vs_without, i = q.recordState(t), a;
	if (!r || typeof r.win_rate != "number") a = "No judged pair was recorded.";
	else if (n) a = `Against the version in use, the blind judge preferred the candidate's answer in ${q.pctText(r.win_rate)} of pairs (95% interval ${q.rangeText(r.interval)}, over ${q.countOf(r.prompts ?? 0, "prompt")}).`;
	else {
		let e = t.comparisons.vs_placebo;
		a = `With ${t.skill}, the blind judge preferred its answer in ${q.pctText(r.win_rate)} of pairs against no skill (95% interval ${q.rangeText(r.interval)}, over ${q.countOf(r.prompts ?? 0, "prompt")})` + (e ? ` and in ${q.pctText(e.win_rate)} against the placebo (${q.rangeText(e.interval)})` : "") + ".", i.word === "not loaded" ? a += " The agent never loaded the skill, so this is not a verdict on it." : i.word === "not reportable" && (a += " The run does not meet every condition for a reportable result.");
	}
	return (0, x.jsxs)(fb, {
		tabTitle: `${t.skill}: ${n ? "new version" : "with/without"}`,
		crumbs: [
			"evals",
			t.skill,
			t.id
		],
		title: n ? `${t.skill}: candidate against the version in use` : `Does ${t.skill} help?`,
		actions: (0, x.jsx)(D3, {
			skill: t.skill,
			candidate: i.kind === "hurts" || n
		}),
		children: [
			(0, x.jsxs)("p", {
				className: "-mt-2 flex flex-wrap gap-4 text-sm",
				children: [(0, x.jsxs)(Y, {
					to: { view: "evals" },
					className: "inline-flex items-center gap-1 text-muted-foreground hover:text-foreground",
					children: [(0, x.jsx)(Ce, {
						className: "size-3.5",
						"aria-hidden": !0
					}), "Evals"]
				}), (0, x.jsx)(Y, {
					to: {
						view: "skill",
						name: t.skill
					},
					className: "text-muted-foreground hover:text-foreground",
					children: t.skill
				})]
			}),
			(0, x.jsx)(I3, { rec: t }),
			(0, x.jsx)(F3, {
				rec: t,
				sentence: a
			}),
			n && (0, x.jsxs)(dc, {
				title: "What the gate checked",
				id: "gate",
				children: [(0, x.jsx)(N3, {
					checks: q.gateChecks(t),
					label: "The gate's checks"
				}), (0, x.jsx)(X, {
					className: "mt-3",
					children: "Improvers only propose a new SKILL.md; the new-version test is the only thing that accepts one. The page shows the decision; it never changes a file."
				})]
			}),
			(0, x.jsxs)("div", {
				className: "grid gap-6 xl:grid-cols-2",
				children: [(0, x.jsx)(L3, { rec: t }), (0, x.jsx)(V3, {
					comparison: r,
					title: n ? "Prompts, candidate against the version in use" : "Prompts, against no skill"
				})]
			}),
			(0, x.jsx)(R3, { rec: t }),
			(0, x.jsx)(z3, {
				rec: t,
				title: n ? "Cost per version" : "Cost per arm",
				order: n ? ["current", "candidate"] : [
					"with",
					"without",
					"placebo"
				]
			})
		]
	});
}
// src/views/setup.tsx
function U3({ id: e, label: t, hint: n, children: r }) {
	return (0, x.jsxs)("div", {
		className: "grid gap-1.5",
		children: [
			(0, x.jsx)("label", {
				htmlFor: e,
				className: "text-sm font-medium",
				children: t
			}),
			r,
			n && (0, x.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: n
			})
		]
	});
}
var W3 = "h-10 rounded-xl bg-background font-mono text-sm";
function G3(e) {
	let [t, n] = (0, v.useState)(e);
	return (0, v.useEffect)(() => {
		if (n(e), !e) return;
		let t = !0, r = 0, i = () => F(e.id).then((e) => {
			t && (n(e), ie(e) ? G("evaluation.job.end", {
				id: e.id,
				state: e.state
			}) : r = window.setTimeout(() => i(), 1500));
		}, () => {
			t && (r = window.setTimeout(() => i(), 3e3));
		});
		return r = window.setTimeout(() => i(), 800), () => {
			t = !1, clearTimeout(r);
		};
	}, [e]), t;
}
function K3() {
	let e = J(), t = e.route, n = e.idx.catalog.skills.map((e) => e.name), [r, i] = (0, v.useState)({
		spec: "",
		skill: t.skill || "",
		k: "3",
		judgePick: "calibrated",
		judge: "",
		container: "",
		noPlacebo: !1,
		candidate: !!t.candidate,
		candidateMd: "",
		heldOut: ""
	});
	(0, v.useEffect)(() => i((e) => ({
		...e,
		skill: t.skill || e.skill,
		candidate: !!t.candidate
	})), [t.skill, t.candidate]);
	let a = (e, t) => i((n) => ({
		...n,
		[e]: t
	})), o = (0, v.useMemo)(() => q.evalCommand(r, (e.bundle.commands || {}).evaluate), [r, e.bundle]), s = q.setupWarnings(r, n), [c, l] = (0, v.useState)(null), [u, d] = (0, v.useState)(""), f = G3(c), p = e.bundle.signin === !0 && !r.candidate, m = async () => {
		d("");
		let e = Number.parseInt(r.k, 10), t = q.judgeOf(r);
		G("evaluation.start", {
			skill: r.skill || null,
			k: e,
			placebo: !r.noPlacebo
		});
		try {
			l(await P({
				spec: r.spec,
				skill: r.skill || void 0,
				k: Number.isFinite(e) ? e : void 0,
				judge_model: t && t !== q.JUDGE_PLACEHOLDER ? t : void 0,
				arms: r.noPlacebo ? ["with", "without"] : [
					"with",
					"without",
					"placebo"
				]
			}));
		} catch (e) {
			let t = e;
			d(t.message), t.job && l(t.job), G("evaluation.start.refused", { status: t.status ?? null });
		}
	}, h = (e, t, n, i) => (0, x.jsxs)("label", {
		className: V("flex cursor-pointer gap-3 rounded-2xl p-4 ring-1 ring-border transition-colors hover:bg-muted/50", r.candidate === e && "bg-primary/5 ring-2 ring-primary"),
		children: [(0, x.jsx)("input", {
			type: "radio",
			id: i,
			name: "question",
			className: "mt-1 accent-primary",
			checked: r.candidate === e,
			onChange: () => {
				G("evaluation.question", { candidate: e }), a("candidate", e);
			}
		}), (0, x.jsxs)("span", { children: [(0, x.jsx)("span", {
			className: "block font-semibold",
			children: t
		}), (0, x.jsx)("span", {
			className: "block text-sm text-muted-foreground",
			children: n
		})] })]
	});
	return (0, x.jsxs)(fb, {
		title: "New evaluation",
		crumbs: ["evals", "new"],
		lede: "Pick the question and the few settings; the command beside it runs the test. A with/without test can also start here, on this machine.",
		children: [t.skill && (0, x.jsx)("p", {
			className: "-mt-2",
			children: (0, x.jsxs)(Y, {
				to: {
					view: "skill",
					name: t.skill
				},
				className: "inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
				children: [(0, x.jsx)(Ce, {
					className: "size-3.5",
					"aria-hidden": !0
				}), t.skill]
			})
		}), (0, x.jsxs)("div", {
			className: "grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]",
			children: [(0, x.jsx)(dc, {
				title: "Setup",
				id: "setup",
				children: (0, x.jsxs)("form", {
					className: "grid gap-5",
					onSubmit: (e) => e.preventDefault(),
					children: [
						(0, x.jsxs)("fieldset", {
							className: "grid gap-3 sm:grid-cols-2",
							"data-question": "",
							children: [
								(0, x.jsx)("legend", {
									className: "sr-only",
									children: "Question"
								}),
								h(!1, "Does it help?", "With the skill, without it and with a placebo, judged blind.", "s-q-help"),
								h(!0, "Is the new version no worse?", "A candidate SKILL.md against the version in use.", "s-q-candidate")
							]
						}),
						(0, x.jsx)(U3, {
							id: "s-spec",
							label: "Spec",
							hint: "the caliper spec file (YAML) whose tasks to run",
							children: (0, x.jsx)(vd, {
								id: "s-spec",
								className: W3,
								value: r.spec,
								autoComplete: "off",
								spellCheck: !1,
								onChange: (e) => a("spec", e.target.value.trim())
							})
						}),
						(0, x.jsxs)(U3, {
							id: "s-skill",
							label: "Skill",
							hint: `${q.countOf(n.length, "skill")} in the catalog; only needed when the spec declares more than one`,
							children: [(0, x.jsx)(vd, {
								id: "s-skill",
								className: W3,
								list: "s-skill-names",
								value: r.skill,
								autoComplete: "off",
								spellCheck: !1,
								placeholder: "Type to search the catalog",
								onChange: (e) => a("skill", e.target.value.trim())
							}), (0, x.jsx)("datalist", {
								id: "s-skill-names",
								children: n.map((e) => (0, x.jsx)("option", { value: e }, e))
							})]
						}),
						(0, x.jsxs)("div", {
							className: "grid gap-5 sm:grid-cols-2",
							children: [(0, x.jsx)(U3, {
								id: "s-k",
								label: "Repeats k",
								hint: "3 or more for a reportable result",
								children: (0, x.jsx)(vd, {
									id: "s-k",
									className: W3,
									inputMode: "numeric",
									value: r.k,
									onChange: (e) => a("k", e.target.value.trim())
								})
							}), (0, x.jsx)(U3, {
								id: "s-judge-pick",
								label: "Judge model",
								hint: "best a model other than the agent's; the calibrated one is the evaluator's default",
								children: (0, x.jsx)("select", {
									id: "s-judge-pick",
									value: r.judgePick,
									onChange: (e) => {
										G("evaluation.judge", { pick: e.target.value }), a("judgePick", e.target.value);
									},
									className: "h-10 w-full rounded-xl border bg-background px-3 text-sm",
									children: q.JUDGE_CHOICES.map(([e, t]) => (0, x.jsx)("option", {
										value: e,
										children: t
									}, e))
								})
							})]
						}),
						r.judgePick === "other" && (0, x.jsx)(U3, {
							id: "s-judge",
							label: "Judge model id",
							children: (0, x.jsx)(vd, {
								id: "s-judge",
								className: W3,
								value: r.judge,
								placeholder: "passed to claude --model",
								autoComplete: "off",
								spellCheck: !1,
								onChange: (e) => a("judge", e.target.value.trim())
							})
						}),
						(0, x.jsx)(U3, {
							id: "s-container",
							label: "Container image",
							hint: "keeps your home folder out of the agent's reach",
							children: (0, x.jsx)(vd, {
								id: "s-container",
								className: W3,
								value: r.container,
								autoComplete: "off",
								spellCheck: !1,
								onChange: (e) => a("container", e.target.value.trim())
							})
						}),
						r.candidate ? (0, x.jsxs)("div", {
							className: "grid gap-5 sm:grid-cols-2",
							children: [(0, x.jsx)(U3, {
								id: "s-candidate",
								label: "Candidate SKILL.md",
								hint: "the new version, beside its own folder",
								children: (0, x.jsx)(vd, {
									id: "s-candidate",
									className: W3,
									value: r.candidateMd,
									onChange: (e) => a("candidateMd", e.target.value.trim())
								})
							}), (0, x.jsx)(U3, {
								id: "s-heldout",
								label: "Held-out spec",
								hint: "needed after 3 tries on one spec",
								children: (0, x.jsx)(vd, {
									id: "s-heldout",
									className: W3,
									value: r.heldOut,
									onChange: (e) => a("heldOut", e.target.value.trim())
								})
							})]
						}) : (0, x.jsxs)("fieldset", {
							className: "grid gap-2",
							"data-arms": "",
							children: [
								(0, x.jsx)("legend", {
									className: "mb-1 text-sm font-medium",
									children: "Arms"
								}),
								(0, x.jsxs)("label", {
									className: "flex items-center gap-2 text-sm",
									children: [
										(0, x.jsx)("input", {
											id: "s-arm-with",
											type: "checkbox",
											checked: !0,
											disabled: !0,
											className: "accent-primary"
										}),
										" With the skill ",
										(0, x.jsx)("span", {
											className: "text-xs text-muted-foreground",
											children: "always run"
										})
									]
								}),
								(0, x.jsxs)("label", {
									className: "flex items-center gap-2 text-sm",
									children: [
										(0, x.jsx)("input", {
											id: "s-arm-without",
											type: "checkbox",
											checked: !0,
											disabled: !0,
											className: "accent-primary"
										}),
										" Without it ",
										(0, x.jsx)("span", {
											className: "text-xs text-muted-foreground",
											children: "always run"
										})
									]
								}),
								(0, x.jsxs)("label", {
									className: "flex items-start gap-2 text-sm",
									children: [(0, x.jsx)("input", {
										id: "s-arm-placebo",
										type: "checkbox",
										className: "mt-0.5 accent-primary",
										checked: !r.noPlacebo,
										onChange: (e) => {
											G("evaluation.placebo", { on: e.target.checked }), a("noPlacebo", !e.target.checked);
										}
									}), (0, x.jsxs)("span", { children: ["With a placebo ", (0, x.jsx)("span", {
										className: "block text-xs text-muted-foreground",
										children: "a skill of the same name that says nothing; shows whether any skill at all changes the answers"
									})] })]
								})
							]
						})
					]
				})
			}), (0, x.jsxs)("div", {
				className: "min-w-0 space-y-6",
				children: [
					(0, x.jsxs)(dc, {
						title: "Run it",
						id: "cmd",
						eyebrow: "in your terminal, or here",
						children: [
							(0, x.jsx)(uc, {
								text: o,
								label: "The command",
								name: "evaluate"
							}),
							s.length > 0 && (0, x.jsx)("ul", {
								className: "mt-4 space-y-1.5",
								"data-warnings": "",
								children: s.map((e) => (0, x.jsxs)("li", {
									className: "flex gap-2 text-sm text-caution",
									children: [(0, x.jsx)($t, {
										className: "mt-0.5 size-4 shrink-0",
										"aria-hidden": !0
									}), e]
								}, e))
							}),
							p && (0, x.jsxs)("div", {
								className: "mt-5 flex flex-wrap items-center gap-3 border-t pt-4",
								children: [(0, x.jsxs)("button", {
									type: "button",
									onClick: m,
									disabled: !r.spec || !(!f || ie(f)),
									className: "wb-glow inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:shadow-none",
									children: [(0, x.jsx)(Nt, {
										className: "size-4",
										"aria-hidden": !0
									}), " Run the with/without test here"]
								}), (0, x.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "on this machine, with the settings above"
								})]
							}),
							u && (0, x.jsx)("p", {
								role: "alert",
								className: "mt-3 rounded-xl bg-hurts-bg p-3 text-sm text-hurts",
								children: u
							}),
							f && (0, x.jsxs)("div", {
								className: "mt-4 space-y-2 rounded-xl bg-muted/50 p-4",
								"data-job": f.state,
								"aria-live": "polite",
								children: [
									(0, x.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [(0, x.jsx)(Hr, { state: f.state === "done" ? "done" : f.state === "failed" ? "failed" : f.state === "queued" ? "queued" : "running" }), (0, x.jsxs)("span", {
											className: "font-mono text-xs text-muted-foreground",
											children: ["job ", f.id]
										})]
									}),
									f.state === "running" && (0, x.jsx)("div", {
										className: "h-1.5 overflow-hidden rounded-full bg-muted",
										children: (0, x.jsx)("div", { className: "wb-shimmer h-full w-full" })
									}),
									f.summary && (0, x.jsx)("p", {
										className: "text-sm",
										children: f.summary
									}),
									(f.log_tail || []).length > 0 && (0, x.jsx)("pre", {
										tabIndex: 0,
										"aria-label": "The run log",
										className: "sh-pre max-h-48",
										children: (f.log_tail || []).join("\n")
									}),
									ie(f) && f.state === "done" && (0, x.jsx)("button", {
										type: "button",
										className: "text-sm font-medium text-primary hover:underline",
										onClick: () => {
											G("page.reload", { after: "evaluation" }), window.location.reload();
										},
										children: "Read the new result"
									})
								]
							})
						]
					}),
					(0, x.jsx)(dc, {
						title: "What the run checks before it reports",
						id: "checks",
						children: (0, x.jsxs)("ul", {
							className: "list-disc space-y-1.5 pl-5 text-sm",
							children: [
								(0, x.jsx)("li", { children: "Refused if any arm loads your own customizations." }),
								(0, x.jsx)("li", { children: "Not loaded: if the agent never loads the skill, there is no verdict." }),
								(0, x.jsx)("li", { children: "Not reportable, with every reason: under 20 prompts, k under 3, over 10% infrastructure errors, an arm that read the spec." }),
								(0, x.jsx)("li", { children: "A judge that prefers any canary answer makes the result not reportable." }),
								(0, x.jsx)("li", { children: "Timeouts and empty answers lose their pair." })
							]
						})
					}),
					!p && e.bundle.signin !== !0 && (0, x.jsx)(X, { children: "Start a test from the page only where skill-hall ui serves it; a published copy shows the command." })
				]
			})]
		})]
	});
}
// src/components/workbench/chart.tsx
var q3 = [
	"",
	"7 4",
	"2 3",
	"10 3 2 3",
	"1 4"
], J3 = [
	"circle",
	"square",
	"triangle",
	"diamond",
	"cross"
], Y3 = [
	null,
	45,
	-45,
	0,
	90
], X3 = new Intl.NumberFormat(void 0, {
	notation: "compact",
	maximumFractionDigits: 1
}), Z3 = (e) => X3.format(e), Q3 = (e) => `var(--chart-${e % 5 + 1})`, $3 = (e, t) => e?.tone === "danger" ? "var(--destructive)" : e?.tone === "muted" ? "var(--muted-foreground)" : Q3(t);
function e6(e, t, n = 4) {
	let r = Math.min(0, e), i = t > r ? t : r + 1, a = (i - r) / n, o = 10 ** Math.floor(Math.log10(a)), s = [
		1,
		2,
		2.5,
		5,
		10
	].map((e) => e * o).find((e) => e >= a) ?? 10 * o, c = [];
	for (let e = Math.floor(r / s) * s; e < i + s * .999; e += s) c.push(Number(e.toFixed(10)));
	return c;
}
function t6(e = 640) {
	let t = (0, v.useRef)(null), [n, r] = (0, v.useState)(e);
	return (0, v.useEffect)(() => {
		let e = t.current;
		if (!e || typeof ResizeObserver > "u") return;
		let n = new ResizeObserver(([e]) => r(Math.max(160, Math.round(e.contentRect.width))));
		return n.observe(e), () => n.disconnect();
	}, []), [t, n];
}
function n6(e) {
	if (typeof document > "u") return null;
	let t = document.createElement("canvas");
	t.width = t.height = 1;
	let n = t.getContext("2d", { willReadFrequently: !0 });
	if (!n) return null;
	n.clearRect(0, 0, 1, 1), n.fillStyle = e, n.fillRect(0, 0, 1, 1);
	let [r, i, a, o] = n.getImageData(0, 0, 1, 1).data;
	return [
		r,
		i,
		a,
		o / 255
	];
}
var r6 = ([e, t, n]) => [
	e,
	t,
	n
].map((e) => (e /= 255) <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4).reduce((e, t, n) => e + t * [
	.2126,
	.7152,
	.0722
][n], 0), i6 = (e, t) => {
	let [n, r] = [r6(e), r6(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
};
function a6(e, t) {
	let [n, r] = (0, v.useState)([]), i = t.join("|");
	return (0, v.useEffect)(() => {
		let t = e.current;
		if (!t || typeof MutationObserver > "u") return;
		let n = () => {
			let e = null;
			for (let n = t; n && !e; n = n.parentElement) {
				let t = n6(getComputedStyle(n).backgroundColor);
				t && t[3] > .9 && (e = t);
			}
			e ??= [
				255,
				255,
				255,
				1
			];
			let n = document.createElement("span");
			t.appendChild(n);
			let a = i.split("|").map((t) => {
				n.style.color = t;
				let r = n6(getComputedStyle(n).color);
				return r ? i6(r, e) < 3 : !1;
			});
			n.remove(), r((e) => e.join() === a.join() ? e : a);
		};
		n();
		let a = new MutationObserver(n);
		return a.observe(document.documentElement, { attributes: !0 }), () => a.disconnect();
	}, [e, i]), n;
}
function o6({ shape: e, x: t, y: n, r = 3.5, className: i, style: a }) {
	let o = {
		className: i,
		style: a,
		vectorEffect: "non-scaling-stroke"
	};
	return e === "circle" ? (0, x.jsx)("circle", {
		cx: t,
		cy: n,
		r,
		...o
	}) : e === "square" ? (0, x.jsx)("rect", {
		x: t - r,
		y: n - r,
		width: r * 2,
		height: r * 2,
		...o
	}) : e === "triangle" ? (0, x.jsx)("path", {
		d: `M${t},${n - r * 1.2}L${t + r * 1.1},${n + r * .8}L${t - r * 1.1},${n + r * .8}Z`,
		...o
	}) : e === "diamond" ? (0, x.jsx)("path", {
		d: `M${t},${n - r * 1.3}L${t + r * 1.3},${n}L${t},${n + r * 1.3}L${t - r * 1.3},${n}Z`,
		...o
	}) : (0, x.jsx)("path", {
		d: `M${t - r},${n - r}L${t + r},${n + r}M${t + r},${n - r}L${t - r},${n + r}`,
		...o,
		strokeWidth: 2
	});
}
function s6({ i: e, kind: t, weak: n, colour: r = Q3(e) }) {
	return (0, x.jsx)("svg", {
		width: "26",
		height: "12",
		viewBox: "0 0 26 12",
		"aria-hidden": !0,
		className: "shrink-0 overflow-visible",
		children: t === "bar" || t === "stacked" ? (0, x.jsxs)(x.Fragment, { children: [
			(0, x.jsx)("rect", {
				x: "6",
				y: "1",
				width: "14",
				height: "10",
				rx: "2",
				style: { fill: r },
				className: V(n && "stroke-foreground")
			}),
			Y3[e % 5] !== null && (0, x.jsx)("rect", {
				x: "6",
				y: "1",
				width: "14",
				height: "10",
				rx: "2",
				fill: `url(#wb-hatch-key-${e % 5})`
			}),
			(0, x.jsx)("defs", { children: (0, x.jsx)(c6, {
				id: `wb-hatch-key-${e % 5}`,
				angle: Y3[e % 5]
			}) })
		] }) : (0, x.jsxs)(x.Fragment, { children: [
			n && (0, x.jsx)("line", {
				x1: "1",
				x2: "25",
				y1: "6",
				y2: "6",
				className: "stroke-foreground",
				strokeWidth: "4.5",
				strokeDasharray: q3[e % 5]
			}),
			(0, x.jsx)("line", {
				x1: "1",
				x2: "25",
				y1: "6",
				y2: "6",
				style: { stroke: r },
				strokeWidth: "2.5",
				strokeDasharray: q3[e % 5]
			}),
			(0, x.jsx)(o6, {
				shape: J3[e % 5],
				x: 13,
				y: 6,
				style: {
					fill: r,
					stroke: r
				},
				className: V(n && "stroke-foreground")
			})
		] })
	});
}
function c6({ id: e, angle: t }) {
	return t === null ? null : (0, x.jsx)("pattern", {
		id: e,
		width: "5",
		height: "5",
		patternUnits: "userSpaceOnUse",
		patternTransform: `rotate(${t})`,
		children: (0, x.jsx)("line", {
			x1: "0",
			y1: "0",
			x2: "0",
			y2: "5",
			className: "stroke-card",
			strokeWidth: "1.6",
			strokeOpacity: "0.55"
		})
	});
}
function l6({ series: e, kind: t, weak: n }) {
	return e.length < 2 ? null : (0, x.jsx)("ul", {
		className: "flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground",
		"aria-label": "Series",
		children: e.map((e, r) => (0, x.jsxs)("li", {
			className: "flex items-center gap-1.5",
			children: [(0, x.jsx)(s6, {
				i: r,
				kind: t,
				weak: n[r],
				colour: $3(e, r)
			}), e.label]
		}, e.key))
	});
}
function u6({ height: e, label: t }) {
	return (0, x.jsxs)("div", {
		role: "status",
		"aria-busy": "true",
		"aria-live": "polite",
		className: "flex items-end gap-2",
		style: { height: e },
		children: [(0, x.jsxs)("span", {
			className: "sr-only",
			children: [t, "…"]
		}), [
			42,
			64,
			50,
			78,
			58,
			88,
			70
		].map((e, t) => (0, x.jsx)("span", {
			"aria-hidden": !0,
			className: "flex-1 animate-pulse rounded-md bg-muted",
			style: { height: `${e}%` }
		}, t))]
	});
}
function d6({ data: e, x: t, xLabel: n, series: r, format: i, caption: a }) {
	return (0, x.jsx)("div", {
		className: "max-h-80 overflow-auto rounded-xl border",
		children: (0, x.jsxs)("table", {
			className: "w-full text-sm",
			children: [
				(0, x.jsx)("caption", {
					className: "sr-only",
					children: a
				}),
				(0, x.jsx)("thead", {
					className: "sticky top-0 bg-card text-left text-muted-foreground",
					children: (0, x.jsxs)("tr", { children: [(0, x.jsx)("th", {
						scope: "col",
						className: "px-3 py-2 font-medium",
						children: n
					}), r.map((e) => (0, x.jsx)("th", {
						scope: "col",
						className: "px-3 py-2 text-right font-medium",
						children: e.label
					}, e.key))] })
				}),
				(0, x.jsx)("tbody", {
					className: "divide-y",
					children: e.map((e, n) => (0, x.jsxs)("tr", { children: [(0, x.jsx)("th", {
						scope: "row",
						className: "px-3 py-1.5 text-left font-normal",
						children: String(e[t] ?? "")
					}), r.map((t) => {
						let n = e[t.key];
						return (0, x.jsx)("td", {
							className: "wb-num px-3 py-1.5 text-right tabular-nums",
							children: typeof n == "number" ? i(n) : "—"
						}, t.key);
					})] }, n))
				})
			]
		})
	});
}
function f6({ kind: e = "line", data: t, x: n, xLabel: r, series: i, title: a, summary: o, format: s = Z3, height: c = 220, className: l, bare: u = !1, loading: d, error: f, onRetry: p, empty: m }) {
	let [h, g] = (0, v.useState)("chart"), [_, y] = t6(), b = a6(_, i.map((e, t) => $3(e, t))), [S, C] = (0, v.useState)(null), w = (0, v.useId)().replace(/:/g, ""), T = typeof a == "string" ? a : "Chart", E = r ?? n.charAt(0).toUpperCase() + n.slice(1), D = e === "bar" || e === "stacked", O = (0, v.useMemo)(() => {
		let r = (e) => typeof e == "number" ? e : 0, a = e === "stacked" ? t.map((e) => i.reduce((t, n) => t + Math.max(0, r(e[n.key])), 0)) : t.flatMap((e) => i.map((t) => e[t.key])).filter((e) => typeof e == "number");
		e === "stacked" && a.push(0);
		let o = e6(a.length ? Math.min(...a) : 0, a.length ? Math.max(...a) : 1), l = o[0], u = o[o.length - 1], d = Math.max(...o.map((e) => s(e).length)) * 7 + 14, f = Math.max(40, y - d - 12), p = c - 10 - 26, m = Math.max(1, t.length), h = f / m, g = (e) => D ? d + h * (e + .5) : d + (m === 1 ? f / 2 : e / (m - 1) * f), _ = (e) => 10 + p - (e - l) / (u - l || 1) * p, v = t.map((e) => String(e[n] ?? ""));
		return {
			ticks: o,
			left: d,
			top: 10,
			pw: f,
			ph: p,
			band: h,
			xAt: g,
			yAt: _,
			labels: v,
			every: Math.max(1, Math.ceil((Math.max(...v.map((e) => e.length), 1) * 7 + 14) / (D ? h : f / Math.max(1, m - 1)))),
			zero: _(Math.max(l, 0))
		};
	}, [
		t,
		i,
		y,
		c,
		e,
		D,
		n,
		s
	]), k = (e) => i.reduce((n, r) => n + (typeof t[e]?.[r.key] == "number" ? Math.max(0, t[e][r.key]) : 0), 0), A = (n) => `${O.labels[n]}: ${i.map((e) => `${e.label} ${typeof t[n]?.[e.key] == "number" ? s(t[n][e.key]) : "no value"}`).join(", ")}${e === "stacked" ? `, total ${s(k(n))}` : ""}`, j = (e) => C(Math.max(0, Math.min(t.length - 1, e))), M = (e) => {
		let n = S ?? -1, r = {
			ArrowRight: n + 1,
			ArrowDown: n + 1,
			ArrowLeft: n - 1,
			ArrowUp: n - 1,
			Home: 0,
			End: t.length - 1
		}[e.key];
		r !== void 0 && (e.preventDefault(), j(r)), e.key === "Escape" && C(null);
	}, N = (e, n) => {
		let r = e - n.getBoundingClientRect().left - O.left, i = D ? Math.floor(r / O.band) : Math.round(r / O.pw * (t.length - 1));
		i >= 0 && i < t.length && C(i);
	}, ee = (0, x.jsxs)("div", {
		ref: _,
		className: "relative",
		children: [(0, x.jsx)("div", {
			role: "slider",
			tabIndex: 0,
			"aria-orientation": "horizontal",
			"aria-label": `${T}: ${e} chart of ${i.map((e) => e.label).join(" and ")} by ${E.toLowerCase()}, ${t.length} points`,
			"aria-valuemin": 0,
			"aria-valuemax": Math.max(0, t.length - 1),
			"aria-valuenow": S ?? 0,
			"aria-valuetext": S === null ? "Use the arrow keys to read each point" : A(S),
			onKeyDown: M,
			onFocus: () => S === null && t.length && j(0),
			onBlur: () => C(null),
			onPointerMove: (e) => N(e.clientX, e.currentTarget),
			onPointerLeave: () => C(null),
			className: "rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
			children: (0, x.jsxs)("svg", {
				width: y,
				height: c,
				className: "block overflow-visible text-[11px]",
				"aria-hidden": !0,
				children: [
					(0, x.jsx)("defs", { children: i.map((e, t) => (0, x.jsx)(c6, {
						id: `${w}-h${t}`,
						angle: Y3[t % 5]
					}, t)) }),
					O.ticks.map((e) => (0, x.jsxs)("g", { children: [(0, x.jsx)("line", {
						x1: O.left,
						x2: O.left + O.pw,
						y1: O.yAt(e),
						y2: O.yAt(e),
						className: e === 0 ? "stroke-border" : "stroke-border/60",
						strokeDasharray: e === 0 ? "" : "2 4"
					}), (0, x.jsx)("text", {
						x: O.left - 8,
						y: O.yAt(e),
						dy: "0.32em",
						textAnchor: "end",
						className: "wb-num fill-muted-foreground tabular-nums",
						children: s(e)
					})] }, e)),
					O.labels.map((e, t) => t % O.every === 0 && (0, x.jsx)("text", {
						x: O.xAt(t),
						y: O.top + O.ph + 18,
						textAnchor: "middle",
						className: "fill-muted-foreground",
						children: e
					}, t)),
					S !== null && !D && (0, x.jsx)("line", {
						x1: O.xAt(S),
						x2: O.xAt(S),
						y1: O.top,
						y2: O.top + O.ph,
						className: "stroke-foreground/30"
					}),
					S !== null && D && (0, x.jsx)("rect", {
						x: O.left + O.band * S,
						y: O.top,
						width: O.band,
						height: O.ph,
						className: "fill-muted/60"
					}),
					i.map((n, r) => {
						let a = $3(n, r), o = t.map((e, t) => typeof e[n.key] == "number" ? [O.xAt(t), O.yAt(e[n.key])] : null);
						if (e === "stacked") {
							let e = O.band * .6;
							return (0, x.jsx)("g", { children: t.map((t, o) => {
								let s = typeof t[n.key] == "number" ? Math.max(0, t[n.key]) : 0;
								if (!s) return null;
								let c = i.slice(0, r).reduce((e, n) => e + (typeof t[n.key] == "number" ? Math.max(0, t[n.key]) : 0), 0), l = O.yAt(c + s), u = O.yAt(c), d = O.xAt(o) - e / 2, f = Math.max(1, u - l - 1);
								return (0, x.jsxs)("g", { children: [(0, x.jsx)("rect", {
									x: d,
									y: l,
									width: e,
									height: f,
									rx: 1.5,
									style: { fill: a },
									className: V(b[r] && "stroke-foreground"),
									strokeWidth: +!!b[r]
								}), Y3[r % 5] !== null && (0, x.jsx)("rect", {
									x: d,
									y: l,
									width: e,
									height: f,
									rx: 1.5,
									fill: `url(#${w}-h${r})`
								})] }, o);
							}) }, n.key);
						}
						if (e === "bar") {
							let e = O.band * .72 / i.length;
							return (0, x.jsx)("g", { children: o.map((t, n) => t && (() => {
								let i = O.xAt(n) - O.band * .72 / 2 + e * r, o = Math.min(t[1], O.zero), s = Math.max(1, Math.abs(O.zero - t[1]));
								return (0, x.jsxs)("g", { children: [(0, x.jsx)("rect", {
									x: i + .5,
									y: o,
									width: Math.max(1, e - 1),
									height: s,
									rx: Math.min(3, e / 3),
									style: { fill: a },
									className: V(b[r] && "stroke-foreground"),
									strokeWidth: +!!b[r]
								}), Y3[r % 5] !== null && (0, x.jsx)("rect", {
									x: i + .5,
									y: o,
									width: Math.max(1, e - 1),
									height: s,
									rx: Math.min(3, e / 3),
									fill: `url(#${w}-h${r})`
								})] }, n);
							})()) }, n.key);
						}
						let s = o.reduce((e, t) => (t ? e[e.length - 1].push(t) : e[e.length - 1].length && e.push([]), e), [[]]).filter((e) => e.length);
						return (0, x.jsxs)("g", { children: [
							e === "area" && s.map((e, t) => (0, x.jsx)("path", {
								d: `M${e[0][0]},${O.zero}L${e.map((e) => e.join(",")).join("L")}L${e[e.length - 1][0]},${O.zero}Z`,
								style: { fill: a },
								fillOpacity: i.length > 1 ? .12 : .16
							}, t)),
							b[r] && s.map((e, t) => (0, x.jsx)("polyline", {
								points: e.map((e) => e.join(",")).join(" "),
								fill: "none",
								className: "stroke-foreground",
								strokeWidth: 4.25,
								strokeLinejoin: "round",
								strokeLinecap: "round",
								strokeDasharray: q3[r % 5]
							}, `c${t}`)),
							s.map((e, t) => (0, x.jsx)("polyline", {
								points: e.map((e) => e.join(",")).join(" "),
								fill: "none",
								style: { stroke: a },
								strokeWidth: 2.25,
								strokeLinejoin: "round",
								strokeLinecap: "round",
								strokeDasharray: q3[r % 5]
							}, t)),
							o.map((e, n) => e && (t.length <= 16 || S === n) && (0, x.jsx)(o6, {
								shape: J3[r % 5],
								x: e[0],
								y: e[1],
								r: S === n ? 4.5 : 3,
								style: {
									fill: a,
									stroke: b[r] ? void 0 : a
								},
								className: V(b[r] ? "stroke-foreground" : "", "stroke-[1.5]")
							}, n))
						] }, n.key);
					})
				]
			})
		}), S !== null && t[S] && (0, x.jsxs)("div", {
			"aria-hidden": !0,
			className: "pointer-events-none absolute top-0 z-10 min-w-32 -translate-x-1/2 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md",
			style: { left: Math.min(Math.max(O.xAt(S), 70), y - 70) },
			children: [
				(0, x.jsx)("div", {
					className: "mb-1 font-medium",
					children: O.labels[S]
				}),
				i.map((n, r) => (0, x.jsxs)("div", {
					className: "flex items-center justify-between gap-3",
					children: [(0, x.jsxs)("span", {
						className: "flex items-center gap-1.5 text-muted-foreground",
						children: [(0, x.jsx)(s6, {
							i: r,
							kind: e,
							weak: b[r],
							colour: $3(n, r)
						}), n.label]
					}), (0, x.jsx)("span", {
						className: "wb-num font-medium tabular-nums",
						children: typeof t[S][n.key] == "number" ? s(t[S][n.key]) : "—"
					})]
				}, n.key)),
				e === "stacked" && (0, x.jsxs)("div", {
					className: "mt-1 flex items-center justify-between gap-3 border-t pt-1",
					children: [(0, x.jsx)("span", {
						className: "text-muted-foreground",
						children: "Total"
					}), (0, x.jsx)("span", {
						className: "wb-num font-medium tabular-nums",
						children: s(k(S))
					})]
				})
			]
		})]
	}), P = f ? (0, x.jsx)(xa, {
		name: "chart",
		title: "This chart didn’t load",
		body: f,
		onRetry: p
	}) : d ? (0, x.jsx)(u6, {
		height: c,
		label: `Loading ${T}`
	}) : t.length === 0 ? m ?? (0, x.jsx)(zr, {
		title: "No data yet",
		body: "Points appear here as soon as there is something to plot."
	}) : h === "table" ? (0, x.jsx)(d6, {
		data: t,
		x: n,
		xLabel: E,
		series: i,
		format: s,
		caption: a ?? T
	}) : (0, x.jsxs)("div", {
		className: "space-y-3",
		children: [ee, (0, x.jsx)(l6, {
			series: i,
			kind: e,
			weak: b
		})]
	}), F = !d && !f && t.length > 0 && (0, x.jsx)(va, {
		type: "button",
		variant: "ghost",
		size: "sm",
		className: "wb-press h-8 rounded-full text-muted-foreground",
		"aria-pressed": h === "table",
		onClick: () => {
			let e = h === "chart" ? "table" : "chart";
			G("chart.view", {
				chart: T,
				view: e
			}), g(e);
		},
		children: h === "chart" ? "Show as table" : "Show as chart"
	});
	return u ? (0, x.jsx)("div", {
		className: l,
		children: P
	}) : (0, x.jsxs)("figure", {
		className: V("wb-enter wb-lift min-w-0 rounded-2xl bg-card p-4 md:p-5", l),
		children: [(0, x.jsxs)("figcaption", {
			className: "mb-4 flex items-start justify-between gap-3",
			children: [(0, x.jsxs)("span", {
				className: "min-w-0",
				children: [a && (0, x.jsx)("span", {
					className: "text-balance block font-display text-lg font-semibold tracking-tight",
					children: a
				}), o && (0, x.jsx)("span", {
					className: "mt-0.5 block text-sm text-muted-foreground",
					children: o
				})]
			}), F]
		}), P]
	});
}
// src/components/workbench/heatmap.tsx
var p6 = [
	{
		from: 0,
		label: "none"
	},
	{
		from: 1,
		label: "1"
	},
	{
		from: 2,
		label: "2 to 4"
	},
	{
		from: 5,
		label: "5 to 9"
	},
	{
		from: 10,
		label: "10 to 19"
	},
	{
		from: 20,
		label: "20 or more"
	}
], m6 = (e, t) => {
	if (e == null) return -1;
	let n = 0;
	return t.forEach((t, r) => {
		e >= t.from && (n = r);
	}), n;
}, h6 = (e, t) => e <= 0 ? "var(--muted)" : `color-mix(in oklab, var(--chart-1) ${Math.round(25 + 75 * (e - 1) / Math.max(1, t - 2))}%, var(--card))`;
function g6({ rows: e, columns: t, value: n, bins: r = p6, unit: i = "", title: a, summary: o, className: s, loading: c, error: l, onRetry: u, empty: d }) {
	let [f, p] = (0, v.useState)(!1), m = typeof a == "string" ? a : "Heatmap", h = l ? (0, x.jsx)(xa, {
		name: "heatmap",
		title: "This heatmap didn’t load",
		body: l,
		onRetry: u
	}) : c ? (0, x.jsx)(ya, {
		rows: 4,
		label: `Loading ${m}`
	}) : !e.length || !t.length ? d ?? (0, x.jsx)(zr, {
		title: "No data yet",
		body: "Cells fill in as activity is recorded."
	}) : (0, x.jsxs)("div", {
		className: "space-y-3",
		children: [(0, x.jsx)("div", { children: (0, x.jsxs)("table", {
			className: "w-full table-fixed border-separate border-spacing-1 text-xs",
			children: [
				(0, x.jsxs)("caption", {
					className: "sr-only",
					children: [m, i ? `, ${i}` : ""]
				}),
				(0, x.jsx)("thead", { children: (0, x.jsxs)("tr", { children: [(0, x.jsx)("th", {
					scope: "col",
					className: "w-[30%] max-w-40",
					children: (0, x.jsx)("span", {
						className: "sr-only",
						children: "Row"
					})
				}), t.map((e) => (0, x.jsx)("th", {
					scope: "col",
					className: "wb-num truncate font-mono font-normal text-muted-foreground",
					children: e.label
				}, e.id))] }) }),
				(0, x.jsx)("tbody", { children: e.map((e) => (0, x.jsxs)("tr", { children: [(0, x.jsx)("th", {
					scope: "row",
					className: "truncate pr-2 text-left font-normal",
					children: e.label
				}), t.map((t) => {
					let a = n(e.id, t.id), o = m6(a, r), s = o >= Math.ceil(r.length * .6);
					return (0, x.jsx)("td", {
						className: V("h-6 rounded text-center font-mono tabular-nums", o < 0 && "border border-dashed"),
						style: o < 0 ? void 0 : { background: h6(o, r.length) },
						children: f ? (0, x.jsx)("span", {
							className: V("wb-num", s ? "font-semibold text-primary-foreground" : "text-foreground"),
							children: a ?? "–"
						}) : (0, x.jsx)("span", {
							className: "sr-only",
							children: a == null ? "no data" : `${a}${i ? ` ${i}` : ""}`
						})
					}, t.id);
				})] }, e.id)) })
			]
		}) }), (0, x.jsx)("ul", {
			className: "flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground",
			"aria-label": "Legend",
			children: r.map((e, t) => (0, x.jsxs)("li", {
				className: "flex items-center gap-1.5",
				children: [(0, x.jsx)("span", {
					className: "size-3 rounded-sm border border-foreground/10",
					style: { background: h6(t, r.length) },
					"aria-hidden": !0
				}), e.label]
			}, e.label))
		})]
	}), g = !c && !l && e.length > 0 && (0, x.jsx)(va, {
		type: "button",
		variant: "ghost",
		size: "sm",
		className: "wb-press h-auto min-h-8 max-w-[50%] whitespace-normal rounded-full text-right text-muted-foreground",
		"aria-pressed": f,
		onClick: () => {
			G("heatmap.numbers", {
				chart: m,
				on: !f
			}), p(!f);
		},
		children: f ? "Hide the numbers" : "Show the numbers"
	});
	return (0, x.jsxs)("figure", {
		className: V("wb-enter wb-lift min-w-0 rounded-2xl bg-card p-4 md:p-5", s),
		children: [(0, x.jsxs)("figcaption", {
			className: "mb-4 flex items-start justify-between gap-3",
			children: [(0, x.jsxs)("span", {
				className: "min-w-0",
				children: [a && (0, x.jsx)("span", {
					className: "text-balance block font-display text-lg font-semibold tracking-tight",
					children: a
				}), o && (0, x.jsx)("span", {
					className: "mt-0.5 block text-sm text-muted-foreground",
					children: o
				})]
			}), g]
		}), h]
	});
}
// src/views/trends.tsx
function _6({ current: e }) {
	return (0, x.jsx)(gc, {
		label: "Scorecard views",
		value: e,
		options: [[
			"trends",
			"Trends",
			{ view: "trends" }
		], [
			"scorecard",
			"Scorecard",
			{ view: "scorecard" }
		]]
	});
}
function v6() {
	let e = J(), t = e.bundle.measures, [n, r] = (0, v.useState)("all");
	if (!t) return (0, x.jsxs)(fb, {
		title: "Scorecard",
		crumbs: ["skill-hall", "scorecard"],
		children: [(0, x.jsx)(_6, { current: "scorecard" }), (0, x.jsx)(X, { children: mc })]
	});
	let i = [...e.idx.skills.values()].map((e) => ({
		...q.own(t.skills, e.name) || {},
		name: e.name
	})), a = !(t.sources && t.sources.usage_events === 0), o = q.scorecardRows(i, "hurts").length, s = q.scorecardRows(i, n).map((e, t) => ({
		id: e.name,
		name: e.name,
		rank: t,
		runs: e.runs || 0,
		cost: typeof e.cost_usd == "number" ? e.cost_usd : -1,
		version: s3(e.new_version),
		r: e
	}));
	return (0, x.jsxs)(fb, {
		title: "Scorecard",
		crumbs: ["skill-hall", "scorecard"],
		actions: (0, x.jsx)(_b, {}),
		lede: (0, x.jsxs)(x.Fragment, { children: [
			"Use and cost over the last ",
			t.days,
			" days and the latest test results for ",
			q.countOf(i.length, "skill"),
			". A skill that makes answers worse comes first; a value nobody measured shows as -, never as zero. Made ",
			(0, x.jsx)(sc, { iso: t.generated_at }),
			"."
		] }),
		children: [
			(0, x.jsx)(_6, { current: "scorecard" }),
			(0, x.jsx)(hc, {
				name: "scorecard.filter",
				label: "Show",
				value: n,
				onChange: r,
				options: q.SCORE_FILTERS.map(([e, t]) => [e, e === "hurts" ? (0, x.jsxs)(x.Fragment, { children: [
					t,
					" ",
					(0, x.jsx)("span", {
						className: V("font-mono text-[11px]", o && "text-hurts"),
						children: o
					})
				] }) : t])
			}),
			i.length === 0 ? (0, x.jsx)(X, { children: (0, x.jsxs)("span", {
				"data-state": "no-skills",
				children: [
					"No skills in the catalog yet, so nothing to score. ",
					(0, x.jsx)(Y, {
						to: { view: "sources" },
						children: "Add your skills folder"
					}),
					"."
				]
			}) }) : s.length === 0 ? (0, x.jsx)(X, { children: (0, x.jsx)("span", {
				"data-state": "filtered-empty",
				children: n === "hurts" ? "No skill hurts in its latest with/without test." : "Every skill has a with/without test."
			}) }) : (0, x.jsx)(W4, {
				name: "scorecard",
				rows: s,
				columns: [
					{
						key: "name",
						label: "Skill",
						sort: !0,
						render: (e) => (0, x.jsx)("span", {
							className: "block min-w-0 max-w-[16rem] whitespace-normal break-words",
							children: (0, x.jsx)(Y, {
								to: {
									view: "skill",
									name: e.name
								},
								className: "font-semibold hover:underline",
								children: e.name
							})
						})
					},
					{
						key: "rank",
						label: "Does it help",
						sort: !0,
						render: (e) => (0, x.jsxs)("span", {
							className: "flex flex-wrap items-center gap-2",
							children: [(0, x.jsx)(nc, {
								kind: e.r.help.kind,
								word: e.r.help.word
							}), e.r.with_without && (0, x.jsx)("span", {
								className: "hidden font-mono text-[11px] text-muted-foreground lg:inline",
								children: q.helpNumbers(e.r.with_without)
							})]
						})
					},
					{
						key: "runs",
						label: "Runs",
						sort: !0,
						align: "right",
						mono: !0,
						wide: !0,
						render: (e) => a ? String(e.runs) : "-"
					},
					{
						key: "cost",
						label: "Cost",
						sort: !0,
						align: "right",
						mono: !0,
						wide: !0,
						render: (e) => q.moneyText(e.r.cost_usd)
					},
					{
						key: "version",
						label: "Latest new version",
						wide: !0,
						render: (e) => (0, x.jsx)("span", {
							className: "text-xs",
							children: e.version
						})
					}
				],
				filterOn: ["name"],
				onOpen: (t) => e.go({
					view: "skill",
					name: t.name
				})
			})
		]
	});
}
var y6 = {
	hurts: "danger",
	untested: "muted"
}, b6 = () => q.TREND_KINDS.map(([e, t]) => ({
	key: e,
	label: t,
	tone: y6[e]
})), x6 = q.HEAT_STEPS.map(([e, t]) => ({
	from: e,
	label: t
}));
function S6({ head: e, rows: t }) {
	return (0, x.jsxs)("details", {
		className: "mt-3",
		children: [(0, x.jsx)("summary", {
			className: "cursor-pointer text-sm font-medium",
			children: "Show the numbers"
		}), (0, x.jsx)("div", {
			className: "mt-2 overflow-x-auto",
			role: "region",
			tabIndex: 0,
			"aria-label": "The numbers",
			children: (0, x.jsxs)("table", {
				className: "w-full font-mono text-xs",
				children: [(0, x.jsx)("thead", { children: (0, x.jsx)("tr", { children: e.map((e, t) => (0, x.jsx)("th", {
					scope: "col",
					className: V("border-b py-1.5 font-medium text-muted-foreground", t ? "text-right" : "text-left"),
					children: e
				}, t)) }) }), (0, x.jsx)("tbody", { children: t.map((e, t) => (0, x.jsx)("tr", { children: e.map((e, t) => t ? (0, x.jsx)("td", {
					className: "border-b py-1 text-right",
					children: e
				}, t) : (0, x.jsx)("th", {
					scope: "row",
					className: "border-b py-1 text-left font-normal",
					children: e
				}, t)) }, t)) })]
			})
		})]
	});
}
function C6({ t: e, names: t, n }) {
	let r = J(), { rows: i, totals: a } = q.runsByVerdict(e, r.bundle.measures, t, n), o = q.runsBefore(e, t, n), s = a.helps + a.none + a.hurts + a.noverdict, c = a.total ? a.untested / a.total : 0, l = a.hurts ? `${q.countOf(a.hurts, "run")} in ${q.countOf(n, "week")} ${a.hurts === 1 ? "was" : "were"} of a skill that makes answers worse` : a.untested === 0 ? `Every skill run in ${q.countOf(n, "week")} was of a tested skill` : `${Math.round(c * 10)} in 10 skill runs are of skills nobody has tested`, u = o ? Math.round((a.total - o) / o * 100) : null;
	return (0, x.jsxs)("section", {
		className: "space-y-4",
		"data-chart": "runs",
		children: [(0, x.jsx)(u4, { stats: [
			{
				label: `Runs, ${q.countOf(n, "week")}`,
				value: a.total.toLocaleString("en-US"),
				delta: u ?? void 0,
				detail: u === null ? "nothing to compare with" : `${u >= 0 ? "+" : ""}${u}% against the ${q.countOf(n, "week")} before`,
				trend: i.map((e) => e.total)
			},
			{
				label: "Runs of tested skills",
				value: q.pctText(a.total ? s / a.total : null),
				detail: `${q.countOf(s, "run")} of ${a.total}`
			},
			{
				label: "Runs of a skill that hurts",
				value: (0, x.jsx)("span", {
					className: V(a.hurts && "text-hurts"),
					children: a.hurts
				}),
				detail: a.hurts ? "see the win rates below" : "none"
			}
		] }), (0, x.jsxs)("div", {
			id: "t-runs",
			className: "min-w-0",
			children: [(0, x.jsx)(f6, {
				kind: "stacked",
				x: "week",
				xLabel: "Week",
				series: b6(),
				title: l,
				summary: `Runs per week, by what we know about the skill: ${a.helps} help, ${a.none} no detectable effect, ${a.hurts} hurt, ${a.noverdict} no verdict, ${a.untested} not tested.`,
				className: V(a.hurts && "ring-1 ring-hurts/40"),
				data: i.map((t) => ({
					week: q.weekLabel(t.week, e.partial),
					...Object.fromEntries(q.TREND_KINDS.map(([e]) => [e, t[e] || 0]))
				}))
			}), (0, x.jsxs)(X, {
				className: "mt-3",
				children: [
					"Each skill is counted under its latest with/without verdict, for every week. ",
					q.weekLabel(e.partial, e.partial),
					": this week is still under way."
				]
			})]
		})]
	});
}
function w6({ names: e }) {
	let t = J().bundle.measures, n = [...e].map((e) => ({
		name: e,
		ww: (q.own(t.skills, e) || {}).with_without
	})).filter((e) => e.ww).map((e) => ({
		...e,
		help: q.helpState(e.ww)
	})).sort((e, t) => Number(t.help.kind === "hurts") - Number(e.help.kind === "hurts") || (typeof t.ww.win_rate == "number" ? t.ww.win_rate : -1) - (typeof e.ww.win_rate == "number" ? e.ww.win_rate : -1) || e.name.localeCompare(t.name));
	if (n.length === 0) return (0, x.jsx)(dc, {
		eyebrow: "Latest with/without result",
		title: "No skill has been evaluated yet",
		id: "t-win",
		children: (0, x.jsxs)(X, { children: ["A with/without test runs prompts with the skill, without it and with a placebo, judged blind. ", (0, x.jsx)(Y, {
			to: { view: "setup" },
			children: "Set up an evaluation"
		})] })
	});
	let r = n.filter((e) => e.help.kind === "helps").length, i = n.filter((e) => e.help.kind === "hurts").length, a = (e, t, n) => e === 1 ? `one ${t}` : `${e === 0 ? "none" : e} ${n}`, o = r || i ? `${a(r, "skill clearly helps", "skills clearly help")}; ${a(i, "clearly hurts", "clearly hurt")}` : "No evaluated skill has a clear effect yet";
	return (0, x.jsxs)(dc, {
		eyebrow: "Latest with/without result: blind win rate and its 95% interval",
		title: o[0].toUpperCase() + o.slice(1),
		id: "t-win",
		children: [(0, x.jsx)("ul", {
			className: "divide-y",
			"data-chart": "win-rate",
			children: n.map((e) => (0, x.jsxs)("li", {
				className: V("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 py-2.5 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto]", e.help.kind === "hurts" && "text-hurts"),
				children: [
					(0, x.jsx)(Y, {
						to: {
							view: "skill",
							name: e.name,
							tab: "evals"
						},
						className: "truncate font-medium hover:underline",
						children: e.name
					}),
					(0, x.jsx)(lc, {
						interval: e.ww.interval,
						rate: e.ww.win_rate,
						kind: q.verdictKind(e.ww.verdict),
						className: "col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto"
					}),
					(0, x.jsx)(nc, {
						kind: e.help.kind,
						word: e.help.word
					})
				]
			}, e.name))
		}), (0, x.jsx)(X, {
			className: "mt-3",
			children: "Each track runs from 0 to 100%: the bar is the 95% interval, the dot the win rate, the dashed line 50%."
		})]
	});
}
function T6({ t: e, rows: t, n }) {
	let r = t.filter((e) => e.total > 0).slice(0, 12), i = e.weeks.slice(-n), a = new Map(r.map((e) => [e.name, e.runs]));
	return (0, x.jsx)("div", {
		id: "t-heat",
		"data-chart": "heat",
		className: "min-w-0",
		children: (0, x.jsx)(g6, {
			title: "Who keeps coming back",
			summary: `Runs per week for the ${q.countOf(r.length, "skill")} used most.`,
			unit: "runs",
			bins: x6,
			rows: r.map((e) => ({
				id: e.name,
				label: e.name
			})),
			columns: i.map((e, t) => ({
				id: String(t),
				label: n > 12 && t % 2 ? "" : q.weekLabel(e.week, "").replace("W", "")
			})),
			value: (e, t) => (a.get(e) || [])[Number(t)] ?? 0,
			empty: (0, x.jsxs)(X, { children: [
				"No catalogued skill ran in the last ",
				q.countOf(n, "week"),
				"."
			] })
		})
	});
}
function E6({ rows: e }) {
	let t = J(), { rising: n, fading: r } = q.risingFading(e), i = (e) => e.before === 0 ? `new: ${q.countOf(e.recent, "run")}` : e.recent === 0 ? `stopped: ${e.before} → 0` : `${q.changePct(e) > 0 ? "+" : ""}${q.changePct(e)}% (${e.before} → ${e.recent})`, a = (e, n) => (0, x.jsx)("ul", {
		className: "divide-y",
		children: e.map((e) => {
			let r = q.own(t.bundle.measures.skills, e.name), a = q.helpState(r ? r.with_without : null);
			return (0, x.jsxs)("li", {
				className: "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 sm:grid-cols-[minmax(0,1fr)_7rem_8rem_auto]",
				children: [
					(0, x.jsx)(Y, {
						to: {
							view: "skill",
							name: e.name
						},
						className: "truncate font-medium hover:underline",
						children: e.name
					}),
					(0, x.jsx)(c4, {
						data: e.runs.slice(-8),
						className: "hidden h-6 w-full sm:block"
					}),
					(0, x.jsx)("span", {
						className: V("hidden font-mono text-xs sm:block", n ? "text-helps" : "text-muted-foreground"),
						children: i(e)
					}),
					(0, x.jsx)(nc, {
						kind: a.kind,
						word: a.word
					})
				]
			}, e.name);
		})
	});
	return (0, x.jsx)(dc, {
		eyebrow: "Runs in the last 4 weeks against the 4 before",
		title: "Rising and fading",
		id: "t-rise",
		children: n.length === 0 && r.length === 0 ? (0, x.jsx)(X, { children: "No skill's use changed between the two spans, or there is too little to compare." }) : (0, x.jsxs)("div", {
			className: "space-y-4",
			"data-chart": "rising",
			children: [n.length > 0 && (0, x.jsxs)("div", { children: [(0, x.jsx)("h3", {
				className: "sh-mono-label mb-1",
				children: "Rising"
			}), a(n, !0)] }), r.length > 0 && (0, x.jsxs)("div", { children: [(0, x.jsx)("h3", {
				className: "sh-mono-label mb-1",
				children: "Fading"
			}), a(r, !1)] })]
		})
	});
}
function D6({ t: e, names: t, n, picked: r }) {
	let i = e.ends, a = i.ended.slice(-n).reduce((e, t) => e + t, 0);
	if (!a) return (0, x.jsxs)(dc, {
		eyebrow: "How runs ended",
		title: "No run has an end recorded yet",
		id: "t-ends",
		children: [(0, x.jsx)("p", {
			className: "mb-3 text-sm",
			children: "Run time and failed tool calls come from the end hooks. Print the hooks block again and add the Stop, StopFailure, Interrupt, PostToolUseFailure and SessionEnd entries:"
		}), (0, x.jsx)(uc, {
			text: "skill-hall usage install claude-code",
			label: "The command that prints the hooks",
			name: "install-hooks"
		})]
	});
	let o = e.weeks.slice(-n).map((e, t) => {
		let r = i.ended.length - n + t;
		return {
			week: e.week,
			ended: i.ended[r],
			median: i.median_ms[r] || 0,
			failed: i.runs_with_tool_failures[r],
			ok: i.ended[r] - i.runs_with_tool_failures[r],
			interrupted: i.interrupted[r],
			apiError: i.api_error[r]
		};
	}), s = o.reduce((e, t) => e + t.failed, 0), c = Object.entries((e.skill_ends || {})[String(n)] || {}).filter(([e, n]) => t.has(e) && n).map(([e, t]) => ({
		name: e,
		...t
	})).sort((e, t) => t.runs_with_tool_failures - e.runs_with_tool_failures || t.ended - e.ended || e.name.localeCompare(t.name)), l = c.find((e) => e.runs_with_tool_failures > 0);
	return (0, x.jsxs)(dc, {
		eyebrow: `How runs ended: wall time and failed tool calls${r ? ". This card counts every model." : ""}`,
		id: "t-ends",
		title: l ? `${q.countOf(s, "run")} of ${a} hit a failed tool call; ${l.name} the most often` : `No run hit a failed tool call in ${q.countOf(n, "week")}`,
		children: [
			(0, x.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-2",
				"data-chart": "ends",
				children: [(0, x.jsxs)("div", {
					className: "min-w-0",
					children: [
						(0, x.jsx)("h3", {
							className: "sh-mono-label mb-2",
							children: "Median run time per week"
						}),
						(0, x.jsx)(f6, {
							bare: !0,
							kind: "bar",
							x: "week",
							xLabel: "Week",
							height: 180,
							format: (e) => e >= 12e4 ? `${(e / 6e4).toFixed(1).replace(/\.0$/, "")} min` : `${Math.round(e / 1e3)} s`,
							title: "Median run time per week",
							series: [{
								key: "median",
								label: "Median run time"
							}],
							data: o.map((e) => ({
								week: q.weekLabel(e.week, ""),
								median: e.median
							}))
						}),
						(0, x.jsxs)(X, {
							className: "mt-2 text-xs",
							children: [
								"Tallest: ",
								q.durationText(Math.max(...o.map((e) => e.median || 0)) || null),
								"."
							]
						})
					]
				}), (0, x.jsxs)("div", {
					className: "min-w-0",
					children: [(0, x.jsx)("h3", {
						className: "sh-mono-label mb-2",
						children: "Ended runs, and those with a failed tool call"
					}), (0, x.jsx)(f6, {
						bare: !0,
						kind: "stacked",
						x: "week",
						xLabel: "Week",
						height: 180,
						title: "Ended runs per week, with a failed tool call",
						series: [{
							key: "ok",
							label: "no failed tool call",
							tone: "muted"
						}, {
							key: "failed",
							label: "a failed tool call",
							tone: "danger"
						}],
						data: o.map((e) => ({
							week: q.weekLabel(e.week, ""),
							ok: e.ok,
							failed: e.failed
						}))
					})]
				})]
			}),
			c.length > 0 && (0, x.jsx)("ul", {
				className: "mt-5 divide-y",
				children: c.slice(0, 6).map((e) => (0, x.jsxs)("li", {
					className: "grid grid-cols-2 gap-2 py-2 text-sm sm:grid-cols-[minmax(0,1fr)_repeat(4,6.5rem)]",
					children: [
						(0, x.jsx)(Y, {
							to: {
								view: "skill",
								name: e.name
							},
							className: "col-span-2 truncate font-medium hover:underline sm:col-span-1",
							children: e.name
						}),
						(0, x.jsxs)("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: [e.ended, " ended"]
						}),
						(0, x.jsxs)("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: ["median ", q.durationText(e.median_ms)]
						}),
						(0, x.jsxs)("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: ["p90 ", q.durationText(e.p90_ms)]
						}),
						(0, x.jsxs)("span", {
							className: V("font-mono text-xs", e.runs_with_tool_failures ? "text-hurts" : "text-muted-foreground"),
							children: [e.runs_with_tool_failures, " failed"]
						})
					]
				}, e.name))
			}),
			(0, x.jsx)(X, {
				className: "mt-3",
				children: "Wall time counts people's waits too. A failed tool call is counted by tool name only; never its arguments or error text."
			}),
			(0, x.jsx)(S6, {
				head: [
					"Week",
					"Ended",
					"Median time",
					"With a failed tool",
					"Interrupted",
					"API error"
				],
				rows: o.map((t) => [
					q.weekLabel(t.week, e.partial),
					String(t.ended),
					q.durationText(t.median || null),
					String(t.failed),
					String(t.interrupted),
					String(t.apiError)
				])
			})
		]
	});
}
function O6() {
	let e = J(), t = e.bundle.measures;
	if (!t || !t.trends) return (0, x.jsxs)(fb, {
		title: "Trends",
		crumbs: ["skill-hall", "trends"],
		children: [(0, x.jsx)(_6, { current: "trends" }), (0, x.jsx)(X, { children: mc })]
	});
	let n = t.trends, r = Math.min(e.route.weeks || q.TREND_DEFAULT, n.weeks.length), i = e.route.model && q.trendsForModel(n, e.route.model) ? e.route.model : null, a = i ? q.trendsForModel(n, i) : n, o = q.trendNames(e.idx, e.tool), s = q.skillTrendRows(a, o, r), c = (n.models || {}).by_model || {}, l = q.modelGaps(n), u = Object.values(a.runs || {}).some((e) => e.some((e) => e > 0)), d = l.known === 0 ? "No run has a model yet: only Claude Code reports the model, in the cost events skill-hall usage collect receives." : l.unknown > 0 ? `${q.countOf(l.unknown, "run")} of ${l.known + l.unknown} have no model and count only under All models: ${l.tools.map(([t, n]) => `${t === "claude-code" ? "Claude Code without skill-hall usage collect" : q.toolName(e.idx, t)} ${n}`).join(", ")}. Only Claude Code reports the model, in the cost events skill-hall usage collect receives.` : "Every run has a model, taken from the API request in its session nearest its start.";
	return (0, x.jsxs)(fb, {
		title: "Trends",
		crumbs: ["skill-hall", "trends"],
		actions: (0, x.jsx)(_b, {}),
		lede: (0, x.jsxs)(x.Fragment, { children: [
			"Usage from the agent tool's hook, run time and failures from its end hooks, verdicts from with/without tests. Made ",
			(0, x.jsx)(sc, { iso: t.generated_at }),
			"."
		] }),
		children: [
			(0, x.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [(0, x.jsx)(_6, { current: "trends" }), (0, x.jsx)(gc, {
					label: "Time range",
					value: String(r),
					options: q.TREND_RANGES.map(([t, n]) => [
						String(t),
						n,
						{
							view: "trends",
							weeks: t,
							model: e.route.model
						}
					])
				})]
			}),
			(0, x.jsxs)("div", {
				className: "space-y-1.5",
				"data-models": String(Object.keys(c).length),
				children: [
					(0, x.jsx)(gc, {
						label: "Model",
						value: i || "",
						options: [[
							"",
							"All models",
							{
								view: "trends",
								weeks: r
							}
						], ...Object.entries(c).map(([e, t]) => [
							e,
							`${e} (${t.total})`,
							{
								view: "trends",
								weeks: r,
								model: e
							}
						])]
					}),
					(0, x.jsx)(X, {
						className: "text-xs",
						children: (0, x.jsx)("span", {
							"data-note": "model",
							children: d
						})
					}),
					e.route.model && !i && (0, x.jsx)(X, {
						className: "text-xs",
						children: (0, x.jsxs)("span", {
							"data-note": "model-missing",
							children: [
								"No run of ",
								e.route.model,
								" is recorded; showing all models."
							]
						})
					})
				]
			}),
			u ? (0, x.jsxs)(x.Fragment, { children: [
				(0, x.jsx)(C6, {
					t: a,
					names: o,
					n: r
				}),
				(0, x.jsxs)("div", {
					className: "grid gap-6 xl:grid-cols-2",
					children: [(0, x.jsx)(w6, { names: o }), (0, x.jsx)(E6, { rows: s })]
				}),
				(0, x.jsx)(T6, {
					t: a,
					rows: s,
					n: r
				}),
				(0, x.jsx)(D6, {
					t: n,
					names: o,
					n: r,
					picked: i
				})
			] }) : (0, x.jsxs)(x.Fragment, { children: [(0, x.jsx)(dc, {
				title: "No skill runs recorded yet",
				id: "no-runs",
				children: (0, x.jsxs)("div", {
					"data-state": "no-runs",
					className: "space-y-3 text-sm",
					children: [
						(0, x.jsxs)("p", { children: [
							"Trends draws only what skill-hall records on this machine. No run has been recorded in the last ",
							q.countOf(n.weeks.length, "week"),
							"."
						] }),
						(0, x.jsx)("p", { children: "Print the hooks block, add it to Claude Code's settings, then use a skill:" }),
						(0, x.jsx)(uc, {
							text: "skill-hall usage install claude-code",
							label: "The command that prints the hooks",
							name: "install-hooks"
						})
					]
				})
			}), (0, x.jsx)(w6, { names: o })] })
		]
	});
}
// node_modules/@base-ui/react/alert-dialog/root/AlertDialogRoot.mjs
function k6(e) {
	return bh("alert-dialog", e);
}
// src/components/ui/alert-dialog.tsx
function A6({ ...e }) {
	return (0, x.jsx)(k6, {
		"data-slot": "alert-dialog",
		...e
	});
}
function j6({ ...e }) {
	return (0, x.jsx)(rh, {
		"data-slot": "alert-dialog-portal",
		...e
	});
}
function M6({ className: e, ...t }) {
	return (0, x.jsx)(xd, {
		"data-slot": "alert-dialog-overlay",
		className: V("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 isolate z-50", e),
		...t
	});
}
function N6({ className: e, size: t = "default", ...n }) {
	return (0, x.jsxs)(j6, { children: [(0, x.jsx)(M6, {}), (0, x.jsx)(eh, {
		"data-slot": "alert-dialog-content",
		"data-size": t,
		className: V("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 bg-popover text-popover-foreground ring-foreground/10 gap-4 rounded-xl p-4 ring-1 duration-100 data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-sm group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 outline-none", e),
		...n
	})] });
}
function P6({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "alert-dialog-header",
		className: V("grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-4 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]", e),
		...t
	});
}
function F6({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "alert-dialog-footer",
		className: V("bg-muted/50 -mx-4 -mb-4 rounded-b-xl border-t p-4 flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end", e),
		...t
	});
}
function I6({ className: e, ...t }) {
	return (0, x.jsx)(Sh, {
		"data-slot": "alert-dialog-title",
		className: V("text-base font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2 ", e),
		...t
	});
}
function L6({ className: e, ...t }) {
	return (0, x.jsx)(Cd, {
		"data-slot": "alert-dialog-description",
		className: V("text-muted-foreground *:[a]:hover:text-foreground text-sm text-balance md:text-pretty *:[a]:underline *:[a]:underline-offset-3", e),
		...t
	});
}
// src/components/workbench/confirm.tsx
function R6() {
	let [e, t] = (0, v.useState)(null), n = (0, v.useRef)(() => void 0), r = (0, v.useCallback)((e) => new Promise((r) => {
		n.current = r, t(e);
	}), []), i = (r) => {
		e && G(`confirm.${e.name}`, { yes: r }), t(null), n.current(r);
	};
	return [(0, x.jsx)(A6, {
		open: e !== null,
		onOpenChange: (t) => {
			!t && e && i(!1);
		},
		children: (0, x.jsxs)(N6, { children: [(0, x.jsxs)(P6, { children: [(0, x.jsx)(I6, { children: e?.title }), e?.body && (0, x.jsx)(L6, { children: e.body })] }), (0, x.jsxs)(F6, { children: [(0, x.jsx)(va, {
			variant: "outline",
			onClick: () => i(!1),
			children: e?.no ?? "Cancel"
		}), (0, x.jsx)(va, {
			variant: e?.danger ? "destructive" : "default",
			onClick: () => i(!0),
			children: e?.yes ?? "Continue"
		})] })] })
	}), r];
}
// src/views/improve.tsx
var z6 = {
	accepted: [
		"accepted",
		"helps",
		"An evaluation accepted exactly this candidate against the version it was made from."
	],
	"not-accepted": [
		"not accepted",
		"hurts",
		"The newest evaluation of this candidate did not accept it."
	],
	"not-evaluated": [
		"not evaluated",
		"untested",
		"No evaluation has judged this candidate yet."
	]
};
function B6(e) {
	return e.startsWith("~/") ? `~/${q.shellWord(e.slice(2))}` : q.shellWord(e);
}
function V6(e) {
	let t = [
		"skill-hall",
		"improve",
		"propose",
		"SKILL_DIR",
		"--proposer",
		e.name
	];
	return e.name === "file" && t.push("--candidate", "PATH"), e.name === "command" && t.push("--command", "'PROGRAM ARGS'"), t.map((e, t) => t < 3 || e.startsWith("'") || e === e.toUpperCase() ? e : q.shellWord(e)).join(" ");
}
async function H6(e) {
	for (let t = 0; e && Number.isInteger(e.id) && t < 240; t += 1) {
		let t = await F(e.id).catch(() => null);
		if (!t || ie(t)) break;
		await new Promise((e) => {
			setTimeout(() => e(null), 500);
		});
	}
}
function U6({ imp: e, p: t }) {
	let n = J(), [r, i, a] = z6[t.status] || z6["not-evaluated"], o = `${e.state || "~/.local/state/skill-hall"}/improve/${t.id}/candidate/${t.skill}/SKILL.md`, s = B6(o.replace(/\/SKILL\.md$/, "")), c = t.targets || [], [l, u] = R6(), [d, f] = (0, v.useState)(""), [p, m] = (0, v.useState)(!1), h = Array.isArray((n.bundle.commands || {}).evaluate) && n.bundle.commands.evaluate.length ? n.bundle.commands.evaluate : ["skill-hall", "COMMAND"], g = async () => {
		if (await u({
			name: "improve.apply",
			title: `Apply this candidate to ${t.skill}?`,
			danger: !0,
			yes: "Apply",
			body: `Copies the candidate over ${c[0]}. The version there now is replaced.`
		})) {
			m(!0), f("Working...");
			try {
				let e = await re(t.id);
				G("improve.applied", { proposal: t.id }), f(`Applied to ${e.folder}${e.note ? ` (${e.note})` : ""}; reading the skills again...`), await H6(e.job), window.location.reload();
			} catch (e) {
				f(e.message), m(!1);
			}
		}
	};
	return (0, x.jsxs)("li", {
		"data-proposal": t.id,
		"data-status": t.status,
		className: "space-y-3 py-5 first:pt-0 last:pb-0",
		children: [
			(0, x.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					(0, x.jsx)(Y, {
						to: {
							view: "skill",
							name: t.skill
						},
						className: "font-semibold hover:underline",
						children: t.skill
					}),
					(0, x.jsx)(nc, {
						kind: i,
						word: r
					}),
					(0, x.jsxs)("span", {
						className: "font-mono text-[11px] text-muted-foreground",
						children: [
							"by ",
							t.proposer.name || "an unknown proposer",
							t.generated_at ? (0, x.jsxs)(x.Fragment, { children: [", ", (0, x.jsx)(sc, { iso: t.generated_at })] }) : null
						]
					}),
					t.claimed && (0, x.jsx)(oc, { children: "proposer claimed a result (not a verdict)" })
				]
			}),
			(0, x.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					a,
					" ",
					t.judged && (0, x.jsx)(Y, {
						to: {
							view: "result",
							name: t.skill,
							id: t.judged.id
						},
						children: "See the result"
					})
				]
			}),
			t.status === "not-evaluated" && (0, x.jsx)(uc, {
				name: "evaluate-candidate",
				label: `Evaluate ${t.skill}`,
				text: [
					...h,
					"SPEC",
					"--skill",
					q.shellWord(t.skill),
					"--candidate",
					B6(o)
				].join(" ")
			}),
			t.status === "accepted" && c.length === 0 && (0, x.jsx)(X, { children: (0, x.jsx)("span", {
				"data-apply": "none",
				children: "No copy of the skill is still the version this was made from, so there is nothing to apply it to: propose again from the version in use."
			}) }),
			t.status === "accepted" && c.length > 0 && (0, x.jsxs)("div", {
				className: "space-y-2",
				children: [c.length === 1 && n.bundle.signin === !0 && (0, x.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					"data-apply": t.id,
					children: [(0, x.jsxs)("button", {
						type: "button",
						disabled: p,
						onClick: g,
						className: "inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50",
						children: [(0, x.jsx)(tn, {
							className: "size-4",
							"aria-hidden": !0
						}), " Apply"]
					}), (0, x.jsx)("span", {
						role: "status",
						"aria-live": "polite",
						className: "text-sm text-muted-foreground",
						children: d
					})]
				}), c.map((e) => (0, x.jsx)(uc, {
					name: "apply",
					label: `Apply ${t.skill}`,
					text: `skill-hall improve apply ${s} ${B6(e)}`
				}, e))]
			}),
			l
		]
	});
}
function W6() {
	let e = J(), t = e.bundle.improve;
	if (!t) return (0, x.jsxs)(fb, {
		title: "Improve",
		crumbs: ["skill-hall", "improve"],
		children: [(0, x.jsx)(E3, { current: "improve" }), (0, x.jsx)(X, { children: "This page was made without the proposals (a published site leaves them out). Run skill-hall ui on this machine to see it." })]
	});
	let n = t.proposals.filter((t) => {
		let n = e.idx.skills.get(t.skill);
		return !e.tool || !n || (n.agent_tools || []).includes(e.tool);
	}), r = t.proposals.filter((e) => e.status === "accepted").length;
	return (0, x.jsxs)(fb, {
		title: "Improve",
		crumbs: ["skill-hall", "improve"],
		actions: (0, x.jsx)(D3, { candidate: !0 }),
		lede: (0, x.jsxs)(x.Fragment, { children: [
			"Tools propose new versions of skills; only an evaluation accepts one. ",
			q.countOf(t.proposals_total, "proposal"),
			" kept, ",
			r,
			" accepted."
		] }),
		children: [(0, x.jsx)(E3, { current: "improve" }), (0, x.jsxs)("div", {
			className: "grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]",
			children: [(0, x.jsxs)(dc, {
				title: "Proposals",
				id: "i-proposals",
				children: [n.length ? (0, x.jsx)("ul", {
					className: "divide-y",
					children: n.map((e) => (0, x.jsx)(U6, {
						imp: t,
						p: e
					}, e.id))
				}) : (0, x.jsx)("div", {
					"data-state": "no-proposals",
					children: (0, x.jsx)(zr, {
						icon: (0, x.jsx)(tn, { className: "size-5" }),
						title: t.proposals.length ? "None for this agent tool" : "No proposal yet",
						body: t.proposals.length ? "No proposal is for a skill this agent tool loads." : "Run a proposer on a skill's folder; its candidate shows here with the gate's verdict."
					})
				}), t.proposals_total > t.proposals.length && (0, x.jsxs)(X, {
					className: "mt-3",
					children: [
						"The newest ",
						t.proposals.length,
						" of ",
						t.proposals_total,
						" are shown."
					]
				})]
			}), (0, x.jsxs)(dc, {
				title: "Proposers",
				id: "i-proposers",
				eyebrow: "each proposes; none decides",
				children: [
					(0, x.jsx)(X, { children: "Each gets a scratch copy of the skill folder without its evals, and nothing else of yours. What it hands back is checked and kept; its own verdict is recorded and decides nothing." }),
					t.proposers_error && (0, x.jsxs)("p", {
						"data-note": "proposers-error",
						className: "mt-3 rounded-xl bg-caution-bg p-3 text-sm text-caution",
						children: ["proposers.yaml was not read: ", t.proposers_error]
					}),
					(0, x.jsx)("ul", {
						className: "mt-4 space-y-5",
						children: t.proposers.map((e) => (0, x.jsxs)("li", {
							"data-proposer": e.name,
							className: "space-y-2",
							children: [
								(0, x.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [(0, x.jsx)("strong", { children: e.name }), (0, x.jsx)(oc, { children: e.builtin ? "built in" : "yours" })]
								}),
								(0, x.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: e.about
								}),
								(0, x.jsx)(uc, {
									name: "propose",
									label: `Propose with ${e.name}`,
									text: V6(e)
								})
							]
						}, e.name))
					}),
					(0, x.jsx)(X, {
						className: "mt-4 text-xs",
						children: "Add your own loop under proposers: in proposers.yaml beside the configuration file. It runs with SKILL_HALL_SKILL_DIR (the copy to edit) and SKILL_HALL_OUT (a folder for a new SKILL.md)."
					})
				]
			})]
		})]
	});
}
// src/views/settings.tsx
var G6 = {
	"claude-code": "Claude Code",
	codex: "Codex",
	pi: "Pi",
	zed: "Zed",
	opencode: "OpenCode",
	antigravity: "Antigravity",
	copilot: "GitHub Copilot"
}, K6 = {
	flat: "flat: <name>/SKILL.md",
	tiers: "tiers: <tier>/<name>/SKILL.md"
};
function q6({ summary: e, text: t }) {
	return (0, x.jsxs)("details", {
		className: "mt-2",
		children: [(0, x.jsx)("summary", {
			className: "cursor-pointer text-xs font-medium text-primary",
			onClick: () => G("settings.change.open", { summary: e }),
			children: e
		}), (0, x.jsx)("div", {
			className: "mt-2",
			children: (0, x.jsx)(uc, {
				text: t,
				label: e,
				name: "config-change"
			})
		})]
	});
}
function J6({ title: e, text: t, help: n }) {
	return (0, x.jsxs)("div", {
		className: "space-y-2 border-t pt-4",
		children: [
			(0, x.jsx)("h3", {
				className: "sh-mono-label",
				children: e
			}),
			n && (0, x.jsx)(X, {
				className: "text-xs",
				children: n
			}),
			(0, x.jsx)(uc, {
				text: t,
				label: e,
				name: "config"
			})
		]
	});
}
function Y6({ children: e, data: t }) {
	return (0, x.jsx)("li", {
		className: "rounded-xl bg-muted/40 p-4",
		...Object.fromEntries(Object.entries(t || {}).map(([e, t]) => [`data-${e}`, t])),
		children: e
	});
}
function X6(e) {
	if (!e) return "not in a git repository";
	let t = e.dirty === !0 ? "uncommitted changes" : e.dirty === !1 ? "no uncommitted changes" : "status unknown";
	return e.head ? `commit ${e.head.slice(0, 12)}, ${t}` : `no commits, ${t}`;
}
function Z6({ s: e }) {
	let t = J().idx.catalog.sources;
	return (0, x.jsxs)(x.Fragment, { children: [
		(0, x.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: [(0, x.jsx)(X, { children: "The skills folders you maintain, in order of precedence: where two hold a skill of the same name, the copy in the earlier one is the reference." }), (0, x.jsx)(C4, {})]
		}),
		e.sources.length === 0 ? (0, x.jsx)(X, { children: (0, x.jsx)("span", {
			"data-state": "no-sources",
			children: "The file lists no source; only the agent tools' folders are read."
		}) }) : (0, x.jsx)("ol", {
			"aria-label": "Sources",
			className: "space-y-2",
			children: e.sources.map((n, r) => {
				let i = t.find((e) => e.index === r + 1) || null;
				return (0, x.jsxs)(Y6, {
					data: { source: String(r + 1) },
					children: [
						(0, x.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								(0, x.jsxs)("span", {
									className: "font-mono text-xs text-muted-foreground",
									children: [r + 1, "."]
								}),
								(0, x.jsx)("code", {
									className: "sh-code",
									children: n.path
								}),
								i && i.exists === !1 && (0, x.jsx)(oc, {
									className: "bg-hurts-bg text-hurts",
									children: "not found"
								})
							]
						}),
						(0, x.jsxs)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [
								"Layout ",
								K6[n.layout] || n.layout,
								i ? ` · ${q.countOf(i.skills || 0, "skill")} · ${X6(i.git)}` : ""
							]
						}),
						(0, x.jsx)(q6, {
							summary: `Remove source ${r + 1}: copy the change`,
							text: q.sourcesYaml(e.sources, r)
						})
					]
				}, r);
			})
		}),
		(0, x.jsx)(J6, {
			title: "In the file",
			text: q.sourcesYaml(e.sources)
		}),
		(0, x.jsx)(J6, {
			title: "Or add one in the file",
			text: q.sourcesYaml([...e.sources, {
				path: "~/your/skills",
				layout: "flat"
			}]),
			help: "Replace the last line with your folder; layout: tiers for <tier>/<name>/SKILL.md."
		})
	] });
}
function Q6({ s: e }) {
	return (0, x.jsxs)(x.Fragment, { children: [
		(0, x.jsx)(X, { children: "Patterns left out of every copy's content hash, on top of git's own ignore rules. A pattern ending in / is a folder name at any depth." }),
		e.ignore.length === 0 ? (0, x.jsx)(X, { children: (0, x.jsx)("span", {
			"data-state": "no-ignore",
			children: "The file adds no pattern."
		}) }) : (0, x.jsx)("ul", {
			"aria-label": "Ignore patterns",
			className: "space-y-2",
			children: e.ignore.map((t, n) => (0, x.jsxs)(Y6, { children: [(0, x.jsx)("code", {
				className: "sh-code",
				children: t
			}), (0, x.jsx)(q6, {
				summary: `Remove ${t}: copy the change`,
				text: q.ignoreYaml(e.ignore, n)
			})] }, t))
		}),
		(0, x.jsx)(J6, {
			title: "In the file",
			text: q.ignoreYaml(e.ignore)
		}),
		(0, x.jsx)(J6, {
			title: "Add a pattern",
			text: q.ignoreYaml([...e.ignore, "*.tmp"]),
			help: "Replace the last line with your pattern."
		})
	] });
}
function $6({ s: e }) {
	return (0, x.jsxs)(x.Fragment, { children: [
		(0, x.jsx)(X, { children: "Copies meant to differ from the reference, registered by location with the reason." }),
		e.known_forks.length === 0 ? (0, x.jsx)(X, { children: (0, x.jsx)("span", {
			"data-state": "no-forks",
			children: "The file registers no fork."
		}) }) : (0, x.jsx)("ul", {
			"aria-label": "Known forks",
			className: "space-y-2",
			children: e.known_forks.map((t, n) => (0, x.jsxs)(Y6, { children: [
				(0, x.jsx)("code", {
					className: "sh-code",
					children: t.path
				}),
				(0, x.jsx)("p", {
					className: "mt-1 text-sm",
					children: t.reason
				}),
				(0, x.jsx)(q6, {
					summary: "Remove this fork: copy the change",
					text: q.forksYaml(e.known_forks, n)
				})
			] }, t.path))
		}),
		(0, x.jsx)(J6, {
			title: "In the file",
			text: q.forksYaml(e.known_forks)
		}),
		(0, x.jsx)(J6, {
			title: "Register a fork",
			text: q.forksYaml([...e.known_forks, {
				path: "~/path/to/the/copy",
				reason: "why it differs"
			}]),
			help: "Replace the last entry with the copy's folder and why it is meant to differ."
		})
	] });
}
function eb({ s: e }) {
	let t = J();
	return (0, x.jsxs)(x.Fragment, { children: [(0, x.jsx)(X, { children: "Each agent tool is read at its documented folders unless the file turns it off or replaces its folders." }), (0, x.jsx)("ul", {
		"aria-label": "Agent tools",
		className: "space-y-2",
		children: Object.keys(e.agents).map((n) => {
			let r = e.agents[n], i = t.idx.tools.get(n);
			return (0, x.jsxs)(Y6, {
				data: { agent: n },
				children: [
					(0, x.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [(0, x.jsx)("strong", { children: i ? i.name : G6[n] || q.toolName(t.idx, n) }), (0, x.jsx)(oc, {
							className: r.enabled ? "bg-helps-bg text-helps" : "",
							children: r.enabled ? "on" : "off"
						})]
					}),
					(0, x.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: r.enabled ? Array.isArray(r.folders) ? `Folders from the file: ${r.folders.join(", ") || "none"}` : i ? `Documented folders: ${q.countOf(i.folders.length, "folder")}` : "Documented folders" : "Not read: the file turns it off."
					}),
					r.listed && (0, x.jsx)("pre", {
						tabIndex: 0,
						className: "sh-pre mt-2",
						"aria-label": `${n} in the file`,
						children: q.agentYaml(n, r)
					}),
					(0, x.jsx)(q6, {
						summary: `${r.enabled ? "Turn it off" : "Turn it on"}: copy the change`,
						text: q.agentYaml(n, {
							...r,
							enabled: !r.enabled
						})
					})
				]
			}, n);
		})
	})] });
}
function tb() {
	let [e, t] = (0, v.useState)(void 0), [n, r] = (0, v.useState)(""), [i, a] = R6(), o = (0, v.useCallback)(() => {
		te().then(t, () => t(null));
	}, []);
	(0, v.useEffect)(o, [o]);
	let s = async (e) => {
		if (await a({
			name: "machine.revoke",
			danger: !0,
			yes: "Revoke",
			title: `Revoke the key of ${e.name}?`,
			body: `Its next push is refused; a new key needs skill-hall hub keys add ${e.name}.`
		})) try {
			await ne(e.name), G("machine.revoked", { name: e.name }), r(`Revoked ${e.name}.`), o();
		} catch (e) {
			r(e.message);
		}
	};
	return (0, x.jsxs)("div", {
		className: "space-y-2 border-t pt-4",
		"data-machines": e === void 0 ? "loading" : e === null ? "unknown" : String(e.length),
		children: [
			(0, x.jsx)("h3", {
				className: "sh-mono-label",
				children: "Machines that send usage here"
			}),
			(0, x.jsx)(X, {
				className: "text-xs",
				children: "On a hub, each machine pushes its usage with a key of its own. Revoking a key is the one change this page makes here."
			}),
			e === void 0 ? (0, x.jsx)(X, { children: "Reading the machines..." }) : e === null ? (0, x.jsx)(X, { children: "The machines could not be read." }) : e.length === 0 ? (0, x.jsx)(X, { children: "No machine sends its usage here: this skill-hall ui is not a hub, or no machine has a key yet (skill-hall hub keys add NAME)." }) : (0, x.jsx)("ul", {
				className: "divide-y rounded-xl bg-muted/40",
				children: e.map((e) => (0, x.jsxs)("li", {
					"data-machine": e.name,
					className: "flex flex-wrap items-center gap-3 px-4 py-3",
					children: [
						(0, x.jsx)("strong", { children: e.name }),
						(0, x.jsxs)("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: [
								q.countOf(e.events || 0, "event"),
								" · last push ",
								e.last_push || "never"
							]
						}),
						(0, x.jsx)("button", {
							type: "button",
							onClick: () => s(e),
							className: "ml-auto h-8 rounded-full bg-hurts-bg px-3 text-xs font-semibold text-hurts hover:ring-1 hover:ring-hurts/40",
							children: "Revoke"
						})
					]
				}, e.name))
			}),
			(0, x.jsx)("p", {
				role: "status",
				"aria-live": "polite",
				className: "text-sm",
				children: n
			}),
			i
		]
	});
}
function nb({ s: e }) {
	let t = J(), n = e.ui || {}, r = n.password_set === !0 ? "on" : n.password_set === !1 ? "off" : "-";
	return (0, x.jsxs)(x.Fragment, { children: [
		(0, x.jsx)(X, { children: "Where skill-hall ui listens. Any address but 127.0.0.1 asks for the page password." }),
		(0, x.jsx)("div", {
			"data-access": "facts",
			children: (0, x.jsx)(fc, { rows: [
				["Address in the file", n.host ? (0, x.jsx)("code", {
					className: "sh-code",
					children: String(n.host)
				}) : "not set (127.0.0.1)"],
				["Port in the file", n.port ? String(n.port) : "not set (8765)"],
				["Served now at", n.served_host ? (0, x.jsx)("code", {
					className: "sh-code",
					children: `${n.served_host}:${n.served_port}`
				}) : "-"],
				["Page password", (0, x.jsx)("span", {
					"data-password": r,
					children: r === "on" ? "on (kept as a hash beside the file)" : r
				})]
			] })
		}),
		(0, x.jsx)(J6, {
			title: "In the file",
			text: q.uiYaml(n)
		}),
		(0, x.jsxs)("div", {
			className: "space-y-3 border-t pt-4",
			children: [(0, x.jsx)("h3", {
				className: "sh-mono-label",
				children: "Commands"
			}), [
				["Listen on every address", q.configCommand("ui.host", "0.0.0.0")],
				["Back to this machine only", q.configCommand("ui.host", null)],
				["Another port", q.configCommand("ui.port", n.port || 8765)],
				[r === "on" ? "Change or remove the page password" : "Choose a page password", r === "on" ? "skill-hall ui password set\nskill-hall ui password clear" : "skill-hall ui password set"]
			].map(([e, t]) => (0, x.jsxs)("div", {
				className: "space-y-1",
				children: [(0, x.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e
				}), (0, x.jsx)(uc, {
					text: t,
					label: e,
					name: "config-command"
				})]
			}, e))]
		}),
		t.bundle.signin === !0 && (0, x.jsx)(tb, {})
	] });
}
function rb({ s: e }) {
	let t = e.usage || {}, n = t.in_use || q.USAGE_WINDOWS[0];
	return (0, x.jsxs)(x.Fragment, { children: [
		(0, x.jsx)(X, { children: "How many days of use the Overview, each skill's measures and skill-hall scorecard count. A short window calls a skill you use once a season unused; a long one keeps counting a skill nobody runs any more." }),
		(0, x.jsx)("div", {
			"data-usage": "facts",
			children: (0, x.jsx)(fc, { rows: [["Usage window", (0, x.jsxs)("span", {
				"data-window": String(n),
				children: [q.countOf(n, "day"), t.window_days ? " (from the file)" : " (the default)"]
			})]] })
		}),
		(0, x.jsx)("div", {
			role: "group",
			"aria-label": "Usage window",
			className: "inline-flex flex-wrap gap-1 rounded-full bg-muted p-1",
			children: q.USAGE_WINDOWS.map((e) => (0, x.jsxs)("span", {
				"aria-current": e === n ? "true" : void 0,
				className: V("rounded-full px-3 py-1 text-sm text-muted-foreground", e === n && "bg-card font-medium text-foreground shadow-sm"),
				children: [e, " days"]
			}, e))
		}),
		(0, x.jsxs)("div", {
			className: "space-y-3 border-t pt-4",
			children: [
				(0, x.jsx)("h3", {
					className: "sh-mono-label",
					children: "Change it"
				}),
				q.USAGE_WINDOWS.filter((e) => e !== n).map((e) => (0, x.jsxs)("div", {
					className: "space-y-1",
					children: [(0, x.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [e, " days"]
					}), (0, x.jsx)(uc, {
						text: q.configCommand("usage.window_days", e),
						label: `${e} days`,
						name: "config-command"
					})]
				}, e)),
				t.window_days && (0, x.jsxs)("div", {
					className: "space-y-1",
					children: [(0, x.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Back to the default (30 days)"
					}), (0, x.jsx)(uc, {
						text: q.configCommand("usage.window_days", null),
						label: "Back to the default",
						name: "config-command"
					})]
				})
			]
		}),
		(0, x.jsx)(X, {
			className: "text-xs",
			children: (0, x.jsx)("span", {
				"data-state": "not-in-file",
				children: "The page picks a new window up when skill-hall ui starts again."
			})
		})
	] });
}
function ib() {
	let e = J(), t = e.bundle.settings;
	if (!t) return (0, x.jsx)(fb, {
		title: "Settings",
		crumbs: ["skill-hall", "settings"],
		children: (0, x.jsx)(X, { children: "This page was made without the configuration (a published site leaves it out). Run skill-hall ui on this machine to see it." })
	});
	let n = e.route.section, r = (q.SETTINGS_SECTIONS.find(([e]) => e === n) || q.SETTINGS_SECTIONS[0])[1], i = {
		sources: () => (0, x.jsx)(Z6, { s: t }),
		ignore: () => (0, x.jsx)(Q6, { s: t }),
		forks: () => (0, x.jsx)($6, { s: t }),
		agents: () => (0, x.jsx)(eb, { s: t }),
		access: () => (0, x.jsx)(nb, { s: t }),
		other: () => (0, x.jsx)(rb, { s: t })
	};
	return (0, x.jsxs)(fb, {
		tabTitle: `Settings: ${r}`,
		title: "Settings",
		crumbs: [
			"skill-hall",
			"settings",
			r.toLowerCase()
		],
		lede: (0, x.jsxs)(x.Fragment, { children: [
			"Configuration file: ",
			(0, x.jsx)("code", {
				className: "sh-code",
				"data-config": "path",
				children: t.path
			}),
			t.found ? "" : " (no file yet: every key is optional)"
		] }),
		children: [(0, x.jsxs)("p", {
			role: "note",
			className: "flex items-center gap-2 rounded-xl bg-info-bg px-4 py-3 text-sm text-info",
			children: [(0, x.jsx)(st, {
				className: "size-4 shrink-0",
				"aria-hidden": !0
			}), "Add a source writes the file for you. Every other change shows the line to put in the file; Skill Hall picks it up on the next scan."]
		}), (0, x.jsxs)("div", {
			className: "grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]",
			children: [(0, x.jsx)("nav", {
				"aria-label": "Settings sections",
				className: "flex flex-wrap gap-1 lg:flex-col",
				children: q.SETTINGS_SECTIONS.map(([e, t]) => (0, x.jsx)("a", {
					href: $s({
						view: "settings",
						section: e
					}),
					"aria-current": e === n ? "page" : void 0,
					onClick: () => G("settings.section", { key: e }),
					className: V("whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground", e === n && "bg-card text-foreground shadow-sm"),
					children: t
				}, e))
			}), (0, x.jsx)(dc, {
				title: r,
				id: "settings-section",
				children: (0, x.jsx)("div", {
					className: "space-y-4",
					"data-section": n,
					children: (i[n] || i.sources)()
				})
			})]
		})]
	});
}
// src/views/catalog.tsx
var ab = {
	children: "in its own folders",
	grandchildren: "two levels down",
	nested: "at any depth"
};
function ob({ tool: e }) {
	let t = J().idx.catalog.findings.filter((t) => t.kind === "DUPLICATE" && t.agent_tool === e.id);
	return (0, x.jsx)(dc, {
		id: `tool-${e.id}`,
		title: (0, x.jsxs)("span", {
			className: "flex items-center gap-2",
			children: [(0, x.jsx)(qt, {
				className: "size-4 text-muted-foreground",
				"aria-hidden": !0
			}), e.name]
		}),
		tone: t.length ? "hurts" : void 0,
		children: (0, x.jsxs)("div", {
			"data-tool": e.id,
			className: "space-y-5",
			children: [
				(0, x.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-3",
					children: [
						(0, x.jsx)(l4, { stat: {
							label: "Skills listed",
							value: (0, x.jsx)("span", {
								"data-count": "loads",
								children: e.loads
							})
						} }),
						(0, x.jsx)(l4, { stat: {
							label: "Listing text",
							value: (0, x.jsxs)("span", {
								className: "text-3xl",
								children: ["~", e.listing_tokens_estimate]
							}),
							detail: "tokens for names and descriptions"
						} }),
						(0, x.jsx)(l4, { stat: {
							label: "Duplicates",
							value: (0, x.jsx)("span", {
								"data-count": "tool-duplicates",
								className: V(t.length && "text-hurts"),
								children: t.length
							})
						} })
					]
				}),
				(0, x.jsx)(fc, { rows: [["Two skills of one name", e.duplicate_rule]] }),
				t.length > 0 && (0, x.jsx)("ul", {
					className: "space-y-1.5",
					children: t.map((e) => (0, x.jsxs)("li", {
						className: "flex flex-wrap items-center gap-2 text-sm",
						children: [
							(0, x.jsx)(ac, { kind: "DUPLICATE" }),
							(0, x.jsx)(Y, {
								to: {
									view: "skill",
									name: e.name
								},
								children: e.name
							}),
							(0, x.jsxs)("span", {
								className: "text-muted-foreground",
								children: ["listed as ", (e.listed_as || []).join(", ")]
							})
						]
					}, e.name))
				}),
				(0, x.jsxs)("details", { children: [(0, x.jsxs)("summary", {
					className: "cursor-pointer text-sm font-semibold",
					children: [
						"Folders read (",
						e.folders.length,
						")"
					]
				}), (0, x.jsx)("ul", {
					className: "mt-3 divide-y",
					children: e.folders.map((e) => (0, x.jsxs)("li", {
						className: "flex flex-wrap items-center gap-2 py-2.5",
						children: [
							(0, x.jsx)("code", {
								className: V("sh-code", !e.exists && "opacity-60"),
								children: e.path
							}),
							(0, x.jsx)(oc, { children: e.plugin ? `${a3[e.role] || e.role} ${e.plugin}` : a3[e.role] || e.role }),
							(0, x.jsx)(oc, { children: ab[e.depth] || e.depth }),
							(0, x.jsxs)(oc, { children: ["shown as ", e.prefix ? `${e.prefix}:name` : "name"] }),
							(0, x.jsx)(oc, {
								className: e.exists ? "bg-helps-bg text-helps" : "",
								children: e.exists ? "on this machine" : "not here"
							})
						]
					}, e.path))
				})] }),
				(0, x.jsxs)("div", {
					className: "grid gap-4 md:grid-cols-2",
					children: [(0, x.jsxs)("div", { children: [(0, x.jsx)("h3", {
						className: "sh-mono-label mb-1",
						children: "Not read from disk"
					}), (0, x.jsx)("ul", {
						className: "list-disc space-y-1 pl-5 text-sm",
						children: e.not_read.map((e) => (0, x.jsx)("li", { children: e }, e))
					})] }), e.notes.length > 0 && (0, x.jsxs)("div", { children: [(0, x.jsx)("h3", {
						className: "sh-mono-label mb-1",
						children: "Notes"
					}), (0, x.jsx)("ul", {
						className: "list-disc space-y-1 pl-5 text-sm",
						children: e.notes.map((e) => (0, x.jsx)("li", { children: e }, e))
					})] })]
				}),
				(0, x.jsxs)("details", { children: [(0, x.jsxs)("summary", {
					className: "cursor-pointer text-sm font-semibold",
					children: [
						"Pages followed (",
						e.docs.length,
						")"
					]
				}), (0, x.jsx)("ul", {
					className: "mt-2 space-y-2 text-sm",
					children: e.docs.map((e) => (0, x.jsxs)("li", { children: [
						(0, x.jsx)("code", {
							className: "sh-code",
							children: e.url
						}),
						" ",
						(0, x.jsxs)("span", {
							className: "text-muted-foreground",
							children: [
								"(read ",
								e.checked,
								"): ",
								e.says
							]
						})
					] }, e.url))
				})] })
			]
		})
	});
}
function sb() {
	let e = J(), t = e.tool ? [e.idx.tools.get(e.tool)].filter(Boolean) : e.idx.catalog.agent_tools;
	return (0, x.jsx)(fb, {
		title: "Agent tools",
		crumbs: ["skill-hall", "agent tools"],
		actions: (0, x.jsx)(_b, {}),
		lede: "What each agent tool loads from the folders it reads on this machine, and what this version cannot read.",
		children: (0, x.jsx)("div", {
			"data-shown": e.tool || "all",
			className: "space-y-6",
			children: t.map((e) => (0, x.jsx)(ob, { tool: e }, e.id))
		})
	});
}
function cb() {
	let e = J(), t = e.tool ? q.toolName(e.idx, e.tool) : "", n = (t) => {
		let n = new Set();
		for (let r of e.idx.catalog.instances) r.sources.some((e) => e.source === t && e.in_layout) && q.loadedBy(r, e.tool) && n.add(r.name);
		return n.size;
	}, r = e.idx.catalog.sources, i = r.map((e) => ({
		id: String(e.index),
		index: e.index,
		path: e.path,
		layout: `${e.kind}, ${e.layout}`,
		skills: e.skills,
		loaded: n(e.index),
		s: e
	})), a = [
		{
			key: "index",
			label: "#",
			sort: !0,
			mono: !0
		},
		{
			key: "path",
			label: "Folder",
			sort: !0,
			render: (e) => (0, x.jsxs)("div", {
				className: "min-w-0 space-y-1 whitespace-normal",
				children: [(0, x.jsxs)("span", {
					className: "flex flex-wrap items-center gap-2",
					children: [(0, x.jsx)("code", {
						className: "sh-code",
						children: e.path
					}), !e.s.exists && (0, x.jsxs)(x.Fragment, { children: [(0, x.jsx)(ac, { kind: "UNREADABLE" }), (0, x.jsx)("span", {
						className: "text-xs",
						children: "not found"
					})] })]
				}), (0, x.jsx)("span", {
					className: "block font-mono text-[11px] text-muted-foreground",
					children: e.s.git ? `${e.s.git.root} · ${e.s.git.head ? `commit ${e.s.git.head.slice(0, 12)}` : "no commits"}${e.s.git.dirty === !0 ? ", uncommitted changes" : ""}` : "not in a git repository"
				})]
			})
		},
		{
			key: "layout",
			label: "Layout",
			wide: !0
		},
		{
			key: "skills",
			label: "Skills",
			sort: !0,
			align: "right",
			mono: !0
		},
		...e.tool ? [{
			key: "loaded",
			label: `Loaded by ${t}`,
			sort: !0,
			align: "right",
			mono: !0
		}] : []
	], o = e.bundle.settings;
	return (0, x.jsxs)(fb, {
		title: "Sources",
		crumbs: ["skill-hall", "sources"],
		actions: (0, x.jsxs)(x.Fragment, { children: [(0, x.jsx)(C4, { variant: "outline" }), (0, x.jsx)(_b, {})] }),
		lede: r.length ? "The skills folders named in the configuration, in order of precedence: the first one holds the reference copy." : "The configuration names no source; only the agent tools' folders were read.",
		children: [
			(0, x.jsxs)(X, { children: [
				"Configuration: ",
				(0, x.jsx)("code", {
					className: "sh-code",
					children: e.idx.catalog.config.path
				}),
				e.idx.catalog.config.found ? "" : " (not found)"
			] }),
			r.length > 0 ? (0, x.jsx)(W4, {
				name: "sources",
				title: "Sources",
				rows: i,
				columns: a,
				filterOn: ["path", "layout"]
			}) : (0, x.jsxs)("div", {
				className: "sh-card p-10 text-center",
				children: [
					(0, x.jsx)(pt, {
						className: "mx-auto size-6 text-muted-foreground",
						"aria-hidden": !0
					}),
					(0, x.jsx)("p", {
						className: "mt-2 font-display font-bold",
						children: "No source configured"
					}),
					(0, x.jsx)("div", {
						className: "mt-4",
						children: (0, x.jsx)(C4, {})
					})
				]
			}),
			o && (0, x.jsx)(dc, {
				title: "What the file says",
				id: "file-says",
				actions: (0, x.jsx)(Y, {
					to: {
						view: "settings",
						section: "sources"
					},
					className: "text-sm font-medium text-primary hover:underline",
					children: "Settings: Sources"
				}),
				children: (0, x.jsx)(uc, {
					text: q.sourcesYaml(o.sources),
					label: "The sources in the file",
					name: "file-sources"
				})
			})
		]
	});
}
// src/app/frame.tsx
var lb = {
	overview: "overview",
	skills: "skills",
	skill: "skills",
	diff: "skills",
	evals: "evals",
	result: "evals",
	setup: "evals",
	scorecard: "trends",
	trends: "trends",
	improve: "improve",
	snags: "snags",
	tools: "tools",
	sources: "sources",
	settings: "settings"
}, ub = [
	[
		"overview",
		"Overview",
		ht
	],
	[
		"skills",
		"Skills",
		Ne
	],
	[
		"evals",
		"Evals",
		lt
	],
	[
		"trends",
		"Trends",
		Fe
	]
], db = {
	overview: () => (0, x.jsx)(L4, {}),
	skills: () => (0, x.jsx)(q4, {}),
	skill: () => (0, x.jsx)(x3, {}),
	diff: () => (0, x.jsx)(w3, {}),
	evals: () => (0, x.jsx)(k3, {}),
	result: () => (0, x.jsx)(H3, {}),
	setup: () => (0, x.jsx)(K3, {}),
	scorecard: () => (0, x.jsx)(v6, {}),
	trends: () => (0, x.jsx)(O6, {}),
	improve: () => (0, x.jsx)(W6, {}),
	snags: () => (0, x.jsx)(r3, {}),
	tools: () => (0, x.jsx)(sb, {}),
	sources: () => (0, x.jsx)(cb, {}),
	settings: () => (0, x.jsx)(ib, {})
};
function fb({ title: e, crumbs: t, actions: n, lede: r, children: i, tabTitle: a }) {
	let o = a ?? (typeof e == "string" ? e : "skill-hall");
	return (0, v.useEffect)(() => {
		document.title = `${o} - skill-hall`;
	}, [o]), (0, x.jsxs)(x.Fragment, { children: [(0, x.jsxs)("div", {
		id: "view-head",
		tabIndex: -1,
		className: "min-w-0 outline-none",
		children: [(0, x.jsx)(c_, {
			crumbs: t,
			title: e,
			actions: n
		}), r && (0, x.jsx)("p", {
			className: "max-w-3xl text-[15px] text-muted-foreground",
			"data-lede": "",
			children: r
		})]
	}), i] });
}
function pb() {
	return (0, x.jsx)(fb, {
		title: "No such page",
		crumbs: ["skill-hall"],
		children: (0, x.jsx)("p", { children: (0, x.jsx)(Y, {
			to: { view: "overview" },
			children: "Go to the overview"
		}) })
	});
}
function mb(e) {
	let [t, n] = (0, v.useState)({
		line: "checking...",
		signedIn: !1
	});
	return (0, v.useEffect)(() => {
		if (e.signin !== !0) {
			n({
				line: "none: a static copy of the page",
				signedIn: !1
			});
			return;
		}
		let t = !0;
		return N().then((e) => {
			if (!t) return;
			let r = e.password_set ? e.signed_in ? "on; this browser is signed in" : "on; not needed from this machine's own browser" : "off: only this machine's own browser can open the page";
			n({
				line: r,
				signedIn: e.signed_in === !0
			});
		}, () => t && n({
			line: "unknown",
			signedIn: !1
		})), () => {
			t = !1;
		};
	}, [e]), t;
}
function hb() {
	let { catalog: e, bundle: t } = J(), n = q.exposedOverHttp(window.location), r = mb(t), i = n ? Ut : Vt;
	return (0, x.jsxs)(i4, { children: [(0, x.jsxs)(a4, {
		id: "trust",
		"data-trust": "line",
		onClick: () => G("trust.open"),
		className: V("inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", n ? "bg-caution-bg text-caution ring-caution/30" : "bg-muted text-muted-foreground ring-transparent hover:text-foreground"),
		children: [(0, x.jsx)(i, {
			className: "size-3.5",
			"aria-hidden": !0
		}), " Local, read-only"]
	}), (0, x.jsxs)(o4, {
		align: "start",
		side: "top",
		className: "w-[min(22rem,calc(100vw-2rem))] gap-3 p-4",
		children: [
			(0, x.jsx)("p", {
				className: "font-display text-base font-bold",
				children: "Local, read-only"
			}),
			(0, x.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Runs on this machine; nothing is uploaded. The page reads files and asks this machine's server for the few changes it offers, each named on its button."
			}),
			n && (0, x.jsx)("p", {
				"data-exposed": "http",
				className: "rounded-lg bg-caution-bg p-3 text-sm text-caution",
				children: "This page is served over plain HTTP on a network address: the page and its password cross the network unencrypted. Put HTTPS in front of it, or serve it on 127.0.0.1 only."
			}),
			(0, x.jsx)(fc, { rows: [
				["Scanned", `${q.relativeTime(e.generated_at) || "-"} (${q.formatTime(e.generated_at)})`],
				["Address", (0, x.jsx)("code", {
					className: "sh-code",
					children: window.location.host || "a file on this machine"
				})],
				["Page password", (0, x.jsx)("span", {
					"data-password": "line",
					children: r.line
				})]
			] }),
			(0, x.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Rescan: restart skill-hall ui."
			}),
			(0, x.jsx)(uc, {
				text: "skill-hall ui",
				label: "The command that rescans",
				name: "rescan"
			}),
			r.signedIn && (0, x.jsx)("button", {
				type: "button",
				className: "self-start text-sm font-medium text-primary hover:underline",
				onClick: () => {
					G("signin.signout"), ee().finally(() => window.location.reload());
				},
				children: "Sign out"
			})
		]
	})] });
}
function gb() {
	let { catalog: e } = J(), t = e.summary, n = t.skills === 0 ? "none" : t.check === "pass" ? "pass" : "fail";
	return (0, x.jsxs)("div", {
		className: "space-y-3",
		children: [(0, x.jsxs)("div", {
			className: "flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground",
			children: [(0, x.jsxs)("span", {
				"data-scanned": "",
				title: q.formatTime(e.generated_at),
				children: ["Scanned ", q.relativeTime(e.generated_at) || q.formatTime(e.generated_at)]
			}), n === "fail" ? (0, x.jsx)("span", {
				"data-check": "fail",
				children: (0, x.jsx)(Y, {
					to: {
						view: "overview",
						at: "attention"
					},
					className: "rounded-full bg-hurts-bg px-2 py-0.5 font-semibold text-hurts hover:underline",
					label: "Open Needs attention",
					children: q.checkWord(t)
				})
			}) : (0, x.jsx)("span", {
				"data-check": n,
				className: V("rounded-full px-2 py-0.5 font-semibold", n === "pass" ? "bg-helps-bg text-helps" : "bg-muted"),
				children: q.checkWord(t)
			})]
		}), (0, x.jsxs)("div", {
			className: "flex items-center justify-between gap-2",
			children: [(0, x.jsx)(hb, {}), (0, x.jsx)(a_, {})]
		})]
	});
}
function _b() {
	let { catalog: e, idx: t, bundle: n, tool: r, setTool: i } = J(), a = e.summary.skills, o = [{
		value: "",
		label: "All agent tools",
		description: `${a} ${a === 1 ? "skill" : "skills"}`
	}, ...e.agent_tools.map((e) => ({
		value: e.id,
		label: e.name,
		description: q.toolSubline(t, e.id, n.measures || null)
	}))];
	return (0, x.jsx)(s4, {
		name: "agent-tool",
		label: (0, x.jsx)("span", { children: "Agent tool " }),
		variant: "chip",
		options: o,
		value: r,
		onChange: i,
		className: "max-w-full"
	});
}
function vb({ section: e }) {
	let { setOpenMobile: t, toggleSidebar: n } = jg(), { route: r } = J();
	(0, v.useEffect)(() => t(!1), [r, t]);
	let i = !ub.some(([t]) => t === e);
	return (0, x.jsxs)("nav", {
		id: "tabbar",
		"aria-label": "Sections",
		className: "fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden",
		children: [ub.map(([t, n, r]) => (0, x.jsxs)("a", {
			href: $s({ view: t }),
			"aria-current": e === t ? "page" : void 0,
			onClick: () => G("tab.open", { view: t }),
			className: V("flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground", e === t && "text-primary"),
			children: [(0, x.jsx)(r, {
				className: "size-5",
				"aria-hidden": !0
			}), n]
		}, t)), (0, x.jsxs)("button", {
			type: "button",
			"data-current": i ? "true" : void 0,
			onClick: () => {
				G("tab.menu"), n();
			},
			className: V("flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground", i && "text-primary"),
			children: [(0, x.jsx)(Ct, {
				className: "size-5",
				"aria-hidden": !0
			}), "More"]
		})]
	});
}
function yb({ section: e }) {
	let { route: t } = J(), n = (0, v.useRef)(!0), r = db[t.view] || pb, i = `${t.view}|${t.name ?? ""}|${t.id ?? ""}|${t.section ?? ""}`;
	return (0, v.useEffect)(() => {
		if (t.at === "attention") {
			let e = document.getElementById("attention");
			e?.scrollIntoView({ block: "start" }), e?.focus({ preventScroll: !0 });
		} else n.current ? n.current = !1 : (window.scrollTo(0, 0), document.getElementById("view-head")?.focus({ preventScroll: !0 }));
	}, [i, t.at]), (0, x.jsxs)("div", {
		className: "space-y-6 pb-20 md:pb-0",
		"data-view": t.view,
		"data-section": e,
		children: [(0, x.jsx)(r, { route: t }), (0, x.jsx)(vb, { section: e })]
	});
}
function bb() {
	let { catalog: e, idx: t, tool: n, bundle: r, route: i, go: a } = J(), o = lb[i.view] || "", s = q.hurtingSkills(t, n, r.measures).length, c = s + q.findingsFor(t, n).length, l = q.counts(t, n).skills, u = q.snagList(r.measures).length, d = [{
		label: "Measure",
		items: [
			{
				id: "overview",
				label: "Overview",
				icon: ht,
				count: c || void 0
			},
			{
				id: "skills",
				label: "Skills",
				icon: Ne,
				count: l
			},
			{
				id: "evals",
				label: "Evals",
				icon: lt,
				count: s || void 0
			},
			{
				id: "trends",
				label: "Trends",
				icon: Fe
			},
			{
				id: "improve",
				label: "Improve",
				icon: Gt
			},
			{
				id: "snags",
				label: "Snags",
				icon: Tt,
				count: u || void 0
			}
		]
	}, {
		label: "Catalog",
		items: [
			{
				id: "tools",
				label: "Agent tools",
				icon: qt,
				count: e.agent_tools.length
			},
			{
				id: "sources",
				label: "Sources",
				icon: pt,
				count: e.sources.length || void 0
			},
			{
				id: "settings",
				label: "Settings",
				icon: tt
			}
		]
	}];
	return (0, x.jsx)(s_, {
		brand: "skill-hall",
		status: `${e.summary.skills} skills · ${e.agent_tools.length} agent tools`,
		groups: d,
		active: o,
		onNavigate: (e) => a({ view: e }),
		actions: (0, x.jsxs)("a", {
			href: $s({ view: "setup" }),
			onClick: () => G("evaluation.new", { from: "sidebar" }),
			className: "wb-glow inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
			children: [(0, x.jsx)(Ft, {
				className: "size-4",
				"aria-hidden": !0
			}), " New evaluation"]
		}),
		footer: (0, x.jsx)(gb, {}),
		children: (0, x.jsx)(yb, { section: o })
	});
}
// src/main.tsx
var xb = "skill-hall.agent-tool";
function Sb(e) {
	try {
		return window.localStorage.getItem(e) || "";
	} catch {
		return "";
	}
}
function Cb(e, t) {
	try {
		t ? window.localStorage.setItem(e, t) : window.localStorage.removeItem(e);
	} catch {}
}
function wb() {
	let e = "";
	try {
		e = window.localStorage.getItem("wb-theme") || "";
	} catch {
		e = "";
	}
	let t = e ? e === "dark" : window.matchMedia?.("(prefers-color-scheme: dark)").matches;
	document.documentElement.classList.toggle("dark", !!t);
}
function Tb() {
	let [e, t] = (0, v.useState)(() => q.parseRoute(window.location.hash));
	return (0, v.useEffect)(() => {
		let e = () => t(q.parseRoute(window.location.hash));
		return window.addEventListener("hashchange", e), window.addEventListener("popstate", e), () => {
			window.removeEventListener("hashchange", e), window.removeEventListener("popstate", e);
		};
	}, []), [e, (0, v.useCallback)((e, n = "push") => {
		let r = $s(e);
		n === "replace" ? window.history.replaceState(null, "", r) : window.history.pushState(null, "", r), t(q.parseRoute(r));
	}, [])];
}
function Eb({ error: e }) {
	return (0, x.jsxs)("main", {
		id: "main",
		className: "mx-auto max-w-xl px-6 py-24",
		children: [
			(0, x.jsx)("p", {
				className: "sh-mono-label",
				children: "skill-hall"
			}),
			(0, x.jsx)("h1", {
				tabIndex: -1,
				className: "mt-2 font-display text-3xl font-bold tracking-tight",
				children: "The catalog could not be loaded"
			}),
			(0, x.jsx)("p", {
				role: "alert",
				className: "mt-4 rounded-xl bg-hurts-bg p-4 text-sm text-hurts",
				children: e
			}),
			(0, x.jsx)("p", {
				className: "mt-4 text-sm text-muted-foreground",
				children: "Open this page through skill-hall ui or a web server: a browser does not let a page opened from a file read the files beside it."
			})
		]
	});
}
function Db() {
	return (0, x.jsx)("main", {
		id: "main",
		className: "grid min-h-svh place-items-center",
		"aria-busy": "true",
		children: (0, x.jsxs)("p", {
			role: "status",
			className: "font-mono text-sm text-muted-foreground",
			children: [(0, x.jsx)("span", { className: "wb-live mr-3 inline-block size-2 rounded-full bg-primary" }), "Loading the catalog..."]
		})
	});
}
function Ob() {
	let [e, t] = (0, v.useState)(null), [n, r] = (0, v.useState)(null), [i, a] = (0, v.useState)(""), [o, s] = Tb();
	(0, v.useEffect)(() => {
		Promise.all([j(), M()]).then(([e, n]) => {
			let r = q.indexCatalog(e), i = Sb(xb);
			a(r.tools.has(i) ? i : ""), t({
				catalog: e,
				bundle: n,
				idx: r
			}), G("page.load", {
				skills: e.summary.skills,
				tools: e.agent_tools.length,
				measures: !!n.measures
			});
		}, (e) => r(e.message));
	}, []);
	let c = (0, v.useCallback)((e) => {
		a(e), Cb(xb, e);
	}, []), l = (0, v.useMemo)(() => e ? {
		...e,
		tool: i,
		route: o,
		setTool: c,
		go: s
	} : null, [
		e,
		i,
		o,
		c,
		s
	]);
	return n ? (0, x.jsx)(Eb, { error: n }) : l ? (0, x.jsx)(Qs.Provider, {
		value: l,
		children: (0, x.jsx)(bb, {})
	}) : (0, x.jsx)(Db, {});
}
wb(), (0, C.createRoot)(document.getElementById("root")).render((0, x.jsx)(v.StrictMode, { children: (0, x.jsx)(S, {
	disableStyleElements: !0,
	children: (0, x.jsx)(Ob, {})
}) }));

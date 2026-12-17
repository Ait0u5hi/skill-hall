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
	function z(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + Zt(t)) : e.value !== "" + Zt(t) && (e.value = "" + Zt(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : on(e, Zt(n)) : o === "number" && e.value == t ? on(e, Zt(e.value)) : on(e, Zt(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + Zt(s) : e.removeAttribute("name");
	}
	function an(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				en(e);
				return;
			}
			n = n == null ? "" : "" + Zt(n), t = t == null ? n : "" + Zt(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r ??= i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), en(e);
	}
	function on(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function sn(e, t, n, r) {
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
	function cn(e, t, n) {
		t != null && (t = "" + Zt(t), t !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + Zt(n);
	}
	function ln(e, t, n, r) {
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
	function un(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var dn = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function fn(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || dn.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function pn(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", Kt = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (fn(e, a, r), Kt = !0);
		} else for (var o in t) t.hasOwnProperty(o) && fn(e, o, t[o]);
	}
	function mn(e) {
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
	var hn = new Map([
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
	]), gn = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function _n(e) {
		return gn.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function vn() {}
	var yn = null;
	function bn(e) {
		return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var xn = null, Sn = null;
	function Cn(e) {
		var t = Nt(e);
		if (t && (e = t.stateNode)) {
			var n = e[Ct] || null;
			switch (e = t.stateNode, t.type) {
				case "input":
					if (z(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + rn("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[Ct] || null;
								if (!a) throw Error(i(90));
								z(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) r = n[t], r.form === e.form && tn(r);
					}
					break;
				case "textarea":
					cn(e, n.value, n.defaultValue);
					break;
				case "select": t = n.value, t != null && sn(e, !!n.multiple, t, !1);
			}
		}
	}
	var wn = !1;
	function Tn(e, t, n) {
		if (wn) return e(t, n);
		wn = !0;
		try {
			return e(t);
		} finally {
			if (wn = !1, (xn !== null || Sn !== null) && (Id(), xn && (t = xn, e = Sn, Sn = xn = null, Cn(t), e))) for (t = 0; t < e.length; t++) Cn(e[t]);
		}
	}
	function En(e, t) {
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
	var Dn = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, On = !1;
	if (Dn) try {
		var kn = {};
		Object.defineProperty(kn, "passive", { get: function() {
			On = !0;
		} }), window.addEventListener("test", kn, kn), window.removeEventListener("test", kn, kn);
	} catch {
		On = !1;
	}
	var An = null, jn = null, Mn = null;
	function Nn() {
		if (Mn) return Mn;
		var e, t = jn, n = t.length, r, i = "value" in An ? An.value : An.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return Mn = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function Pn(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function Fn() {
		return !0;
	}
	function In() {
		return !1;
	}
	function Ln(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? Fn : In, this.isPropagationStopped = In, this;
		}
		return D(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = Fn);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = Fn);
			},
			persist: function() {},
			isPersistent: Fn
		}), t;
	}
	var Rn = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, zn = Ln(Rn), Bn = D({}, Rn, {
		view: 0,
		detail: 0
	}), Vn = Ln(Bn), Hn, Un, Wn, Gn = D({}, Bn, {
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
		getModifierState: nr,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== Wn && (Wn && e.type === "mousemove" ? (Hn = e.screenX - Wn.screenX, Un = e.screenY - Wn.screenY) : Un = Hn = 0, Wn = e), Hn);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : Un;
		}
	}), Kn = Ln(Gn), qn = Ln(D({}, Gn, { dataTransfer: 0 })), Jn = Ln(D({}, Bn, { relatedTarget: 0 })), Yn = Ln(D({}, Rn, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), Xn = Ln(D({}, Rn, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), Zn = Ln(D({}, Rn, { data: 0 })), Qn = {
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
	}, $n = {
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
	}, er = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function tr(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = er[e]) ? !!t[e] : !1;
	}
	function nr() {
		return tr;
	}
	var rr = Ln(D({}, Bn, {
		key: function(e) {
			if (e.key) {
				var t = Qn[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = Pn(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? $n[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: nr,
		charCode: function(e) {
			return e.type === "keypress" ? Pn(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? Pn(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), ir = Ln(D({}, Gn, {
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
	})), ar = Ln(D({}, Rn, { submitter: 0 })), or = Ln(D({}, Bn, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: nr
	})), sr = Ln(D({}, Rn, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), cr = Ln(D({}, Gn, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), lr = Ln(D({}, Rn, {
		newState: 0,
		oldState: 0,
		source: 0
	})), ur = [
		9,
		13,
		27,
		32
	], B = Dn && "CompositionEvent" in window, dr = null;
	Dn && "documentMode" in document && (dr = document.documentMode);
	var fr = Dn && "TextEvent" in window && !dr, pr = Dn && (!B || dr && 8 < dr && 11 >= dr), mr = " ", hr = !1;
	function gr(e, t) {
		switch (e) {
			case "keyup": return ur.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function _r(e) {
		return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
	}
	var vr = !1;
	function V(e, t) {
		switch (e) {
			case "compositionend": return _r(t);
			case "keypress": return t.which === 32 ? (hr = !0, mr) : null;
			case "textInput": return e = t.data, e === mr && hr ? null : e;
			default: return null;
		}
	}
	function yr(e, t) {
		if (vr) return e === "compositionend" || !B && gr(e, t) ? (e = Nn(), Mn = jn = An = null, vr = !1, e) : null;
		switch (e) {
			case "paste": return null;
			case "keypress":
				if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
					if (t.char && 1 < t.char.length) return t.char;
					if (t.which) return String.fromCharCode(t.which);
				}
				return null;
			case "compositionend": return pr && t.locale !== "ko" ? null : t.data;
			default: return null;
		}
	}
	var br = {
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
	function xr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!br[e.type] : t === "textarea";
	}
	function Sr(e, t, n, r) {
		xn ? Sn ? Sn.push(r) : Sn = [r] : xn = r, t = qf(t, "onChange"), 0 < t.length && (n = new zn("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var Cr = null, wr = null;
	function Tr(e) {
		zf(e, 0);
	}
	function Er(e) {
		if (tn(Pt(e))) return e;
	}
	function Dr(e, t) {
		if (e === "change") return t;
	}
	var Or = !1;
	if (Dn) {
		var kr;
		if (Dn) {
			var Ar = "oninput" in document;
			if (!Ar) {
				var jr = document.createElement("div");
				jr.setAttribute("oninput", "return;"), Ar = typeof jr.oninput == "function";
			}
			kr = Ar;
		} else kr = !1;
		Or = kr && (!document.documentMode || 9 < document.documentMode);
	}
	function Mr() {
		Cr && (Cr.detachEvent("onpropertychange", Nr), wr = Cr = null);
	}
	function Nr(e) {
		if (e.propertyName === "value" && Er(wr)) {
			var t = [];
			Sr(t, wr, e, bn(e)), Tn(Tr, t);
		}
	}
	function Pr(e, t, n) {
		e === "focusin" ? (Mr(), Cr = t, wr = n, Cr.attachEvent("onpropertychange", Nr)) : e === "focusout" && Mr();
	}
	function Fr(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return Er(wr);
	}
	function Ir(e, t) {
		if (e === "click") return Er(t);
	}
	function Lr(e, t) {
		if (e === "input" || e === "change") return Er(t);
	}
	function Rr(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}
	var H = typeof Object.is == "function" ? Object.is : Rr;
	function zr(e, t) {
		if (H(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!Fe.call(t, i) || !H(e[i], t[i])) return !1;
		}
		return !0;
	}
	function Br(e) {
		if (e ||= typeof document < "u" ? document : void 0, e === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function Vr(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function Hr(e, t) {
		var n = Vr(e);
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
			n = Vr(n);
		}
	}
	function Ur(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Ur(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function Wr(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = Br(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = Br(e.document);
		}
		return t;
	}
	function Gr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var Kr = Dn && "documentMode" in document && 11 >= document.documentMode, qr = null, Jr = null, Yr = null, Xr = !1;
	function Zr(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		Xr || qr == null || qr !== Br(r) || (r = qr, "selectionStart" in r && Gr(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), Yr && zr(Yr, r) || (Yr = r, r = qf(Jr, "onSelect"), 0 < r.length && (t = new zn("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = qr)));
	}
	function Qr(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var $r = {
		animationend: Qr("Animation", "AnimationEnd"),
		animationiteration: Qr("Animation", "AnimationIteration"),
		animationstart: Qr("Animation", "AnimationStart"),
		transitionrun: Qr("Transition", "TransitionRun"),
		transitionstart: Qr("Transition", "TransitionStart"),
		transitioncancel: Qr("Transition", "TransitionCancel"),
		transitionend: Qr("Transition", "TransitionEnd")
	}, ei = {}, ti = {};
	Dn && (ti = document.createElement("div").style, "AnimationEvent" in window || (delete $r.animationend.animation, delete $r.animationiteration.animation, delete $r.animationstart.animation), "TransitionEvent" in window || delete $r.transitionend.transition);
	function ni(e) {
		if (ei[e]) return ei[e];
		if (!$r[e]) return e;
		var t = $r[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in ti) return ei[e] = t[n];
		return e;
	}
	var ri = ni("animationend"), ii = ni("animationiteration"), ai = ni("animationstart"), oi = ni("transitionrun"), si = ni("transitionstart"), ci = ni("transitioncancel"), li = ni("transitionend"), ui = new Map(), di = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	di.push("scrollEnd");
	function fi(e, t) {
		ui.set(e, t), Bt(t, [e]);
	}
	var pi = 0;
	function mi(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = vd.identifierPrefix;
		var n = pi++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function hi(e) {
		if (e == null || typeof e == "string") return e;
		var t = null, n = Td;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = e[n[r]];
			if (i != null) {
				if (i === "none") return "none";
				t = t == null ? i : t + (" " + i);
			}
		}
		return t ?? e.default;
	}
	function gi(e, t) {
		return e = hi(e), t = hi(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var _i = typeof reportError == "function" ? reportError : function(e) {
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
	}, vi = [], yi = 0, bi = 0;
	function xi() {
		for (var e = yi, t = bi = yi = 0; t < e;) {
			var n = vi[t];
			vi[t++] = null;
			var r = vi[t];
			vi[t++] = null;
			var i = vi[t];
			vi[t++] = null;
			var a = vi[t];
			if (vi[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && Ti(n, i, a);
		}
	}
	function Si(e, t, n, r) {
		vi[yi++] = e, vi[yi++] = t, vi[yi++] = n, vi[yi++] = r, bi |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r);
	}
	function Ci(e, t, n, r) {
		return Si(e, t, n, r), Ei(e);
	}
	function wi(e, t) {
		return Si(e, null, null, t), Ei(e);
	}
	function Ti(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, r = a.alternate, r !== null && (r.childLanes |= n), a.tag === 22 && (e = a.stateNode, e === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - Qe(n), e = a.hiddenUpdates, r = e[i], r === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function Ei(e) {
		if (50 < Ed) throw Ed = 0, Dd = null, Error(i(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var Di = {};
	function Oi(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function ki(e, t, n, r) {
		return new Oi(e, t, n, r);
	}
	function Ai(e) {
		return e = e.prototype, !(!e || !e.isReactComponent);
	}
	function ji(e, t) {
		var n = e.alternate;
		return n === null ? (n = ki(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 0x47f00000, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function Mi(e, t) {
		e.flags &= 0x47f00002;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function Ni(e, t, n, r, a, o) {
		var s = 0;
		if (r = e, typeof r == "function") Ai(r) && (s = 1);
		else if (typeof r == "string") s = qm(e, n, be.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else e: switch (r) {
			case ae: return e = ki(31, n, t, a), e.elementType = ae, e.lanes = o, e;
			case j: return Pi(n.children, a, o, t);
			case M:
				s = 8, a |= 24;
				break;
			case N: return e = ki(12, n, t, a | 2), e.elementType = N, e.lanes = o, e;
			case te: return e = ki(13, n, t, a), e.elementType = te, e.lanes = o, e;
			case ne: return e = ki(19, n, t, a), e.elementType = ne, e.lanes = o, e;
			case oe:
			case ce: return e = a | 32, e = ki(30, n, t, e), e.elementType = ce, e.lanes = o, e.stateNode = {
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
		return t = ki(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function Pi(e, t, n, r) {
		return e = ki(7, e, r, t), e.lanes = n, e;
	}
	function Fi(e, t, n) {
		return e = ki(6, e, null, t), e.lanes = n, e;
	}
	function Ii(e) {
		var t = ki(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function Li(e, t, n) {
		return t = ki(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var Ri = new WeakMap();
	function zi(e, t) {
		if (typeof e == "object" && e) {
			var n = Ri.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: Pe(t)
			}, Ri.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: Pe(t)
		};
	}
	var Bi = [], Vi = 0, Hi = null, Ui = 0, Wi = [], Gi = 0, Ki = null, qi = 1, Ji = "";
	function Yi(e, t) {
		Bi[Vi++] = Ui, Bi[Vi++] = Hi, Hi = e, Ui = t;
	}
	function Xi(e, t, n) {
		Wi[Gi++] = qi, Wi[Gi++] = Ji, Wi[Gi++] = Ki, Ki = e;
		var r = qi;
		e = Ji;
		var i = 32 - Qe(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - Qe(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, qi = 1 << 32 - Qe(t) + i | n << i | r, Ji = a + e;
		} else qi = 1 << a | n << i | r, Ji = e;
	}
	function Zi(e) {
		e.return !== null && (Yi(e, 1), Xi(e, 1, 0));
	}
	function Qi(e) {
		for (; e === Hi;) Hi = Bi[--Vi], Bi[Vi] = null, Ui = Bi[--Vi], Bi[Vi] = null;
		for (; e === Ki;) Ki = Wi[--Gi], Wi[Gi] = null, Ji = Wi[--Gi], Wi[Gi] = null, qi = Wi[--Gi], Wi[Gi] = null;
	}
	function $i(e, t) {
		Wi[Gi++] = qi, Wi[Gi++] = Ji, Wi[Gi++] = Ki, qi = t.id, Ji = t.overflow, Ki = e;
	}
	var ea = null, ta = null, na = !1, ra = null, ia = !1, aa = Error(i(519));
	function oa(e) {
		throw fa(zi(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), aa;
	}
	function sa(e) {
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
				Bf("invalid", t), an(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				Bf("invalid", t);
				break;
			case "textarea": Bf("invalid", t), ln(t, r.value, r.defaultValue, r.children);
		}
		n = r.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || $f(t.textContent, n) ? (r.popover != null && (Bf("beforetoggle", t), Bf("toggle", t)), r.onScroll != null && Bf("scroll", t), r.onScrollEnd != null && Bf("scrollend", t), r.onClick != null && (t.onclick = vn), t = !0) : t = !1, t || oa(e, !0);
	}
	function ca(e) {
		for (ea = e.return; ea;) switch (ea.tag) {
			case 5:
			case 31:
			case 13:
				ia = !1;
				return;
			case 27:
			case 3:
				ia = !0;
				return;
			default: ea = ea.return;
		}
	}
	function la(e) {
		if (e !== ea) return !1;
		if (!na) return ca(e), na = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || pp(e.type, e.memoizedProps)), n = !n), n && ta && oa(e), ca(e), t === 13) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			ta = dm(e);
		} else if (t === 31) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			ta = dm(e);
		} else t === 27 ? (t = ta, Sp(e.type) ? (e = um, um = null, ta = e) : ta = t) : ta = ea ? lm(e.stateNode.nextSibling) : null;
		return !0;
	}
	function ua() {
		ta = ea = null, na = !1;
	}
	function da() {
		var e = ra;
		return e !== null && (ud === null ? ud = e : ud.push.apply(ud, e), ra = null), e;
	}
	function fa(e) {
		ra === null ? ra = [e] : ra.push(e);
	}
	var pa = R(null), ma = null, ha = null;
	function ga(e, t, n) {
		ye(pa, t._currentValue), t._currentValue = n;
	}
	function _a(e) {
		e._currentValue = pa.current, ve(pa);
	}
	function va(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function ya(e, t, n, r) {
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
						o.lanes |= n, c = o.alternate, c !== null && (c.lanes |= n), va(o.return, n, e), r || (s = null);
						break e;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if (s = a.return, s === null) throw Error(i(341));
				s.lanes |= n, o = s.alternate, o !== null && (o.lanes |= n), va(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, s = a.alternate, s !== null && (s.lanes |= n), va(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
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
	function ba(e, t, n, r) {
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
					H(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (a === Ce.current) {
				if (s = a.alternate, s === null) throw Error(i(387));
				s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [sh] : e.push(sh));
			}
			a = a.return;
		}
		return e !== null && ya(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function xa(e) {
		for (e = e.firstContext; e !== null;) {
			if (!H(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function Sa(e) {
		ma = e, ha = null, e = e.dependencies, e !== null && (e.firstContext = null);
	}
	function Ca(e) {
		return Ta(ma, e);
	}
	function wa(e, t) {
		return ma === null && Sa(e), Ta(e, t);
	}
	function Ta(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, ha === null) {
			if (e === null) throw Error(i(308));
			ha = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else ha = ha.next = t;
		return n;
	}
	var Ea = typeof AbortController < "u" ? AbortController : function() {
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
	}, Da = t.unstable_scheduleCallback, Oa = t.unstable_NormalPriority, ka = {
		$$typeof: P,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function Aa() {
		return {
			controller: new Ea(),
			data: new Map(),
			refCount: 0
		};
	}
	function ja(e) {
		e.refCount--, e.refCount === 0 && Da(Oa, function() {
			e.controller.abort();
		});
	}
	function Ma(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Na = null;
	function Pa(e) {
		var t = e.transitionTypes;
		return e.transitionTypes = null, t;
	}
	var Fa = null, Ia = 0, La = 0, Ra = null;
	function za(e, t) {
		if (Fa === null) {
			var n = Fa = [];
			Ia = 0, La = Mf(), Ra = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return Ia++, t.then(Ba, Ba), t;
	}
	function Ba() {
		if (--Ia === 0 && (Na = null, Fa !== null)) {
			Ra !== null && (Ra.status = "fulfilled");
			var e = Fa;
			Fa = null, La = 0, Ra = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function Va(e, t) {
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
	var Ha = L.S;
	L.S = function(e, t) {
		if (pd = Be(), typeof t == "object" && t && typeof t.then == "function" && za(e, t), Na !== null) for (var n = vf; n !== null;) Ma(n, Na), n = n.next;
		if (n = e.types, n !== null) {
			for (var r = vf; r !== null;) Ma(r, n), r = r.next;
			if (La !== 0) {
				r = Na, r === null && (r = Na = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		Ha !== null && Ha(e, t);
	};
	var Ua = R(null);
	function Wa() {
		var e = Ua.current;
		return e === null ? Yu.pooledCache : e;
	}
	function Ga(e, t) {
		t === null ? ye(Ua, Ua.current) : ye(Ua, t.pool);
	}
	function Ka() {
		var e = Wa();
		return e === null ? null : {
			parent: ka._currentValue,
			pool: e
		};
	}
	var qa = Error(i(460)), Ja = Error(i(474)), Ya = Error(i(542)), Xa = { then: function() {} };
	function Za(e) {
		return e = e.status, e === "fulfilled" || e === "rejected";
	}
	function Qa(e, t, n) {
		switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(vn, vn), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, no(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(vn, vn);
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
					case "rejected": throw e = t.reason, no(e), e;
				}
				throw eo = t, qa;
		}
	}
	function $a(e) {
		try {
			return (0, e._init)(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (eo = e, qa) : e;
		}
	}
	var eo = null;
	function to() {
		if (eo === null) throw Error(i(459));
		var e = eo;
		return eo = null, e;
	}
	function no(e) {
		if (e === qa || e === Ya) throw Error(i(483));
	}
	var ro = null, io = 0;
	function ao(e) {
		var t = io;
		return io += 1, ro === null && (ro = []), Qa(ro, e, t);
	}
	function oo(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function so(e, t) {
		throw t.$$typeof === O ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function U(e) {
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
			return e = ji(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate, r === null ? (t.flags |= 0x8000002, n) : (r = r.index, r < n ? (t.flags |= 2, n) : r)) : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 0x8000002), t;
		}
		function c(e, t, n, r) {
			return t === null || t.tag !== 6 ? (t = Fi(n, e.mode, r), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === j ? (e = d(e, t, n.props.children, r, n.key), oo(e, n), e) : t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === ie && $a(i) === t.type) ? (t = a(t, n.props), oo(t, n), t.return = e, t) : (t = Ni(n.type, n.key, n.props, null, e.mode, r), oo(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = Li(n, e.mode, r), t.return = e, t) : (t = a(t, n.children || []), t.return = e, t);
		}
		function d(e, t, n, r, i) {
			return t === null || t.tag !== 7 ? (t = Pi(n, e.mode, r, i), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = Fi("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case k: return n = Ni(t.type, t.key, t.props, null, e.mode, n), oo(n, t), n.return = e, n;
					case A: return t = Li(t, e.mode, n), t.return = e, t;
					case ie: return t = $a(t), f(e, t, n);
				}
				if (pe(t) || I(t)) return t = Pi(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, ao(t), n);
				if (t.$$typeof === P) return f(e, wa(e, t), n);
				so(e, t);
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
					case ie: return n = $a(n), p(e, t, n, r);
				}
				if (pe(n) || I(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, ao(n), r);
				if (n.$$typeof === P) return p(e, t, wa(e, n), r);
				so(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case k: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case A: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case ie: return r = $a(r), m(e, t, n, r, i);
				}
				if (pe(r) || I(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, ao(r), i);
				if (r.$$typeof === P) return m(e, t, n, wa(t, r), i);
				so(t, r);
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
			if (h === s.length) return n(i, d), na && Yi(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) d = f(i, s[h], c), d !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
				return na && Yi(i, h), l;
			}
			for (d = r(d); h < s.length; h++) g = m(d, i, h, s[h], c), g !== null && (e && (_ = g.alternate, _ !== null && d.delete(_.key === null ? h : _.key)), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), na && Yi(i, h), l;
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
			if (v.done) return n(a, h), na && Yi(a, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) v = f(a, v.value, l), v !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
				return na && Yi(a, g), u;
			}
			for (h = r(h); !v.done; g++, v = c.next()) v = m(h, a, g, v.value, l), v !== null && (e && (_ = v.alternate, _ !== null && h.delete(_.key === null ? g : _.key)), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(a, e);
			}), na && Yi(a, g), u;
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
											n(e, r.sibling), c = a(r, o.props.children), oo(c, o), c.return = e, e = c;
											break e;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === ie && $a(l) === r.type) {
										n(e, r.sibling), c = a(r, o.props), oo(c, o), c.return = e, e = c;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							o.type === j ? (c = Pi(o.props.children, e.mode, c, o.key), oo(c, o), c.return = e, e = c) : (c = Ni(o.type, o.key, o.props, null, e.mode, c), oo(c, o), c.return = e, e = c);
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
							c = Li(o, e.mode, c), c.return = e, e = c;
						}
						return s(e);
					case ie: return o = $a(o), _(e, r, o, c);
				}
				if (pe(o)) return h(e, r, o, c);
				if (I(o)) {
					if (l = I(o), typeof l != "function") throw Error(i(150));
					return o = l.call(o), g(e, r, o, c);
				}
				if (typeof o.then == "function") return _(e, r, ao(o), c);
				if (o.$$typeof === P) return _(e, r, wa(e, o), c);
				so(e, o);
			}
			return typeof o == "string" && o !== "" || typeof o == "number" || typeof o == "bigint" ? (o = "" + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = Fi(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				io = 0;
				var i = _(e, t, n, r);
				return ro = null, i;
			} catch (t) {
				if (t === qa || t === Ya) throw t;
				var a = ki(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var co = U(!0), W = U(!1), lo = !1;
	function G(e) {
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
		if (r = r.shared, Z & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = Ei(e), Ti(e, null, n), t;
		}
		return Si(e, r, t, n), Ei(e);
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
			var e = Ra;
			if (e !== null) throw e;
		}
	}
	function vo(e, t, n, r) {
		go = !1;
		var i = e.updateQueue;
		lo = !1;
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
					f !== 0 && f === La && (go = !0), u !== null && (u = u.next = {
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
							case 2: lo = !0;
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
	var K = R(null), Eo = null;
	function Do(e) {
		var t = e.alternate;
		ye(Mo, Mo.current & 1), ye(K, e), Eo === null && (t === null || xo.current !== null || t.memoizedState !== null) && (Eo = e);
	}
	function Oo(e) {
		ye(Mo, Mo.current), ye(K, e), Eo === null && (Eo = e);
	}
	function ko(e) {
		e.tag === 22 ? (ye(Mo, Mo.current), ye(K, e), Eo === null && (Eo = e)) : Ao();
	}
	function Ao() {
		ye(Mo, Mo.current), ye(K, K.current);
	}
	function jo(e) {
		ve(K), Eo === e && (Eo = null), ve(Mo);
	}
	var Mo = R(0);
	function No(e, t) {
		ye(K, K.current), ye(Mo, t);
	}
	function Po(e) {
		ve(Mo), ve(K), Eo === e && (Eo = null);
	}
	function Fo(e) {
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
	var Io = 0, q = null, Lo = null, Ro = null, zo = !1, Bo = !1, Vo = !1, Ho = 0, Uo = 0, Wo = null, Go = 0;
	function Ko() {
		throw Error(i(321));
	}
	function qo(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!H(e[n], t[n])) return !1;
		return !0;
	}
	function Jo(e, t, n, r, i, a) {
		return Io = a, q = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, L.H = e === null || e.memoizedState === null ? lc : uc, Vo = !1, a = n(r, i), Vo = !1, Bo && (a = Xo(t, n, r, i)), Yo(e), a;
	}
	function Yo(e) {
		L.H = cc;
		var t = Lo !== null && Lo.next !== null;
		if (Io = 0, Ro = Lo = q = null, zo = !1, Uo = 0, Wo = null, t) throw Error(i(300));
		e === null || Dc || (e = e.dependencies, e !== null && xa(e) && (Dc = !0));
	}
	function Xo(e, t, n, r) {
		q = e;
		var a = 0;
		do {
			if (Bo && (Wo = null), Uo = 0, Bo = !1, 25 <= a) throw Error(i(301));
			if (a += 1, Ro = Lo = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			L.H = dc, o = t(n, r);
		} while (Bo);
		return o;
	}
	function Zo() {
		var e = L.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? is(t) : t, e = e.useState()[0], (Lo === null ? null : Lo.memoizedState) !== e && (q.flags |= 1024), t;
	}
	function Qo() {
		var e = Ho !== 0;
		return Ho = 0, e;
	}
	function $o(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function es(e) {
		if (zo) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			zo = !1;
		}
		Io = 0, Ro = Lo = q = null, Bo = !1, Uo = Ho = 0, Wo = null;
	}
	function ts() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return Ro === null ? q.memoizedState = Ro = e : Ro = Ro.next = e, Ro;
	}
	function ns() {
		if (Lo === null) {
			var e = q.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = Lo.next;
		var t = Ro === null ? q.memoizedState : Ro.next;
		if (t !== null) Ro = t, Lo = e;
		else {
			if (e === null) throw q.alternate === null ? Error(i(467)) : Error(i(310));
			Lo = e, e = {
				memoizedState: Lo.memoizedState,
				baseState: Lo.baseState,
				baseQueue: Lo.baseQueue,
				queue: Lo.queue,
				next: null
			}, Ro === null ? q.memoizedState = Ro = e : Ro = Ro.next = e;
		}
		return Ro;
	}
	function rs() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function is(e) {
		var t = Uo;
		return Uo += 1, Wo === null && (Wo = []), e = Qa(Wo, e, t), t = q, (Ro === null ? t.memoizedState : Ro.next) === null && (t = t.alternate, L.H = t === null || t.memoizedState === null ? lc : uc), e;
	}
	function as(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return is(e);
			if (e.$$typeof === le) return;
			if (e.$$typeof === P) return Ca(e);
		}
		throw Error(i(438, String(e)));
	}
	function os(e) {
		var t = null, n = q.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = q.alternate;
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
		}, n === null && (n = rs(), q.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = se;
		return t.index++, n;
	}
	function ss(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function cs(e) {
		return ls(ns(), Lo, e);
	}
	function ls(e, t, n) {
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
				if (f === u.lane ? (Io & f) === f : (Q & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === La && (d = !0);
					else if ((Io & p) === p) {
						u = u.next, p === La && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, q.lanes |= p, id |= p;
					f = u.action, Vo && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, q.lanes |= f, id |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !H(o, e.memoizedState) && (Dc = !0, d && (n = Ra, n !== null))) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function us(e) {
		var t = ns(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			H(o, t.memoizedState) || (Dc = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function ds(e, t, n) {
		var r = q, a = ns(), o = na;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !H((Lo || a).memoizedState, n);
		if (s && (a.memoizedState = n, Dc = !0), a = a.queue, Is(ms.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || Ro !== null && !!(Ro.memoizedState.tag & 1), js(e ? 9 : 8, { destroy: void 0 }, ps.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, Yu === null) throw Error(i(349));
			o || Io & 127 || fs(r, t, n);
		}
		return n;
	}
	function fs(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, t = q.updateQueue, t === null ? (t = rs(), q.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
	}
	function ps(e, t, n, r) {
		t.value = n, t.getSnapshot = r, hs(t) && gs(e);
	}
	function ms(e, t, n) {
		return n(function() {
			hs(t) && gs(e);
		});
	}
	function hs(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !H(e, n);
		} catch {
			return !0;
		}
	}
	function gs(e) {
		var t = wi(e, 2);
		t !== null && jd(t, e, 2);
	}
	function _s(e) {
		var t = ts();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), Vo) {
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
			lastRenderedReducer: ss,
			lastRenderedState: e
		}, t;
	}
	function vs(e, t, n, r) {
		return e.baseState = n, ls(e, Lo, typeof r == "function" ? r : ss);
	}
	function ys(e, t, n, r, a) {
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
			L.T === null ? o.isTransition = !1 : n(!0), r(o), n = t.pending, n === null ? (o.next = t.pending = o, bs(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function bs(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = L.T, o = {};
			o.types = a === null ? null : a.types, L.T = o;
			try {
				var s = n(i, r), c = L.S;
				c !== null && c(o, s), xs(e, t, s);
			} catch (n) {
				Cs(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), L.T = a;
			}
		} else try {
			a = n(i, r), xs(e, t, a);
		} catch (n) {
			Cs(e, t, n);
		}
	}
	function xs(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			Ss(e, t, n);
		}, function(n) {
			return Cs(e, t, n);
		}) : Ss(e, t, n);
	}
	function Ss(e, t, n) {
		t.status = "fulfilled", t.value = n, ws(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, bs(e, n)));
	}
	function Cs(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, ws(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function ws(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function Ts(e, t) {
		return t;
	}
	function Es(e, t) {
		if (na) {
			var n = Yu.formState;
			if (n !== null) {
				e: {
					var r = q;
					if (na) {
						if (ta) {
							t: {
								for (var i = ta, a = ia; i.nodeType !== 8;) if (!a || (i = lm(i.nextSibling), i === null)) {
									i = null;
									break t;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								ta = lm(i.nextSibling), r = i.data === "F!";
								break e;
							}
						}
						oa(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = ts(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: Ts,
			lastRenderedState: t
		}, n.queue = r, n = nc.bind(null, q, r), r.dispatch = n, r = _s(!1), a = ic.bind(null, q, !1, r.queue), r = ts(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = ys.bind(null, q, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function Ds(e) {
		return Os(ns(), Lo, e);
	}
	function Os(e, t, n) {
		if (t = ls(e, t, Ts)[0], e = cs(ss)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = is(t);
		} catch (e) {
			throw e === qa ? Ya : e;
		}
		else r = t;
		t = ns();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (q.flags |= 2048, js(9, { destroy: void 0 }, ks.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function ks(e, t) {
		e.action = t;
	}
	function As(e) {
		var t = ns(), n = Lo;
		if (n !== null) return Os(t, n, e);
		ns(), t = t.memoizedState, n = ns();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function js(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, t = q.updateQueue, t === null && (t = rs(), q.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function Ms() {
		return ns().memoizedState;
	}
	function Ns(e, t, n, r) {
		var i = ts();
		q.flags |= e, i.memoizedState = js(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function Ps(e, t, n, r) {
		var i = ns();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		Lo !== null && r !== null && qo(r, Lo.memoizedState.deps) ? i.memoizedState = js(t, a, n, r) : (q.flags |= e, i.memoizedState = js(1 | t, a, n, r));
	}
	function Fs(e, t) {
		Ns(8390656, 8, e, t);
	}
	function Is(e, t) {
		Ps(2048, 8, e, t);
	}
	function Ls(e) {
		q.flags |= 4;
		var t = q.updateQueue;
		if (t === null) t = rs(), q.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function Rs(e) {
		var t = ns().memoizedState;
		return Ls({
			ref: t,
			nextImpl: e
		}), function() {
			if (Z & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function zs(e, t) {
		return Ps(4, 2, e, t);
	}
	function Bs(e, t) {
		return Ps(4, 4, e, t);
	}
	function Vs(e, t) {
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
	function Hs(e, t, n) {
		n = n == null ? null : n.concat([e]), Ps(4, 4, Vs.bind(null, t, e), n);
	}
	function Us() {}
	function Ws(e, t) {
		var n = ns();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && qo(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function Gs(e, t) {
		var n = ns();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && qo(t, r[1])) return r[0];
		if (r = e(), Vo) {
			Ze(!0);
			try {
				e();
			} finally {
				Ze(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function Ks(e, t, n) {
		return n === void 0 || Io & 0x40000000 && !(Q & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = kd(), q.lanes |= e, id |= e, n);
	}
	function qs(e, t, n, r) {
		return H(n, t) ? n : xo.current === null ? !(Io & 106) || Io & 0x40000000 && !(Q & 261930) ? (Dc = !0, e.memoizedState = n) : (e = kd(), q.lanes |= e, id |= e, t) : (e = Ks(e, n, r), H(e, t) || (Dc = !0), e);
	}
	function J(e, t, n, r, i) {
		var a = me.p;
		me.p = a !== 0 && 8 > a ? a : 8;
		var o = L.T, s = {};
		s.types = o === null ? null : o.types, L.T = s, ic(e, !1, t, n);
		try {
			var c = i(), l = L.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? rc(e, t, Va(c, r), Od(e)) : rc(e, t, r, Od(e));
		} catch (n) {
			rc(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, Od());
		} finally {
			me.p = a, o !== null && s.types !== null && (o.types = s.types), L.T = o;
		}
	}
	function Js() {}
	function Ys(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		J(e, Y(e).queue, t, he, n === null ? Js : function() {
			return Xs(e), n(r);
		});
	}
	function Y(e) {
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
				lastRenderedReducer: ss,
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
				lastRenderedReducer: ss,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
	}
	function Xs(e) {
		var t = Y(e);
		t.next === null && (t = e.alternate.memoizedState), rc(e, t.next.queue, {}, Od());
	}
	function Zs() {
		return Ca(sh);
	}
	function Qs() {
		return ns().memoizedState;
	}
	function $s() {
		return ns().memoizedState;
	}
	function ec(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = Od();
					e = fo(n);
					var r = po(t, e, n);
					r !== null && (jd(r, t, n), mo(r, t, n)), t = { cache: Aa() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function tc(e, t, n) {
		var r = Od();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, ac(e) ? oc(t, n) : (n = Ci(e, t, n, r), n !== null && (jd(n, e, r), sc(n, t, r)));
	}
	function nc(e, t, n) {
		rc(e, t, n, Od());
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
				if (i.hasEagerState = !0, i.eagerState = s, H(s, o)) return Si(e, t, i, 0), Yu === null && xi(), !1;
			} catch {}
			if (n = Ci(e, t, i, r), n !== null) return jd(n, e, r), sc(n, t, r), !0;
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
		} else t = Ci(e, n, r, 2), t !== null && jd(t, e, 2);
	}
	function ac(e) {
		var t = e.alternate;
		return e === q || t !== null && t === q;
	}
	function oc(e, t) {
		Bo = zo = !0;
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
		readContext: Ca,
		use: as,
		useCallback: Ko,
		useContext: Ko,
		useEffect: Ko,
		useImperativeHandle: Ko,
		useLayoutEffect: Ko,
		useInsertionEffect: Ko,
		useMemo: Ko,
		useReducer: Ko,
		useRef: Ko,
		useState: Ko,
		useDebugValue: Ko,
		useDeferredValue: Ko,
		useTransition: Ko,
		useSyncExternalStore: Ko,
		useId: Ko,
		useHostTransitionStatus: Ko,
		useFormState: Ko,
		useActionState: Ko,
		useOptimistic: Ko,
		useMemoCache: Ko,
		useCacheRefresh: Ko,
		useEffectEvent: Ko
	}, lc = {
		readContext: Ca,
		use: as,
		useCallback: function(e, t) {
			return ts().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: Ca,
		useEffect: Fs,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), Ns(4194308, 4, Vs.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return Ns(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			Ns(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = ts();
			t = t === void 0 ? null : t;
			var r = e();
			if (Vo) {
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
			var r = ts();
			if (n !== void 0) {
				var i = n(t);
				if (Vo) {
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
			}, r.queue = e, e = e.dispatch = tc.bind(null, q, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = ts();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = _s(e);
			var t = e.queue, n = nc.bind(null, q, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: Us,
		useDeferredValue: function(e, t) {
			return Ks(ts(), e, t);
		},
		useTransition: function() {
			var e = _s(!1);
			return e = J.bind(null, q, e.queue, !0, !1), ts().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = q, a = ts();
			if (na) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), Yu === null) throw Error(i(349));
				Q & 127 || fs(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, Fs(ms.bind(null, r, o, e), [e]), r.flags |= 2048, js(9, { destroy: void 0 }, ps.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = ts(), t = Yu.identifierPrefix;
			if (na) {
				var n = Ji, r = qi;
				n = (r & ~(1 << 32 - Qe(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = Ho++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = Go++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: Zs,
		useFormState: Es,
		useActionState: Es,
		useOptimistic: function(e) {
			var t = ts();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = ic.bind(null, q, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: os,
		useCacheRefresh: function() {
			return ts().memoizedState = ec.bind(null, q);
		},
		useEffectEvent: function(e) {
			var t = ts(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (Z & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, uc = {
		readContext: Ca,
		use: as,
		useCallback: Ws,
		useContext: Ca,
		useEffect: Is,
		useImperativeHandle: Hs,
		useInsertionEffect: zs,
		useLayoutEffect: Bs,
		useMemo: Gs,
		useReducer: cs,
		useRef: Ms,
		useState: function() {
			return cs(ss);
		},
		useDebugValue: Us,
		useDeferredValue: function(e, t) {
			return qs(ns(), Lo.memoizedState, e, t);
		},
		useTransition: function() {
			var e = cs(ss)[0], t = ns().memoizedState;
			return [typeof e == "boolean" ? e : is(e), t];
		},
		useSyncExternalStore: ds,
		useId: Qs,
		useHostTransitionStatus: Zs,
		useFormState: Ds,
		useActionState: Ds,
		useOptimistic: function(e, t) {
			return vs(ns(), Lo, e, t);
		},
		useMemoCache: os,
		useCacheRefresh: $s,
		useEffectEvent: Rs
	}, dc = {
		readContext: Ca,
		use: as,
		useCallback: Ws,
		useContext: Ca,
		useEffect: Is,
		useImperativeHandle: Hs,
		useInsertionEffect: zs,
		useLayoutEffect: Bs,
		useMemo: Gs,
		useReducer: us,
		useRef: Ms,
		useState: function() {
			return us(ss);
		},
		useDebugValue: Us,
		useDeferredValue: function(e, t) {
			var n = ns();
			return Lo === null ? Ks(n, e, t) : qs(n, Lo.memoizedState, e, t);
		},
		useTransition: function() {
			var e = us(ss)[0], t = ns().memoizedState;
			return [typeof e == "boolean" ? e : is(e), t];
		},
		useSyncExternalStore: ds,
		useId: Qs,
		useHostTransitionStatus: Zs,
		useFormState: As,
		useActionState: As,
		useOptimistic: function(e, t) {
			var n = ns();
			return Lo === null ? (n.baseState = e, [e, n.queue.dispatch]) : vs(n, Lo, e, t);
		},
		useMemoCache: os,
		useCacheRefresh: $s,
		useEffectEvent: Rs
	};
	function fc(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : D({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var pc = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = Od(), i = fo(r);
			i.payload = t, n != null && (i.callback = n), t = po(e, i, r), t !== null && (jd(t, e, r), mo(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = Od(), i = fo(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), t = po(e, i, r), t !== null && (jd(t, e, r), mo(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = Od(), r = fo(n);
			r.tag = 2, t != null && (r.callback = t), t = po(e, r, n), t !== null && (jd(t, e, n), mo(t, e, n));
		}
	};
	function mc(e, t, n, r, i, a, o) {
		return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !zr(n, r) || !zr(i, a) : !0;
	}
	function hc(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && pc.enqueueReplaceState(t, t.state, null);
	}
	function gc(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = D({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function _c(e) {
		_i(e);
	}
	function vc(e) {
		console.error(e);
	}
	function yc(e) {
		_i(e);
	}
	function bc(e, t) {
		try {
			(0, e.onUncaughtError)(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function xc(e, t, n) {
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
	function Sc(e, t, n) {
		return n = fo(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			bc(e, t);
		}, n;
	}
	function Cc(e) {
		return e = fo(e), e.tag = 3, e;
	}
	function wc(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				xc(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			xc(t, n, r), typeof i != "function" && (gd === null ? gd = new Set([this]) : gd.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function Tc(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if (t = n.alternate, t !== null && ba(t, n, a, !0), n = K.current, n !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return Eo === null ? Ud() : n.alternate === null && rd === 0 && (rd = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === Xa ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = new Set([r]) : t.add(r), ff(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === Xa ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = new Set([r]) : n.add(r)), ff(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return ff(e, r, a), Ud(), !1;
		}
		if (na) return t = K.current, t === null ? (r !== aa && (t = Error(i(423), { cause: r }), fa(zi(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = zi(r, n), a = Sc(e.stateNode, r, a), ho(e, a), rd !== 4 && (rd = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== aa && (e = Error(i(422), { cause: r }), fa(zi(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = zi(o, n), ld === null ? ld = [o] : ld.push(o), rd !== 4 && (rd = 2), t === null) return !0;
		r = zi(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = Sc(n.stateNode, r, e), ho(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (gd === null || !gd.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = Cc(a), wc(a, e, n, r), ho(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var Ec = Error(i(461)), Dc = !1;
	function Oc(e, t, n, r) {
		t.child = e === null ? W(t, null, n, r) : co(t, e.child, n, r);
	}
	function kc(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return Sa(t), r = Jo(e, t, n, o, a, i), s = Qo(), e !== null && !Dc ? ($o(e, t, i), nl(e, t, i)) : (na && s && Zi(t), t.flags |= 1, Oc(e, t, r, i), t.child);
	}
	function Ac(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !Ai(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, jc(e, t, a, r, i)) : (e = Ni(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !rl(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? zr : n, n(o, r) && e.ref === t.ref) return nl(e, t, i);
		}
		return t.flags |= 1, e = ji(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function jc(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (zr(a, r) && e.ref === t.ref) {
				if (Dc = !1, t.pendingProps = r = a, rl(e, i)) e.flags & 131072 && (Dc = !0);
				else return t.lanes = e.lanes, nl(e, t, i);
			}
		}
		return zc(e, t, n, r, i);
	}
	function Mc(e, t, n, r) {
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
				return Pc(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && Ga(t, a === null ? null : a.cachePool), a === null ? wo() : Co(t, a), ko(t);
			else return r = t.lanes = 536870912, Pc(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && Ga(t, null), wo(), Ao()) : (Ga(t, a.cachePool), Co(t, a), Ao(), t.memoizedState = null);
		return Oc(e, t, i, n), t.child;
	}
	function Nc(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function Pc(e, t, n, r, i) {
		var a = Wa();
		return a = a === null ? null : {
			parent: ka._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && Ga(t, null), wo(), ko(t), e !== null && ba(e, t, r, !0), t.childLanes = i, null;
	}
	function Fc(e, t) {
		return t = qc({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function Ic(e, t, n) {
		return co(t, e.child, null, n), e = Fc(t, t.pendingProps), e.flags |= 2, jo(t), t.memoizedState = null, e;
	}
	function Lc(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (na) {
				if (r.mode === "hidden") return e = Fc(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, Nc(null, e);
				if (Oo(t), (e = ta) ? (e = am(e, ia), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Ki === null ? null : {
						id: qi,
						overflow: Ji
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Ii(e), n.return = t, t.child = n, ea = t, ta = null)) : e = null, e === null) throw oa(t);
				return t.lanes = 536870912, null;
			}
			return Fc(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (Oo(t), a) {
				if (t.flags & 256) t.flags &= -257, t = Ic(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (Dc || ba(e, t, n, !1), a = (n & e.childLanes) !== 0, Dc || a) {
				if (xo.current === null) {
					if (r = Yu, r !== null && (s = gt(r, n), s !== 0 && s !== o.retryLane)) throw o.retryLane = s, wi(e, s), jd(r, e, s), Ec;
					Ud();
				}
				t = Ic(e, t, n);
			} else e = o.treeContext, ta = lm(s.nextSibling), ea = t, na = !0, ra = null, ia = !1, e !== null && $i(t, e), t = Fc(t, r), t.flags |= 0x8001000;
			return t;
		}
		return e = ji(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function Rc(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function zc(e, t, n, r, i) {
		return Sa(t), n = Jo(e, t, n, r, void 0, i), r = Qo(), e !== null && !Dc ? ($o(e, t, i), nl(e, t, i)) : (na && r && Zi(t), t.flags |= 1, Oc(e, t, n, i), t.child);
	}
	function Bc(e, t, n, r, i, a) {
		return Sa(t), t.updateQueue = null, n = Xo(t, r, n, i), Yo(e), r = Qo(), e !== null && !Dc ? ($o(e, t, a), nl(e, t, a)) : (na && r && Zi(t), t.flags |= 1, Oc(e, t, n, a), t.child);
	}
	function Vc(e, t, n, r, i) {
		if (Sa(t), t.stateNode === null) {
			var a = Di, o = n.contextType;
			typeof o == "object" && o && (a = Ca(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = pc, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, G(t), o = n.contextType, a.context = typeof o == "object" && o ? Ca(o) : Di, a.state = t.memoizedState, o = n.getDerivedStateFromProps, typeof o == "function" && (fc(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && pc.enqueueReplaceState(a, a.state, null), vo(t, r, a, i), _o(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = gc(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = Di, typeof u == "object" && u && (o = Ca(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && hc(t, a, r, o), lo = !1;
			var f = t.memoizedState;
			a.state = f, vo(t, r, a, i), _o(), l = t.memoizedState, s || f !== l || lo ? (typeof d == "function" && (fc(t, n, d, r), l = t.memoizedState), (c = lo || mc(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, uo(e, t), o = t.memoizedProps, u = gc(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = Di, typeof l == "object" && l && (c = Ca(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && hc(t, a, r, c), lo = !1, f = t.memoizedState, a.state = f, vo(t, r, a, i), _o();
			var p = t.memoizedState;
			o !== d || f !== p || lo || e !== null && e.dependencies !== null && xa(e.dependencies) ? (typeof s == "function" && (fc(t, n, s, r), p = t.memoizedState), (u = lo || mc(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && xa(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, Rc(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = co(t, e.child, null, i), t.child = co(t, null, n, i)) : Oc(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = nl(e, t, i), e;
	}
	function Hc(e, t, n, r) {
		return ua(), t.flags |= 256, Oc(e, t, n, r), t.child;
	}
	var Uc = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function Wc(e) {
		return {
			baseLanes: e,
			cachePool: Ka()
		};
	}
	function Gc(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= sd), e;
	}
	function X(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(Mo.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (na) {
				if (i ? Do(t) : Ao(), (e = ta) ? (e = am(e, ia), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Ki === null ? null : {
						id: qi,
						overflow: Ji
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = Ii(e), n.return = t, t.child = n, ea = t, ta = null)) : e = null, e === null) throw oa(t);
				return t.lanes = sm(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (Ao(), i = t.mode, a = qc({
				mode: "hidden",
				children: a
			}, i), r = Pi(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = Wc(n), r.childLanes = Gc(e, o, n), t.memoizedState = Uc, Nc(null, r)) : (Do(t), Kc(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return Yc(e, t, a, o, r, c, s, n);
		}
		return i ? (Ao(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = ji(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 0x47f00000, c === null ? (i = Pi(i, a, n, null), i.flags |= 2) : i = ji(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, Nc(null, r), r = t.child, i = e.child.memoizedState, i === null ? i = Wc(n) : (a = i.cachePool, a === null ? a = Ka() : (s = ka._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = Gc(e, o, n), t.memoizedState = Uc, Nc(e.child, r)) : (Do(t), n = e.child, e = n.sibling, n = ji(n, {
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
		return e = ki(22, e, null, t), e.lanes = 0, e;
	}
	function Jc(e, t, n) {
		return co(t, e.child, null, n), e = Kc(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function Yc(e, t, n, r, a, o, s, c) {
		if (n) return t.flags & 256 ? (Do(t), t.flags &= -257, Jc(e, t, c)) : t.memoizedState === null ? (Ao(), o = a.fallback, s = t.mode, a = qc({
			mode: "visible",
			children: a.children
		}, s), o = Pi(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, co(t, e.child, null, c), a = t.child, a.memoizedState = Wc(c), a.childLanes = Gc(e, r, c), t.memoizedState = Uc, Nc(null, a)) : (Ao(), t.child = e.child, t.flags |= 128, null);
		if (Do(t), sm(o)) {
			if (r = o.nextSibling && o.nextSibling.dataset) var l = r.dgst;
			return r = l, r !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, fa({
				value: a,
				source: null,
				stack: null
			})), Jc(e, t, c);
		}
		if (Dc || ba(e, t, c, !1), r = (c & e.childLanes) !== 0, Dc || r) {
			if (xo.current !== null) return Jc(e, t, c);
			if (r = Yu, r !== null && (a = gt(r, c), a !== 0 && a !== s.retryLane)) throw s.retryLane = a, wi(e, a), jd(r, e, a), Ec;
			return om(o) || Ud(), Jc(e, t, c);
		}
		return om(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, ta = lm(o.nextSibling), ea = t, na = !0, ra = null, ia = !1, e !== null && $i(t, e), t = Kc(t, a.children), t.flags |= 0x8001000, t);
	}
	function Xc(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), va(e.return, t, n);
	}
	function Zc(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && Fo(n) === null && (t = e), e = e.sibling;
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
		var o = Mo.current;
		if (t.flags & 128) return No(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, No(t, o), i === "backwards" && e !== null ? ($c(e), Oc(e, t, r, n), $c(e)) : Oc(e, t, r, n), r = na ? Ui : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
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
					if (e = i.alternate, e !== null && Fo(e) === null) {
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
		return ga(t, t.type, r.value), Oc(e, t, r.children, n), t.child;
	}
	function nl(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), id |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (ba(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = ji(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = ji(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function rl(e, t) {
		return (e.lanes & t) !== 0 || (e = e.dependencies, !!(e !== null && xa(e)));
	}
	function il(e, t, n) {
		switch (t.tag) {
			case 3:
				we(t, t.stateNode.containerInfo), ga(t, ka, e.memoizedState.cache), ua();
				break;
			case 27:
			case 5:
				Ee(t);
				break;
			case 4:
				we(t, t.stateNode.containerInfo);
				break;
			case 10:
				ga(t, t.type, t.memoizedProps.value);
				break;
			case 31:
				if (t.memoizedState !== null) return t.flags |= 128, Oo(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return Do(t), t.flags |= 128, null;
					r = ba(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? X(e, t, n) : (Do(t), e = nl(e, t, n), e === null ? null : e.sibling);
				}
				Do(t);
				break;
			case 19:
				if (t.flags & 128) return el(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (ba(e, t, n, !1), (n & t.childLanes) !== 0), i) {
					if (r) return el(e, t, n);
					t.flags |= 128;
				}
				if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), No(t, Mo.current), r) break;
				return null;
			case 22: return t.lanes = 0, Mc(e, t, n, t.pendingProps);
			case 24: ga(t, ka, e.memoizedState.cache);
		}
		return nl(e, t, n);
	}
	function al(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) Dc = !0;
			else {
				if (!rl(e, n) && !(t.flags & 128)) return Dc = !1, il(e, t, n);
				Dc = !!(e.flags & 131072);
			}
		} else Dc = !1, na && t.flags & 1048576 && Xi(t, Ui, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				e: {
					var r = t.pendingProps;
					if (e = $a(t.elementType), t.type = e, typeof e == "function") Ai(e) ? (r = gc(e, r), t.tag = 1, t = Vc(null, t, e, r, n)) : (t.tag = 0, t = zc(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === F) {
								t.tag = 11, t = kc(null, t, e, r, n);
								break e;
							}
							if (a === re) {
								t.tag = 14, t = Ac(null, t, e, r, n);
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
			case 0: return zc(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = gc(r, t.pendingProps), Vc(e, t, r, a, n);
			case 3:
				e: {
					if (we(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, uo(e, t), vo(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, ga(t, ka, r), r !== o.cache && ya(t, [ka], n, !0), _o(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = Hc(e, t, r, n);
							break e;
						}
						if (r !== a) {
							a = zi(Error(i(424)), t), fa(a), t = Hc(e, t, r, n);
							break e;
						}
						for (e = t.stateNode.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, ta = lm(e.firstChild), ea = t, na = !0, ra = null, ia = !0, n = W(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling;
					} else {
						if (ua(), r === a) {
							t = nl(e, t, n);
							break e;
						}
						Oc(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return Rc(e, t), e === null ? (n = Nm(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : na || (t.stateNode = fp(t.type, t.pendingProps, Se.current, t)) : t.memoizedState = Nm(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return Ee(t), e === null && na && (r = t.stateNode = hm(t.type, t.pendingProps, Se.current), ea = t, ia = !0, a = ta, Sp(t.type) ? (um = a, ta = lm(r.firstChild)) : ta = a), Oc(e, t, t.pendingProps.children, n), Rc(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && na && ((a = r = ta) && (r = rm(r, t.type, t.pendingProps, ia), r === null ? a = !1 : (t.stateNode = r, ea = t, ta = lm(r.firstChild), ia = !1, a = !0)), a || oa(t)), Ee(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, pp(a, o) ? r = null : s !== null && pp(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = Jo(e, t, Zo, null, null, n), sh._currentValue = a), Rc(e, t), Oc(e, t, r, n), t.child;
			case 6: return e === null && na && ((e = n = ta) && (n = im(n, t.pendingProps, ia), n === null ? e = !1 : (t.stateNode = n, ea = t, ta = null, e = !0)), e || oa(t)), null;
			case 13: return X(e, t, n);
			case 4: return we(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = co(t, null, r, n) : Oc(e, t, r, n), t.child;
			case 11: return kc(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, Rc(e, t), Oc(e, t, r, n), t.child;
			case 8:
			case 12: return Oc(e, t, t.pendingProps.children, n), t.child;
			case 10: return tl(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, Sa(t), a = Ca(a), r = r(a), t.flags |= 1, Oc(e, t, r, n), t.child;
			case 14: return Ac(e, t, t.type, t.pendingProps, n);
			case 15: return jc(e, t, t.type, t.pendingProps, n);
			case 19: return el(e, t, n);
			case 31: return Lc(e, t, n);
			case 22: return Mc(e, t, n, t.pendingProps);
			case 24: return Sa(t), r = Ca(ka), e === null ? (a = Wa(), a === null && (a = Yu, o = Aa(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, G(t), ga(t, ka, a)) : ((e.lanes & n) !== 0 && (uo(e, t), vo(t, null, null, n), _o()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, ga(t, ka, r), r !== a.cache && ya(t, [ka], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), ga(t, ka, r))), Oc(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : na && Zi(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Rc(e, t), Oc(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function ol(e) {
		e.flags |= 4;
	}
	function sl(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? Jm(t, r) : Jm(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (Bd()) e.flags |= 8192;
				else throw eo = Xa, Ja;
			}
		} else e.flags &= -16777217;
	}
	function cl(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !Ym(t)) {
			if (Bd()) e.flags |= 8192;
			else throw eo = Xa, Ja;
		}
	}
	function ll(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : ut(), e.lanes |= t, cd |= t);
	}
	function ul(e, t) {
		if (!na) switch (e.tailMode) {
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
	function dl(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 0x47f00000, r |= i.flags & 0x47f00000, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function fl(e, t, n) {
		var r = t.pendingProps;
		switch (Qi(t), t.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14:
			case 1: return dl(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), _a(ka), Te(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (la(t) ? ol(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, da())), dl(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (ol(t), o === null ? (dl(t), sl(t, a, null, r, n)) : (dl(t), cl(t, o))) : o ? o === e.memoizedState ? (dl(t), t.flags &= -16777217) : (ol(t), dl(t), cl(t, o)) : (e = e.memoizedProps, e !== r && ol(t), dl(t), sl(t, a, e, r, n)), null;
			case 27:
				if (De(t), n = Se.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && ol(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return dl(t), t.subtreeFlags &= -33554433, null;
					}
					e = be.current, la(t) ? sa(t, e) : (e = hm(a, r, n), t.stateNode = e, ol(t));
				}
				return dl(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (De(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && ol(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return dl(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = be.current, la(t)) sa(t, o);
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
						r && ol(t);
					}
				}
				return dl(t), t.subtreeFlags &= -33554433, sl(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && ol(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = Se.current, la(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, a = ea, a !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[St] = t, e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || $f(e.nodeValue, n)), e || oa(t, !0);
					} else e = lp(e).createTextNode(r), e[St] = t, t.stateNode = e;
				}
				return dl(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = la(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(557));
							e[St] = t;
						} else ua(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						dl(t), e = !1;
					} else n = da(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (jo(t), t) : (jo(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return dl(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = la(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, a = a === null ? null : a.dehydrated, !a) throw Error(i(317));
							a[St] = t;
						} else ua(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						dl(t), a = !1;
					} else a = da(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (jo(t), t) : (jo(t), null);
				}
				return jo(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), ll(t, t.updateQueue), dl(t), null);
			case 4: return Te(), e === null && Uf(t.stateNode.containerInfo), t.flags |= 67108864, dl(t), null;
			case 10: return _a(t.type), dl(t), null;
			case 19:
				if (Po(t), r = t.memoizedState, r === null) return dl(t), null;
				if (a = !!(t.flags & 128), o = r.rendering, o === null) {
					if (a) ul(r, !1);
					else {
						if (rd !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if (o = Fo(e), o !== null) {
								for (t.flags |= 128, ul(r, !1), e = o.updateQueue, t.updateQueue = e, ll(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) Mi(n, e), n = n.sibling;
								return No(t, Mo.current & 1 | 2), na && Yi(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && Be() > md && (t.flags |= 128, a = !0, ul(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if (e = Fo(o), e !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, ll(t, e), ul(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !na) return dl(t), null;
						} else 2 * Be() - r.renderingStartTime > md && n !== 536870912 && (t.flags |= 128, a = !0, ul(r, !1), t.lanes = 4194304);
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
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = Be(), e.sibling = null, o = Mo.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || na ? No(t, o) : (n = o, ye(K, t), ye(Mo, n), Eo === null && (Eo = t)), na && Yi(t, r.treeForkCount), e;
				}
				return dl(t), null;
			case 22:
			case 23: return jo(t), To(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (dl(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : dl(t), n = t.updateQueue, n !== null && ll(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && ve(Ua), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), _a(ka), dl(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, dl(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function pl(e, t) {
		switch (Qi(t), t.tag) {
			case 1: return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return _a(ka), Te(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return De(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (jo(t), t.alternate === null) throw Error(i(340));
					ua();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (jo(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					ua();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return Po(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return Te(), null;
			case 10: return _a(t.type), null;
			case 22:
			case 23: return jo(t), To(), e !== null && ve(Ua), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return _a(ka), null;
			default: return null;
		}
	}
	function ml(e, t) {
		switch (Qi(t), t.tag) {
			case 3:
				_a(ka), Te();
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
				t.memoizedState !== null && jo(t);
				break;
			case 13:
				jo(t);
				break;
			case 19:
				Po(t);
				break;
			case 10:
				_a(t.type);
				break;
			case 22:
			case 23:
				jo(t), To(), e !== null && ve(Ua);
				break;
			case 24: _a(ka);
		}
	}
	function hl(e, t) {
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
	function gl(e, t, n) {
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
	function _l(e) {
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
	function vl(e, t, n) {
		n.props = gc(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			df(e, t, n);
		}
	}
	function yl(e, t) {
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
						var i = e.stateNode, a = mi(e.memoizedProps, i);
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
	function bl(e, t) {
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
	function xl(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) em(e.stateNode, t[n]);
	}
	function Sl(e) {
		for (var t = e.return; t !== null && (Tl(t) && em(e.stateNode, t.stateNode), !wl(t));) t = t.return;
	}
	function Cl(e) {
		for (var t = e.return; t !== null && (Tl(t) && tm(e.stateNode, t.stateNode), !wl(t));) t = t.return;
	}
	function wl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function Tl(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function El(e) {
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
	function Dl(e, t, n) {
		try {
			var r = e.stateNode;
			ip(r, e.type, n, t), r[Ct] = t;
		} catch (t) {
			df(e, e.return, t);
		}
	}
	function Ol(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Sp(e.type) || e.tag === 4;
	}
	function kl(e) {
		e: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || Ol(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && Sp(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function Al(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = vn)), xl(e, r), Kt = !0;
		else if (i !== 4 && (i === 27 && (xl(e, r), r = null, Sp(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null)) for (Al(e, t, n, r), e = e.sibling; e !== null;) Al(e, t, n, r), e = e.sibling;
	}
	function jl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), xl(e, r), Kt = !0;
		else if (i !== 4 && (i === 27 && (xl(e, r), r = null, Sp(e.type) && (n = e.stateNode)), e = e.child, e !== null)) for (jl(e, t, n, r), e = e.sibling; e !== null;) jl(e, t, n, r), e = e.sibling;
	}
	function Ml(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			np(t, r, n), t[St] = e, t[Ct] = n;
		} catch (t) {
			df(e, e.return, t);
		}
	}
	var Nl = !1, Pl = null;
	function Fl(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (Nl = !0);
	}
	var Il = null;
	function Ll() {
		var e = Il;
		return Il = null, e;
	}
	var Rl = 0;
	function zl(e, t, n, r, i) {
		return Rl = 0, Bl(e.child, t, n, r, i);
	}
	function Bl(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = Op(o);
					r.push(s), s.view && (a = !0);
				} else a || Op(o).view && (a = !0);
				Nl = !0, Tp(o, Rl === 0 ? t : t + "_" + Rl, n), Rl++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || Bl(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function Vl(e, t) {
		for (; e !== null;) e.tag === 5 ? Ep(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || Vl(e.child, t), e = e.sibling;
	}
	function Hl(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (Hl(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				t = gi(t.default, t.share), t !== "none" && (zl(e, n, t, null, !1) || Vl(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function Ul(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = mi(r, n), a = gi(r.default, n.paired ? r.share : r.enter);
			a === "none" ? Hl(e) : zl(e, i, a, null, !1) ? (Hl(e), n.paired || t || Ad(e, r.onEnter)) : Vl(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Ul(e, t), e = e.sibling;
		else Hl(e);
	}
	function Wl(e) {
		if (Pl !== null && Pl.size !== 0) {
			var t = Pl;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = gi(n.default, n.share);
								if (a !== "none" && (zl(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, Ad(e, n.onShare)) : Vl(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					Wl(e);
				}
				e = e.sibling;
			}
		}
	}
	function Gl(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = mi(t, e.stateNode), r = Pl === null ? void 0 : Pl.get(n), i = gi(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (zl(e, n, i, null, !1) ? r === void 0 ? Ad(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, Pl.delete(n), Ad(e, t.onShare)) : Vl(e.child, !1)), Pl !== null && Wl(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Gl(e), e = e.sibling;
		else Pl !== null && Wl(e);
	}
	function Kl(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = mi(t, e.stateNode);
				t = gi(t.default, t.update), e.flags &= -5, t !== "none" && zl(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && Kl(e);
			e = e.sibling;
		}
	}
	function ql(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, Vl(e.child, !1));
				}
				ql(e);
			}
			e = e.sibling;
		}
	}
	function Jl(e) {
		if (e.tag === 30) e.stateNode.paired = null, Vl(e.child, !1), ql(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Jl(e), e = e.sibling;
		else ql(e);
	}
	function Yl(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? Vl(e.child, !1) : e.subtreeFlags & 33554432 && Yl(e), e = e.sibling;
	}
	function Xl(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && Rl < a.length) {
					var l = a[Rl], u = Op(c);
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
				e.flags & 4 && Tp(c, Rl === 0 ? n : n + "_" + Rl, i), s && e.flags & 4 || (Il === null && (Il = []), Il.push(c, Rl === 0 ? r : r + "_" + Rl, t.memoizedProps)), Rl++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : Xl(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function Zl(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = mi(n, r), a = gi(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(kp);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				Rl = 0, i = Xl(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || Ad(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && Zl(e, t);
			e = e.sibling;
		}
	}
	var Ql = !1, $l = !1, eu = !1, tu = !1, nu = typeof WeakSet == "function" ? WeakSet : Set, ru = null, iu = !1, au = !1, ou = !1, su = !1;
	function cu(e, t, n) {
		if (e = e.containerInfo, sp = gh, e = Wr(e), Gr(e)) {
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
		}, gh = !1, n = (n & 335544064) === n, ru = t, t = n ? 9270 : 1024; ru !== null;) {
			if (e = ru, n && (r = e.deletions, r !== null)) for (a = 0; a < r.length; a++) n && Gl(r[a]);
			if (e.alternate === null && e.flags & 2) n && Fl(e), lu(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && Gl(r), lu(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && Fl(e), lu(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, ru = r) : (n && Kl(e), lu(n));
			}
		}
		Pl = null;
	}
	function lu(e) {
		for (; ru !== null;) {
			var t = ru, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = gc(t.type, a);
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
					n && r !== null && (n = mi(r.memoizedProps, r.stateNode), a = t.memoizedProps, a = gi(a.default, a.update), a !== "none" && zl(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if (r = t.sibling, r !== null) {
				r.return = t.return, ru = r;
				break;
			}
			ru = t.return;
		}
	}
	function uu(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				Au(e, n), r & 4 && hl(5, n);
				break;
			case 1:
				if (Au(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						df(n, n.return, e);
					}
					else {
						var i = gc(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							df(n, n.return, e);
						}
					}
				}
				r & 64 && _l(n), r & 512 && yl(n, n.return);
				break;
			case 3:
				if (Au(e, n), r & 64 && (e = n.updateQueue, e !== null)) {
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
			case 27: t === null && r & 4 && Ml(n);
			case 26:
			case 5:
				Au(e, n), t === null && r & 4 && El(n), r & 512 && yl(n, n.return);
				break;
			case 12:
				Au(e, n);
				break;
			case 31:
				Au(e, n), r & 4 && yu(e, n);
				break;
			case 13:
				Au(e, n), r & 4 && bu(e, n), r & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = hf.bind(null, n), cm(e, n))));
				break;
			case 22:
				if (r = n.memoizedState !== null || Ql, !r) {
					var a = t !== null && t.memoizedState !== null || $l;
					t = Ql, i = $l, Ql = r, ($l = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), Mu(e, n, r)) : Au(e, n), Ql = t, $l = i;
				}
				break;
			case 30:
				Au(e, n), r & 512 && yl(n, n.return);
				break;
			case 7: r & 512 && yl(n, n.return);
			default: Au(e, n);
		}
	}
	function du(e, t) {
		for (e = e.child; e !== null;) fu(e, t), e = e.sibling;
	}
	function fu(e, t) {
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
				pu(e, t);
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
				e.memoizedState === null && du(e, t);
				break;
			default: du(e, t);
		}
	}
	function pu(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			e: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						fu(n, r);
						break e;
					case 22:
						n.memoizedState === null && pu(n, r);
						break e;
					default: pu(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function mu(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, mu(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && jt(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var hu = null, gu = !1;
	function _u(e, t, n) {
		for (n = n.child; n !== null;) vu(e, t, n), n = n.sibling;
	}
	function vu(e, t, n) {
		if (Xe && typeof Xe.onCommitFiberUnmount == "function") try {
			Xe.onCommitFiberUnmount(Ye, n);
		} catch {}
		switch (n.tag) {
			case 26:
				$l || bl(n, t), _u(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !$l && (n = n.stateNode, n.parentNode.removeChild(n));
				break;
			case 27:
				$l || bl(n, t), Cl(n);
				var r = hu, i = gu;
				Sp(n.type) && (hu = n.stateNode, gu = !1), _u(e, t, n), gm(n.stateNode, n.type, n.memoizedProps), hu = r, gu = i;
				break;
			case 5: $l || bl(n, t), Cl(n);
			case 6:
				if (n.tag === 6 && Cl(n), r = hu, i = gu, hu = null, _u(e, t, n), hu = r, gu = i, hu !== null) {
					if (gu) try {
						(hu.nodeType === 9 ? hu.body : hu.nodeName === "HTML" ? hu.ownerDocument.body : hu).removeChild(n.stateNode), Kt = !0;
					} catch (e) {
						df(n, t, e);
					}
					else try {
						hu.removeChild(n.stateNode), Kt = !0;
					} catch (e) {
						df(n, t, e);
					}
				}
				break;
			case 18:
				hu !== null && (gu ? (e = hu, Cp(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), Hh(e)) : Cp(hu, n.stateNode));
				break;
			case 4:
				r = hu, i = gu, hu = n.stateNode.containerInfo, gu = !0, _u(e, t, n), hu = r, gu = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				gl(2, n, t), $l || gl(4, n, t), _u(e, t, n);
				break;
			case 1:
				$l || (bl(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function" && vl(n, t, r)), _u(e, t, n);
				break;
			case 21:
				_u(e, t, n);
				break;
			case 22:
				$l = (r = $l) || n.memoizedState !== null, _u(e, t, n), $l = r;
				break;
			case 30:
				bl(n, t), _u(e, t, n);
				break;
			case 7:
				$l || bl(n, t), _u(e, t, n);
				break;
			default: _u(e, t, n);
		}
	}
	function yu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
			e = e.dehydrated;
			try {
				Hh(e);
			} catch (e) {
				df(t, t.return, e);
			}
		}
	}
	function bu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null)))) try {
			Hh(e);
		} catch (e) {
			df(t, t.return, e);
		}
	}
	function xu(e) {
		switch (e.tag) {
			case 31:
			case 13:
			case 19:
				var t = e.stateNode;
				return t === null && (t = e.stateNode = new nu()), t;
			case 22: return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new nu()), t;
			default: throw Error(i(435, e.tag));
		}
	}
	function Su(e, t) {
		var n = xu(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = gf.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function Cu(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var a = 0; a < r.length; a++) {
			var o = r[a], s = e, c = t, l = c;
			e: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (Sp(l.type)) {
							hu = l.stateNode, gu = !1;
							break e;
						}
						break;
					case 5:
						hu = l.stateNode, gu = !1;
						break e;
					case 3:
					case 4:
						hu = l.stateNode.containerInfo, gu = !0;
						break e;
				}
				l = l.return;
			}
			if (hu === null) throw Error(i(160));
			vu(s, c, o), hu = null, gu = !1, s = o.alternate, s !== null && (s.return = null), o.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) Tu(t, e, n), t = t.sibling;
	}
	var wu = null;
	function Tu(e, t, n) {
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
				Cu(t, e, n), Eu(e), a & 4 && (gl(3, e, e.return), hl(3, e), gl(5, e, e.return));
				break;
			case 1:
				Cu(t, e, n), Eu(e), a & 512 && ($l || r === null || bl(r, r.return)), a & 64 && Ql && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
				break;
			case 26:
				if (o = wu, Cu(t, e, n), Eu(e), a & 512 && ($l || r === null || bl(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (Ql) e.stateNode = fp(e.type, e.memoizedProps, t.containerInfo, e);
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
							} else Ql || Km(o, e.type, e.stateNode);
						} else e.stateNode = Bm(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && Dl(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode, t === null || $l || t.parentNode.removeChild(t)) : a.count--, n === null ? Ql || Km(o, e.type, e.stateNode) : Bm(o, n, e.memoizedProps));
				}
				break;
			case 27:
				Cu(t, e, n), Eu(e), a & 512 && ($l || r === null || bl(r, r.return)), r !== null && a & 4 && Dl(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = eu, eu = !1, Cu(t, e, n), eu = o, Eu(e), a & 512 && ($l || r === null || bl(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						un(t, ""), Kt = !0;
					} catch (t) {
						df(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, Dl(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (tu = !0);
				break;
			case 6:
				if (Cu(t, e, n), Eu(e), a & 4) {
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
				if (Kt = !1, Wm = null, o = wu, wu = bm(t.containerInfo), Cu(t, e, n), wu = o, Eu(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					Hh(t.containerInfo);
				} catch (t) {
					df(e, e.return, t);
				}
				tu && (tu = !1, Du(e)), Kt = !1;
				break;
			case 4:
				a = eu, eu = Ql, r = qt(), o = wu, wu = bm(e.stateNode.containerInfo), Cu(t, e, n), Eu(e), wu = o, Kt && au && (ou = !0), Kt = r, eu = a;
				break;
			case 12:
				Cu(t, e, n), Eu(e);
				break;
			case 31:
				Cu(t, e, n), Eu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Su(e, t)));
				break;
			case 13:
				Cu(t, e, n), Eu(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (fd = Be()), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Su(e, t)));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = Ql, l = $l, u = eu;
				Ql = c || o, eu = u || o, $l = l || s, Cu(t, e, n), $l = l, eu = u, Ql = c, Eu(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || Ql || $l || (t = s || $l, n = Ql, r = $l, Ql = o || Ql, $l = t, ju(e, 2), Ql = n, $l = r), !o && eu || du(e, o)), a & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, Su(e, n))));
				break;
			case 19:
				Cu(t, e, n), Eu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Su(e, t)));
				break;
			case 30:
				a & 512 && ($l || r === null || bl(r, r.return)), a = qt(), o = au, s = (n & 335544064) === n, c = e.memoizedProps, au = s && gi(c.default, c.update) !== "none", Cu(t, e, n), Eu(e), s && r !== null && Kt && (e.flags |= 4), au = o, Kt = a;
				break;
			case 21: break;
			case 7: a & 512 && ($l || r === null || bl(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: Cu(t, e, n), Eu(e);
		}
	}
	function Eu(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (Ol(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (Tl(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (wl(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						jl(e, kl(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (un(l, ""), n.flags &= -33), jl(e, kl(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						Al(e, kl(e), u, s);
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
	function Du(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			Du(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, gh = !0, t.reset(), gh = !1), e = e.sibling;
		}
	}
	function Ou(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) ku(t, e), t = t.sibling;
		else Zl(t, !1);
	}
	function ku(e, t) {
		var n = e.alternate;
		if (n === null) Ul(e, !1);
		else switch (e.tag) {
			case 3:
				if (su = iu = !1, Ll(), Ou(t, e), !iu && !ou) {
					if (e = Il, e !== null) for (var r = 0; r < e.length; r += 3) {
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
					})), su = !0;
				}
				Il = null;
				break;
			case 5:
				Ou(t, e);
				break;
			case 4:
				r = iu, iu = !1, Ou(t, e), iu && (ou = !0), iu = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? Ou(t, e) : Ul(e, !1));
				break;
			case 30:
				r = iu, i = Ll(), iu = !1, Ou(t, e), iu && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = mi(a, o), o = mi(n.memoizedProps, o);
				var s = gi(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, Rl = 0, t = Xl(e, n, t, o, s, a, !0), Rl !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (Ad(e, e.memoizedProps.onUpdate), Il = i) : i !== null && (i.push.apply(i, Il), Il = i), iu = e.flags & 32 ? !0 : r;
				break;
			default: Ou(t, e);
		}
	}
	function Au(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) uu(e, t.alternate, t), t = t.sibling;
	}
	function ju(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					gl(4, n, n.return), ju(n, r);
					break;
				case 1:
					bl(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && vl(n, n.return, i), ju(n, r);
					break;
				case 27: r & 2 && gm(n.stateNode, n.type, n.memoizedProps);
				case 5:
					bl(n, n.return), n.tag !== 5 && n.tag !== 27 || Cl(n), ju(n, r);
					break;
				case 6:
					Cl(n);
					break;
				case 26:
					bl(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || $l || i.parentNode.removeChild(i), ju(n, r);
					break;
				case 22:
					n.memoizedState === null && ju(n, r);
					break;
				case 30:
					bl(n, n.return), ju(n, r);
					break;
				case 7: bl(n, n.return);
				default: ju(n, r);
			}
			e = e.sibling;
		}
	}
	function Mu(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					Mu(i, a, n), hl(4, a);
					break;
				case 1:
					if (Mu(i, a, n), r = a, i = r.stateNode, typeof i.componentDidMount == "function") try {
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
					s && o & 64 && _l(a), yl(a, a.return);
					break;
				case 27: n & 2 && Ml(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || Sl(a), Mu(i, a, n), s && r === null && o & 4 && El(a), yl(a, a.return);
					break;
				case 6:
					Sl(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || Ql || Km(bm(c.ownerDocument), a.type, c), Mu(i, a, n), s && r === null && o & 4 && El(a), yl(a, a.return);
					break;
				case 12:
					Mu(i, a, n);
					break;
				case 31:
					Mu(i, a, n), s && o & 4 && yu(i, a);
					break;
				case 13:
					Mu(i, a, n), s && o & 4 && bu(i, a);
					break;
				case 22:
					a.memoizedState === null && Mu(i, a, n), yl(a, a.return);
					break;
				case 30:
					Mu(i, a, n), yl(a, a.return);
					break;
				case 7: yl(a, a.return);
				default: Mu(i, a, n);
			}
			t = t.sibling;
		}
	}
	function Nu(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && ja(n));
	}
	function Pu(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && ja(e));
	}
	function Fu(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) Iu(e, t, n, r), t = t.sibling;
		else i && Yl(t);
	}
	function Iu(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && Jl(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				Fu(e, t, n, r), a & 2048 && hl(9, t);
				break;
			case 1:
				Fu(e, t, n, r);
				break;
			case 3:
				Fu(e, t, n, r), i && su && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== a && (t.refCount++, a != null && ja(a)));
				break;
			case 12:
				if (a & 2048) {
					Fu(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						df(t, t.return, e);
					}
				} else Fu(e, t, n, r);
				break;
			case 31:
			case 13:
				Fu(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && Jl(t), o._visibility & 2 ? Fu(e, t, n, r) : (o._visibility |= 2, Lu(e, t, n, r, !!(t.subtreeFlags & 10256) || !1))) : (i && s !== null && s.memoizedState === null && Jl(s), o._visibility & 2 ? Fu(e, t, n, r) : Ru(e, t)), a & 2048 && Nu(s, t);
				break;
			case 24:
				Fu(e, t, n, r), a & 2048 && Pu(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate, a !== null && (Vl(a.child, !0), Vl(t.child, !0))), Fu(e, t, n, r);
				break;
			default: Fu(e, t, n, r);
		}
	}
	function Lu(e, t, n, r, i) {
		for (i &&= !!(t.subtreeFlags & 10256) || !1, t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					Lu(a, o, s, c, i), hl(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, Lu(a, o, s, c, i)) : u._visibility & 2 ? Lu(a, o, s, c, i) : Ru(a, o), i && l & 2048 && Nu(o.alternate, o);
					break;
				case 24:
					Lu(a, o, s, c, i), i && l & 2048 && Pu(o.alternate, o);
					break;
				default: Lu(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function Ru(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					Ru(n, r), i & 2048 && Nu(r.alternate, r);
					break;
				case 24:
					Ru(n, r), i & 2048 && Pu(r.alternate, r);
					break;
				default: Ru(n, r);
			}
			t = t.sibling;
		}
	}
	var zu = 8192;
	function Bu(e, t, n) {
		if (e.subtreeFlags & zu) for (e = e.child; e !== null;) Vu(e, t, n), e = e.sibling;
	}
	function Vu(e, t, n) {
		switch (e.tag) {
			case 26:
				Bu(e, t, n), e.flags & zu && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && Zm(n, e)) : Qm(n, wu, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				Bu(e, t, n), e.flags & zu && (e = e.stateNode, (t & 335544128) === t && Zm(n, e));
				break;
			case 3:
			case 4:
				var r = wu;
				wu = bm(e.stateNode.containerInfo), Bu(e, t, n), wu = r;
				break;
			case 22:
				e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = zu, zu = 16777216, Bu(e, t, n), zu = r) : Bu(e, t, n));
				break;
			case 30:
				if ((e.flags & zu) !== 0 && (r = e.memoizedProps.name, r != null && r !== "auto")) {
					var i = e.stateNode;
					i.paired = null, Pl === null && (Pl = new Map()), Pl.set(r, i);
				}
				Bu(e, t, n);
				break;
			default: Bu(e, t, n);
		}
	}
	function Hu(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child, e !== null)) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function Uu(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				ru = r, Ku(r, e);
			}
			Hu(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) Wu(e), e = e.sibling;
	}
	function Wu(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				Uu(e), e.flags & 2048 && gl(9, e, e.return);
				break;
			case 3:
			case 12:
				Uu(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Gu(e)) : Uu(e);
				break;
			default: Uu(e);
		}
	}
	function Gu(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				ru = r, Ku(r, e);
			}
			Hu(e);
		}
		for (e = e.child; e !== null;) {
			switch (t = e, t.tag) {
				case 0:
				case 11:
				case 15:
					gl(8, t, t.return), Gu(t);
					break;
				case 22:
					n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, Gu(t));
					break;
				default: Gu(t);
			}
			e = e.sibling;
		}
	}
	function Ku(e, t) {
		for (; ru !== null;) {
			var n = ru;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					gl(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: ja(n.memoizedState.cache);
			}
			if (r = n.child, r !== null) r.return = n, ru = r;
			else for (n = e; ru !== null;) {
				r = ru;
				var i = r.sibling, a = r.return;
				if (mu(r), r === n) {
					ru = null;
					break;
				}
				if (i !== null) {
					i.return = a, ru = i;
					break;
				}
				ru = a;
			}
		}
	}
	var qu = {
		getCacheForType: function(e) {
			var t = Ca(ka), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return Ca(ka).controller.signal;
		}
	}, Ju = typeof WeakMap == "function" ? WeakMap : Map, Z = 0, Yu = null, Xu = null, Q = 0, Zu = 0, Qu = null, $u = !1, ed = !1, td = !1, nd = 0, rd = 0, id = 0, ad = 0, od = 0, sd = 0, cd = 0, ld = null, ud = null, dd = !1, fd = 0, pd = 0, md = 1e400, hd = null, gd = null, _d = 0, vd = null, yd = null, $ = 0, bd = 0, xd = null, Sd = null, Cd = null, wd = null, Td = null, Ed = 0, Dd = null;
	function Od() {
		return Z & 2 && Q !== 0 ? Q & -Q : L.T === null ? yt() : Mf();
	}
	function kd() {
		if (sd === 0) {
			if (!(Q & 536870912) || na) {
				var e = rt;
				rt <<= 1, !(rt & 3932160) && (rt = 262144), sd = e;
			} else sd = 536870912;
		}
		return e = K.current, e !== null && (e.flags |= 32), sd;
	}
	function Ad(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = Pp(mi(e.memoizedProps, n))), wd === null && (wd = []), wd.push(t.bind(null, r));
		}
	}
	function jd(e, t, n) {
		(e === Yu && (Zu === 2 || Zu === 9) || e.cancelPendingCommit !== null) && (Rd(e, 0), Fd(e, Q, sd, !1)), ft(e, n), Z & 2 && e === Yu || (e === Yu && (!(Z & 2) && (ad |= n), rd === 4 && Fd(e, Q, sd, !1)), wf(e));
	}
	function Md(e, t, n) {
		if (Z & 6) throw Error(i(327));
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
						$ = t, r.timeoutHandle = gp(Nd.bind(null, r, n, ud, hd, dd, t, sd, ad, cd, $u, o, "Throttled", -0, 0), a);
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
			unsuspend: vn
		}, Pl = null, Vu(t, a, d), h && (m = d, h = e.containerInfo, h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition, h != null && (m.count++, m.waitingForViewTransition = !0, m = nh.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? fd - Be() : (a & 4194048) === a ? pd - Be() : 0, m = eh(d, m), m !== null) ? ($ = a, e.cancelPendingCommit = m($d.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), Fd(e, a, o, !l)) : $d(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function Pd(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null))) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!H(a(), i)) return !1;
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
		return Z & 6 ? !0 : (Tf(0, !1), !1);
	}
	function Ld() {
		if (Xu !== null) {
			if (Zu === 0) var e = Xu.return;
			else e = Xu, ha = ma = null, es(e), ro = null, io = 0, e = Xu;
			for (; e !== null;) ml(e.alternate, e), e = e.return;
			Xu = null;
		}
	}
	function Rd(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, _p(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), $ = 0, Ld(), Yu = e, Xu = n = ji(e.current, null), Q = t, Zu = 0, Qu = null, $u = !1, ed = st(e, t), td = !1, cd = sd = od = ad = id = rd = 0, ud = ld = null, dd = !1, nd = ct(e, t), xi(), n;
	}
	function zd(e, t) {
		q = null, L.H = cc, t === qa || t === Ya ? (t = to(), Zu = 3) : t === Ja ? (t = to(), Zu = 4) : Zu = t === Ec ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, Qu = t, Xu === null && (rd = 1, bc(e, zi(t, e.current)));
	}
	function Bd() {
		var e = K.current;
		return e === null ? !0 : (Q & 4194048) === Q ? Eo === null : (Q & 62914560) === Q || Q & 536870912 ? e === Eo : !1;
	}
	function Vd() {
		var e = L.H;
		return L.H = cc, e === null ? cc : e;
	}
	function Hd() {
		var e = L.A;
		return L.A = qu, e;
	}
	function Ud() {
		rd = 4, $u || (Q & 4194048) !== Q && K.current !== null || (ed = !0), !(id & 0x7ffffff) && !(ad & 0x7ffffff) || Yu === null || Fd(Yu, Q, sd, !1);
	}
	function Wd(e, t, n) {
		var r = Z;
		Z |= 2;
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
							K.current === null && (t = !0);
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
		return t && e.shellSuspendCounter++, ha = ma = null, Z = r, L.H = i, L.A = a, Xu === null && (Yu = null, Q = 0, xi()), o;
	}
	function Gd() {
		for (; Xu !== null;) Jd(Xu);
	}
	function Kd(e, t) {
		var n = Z;
		Z |= 2;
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
							if (Za(o)) {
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
							Za(o) ? (Zu = 0, Qu = null, Yd(t)) : (Zu = 0, Qu = null, Xd(e, t, o, 7));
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
		return ha = ma = null, L.H = r, L.A = a, Z = n, Xu === null ? (Yu = null, Q = 0, xi(), rd) : 0;
	}
	function qd() {
		for (; Xu !== null && !Re();) Jd(Xu);
	}
	function Jd(e) {
		var t = al(e.alternate, e, nd);
		e.memoizedProps = e.pendingProps, t === null ? Zd(e) : Xu = t;
	}
	function Yd(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = Bc(n, t, t.pendingProps, t.type, void 0, Q);
				break;
			case 11:
				t = Bc(n, t, t.pendingProps, t.type.render, t.ref, Q);
				break;
			case 5:
				es(t);
				var r = t;
				r === ea && (na ? (ca(r), r.tag === 5 && r.stateNode != null && (ta = r.stateNode)) : (ca(r), na = !0));
			default: ml(n, t), t = Xu = Mi(t, nd), t = al(n, t, nd);
		}
		e.memoizedProps = e.pendingProps, t === null ? Zd(e) : Xu = t;
	}
	function Xd(e, t, n, r) {
		ha = ma = null, es(t), ro = null, io = 0;
		var i = t.return;
		try {
			if (Tc(e, i, t, n, Q)) {
				rd = 1, bc(e, zi(n, e.current)), Xu = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw Xu = i, t;
			rd = 1, bc(e, zi(n, e.current)), Xu = null;
			return;
		}
		t.flags & 32768 ? (na || r === 1 ? e = !0 : ed || Q & 536870912 ? e = !1 : ($u = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = K.current, r !== null && r.tag === 13 && (r.flags |= 16384))), Qd(t, e)) : Zd(t);
	}
	function Zd(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				Qd(t, $u);
				return;
			}
			e = t.return;
			var n = fl(t.alternate, t, nd);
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
			var n = pl(e.alternate, e);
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
		if (Z & 6) throw Error(i(327));
		if (t !== null) {
			if (t === e.current) throw Error(i(177));
			e === Yu && (Xu = Yu = null, Q = 0), yd = t, vd = e, $ = n, xd = a, Sd = r, ef(e, t, n, s, c, l, f);
		}
	}
	function ef(e, t, n, r, i, a, o) {
		var s = t.lanes | t.childLanes;
		if (bd = s, s |= bi, pt(e, n, s, r, i, a), wd = null, (n & 335544064) === n ? (Td = Pa(e), r = 10262) : (Td = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, _f(We, function() {
			return lf(), null;
		})) : (e.callbackNode = null, e.callbackPriority = 0), Nl = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
			r = L.T, L.T = null, i = me.p, me.p = 2, a = Z, Z |= 4;
			try {
				cu(e, t, n);
			} finally {
				Z = a, me.p = i, L.T = r;
			}
		}
		_d = 1, Nl ? Cd = Mp(o, e.containerInfo, Td, rf, af, nf, of, lf, tf, null, null) : (rf(), af(), of());
	}
	function tf(e) {
		_d !== 0 && (0, vd.onRecoverableError)(e, { componentStack: null });
	}
	function nf() {
		_d === 3 && (_d = 0, ku(yd, vd), _d = 4);
	}
	function rf() {
		if (_d === 1) {
			_d = 0;
			var e = vd, t = yd, n = $, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = L.T, L.T = null;
				var i = me.p;
				me.p = 2;
				var a = Z;
				Z |= 4;
				try {
					au = ou = !1, Tu(t, e, n), n = cp;
					var o = Wr(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && Ur(s.ownerDocument.documentElement, s)) {
						if (c !== null && Gr(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = Hr(s, h), v = Hr(s, g);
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
					Z = a, me.p = i, L.T = r;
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
				var i = Z;
				Z |= 4;
				try {
					uu(e, t.alternate, t);
				} finally {
					Z = i, me.p = r, L.T = n;
				}
			}
			_d = 3;
		}
	}
	function of() {
		if (_d === 4 || _d === 3) {
			_d = 0;
			var e = Cd;
			Cd = null, ze();
			var t = vd, n = yd, r = $, i = Sd, a = (r & 335544064) === r ? 10262 : 10256;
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
			if (i = wd, o = Td, Td = null, i !== null && (wd = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) n = (0, i[c])(o), n !== void 0 && e.finished.finally(n);
			$ & 3 && cf(), wf(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === Dd ? Ed++ : (Ed = 0, Dd = t) : (Ed = 0, Dd = null), Tf(0, !1);
		}
	}
	function sf(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, ja(t)));
	}
	function cf() {
		return Cd !== null && (Cd.skipTransition(), Cd = null), rf(), af(), of(), lf();
	}
	function lf() {
		if (_d !== 5) return !1;
		var e = vd, t = bd;
		bd = 0;
		var n = vt($), r = L.T, a = me.p;
		try {
			me.p = 32 > n ? 32 : n, L.T = null, n = xd, xd = null;
			var o = vd, s = $;
			if (_d = 0, yd = vd = null, $ = 0, Z & 6) throw Error(i(331));
			var c = Z;
			if (Z |= 4, Wu(o.current), Iu(o, o.current, s, n), Z = c, Tf(0, !1), Xe && typeof Xe.onPostCommitFiberRoot == "function") try {
				Xe.onPostCommitFiberRoot(Ye, o);
			} catch {}
			return !0;
		} finally {
			me.p = a, L.T = r, sf(e, t);
		}
	}
	function uf(e, t, n) {
		t = zi(n, t), t = Sc(e.stateNode, t, 2), e = po(e, t, 2), e !== null && (ft(e, 2), wf(e));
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
					e = zi(n, e), n = Cc(2), r = po(t, n, 2), r !== null && (wc(n, r, t, e), ft(r, 2), wf(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function ff(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new Ju();
			var i = new Set();
			r.set(t, i);
		} else i = r.get(t), i === void 0 && (i = new Set(), r.set(t, i));
		i.has(n) || (td = !0, i.add(n), e = pf.bind(null, e, t, n), t.then(e, e));
	}
	function pf(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, Yu === e && (Q & n) === n && (rd === 4 || rd === 3 && (Q & 62914560) === Q && 300 > Be() - fd ? Z & 2 ? od |= n : Rd(e, 0) : od |= n, cd === Q && (cd = 0)), wf(e);
	}
	function mf(e, t) {
		t === 0 && (t = ut()), e = wi(e, t), e !== null && (ft(e, t), wf(e));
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
			Z & 6 ? Ie(He, Ef) : Df();
		});
	}
	function Mf() {
		if (Cf === 0) {
			var e = La;
			e === 0 && (e = nt, nt <<= 1, !(nt & 261888) && (nt = 256)), Cf = e;
		}
		return Cf;
	}
	function Nf(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : _n(e);
	}
	function Pf(e, t, n, r, i) {
		if (t === "submit" && n && n.stateNode === i) {
			var a = Nf((i[Ct] || null).action), o = r.submitter;
			o && (t = (t = o[Ct] || null) ? Nf(t.formAction) : o.getAttribute("formAction"), t !== null && (a = t, o = null));
			var s = new zn("action", "action", null, r, i);
			e.push({
				event: s,
				listeners: [{
					instance: null,
					listener: function() {
						if (r.defaultPrevented) {
							if (Cf !== 0) {
								var e = new FormData(i, o);
								Ys(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), Ys(n, {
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
	for (var Ff = 0; Ff < di.length; Ff++) {
		var If = di[Ff];
		fi(If.toLowerCase(), "on" + (If[0].toUpperCase() + If.slice(1)));
	}
	fi(ri, "onAnimationEnd"), fi(ii, "onAnimationIteration"), fi(ai, "onAnimationStart"), fi("dblclick", "onDoubleClick"), fi("focusin", "onFocus"), fi("focusout", "onBlur"), fi(oi, "onTransitionRun"), fi(si, "onTransitionStart"), fi(ci, "onTransitionCancel"), fi(li, "onTransitionEnd"), Vt("onMouseEnter", ["mouseout", "mouseover"]), Vt("onMouseLeave", ["mouseout", "mouseover"]), Vt("onPointerEnter", ["pointerout", "pointerover"]), Vt("onPointerLeave", ["pointerout", "pointerover"]), Bt("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), Bt("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), Bt("onBeforeInput", [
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
						_i(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						_i(e);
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
		n = i.bind(null, t, n, e), i = void 0, !On || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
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
		Tn(function() {
			var r = a, i = bn(n), s = [];
			e: {
				var c = ui.get(e);
				if (c !== void 0) {
					var l = zn, u = e;
					switch (e) {
						case "keypress": if (Pn(n) === 0) break e;
						case "keydown":
						case "keyup":
							l = rr;
							break;
						case "focusin":
							u = "focus", l = Jn;
							break;
						case "focusout":
							u = "blur", l = Jn;
							break;
						case "beforeblur":
						case "afterblur":
							l = Jn;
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
							l = Kn;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							l = qn;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							l = or;
							break;
						case ri:
						case ii:
						case ai:
							l = Yn;
							break;
						case li:
							l = sr;
							break;
						case "scroll":
						case "scrollend":
							l = Vn;
							break;
						case "wheel":
							l = cr;
							break;
						case "copy":
						case "cut":
						case "paste":
							l = Xn;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							l = ir;
							break;
						case "submit":
							l = ar;
							break;
						case "toggle":
						case "beforetoggle": l = lr;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? c === null ? null : c + "Capture" : c;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, g = g.tag, g !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = En(m, p), g != null && d.push(Kf(m, g, h))), f) break;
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
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== yn && (u = n.relatedTarget || n.fromElement) && (Mt(u) || u[wt])) break e;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, l = l ? Mt(l) : null, l !== null && (f = o(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = Kn, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = ir, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : Pt(c), h = l == null ? u : Pt(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, Mt(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? E(c, l, Jf) : null, c !== null && Yf(s, u, c, d, !1), l !== null && f !== null && Yf(s, f, l, d, !0)));
				}
				e: {
					if (c = r ? Pt(r) : window, l = c.nodeName && c.nodeName.toLowerCase(), l === "select" || l === "input" && c.type === "file") var _ = Dr;
					else if (xr(c)) {
						if (Or) _ = Lr;
						else {
							_ = Fr;
							var v = Pr;
						}
					} else l = c.nodeName, !l || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && mn(r.elementType) && (_ = Dr) : _ = Ir;
					if (_ &&= _(e, r)) {
						Sr(s, _, n, i);
						break e;
					}
					v && v(e, c, r);
				}
				switch (v = r ? Pt(r) : window, e) {
					case "focusin":
						(xr(v) || v.contentEditable === "true") && (qr = v, Jr = r, Yr = null);
						break;
					case "focusout":
						Yr = Jr = qr = null;
						break;
					case "mousedown":
						Xr = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						Xr = !1, Zr(s, n, i);
						break;
					case "selectionchange": if (Kr) break;
					case "keydown":
					case "keyup": Zr(s, n, i);
				}
				var y;
				if (B) e: {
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
				else vr ? gr(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (pr && n.locale !== "ko" && (vr || b !== "onCompositionStart" ? b === "onCompositionEnd" && vr && (y = Nn()) : (An = i, jn = "value" in An ? An.value : An.textContent, vr = !0)), v = qf(r, b), 0 < v.length && (b = new Zn(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), y ? b.data = y : (y = _r(n), y !== null && (b.data = y)))), (y = fr ? V(e, n) : yr(e, n)) && (b = qf(r, "onBeforeInput"), 0 < b.length && (v = new Zn("onBeforeInput", "beforeinput", null, n, i), s.push({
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
			if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || a === null || (i = En(e, n), i != null && r.unshift(Kf(e, i, a)), i = En(e, t), i != null && r.push(Kf(e, i, a))), e.tag === 3) return r;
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
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = En(n, a), l != null && o.unshift(Kf(n, l, c))) : i || (l = En(n, a), l != null && o.push(Kf(n, l, c)))), n = n.return;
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
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || un(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && un(e, "" + r);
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
				pn(e, r, o);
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
				r = _n(r), e.setAttribute(n, r);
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
				r = _n(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = vn);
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
				n = _n(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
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
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = hn.get(n) || n, Jt(e, n, r);
			else return;
		}
		Kt = !0;
	}
	function tp(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				pn(e, r, o);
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
				if (typeof r == "string") un(e, r);
				else if (typeof r == "number" || typeof r == "bigint") un(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && Bf("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Bf("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = vn);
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
				an(e, o, c, l, u, s, a, !1);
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
				t = o, n = s, e.multiple = !!r, t == null ? n != null && sn(e, !!r, n, !0) : sn(e, !!r, t, !1);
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
				ln(e, r, a, o);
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
			default: if (mn(t)) {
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
				z(e, s, c, l, u, d, o, a);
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
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? sn(e, !!n, n ? [] : "", !1) : sn(e, !!n, t, !0)) : sn(e, !!n, p, !1);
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
				cn(e, p, m);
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
			default: if (mn(t)) {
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
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === vn && (e.onclick = null), jt(e);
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
		t !== null && t.tag === 5 && t.type === "form" ? Xs(t) : xm.r(e);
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
		return e = new ch(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = ki(3, null, null, t), e.current = a, a.stateNode = e, t = Aa(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, G(a), e;
	}
	function uh(e) {
		return e ? e = Di : Di;
	}
	function dh(e, t, n, r, i, a) {
		i = uh(i), r.context === null ? r.context = i : r.pendingContext = i, r = fo(t), r.payload = { element: n }, a = a === void 0 ? null : a, a !== null && (r.callback = a), n = po(e, r, t), n !== null && (jd(n, e, t), mo(n, e, t));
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
			var t = wi(e, 67108864);
			t !== null && jd(t, e, 67108864), ph(e, 67108864);
		}
	}
	function hh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = Od();
			t = _t(t);
			var n = wi(e, t);
			n !== null && jd(n, e, t), ph(e, t);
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
									wf(a), !(Z & 6) && (md = Be() + 500, Tf(0, !1));
								}
							}
							break;
						case 31:
						case 13: s = wi(a, 2), s !== null && jd(s, a, 2), Id(), ph(a, 2);
					}
					if (a = bh(r), a === null && Gf(e, t, r, xh, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else Gf(e, t, r, null, n);
		}
	}
	function bh(e) {
		return e = bn(e), Sh(e);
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
				yn = r, n.target.dispatchEvent(r), yn = null;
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
				a !== null && (e.splice(t, 3), t -= 3, Ys(a, {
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
		dh(t.current, Od(), e, t, null, null);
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
		var n = !1, r = "", o = _c, s = vc, c = yc;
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
// src/components/workbench/log.ts
function z(e, t = {}) {
	let n = new Date().toISOString();
	console.info(`[wb] ${e}`, t), typeof window < "u" && window.dispatchEvent(new CustomEvent("wb:action", { detail: {
		name: e,
		at: n,
		...t
	} }));
}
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
}, Vn = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, Hn = /^\((?:(\w[\w-]*):)?(.+)\)$/i, Un = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, Wn = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, Gn = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, Kn = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, qn = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, Jn = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, Yn = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, Xn = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, Zn = (e) => Un.test(e), Qn = (e) => !!e && !Number.isNaN(Number(e)), $n = (e) => !!e && Number.isInteger(Number(e)), er = (e) => e.endsWith("%") && Qn(e.slice(0, -1)), tr = (e) => Wn.test(e), nr = () => !0, rr = (e) => (Gn.test(e) || Kn.test(e)) && !qn.test(e), ir = (e) => Jn.test(e) && !qn.test(e), ar = () => !1, or = (e) => Yn.test(e), sr = (e) => Xn.test(e), cr = (e) => !B(e) && !V(e), lr = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), ur = (e) => Dr(e, jr, ar), B = (e) => Vn.test(e), dr = (e) => Dr(e, Mr, rr), fr = (e) => Dr(e, Nr, ir), pr = (e) => Dr(e, Pr, Qn), mr = (e) => Dr(e, Ir, nr), hr = (e) => Dr(e, Fr, ar), gr = (e) => Dr(e, kr, ar), _r = (e) => Dr(e, Ar, sr), vr = (e) => Dr(e, Lr, or), V = (e) => Hn.test(e), yr = (e) => Or(e, Mr), br = (e) => Or(e, Nr, !0), xr = (e) => Or(e, Fr), Sr = (e) => Or(e, kr), Cr = (e) => Or(e, jr), wr = (e) => Or(e, Ar), Tr = (e) => Or(e, Lr, !0), Er = (e) => Or(e, Ir, !0), Dr = (e, t, n) => {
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
		V,
		B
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
		V,
		B,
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
		V,
		B
	], D = () => [
		"auto",
		{ span: [
			"full",
			$n,
			V,
			B
		] },
		$n,
		V,
		B
	], O = () => [
		$n,
		"auto",
		V,
		B
	], k = () => [
		"auto",
		"min",
		"max",
		"fr",
		Qn,
		V,
		B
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
		V,
		B
	], te = () => [
		...b(),
		Sr,
		gr,
		{ position: [V, B] }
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
		{ size: [V, B] }
	], ie = () => [
		er,
		yr,
		dr
	], ae = () => [
		"",
		"none",
		"full",
		l,
		V,
		B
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
		V,
		B
	], I = () => [
		"none",
		Qn,
		V,
		B
	], de = () => [
		"none",
		Qn,
		V,
		B
	], fe = () => [
		Qn,
		V,
		B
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
				B,
				V,
				g
			] }],
			container: ["container"],
			"container-type": [{ "@container": [
				"",
				"normal",
				"size",
				V,
				B
			] }],
			"container-named": [lr],
			columns: [{ columns: [
				Qn,
				"auto",
				B,
				V,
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
				V,
				B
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
				V,
				B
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
				V,
				B
			] }],
			grow: [{ grow: [
				"",
				Qn,
				V,
				B
			] }],
			shrink: [{ shrink: [
				"",
				Qn,
				V,
				B
			] }],
			order: [{ order: [
				$n,
				"first",
				"last",
				"none",
				V,
				B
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
				V,
				B
			] }],
			"font-family": [{ font: [
				xr,
				hr,
				t
			] }],
			"font-features": [{ "font-features": [V, B] }],
			"fvn-normal": ["normal-nums"],
			"fvn-ordinal": ["ordinal"],
			"fvn-slashed-zero": ["slashed-zero"],
			"fvn-figure": ["lining-nums", "oldstyle-nums"],
			"fvn-spacing": ["proportional-nums", "tabular-nums"],
			"fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
			tracking: [{ tracking: [
				i,
				V,
				B
			] }],
			"line-clamp": [{ "line-clamp": [
				Qn,
				"none",
				V,
				B
			] }],
			leading: [{ leading: [
				"none",
				a,
				...w()
			] }],
			"list-image": [{ "list-image": [
				"none",
				V,
				B
			] }],
			"list-style-position": [{ list: ["inside", "outside"] }],
			"list-style-type": [{ list: [
				"disc",
				"decimal",
				"none",
				V,
				B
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
				V,
				B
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
				V,
				B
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
				V,
				B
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
				V,
				B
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
						V,
						B
					],
					radial: [
						"",
						V,
						B
					],
					conic: [
						"",
						$n,
						V,
						B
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
				V,
				B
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
				V,
				B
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
				V,
				B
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
			"mask-image-radial": [{ "mask-radial": [V, B] }],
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
				V,
				B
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
				V,
				B
			] }],
			filter: [{ filter: [
				"",
				"none",
				V,
				B
			] }],
			blur: [{ blur: ue() }],
			brightness: [{ brightness: [
				Qn,
				V,
				B
			] }],
			contrast: [{ contrast: [
				Qn,
				V,
				B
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
				V,
				B
			] }],
			"hue-rotate": [{ "hue-rotate": [
				Qn,
				V,
				B
			] }],
			invert: [{ invert: [
				"",
				Qn,
				V,
				B
			] }],
			saturate: [{ saturate: [
				Qn,
				V,
				B
			] }],
			sepia: [{ sepia: [
				"",
				Qn,
				V,
				B
			] }],
			"backdrop-filter": [{ "backdrop-filter": [
				"",
				"none",
				V,
				B
			] }],
			"backdrop-blur": [{ "backdrop-blur": ue() }],
			"backdrop-brightness": [{ "backdrop-brightness": [
				Qn,
				V,
				B
			] }],
			"backdrop-contrast": [{ "backdrop-contrast": [
				Qn,
				V,
				B
			] }],
			"backdrop-grayscale": [{ "backdrop-grayscale": [
				"",
				Qn,
				V,
				B
			] }],
			"backdrop-hue-rotate": [{ "backdrop-hue-rotate": [
				Qn,
				V,
				B
			] }],
			"backdrop-invert": [{ "backdrop-invert": [
				"",
				Qn,
				V,
				B
			] }],
			"backdrop-opacity": [{ "backdrop-opacity": [
				Qn,
				V,
				B
			] }],
			"backdrop-saturate": [{ "backdrop-saturate": [
				Qn,
				V,
				B
			] }],
			"backdrop-sepia": [{ "backdrop-sepia": [
				"",
				Qn,
				V,
				B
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
				V,
				B
			] }],
			"transition-behavior": [{ transition: ["normal", "discrete"] }],
			duration: [{ duration: [
				Qn,
				"initial",
				V,
				B
			] }],
			ease: [{ ease: [
				"linear",
				"initial",
				_,
				V,
				B
			] }],
			delay: [{ delay: [
				Qn,
				V,
				B
			] }],
			animate: [{ animate: [
				"none",
				v,
				V,
				B
			] }],
			backface: [{ backface: ["hidden", "visible"] }],
			perspective: [{ perspective: [
				h,
				V,
				B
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
				V,
				B,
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
				V,
				B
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
				V,
				B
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
				V,
				B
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
function H(...e) {
	return Rr(on(e));
}
// ../src/skill_hall/web/model.js
var zr = s({
	CONFIG_CLI_KEYS: () => Aa,
	DEFAULT_JUDGE_MODEL: () => ia,
	EVAL_FILTERS: () => Li,
	HEAT_STEPS: () => Ya,
	HELP_WORDS: () => ua,
	JUDGE_CHOICES: () => aa,
	JUDGE_PLACEHOLDER: () => oa,
	KIND_ORDER: () => Br,
	MAX_INFRA_SHARE: () => Mi,
	MIN_K: () => 3,
	MIN_PROMPTS: () => 20,
	MODEL_NAME: () => za,
	PAGE_SIZE: () => 200,
	SCORE_FILTERS: () => pa,
	SETTINGS_SECTIONS: () => xa,
	SKILL_TABS: () => Gr,
	SKILL_TAB_LABELS: () => Kr,
	SNAG_UNKNOWN_AGENT: () => no,
	SORTS: () => Vr,
	SOURCE_SNIPPET: () => va,
	TREND_DEFAULT: () => 12,
	TREND_KINDS: () => Ha,
	TREND_RANGES: () => Ra,
	USAGE_WINDOWS: () => ja,
	agentYaml: () => Oa,
	bundlePath: () => Ti,
	changePct: () => Qa,
	checkWord: () => _a,
	columnUnits: () => Ja,
	configCommand: () => Ma,
	copyText: () => ba,
	countOf: () => li,
	counts: () => si,
	decisionKind: () => Pi,
	diffRows: () => Ci,
	diffStats: () => wi,
	durationText: () => eo,
	emptyQuery: () => qr,
	estimateTokens: () => xi,
	evalCommand: () => ea,
	evalRecords: () => Fi,
	exposedOverHttp: () => ki,
	filesReadText: () => na,
	filterRecords: () => zi,
	filterRows: () => gi,
	filterSnags: () => ao,
	findRecord: () => Ii,
	findingAdvice: () => ui,
	findingsFor: () => ii,
	forksYaml: () => Da,
	formatRoute: () => Zr,
	formatTime: () => Ei,
	formatValue: () => Si,
	gateChecks: () => Zi,
	groupSnags: () => so,
	heatLevel: () => Xa,
	helpNumbers: () => fa,
	helpState: () => da,
	hurtSentence: () => Fa,
	hurtingSkills: () => ha,
	ignoreYaml: () => Ea,
	indexCatalog: () => Qr,
	intervalRows: () => Ki,
	isLoopbackHost: () => Oi,
	judgeOf: () => sa,
	knownForkSnippet: () => La,
	labelsText: () => Wi,
	latestHelpRecord: () => ga,
	lintText: () => ta,
	loadedBy: () => ni,
	modelGaps: () => Va,
	moneyText: () => Pa,
	nextStep: () => di,
	offered: () => ci,
	own: () => Ur,
	paginate: () => vi,
	parseRoute: () => Xr,
	pctText: () => Ji,
	promptRows: () => Xi,
	queryString: () => Yr,
	rangeText: () => Yi,
	rankFindings: () => oi,
	reachedBy: () => ti,
	recordState: () => Bi,
	relativeTime: () => Di,
	risingFading: () => $a,
	runsBefore: () => qa,
	runsByVerdict: () => Ka,
	scanText: () => ra,
	scorecardRows: () => ma,
	searchedFolders: () => ya,
	setupWarnings: () => ca,
	sharedBy: () => pi,
	shellWord: () => $i,
	skillActions: () => Ia,
	skillRows: () => mi,
	skillTiles: () => Na,
	skillTrendRows: () => Za,
	snagFacets: () => oo,
	snagList: () => ro,
	sortRows: () => _i,
	sourceItem: () => wa,
	sourcesYaml: () => Ta,
	splitFrontmatter: () => bi,
	splitLines: () => yi,
	tierCounts: () => la,
	tiersOf: () => hi,
	toolLoadsSkill: () => ei,
	toolName: () => $r,
	toolSubline: () => Ai,
	toolsReaching: () => ri,
	trackCells: () => qi,
	trendNames: () => Ga,
	trendsForModel: () => Ba,
	trustChecks: () => Gi,
	tryText: () => Qi,
	uiYaml: () => ka,
	verdictCounts: () => Vi,
	verdictKind: () => Ni,
	weekLabel: () => Wa,
	whenText: () => ji,
	yamlScalar: () => Sa
}), Br = [
	"DUPLICATE",
	"FORK",
	"PARSE",
	"UNREADABLE"
], Vr = {
	name: "Name",
	findings: "Findings first",
	copies: "Most copies",
	size: "Largest body",
	tools: "Most agent tools"
}, Hr = new Set([...Br, "none"]);
function Ur(e, t) {
	return typeof e == "object" && e && Object.hasOwn(e, t) ? e[t] : void 0;
}
function Wr(e, t) {
	return e < t ? -1 : +(e > t);
}
var Gr = [
	"overview",
	"copies",
	"text",
	"evals",
	"files"
], Kr = {
	overview: "Overview",
	copies: "Copies",
	text: "SKILL.md",
	evals: "Evals",
	files: "Files"
};
function qr() {
	return {
		q: "",
		source: "",
		finding: "",
		tier: "",
		sort: "name",
		page: 1
	};
}
function Jr(e) {
	let t = qr();
	t.q = e.get("q") || "";
	let n = e.get("source") || "";
	t.source = /^[1-9][0-9]{0,5}$/.test(n) ? n : "";
	let r = e.get("finding") || "";
	t.finding = Hr.has(r) ? r : "", t.tier = e.get("tier") || "";
	let i = e.get("sort") || "name";
	t.sort = Object.hasOwn(Vr, i) ? i : "name";
	let a = Number.parseInt(e.get("page") || "1", 10);
	return t.page = Number.isFinite(a) && a >= 1 ? a : 1, t;
}
function Yr(e) {
	let t = {
		...qr(),
		...e || {}
	}, n = new URLSearchParams();
	return t.q && n.set("q", t.q), t.source && n.set("source", String(t.source)), t.finding && n.set("finding", t.finding), t.tier && n.set("tier", t.tier), t.sort && t.sort !== "name" && n.set("sort", t.sort), t.page && Number(t.page) > 1 && n.set("page", String(t.page)), n.toString();
}
function Xr(e) {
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
		query: Jr(new URLSearchParams(n))
	};
	if (a === "skill" && o.length === 1 && o[0] !== "") return {
		view: "skill",
		name: o[0]
	};
	if (a === "skill" && o.length === 2 && o[0] !== "" && Gr.includes(o[1])) return o[1] === "overview" ? {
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
			weeks: Ra.some(([e]) => e === t) ? t : 12
		};
		return r !== null && za.test(r) && (i.model = r), i;
	}
	if (a === "improve" && o.length === 0) return { view: "improve" };
	if (a === "snags" && o.length === 0) {
		let e = new URLSearchParams(n), t = { view: "snags" }, r = e.get("skill"), i = e.get("agent");
		return r && (t.skill = r), i && to.test(i) && (t.agent = i), t;
	}
	if (a === "evals" && o.length === 0) {
		let e = new URLSearchParams(n).get("show") || "all";
		return {
			view: "evals",
			show: Ri.has(e) ? e : "all"
		};
	}
	if (a === "settings" && o.length === 0) return {
		view: "settings",
		section: xa[0][0]
	};
	if (a === "settings" && o.length === 1 && xa.some(([e]) => e === o[0])) return {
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
function Zr(e) {
	let t = encodeURIComponent;
	switch (e && e.view) {
		case "skills": {
			let t = Yr(e.query);
			return t ? `#/skills?${t}` : "#/skills";
		}
		case "skill": return e.tab && e.tab !== "overview" && Gr.includes(e.tab) ? `#/skill/${t(e.name)}/${e.tab}` : `#/skill/${t(e.name)}`;
		case "diff": return `#/skill/${t(e.name)}/diff/${t(String(e.variant).replace(/^sha256:/, ""))}`;
		case "improve": return "#/improve";
		case "snags": {
			let t = new URLSearchParams();
			typeof e.skill == "string" && e.skill && t.set("skill", e.skill), typeof e.agent == "string" && to.test(e.agent) && t.set("agent", e.agent);
			let n = t.toString();
			return n ? `#/snags?${n}` : "#/snags";
		}
		case "tools": return "#/tools";
		case "sources": return "#/sources";
		case "scorecard": return "#/scorecard";
		case "trends": {
			let t = new URLSearchParams();
			e.weeks && e.weeks !== 12 && Ra.some(([t]) => t === e.weeks) && t.set("weeks", String(e.weeks)), typeof e.model == "string" && za.test(e.model) && t.set("model", e.model);
			let n = t.toString();
			return n ? `#/trends?${n}` : "#/trends";
		}
		case "evals": return e.show && e.show !== "all" && Ri.has(e.show) ? `#/evals?show=${e.show}` : "#/evals";
		case "settings": return e.section && e.section !== xa[0][0] ? `#/settings/${t(e.section)}` : "#/settings";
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
function Qr(e) {
	return {
		catalog: e,
		instances: new Map(e.instances.map((e) => [e.id, e])),
		skills: new Map(e.skills.map((e) => [e.name, e])),
		tools: new Map(e.agent_tools.map((e) => [e.id, e])),
		sources: new Map(e.sources.map((e) => [e.index, e]))
	};
}
function $r(e, t) {
	let n = e.tools.get(t);
	return n ? n.name : t;
}
function ei(e, t) {
	return !t || e.agent_tools.includes(t);
}
function ti(e, t) {
	return (e.reached_by || []).some((e) => e.agent_tool === t);
}
function ni(e, t) {
	return (e.reached_by || []).some((e) => e.agent_tool === t && e.loaded);
}
function ri(e) {
	return [...new Set((e.reached_by || []).map((e) => e.agent_tool))];
}
function ii(e, t) {
	let n = e.catalog.findings;
	return t ? n.filter((n) => {
		if (n.kind === "DUPLICATE") return n.agent_tool === t;
		if (n.kind === "FORK") {
			let r = e.skills.get(n.name);
			return !!r && r.agent_tools.includes(t);
		}
		return n.kind !== "PARSE" || (n.instances || []).some((n) => {
			let r = e.instances.get(n);
			return !!r && ti(r, t);
		});
	}) : n.slice();
}
function ai(e) {
	let t = Br.indexOf(e);
	return t < 0 ? Br.length : t;
}
function oi(e) {
	return e.slice().sort((e, t) => ai(e.kind) - ai(t.kind));
}
function si(e, t) {
	let n = e.catalog.skills.filter((e) => ei(e, t)), r = new Map(Br.map((e) => [e, 0]));
	for (let n of ii(e, t)) r.has(n.kind) && r.set(n.kind, r.get(n.kind) + 1);
	let i = t ? e.catalog.instances.filter((e) => ni(e, t)).length : e.catalog.summary.instances;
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
function ci(e, t, n) {
	return !t || e.some(([e]) => e === t) ? e : [...e, [t, `${t} (${n})`]];
}
function li(e, t, n = `${t}s`) {
	return `${e} ${e === 1 ? t : n}`;
}
function ui(e, t) {
	let n = (t.paths || []).slice();
	if (t.kind === "HURTS") {
		let r = t.agent_tools.map((t) => $r(e, t)).join(", ");
		return {
			finding: t,
			title: `${t.name} makes answers worse`,
			action: `${t.message}. Take it out of the folders ${r} ${t.agent_tools.length === 1 ? "loads" : "load"}, or improve it and test the new version.`,
			where: n
		};
	}
	if (t.kind === "DUPLICATE") {
		let r = $r(e, t.agent_tool);
		return {
			finding: t,
			title: `${r} reads ${li(n.length, "copy", "copies")} of ${t.name}`,
			action: `Decide which copy ${r} should load, then remove or rename the others, or turn off the plugin that brings one in.`,
			where: n
		};
	}
	return t.kind === "FORK" ? {
		finding: t,
		title: `${t.name} has a copy that differs from its reference`,
		action: "Make the copy match the reference, or add its location to known_forks with the reason it differs.",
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
function di(e, t, n = null) {
	let r = ha(e, t, n)[0] || oi(ii(e, t))[0];
	return r ? ui(e, r) : null;
}
function fi(e, t) {
	let n = t.instances.map((t) => e.instances.get(t)).filter(Boolean);
	return n.find((e) => e.variant === t.reference_variant) || n[0] || null;
}
function pi(e, t) {
	let n = 0;
	for (let r of t.instances) {
		let t = e.instances.get(r);
		t && (n = Math.max(n, ri(t).length));
	}
	return n >= 2 ? n : 0;
}
function mi(e, t) {
	let n = new Map();
	for (let r of ii(e, t)) {
		if (!r.name) continue;
		let e = n.get(r.name) || [];
		e.includes(r.kind) || e.push(r.kind), n.set(r.name, e);
	}
	return e.catalog.skills.filter((e) => ei(e, t)).map((t) => {
		let r = t.instances.map((t) => e.instances.get(t)).filter(Boolean), i = fi(e, t), a = r.flatMap((e) => (e.sources || []).filter((e) => e.in_layout));
		return {
			name: t.name,
			description: i ? i.description : "",
			findings: (n.get(t.name) || []).sort((e, t) => ai(e) - ai(t)),
			shared: pi(e, t),
			tools: t.agent_tools.slice(),
			copies: t.instances.length,
			variants: t.variants.length,
			sources: [...new Set(a.map((e) => e.source))].sort((e, t) => e - t),
			tiers: [...new Set(a.map((e) => e.tier).filter((e) => typeof e == "string" && e))].sort(),
			bodyTokens: i ? i.body_tokens_estimate : 0
		};
	});
}
function hi(e) {
	return [...new Set(e.flatMap((e) => e.tiers))].sort();
}
function gi(e, t) {
	let n = {
		...qr(),
		...t || {}
	}, r = n.q.trim().toLowerCase(), i = n.source ? Number(n.source) : 0;
	return e.filter((e) => (!r || e.name.toLowerCase().includes(r) || (e.description || "").toLowerCase().includes(r)) && (!i || e.sources.includes(i)) && (!n.tier || e.tiers.includes(n.tier)) && (!n.finding || (n.finding === "none" ? e.findings.length === 0 : e.findings.includes(n.finding))));
}
function _i(e, t) {
	let n = (e, t) => Wr(e.name, t.name), r = {
		name: n,
		findings: (e, t) => t.findings.length - e.findings.length || (e.findings.length ? ai(e.findings[0]) - ai(t.findings[0]) : 0) || n(e, t),
		copies: (e, t) => t.copies - e.copies || n(e, t),
		size: (e, t) => t.bodyTokens - e.bodyTokens || n(e, t),
		tools: (e, t) => t.tools.length - e.tools.length || n(e, t)
	};
	return e.slice().sort(r[Object.hasOwn(r, t) ? t : "name"]);
}
function vi(e, t, n = 200) {
	let r = Math.max(1, Math.ceil(e.length / n)), i = Math.min(Math.max(1, Number(t) || 1), r);
	return {
		items: e.slice((i - 1) * n, i * n),
		page: i,
		pages: r,
		total: e.length
	};
}
function yi(e) {
	let t = String(e).split("\n");
	return t.length > 0 && t[t.length - 1] === "" && t.pop(), t.map((e) => e.endsWith("\r") ? e.slice(0, -1) : e);
}
function bi(e) {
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
function xi(e) {
	return Math.ceil(Math.max(0, Number(e) || 0) / 4);
}
function Si(e) {
	return typeof e == "string" ? e : Array.isArray(e) && e.every((e) => typeof e == "string") ? e.join(", ") : JSON.stringify(e);
}
function Ci(e) {
	return (e || []).map((e, t) => {
		let n = "ctx";
		return t < 2 && (e.startsWith("--- ") || e.startsWith("+++ ")) ? n = "meta" : e.startsWith("@@") ? n = "hunk" : e.startsWith("+") ? n = "add" : e.startsWith("-") ? n = "del" : e.startsWith("\\") && (n = "meta"), {
			kind: n,
			text: e
		};
	});
}
function wi(e) {
	let t = 0, n = 0;
	for (let r of Ci(e.lines)) r.kind === "add" ? t += 1 : r.kind === "del" && (n += 1);
	return {
		adds: t,
		dels: n
	};
}
function Ti(e) {
	return typeof e == "string" && /^(texts\/[0-9a-f]{64}\.txt|diffs\/[0-9a-f]{32}\.json)$/.test(e) ? e : null;
}
function Ei(e) {
	let t = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(String(e || ""));
	return t ? `${t[1]} ${t[2]} UTC` : String(e || "");
}
function Di(e, t = Date.now()) {
	let n = Date.parse(String(e || ""));
	if (!Number.isFinite(n)) return "";
	let r = Math.round((Number(t) - n) / 1e3);
	if (r < 0) return Ei(e);
	if (r < 60) return "just now";
	if (r < 3600) return `${Math.floor(r / 60)} min ago`;
	if (r < 86400) return `${Math.floor(r / 3600)} h ago`;
	let i = Math.floor(r / 86400);
	return i === 1 ? "yesterday" : i < 7 ? `${i} days ago` : Ei(e);
}
function Oi(e) {
	let t = String(e || "").toLowerCase().replace(/^\[|\]$/g, "");
	return t === "localhost" || t === "::1" || /^127(\.\d{1,3}){3}$/.test(t);
}
function ki(e) {
	return !!e && e.protocol === "http:" && !Oi(e.hostname);
}
function Ai(e, t, n) {
	let r = e.catalog.skills.filter((e) => ei(e, t)).length, i = n && n.sources && n.sources.by_tool ? Ur(n.sources.by_tool, t) : void 0;
	return typeof i == "number" && i > 0 ? `${li(r, "skill")} · usage recorded` : li(r, "skill");
}
function ji(e, t = new Date(), { locale: n = void 0, timeZone: r = void 0 } = {}) {
	let i = Ei(e), a = new Date(String(e || ""));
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
	}).format(a) : l < 60 ? "just now" : l < 3600 ? `${li(Math.floor(l / 60), "minute")} ago` : u === 0 ? `today, ${s}` : u === 1 ? `yesterday, ${s}` : u < 7 ? `${li(u, "day")} ago` : new Intl.DateTimeFormat(n, {
		...o,
		dateStyle: "medium"
	}).format(a), {
		text: d,
		exact: i
	};
}
var Mi = .1;
function Ni(e) {
	return e === "helps" || e === "better" ? "helps" : e === "hurts" || e === "worse" ? "hurts" : e === "no detectable effect" ? "none" : "noverdict";
}
function Pi(e) {
	let t = String(e || "");
	return t === "accept" ? "helps" : t.startsWith("reject") ? "hurts" : "noverdict";
}
function Fi(e) {
	let t = e && e.measures;
	return t && Array.isArray(t.evals) ? t.evals : null;
}
function Ii(e, t, n) {
	return (Fi(e) || []).find((e) => e.skill === t && e.id === n) || null;
}
var Li = [
	["all", "All"],
	["helps", "Helps"],
	["hurts", "Hurts"],
	["noverdict", "No verdict"],
	["new", "New versions"]
], Ri = new Set(Li.map(([e]) => e));
function zi(e, t) {
	let n = e || [];
	return t === "new" ? n.filter((e) => e.kind === "new-version") : t === "helps" || t === "hurts" || t === "noverdict" ? n.filter((e) => e.kind !== "new-version" && Bi(e).kind === t) : n.slice();
}
function Bi(e) {
	if (e.kind === "new-version") {
		let t = e.result.decision || "";
		return {
			kind: Pi(t),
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
		kind: Ni(t),
		word: t || "no verdict",
		why: ""
	};
}
function Vi(e, t) {
	let n = new Map([
		["helps", 0],
		["hurts", 0],
		["none", 0],
		["noverdict", 0],
		["unmeasured", 0]
	]);
	for (let r of t) {
		let t = e ? Ur(e.skills, r) : null, i = t ? t.with_without : null, a = i ? i.verdict === "not loaded" || !i.reportable ? "noverdict" : Ni(i.verdict) : "unmeasured";
		n.set(a, n.get(a) + 1);
	}
	return Object.fromEntries(n);
}
function Hi(e) {
	let t = null;
	for (let n of e) typeof n == "number" && (t = (t || 0) + n);
	return t;
}
function Ui(e, t) {
	return typeof e == "number" && typeof t == "number" && t > 0 ? e / t : null;
}
function Wi(e) {
	if (!e || typeof e.pairs != "number" || typeof e.agree != "number" || !e.pairs) return null;
	let t = (e) => `${Math.round(e * 100)}%`, n = `agreed with ${e.labeler === "model" ? `${e.labeler_model || "a model"} (a model, not a person)` : "a person"} on ${e.agree} of ${li(e.pairs, "pair")}`;
	return typeof e.rate == "number" && (n += ` (${t(e.rate)}` + (Array.isArray(e.interval) ? `, 95% interval ${t(e.interval[0])} to ${t(e.interval[1])})` : ")")), typeof e.opposite == "number" && typeof e.both_picked == "number" && (n += `; picked the other answer on ${e.opposite} of ${e.both_picked} where both picked one`), e.enough || (n += "; too few pairs to lean on"), n;
}
function Gi(e) {
	let t = [], n = (e, n, r) => t.push({
		state: e,
		label: n,
		detail: r
	}), r = e.kind === "new-version" ? e.comparisons.candidate_vs_current : e.comparisons.vs_without, i = e.method.k, a = r ? r.prompts : null, o = e.method.min_prompts || 20;
	typeof a == "number" && typeof i == "number" ? n(a >= o && i >= 3 ? "ok" : "fail", "Enough data", `${li(a, "prompt")}, k = ${i} (needs ${o} and 3)`) : n("unchecked", "Enough data", "not recorded");
	let s = Object.entries(e.arms || {}), c = s.map(([e, t]) => {
		let n = typeof t.attempts == "number";
		return typeof t.activated_attempts == "number" && n ? `${e} ${t.activated_attempts} of ${li(t.attempts, "attempt")}` : n ? `${e}: ${li(t.attempts, "attempt")}, loads not recorded` : `${e} not recorded`;
	}).join(" · ");
	if (e.kind === "new-version") n(s.length > 0 && s.every(([, e]) => (e.activated_attempts || 0) > 0) ? "ok" : "fail", "Both versions loaded the skill", c || "not recorded");
	else {
		let t = (e.arms || {}).with;
		n(t && (t.activated_attempts || 0) > 0 ? "ok" : "fail", "Skill loaded", c || "not recorded");
	}
	let l = e.judge_check;
	l && l.passed !== null && l.passed !== void 0 ? n(l.passed ? "ok" : "fail", "Judge canaries", typeof l.canary_wins == "number" && typeof l.pairs == "number" ? `preferred ${l.canary_wins} of ${li(l.pairs, "canary pair")}` : "passed or failed, counts not recorded") : n("unchecked", "Judge canaries", "not recorded"), r && typeof r.swap_agreement == "number" ? n("info", "Swap agreement", `${Math.round(r.swap_agreement * 100)}% of pairs judged the same in both orders`) : n("unchecked", "Swap agreement", "not recorded");
	let u = Hi(s.map(([, e]) => e.spec_leaks));
	n(u === null ? "unchecked" : u === 0 ? "ok" : "fail", "Spec leaks", u === null ? "not recorded" : li(u, "attempt"));
	let d = Hi(s.map(([, e]) => e.infra_errors)), f = Hi(s.map(([, e]) => e.attempts)), p = Math.max(0, ...s.map(([, e]) => Ui(e.infra_errors, e.attempts) || 0));
	if (n(d === null ? "unchecked" : p <= .1 ? "ok" : "fail", "Infrastructure errors", d === null ? "not recorded" : `${d} of ${li(f, "attempt")} (limit ${Math.round(Mi * 100)}% of an arm)`), r && r.sign_flip_p) {
		let e = Math.min(r.sign_flip_p[0], r.sign_flip_p[1]);
		n("info", "Sign-flip test", `one-sided p = ${e < .001 ? "below 0.001" : e.toFixed(3)}`);
	} else n("unchecked", "Sign-flip test", "not recorded");
	r && typeof r.length_controlled == "number" ? n("info", "Length-controlled win rate", `${Math.round(r.length_controlled * 100)}%`) : n("unchecked", "Length-controlled win rate", "not recorded");
	let m = Hi(s.map(([, e]) => e.no_answer));
	n("info", "No answer, counted as lost", m === null ? "not recorded" : li(m, "attempt")), n(e.method.sandbox ? "info" : "unchecked", "Sandbox", e.method.sandbox === "container" ? "container: the agent saw a staged copy of the task files" : e.method.sandbox === "host" ? "host: the user's whole file system, with caliper's cheat check alone" : "not recorded"), n(e.method.home ? e.method.home === "scratch" ? "ok" : "fail" : "unchecked", "Home", e.method.home === "scratch" ? "scratch: none of the user's settings, memory or history reached the run" : e.method.home === "user" ? "the user's own: their settings and history could reach the agent and grader" : "not recorded");
	let h = Wi(e.judge_labels);
	return n(e.judge_labels ? e.judge_labels.enough ? "info" : "fail" : "unchecked", "Judge against labels", h || "this judge (model and prompt) has not been checked: skill-hall judge-check"), r && r.verdict_note && n("info", "Verdict withdrawn", r.verdict_note), t;
}
function Ki(e) {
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
function qi(e, t, n = 50) {
	let r = (e) => Math.min(n - 1, Math.max(0, Math.floor(e * n))), i = Array.isArray(e) && e.length === 2 && e.every((e) => typeof e == "number");
	return {
		lo: i ? r(e[0]) : -1,
		hi: i ? r(e[1]) : -1,
		at: typeof t == "number" ? r(t) : -1
	};
}
function Ji(e) {
	return typeof e == "number" ? `${Math.round(e * 100)}%` : "-";
}
function Yi(e) {
	return e ? `${Math.round(e[0] * 100)} to ${Math.round(e[1] * 100)}%` : "-";
}
function Xi(e) {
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
function Zi(e) {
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
	a && n("info", "Judge gain", fa(a) + (a.verdict ? `: ${a.verdict}` : ": no verdict recorded"));
	let o = e.cost || {}, s = (e) => typeof e == "number" ? `${e.toFixed(2)}x` : "-";
	n(o.flag ? "fail" : "info", "Cost against the version in use", `tokens ${s(o.tokens_ratio)}, time ${s(o.wall_ratio)} (flagged above 2x)`);
	let c = e.held_out || {};
	return n(c.ran ? c.passed ? "ok" : "fail" : "info", "Held-out spec", c.ran ? `${c.passed ? "passed" : "failed"}, use ${c.use} of ${c.budget}` : `not run${typeof e.try == "number" ? `; ${Qi(e.try, e.method.max_dev_tries ?? 3)}` : ""}`), e.candidate_folder && n("info", "Candidate folder", `sha256 ${e.candidate_folder}...`), t;
}
function Qi(e, t) {
	return e > t ? `try ${e}, past the limit of ${t}: confirm on held-out prompts` : `try ${e} of ${t} on this spec`;
}
function $i(e) {
	let t = String(e);
	return /^[A-Za-z0-9_./:=@%+,-]+$/.test(t) ? t : `'${t.replace(/'/g, "'\\''")}'`;
}
function ea(e, t) {
	let n = e || {}, r = Array.isArray(t) && t.length ? t : ["skill-hall", "COMMAND"], i = [...r, n.spec || "SPEC"];
	n.skill && i.push("--skill", n.skill);
	let a = Number.parseInt(n.k, 10);
	Number.isFinite(a) && a !== 3 && i.push("--k", String(a));
	let o = sa(n);
	return o && i.push("--judge-model", o), n.candidate ? (i.push("--candidate", n.candidateMd || "SKILL.md"), n.heldOut && i.push("--held-out", n.heldOut)) : n.noPlacebo && i.push("--no-placebo"), n.container && i.push("--container", n.container), i.map((e, t) => t < r.length ? e : $i(e)).join(" ");
}
function ta(e, t) {
	let n = `skill-hall lint ${t || "SKILL"}`;
	if (!e) return `not run yet: ${n}`;
	let r = e.passed ? `passes ${e.validator}` : `${li(e.problems, "problem")} (${e.validator})${e.first ? `: ${e.first}` : ""}`;
	return e.current ? r : `${r}, for an earlier version: ${n} again`;
}
function na(e, t = (e) => e) {
	if (!e) return null;
	let n = Object.entries(e.not_recorded || {}).filter(([, e]) => e > 0).map(([e, n]) => `${t(e)} ${n}`).join(", "), r = n ? `not recorded for ${n}` : "";
	if (!e.runs) return r ? `${r[0].toUpperCase()}${r.slice(1)}: skill-hall records reads from Claude Code only` : null;
	let i = (e.files || []).map(([e, t]) => `${e} in ${t}`), a = e.files_total > i.length ? `, and ${li(e.files_total - i.length, "more file")}` : "", o = i.length ? `: ${i.join(", ")}${a}` : ": no file in the skill's folder";
	return `${li(e.runs, "run")} listed ${e.runs === 1 ? "its" : "their"} reads${o}${r ? `; ${r}` : ""}`;
}
function ra(e, t) {
	let n = `skill-hall scan ${t || "SKILL"}`;
	if (!e) return `not run yet: ${n}`;
	let r = (e.ran || []).join(", ") || "no scanner", i = e.findings ? `${li(e.findings, "finding")} (${r})${e.first ? `: ${e.first}` : ""}` : `nothing found by ${r}`, a = (e.not_run || []).length ? `; not run: ${e.not_run.join(", ")}` : "";
	return e.current ? `${i}${a}` : `${i}${a}, for an earlier version: ${n} again`;
}
var ia = "claude-opus-5-5", aa = [
	["calibrated", `${ia} (calibrated, recommended)`],
	["other", "Another model (name it)"],
	["sonnet", "sonnet (Claude Code alias)"],
	["opus", "opus (Claude Code alias)"],
	["haiku", "haiku (Claude Code alias)"],
	["default", "Claude Code's default model"]
], oa = "MODEL";
function sa(e) {
	let t = e || {};
	return t.judgePick === void 0 ? t.judge || "" : t.judgePick === "calibrated" ? "" : t.judgePick === "other" ? t.judge || "MODEL" : aa.some(([e]) => e === t.judgePick) ? t.judgePick : "";
}
function ca(e, t = null) {
	let n = [], r = Number.parseInt(e.k, 10);
	return (!Number.isFinite(r) || r < 3) && n.push("k under 3: the result will not be reportable."), e.judgePick === "other" && !e.judge ? n.push(`Name the judge model: ${oa} in the command is a placeholder for a model other than the agent's.`) : sa(e) === "default" && n.push("Claude Code's default model may be the agent's own, and the judge was calibrated on another: pick the calibrated judge unless you mean to test this one."), e.skill && Array.isArray(t) && !t.includes(e.skill) && n.push(`No skill named ${e.skill} in this catalog: check the name, or the spec's own skill list.`), e.container || n.push("No container: the agent can reach your whole home folder, and only caliper's cheat check guards the spec."), e.spec || n.push("No spec named: write the path of the caliper spec file."), n;
}
function la(e) {
	let t = new Map();
	for (let n of e.catalog.skills) {
		let r = new Set();
		for (let t of n.instances) {
			let n = e.instances.get(t);
			for (let e of n && n.sources || []) e.in_layout && typeof e.tier == "string" && e.tier && r.add(e.tier);
		}
		for (let e of r) t.set(e, (t.get(e) || 0) + 1);
	}
	return [...t.entries()].sort((e, t) => Wr(e[0], t[0]));
}
var ua = {
	helps: "helps",
	hurts: "hurts",
	none: "no effect",
	noverdict: "no verdict",
	untested: "no test"
};
function da(e) {
	if (!e) return {
		kind: "untested",
		word: ua.untested
	};
	if (e.verdict === "not loaded" || e.reportable !== !0) return {
		kind: "noverdict",
		word: ua.noverdict
	};
	let t = Ni(e.verdict);
	return {
		kind: t,
		word: ua[t]
	};
}
function fa(e) {
	if (!e) return "";
	let t = typeof e.win_rate == "number", n = Array.isArray(e.interval) && e.interval.length === 2, r = typeof e.prompts == "number";
	return !t && !n && !r ? "no numbers recorded" : [
		t ? `${Ji(e.win_rate)} win` : "no win rate",
		n ? Yi(e.interval) : null,
		r ? li(e.prompts, "prompt") : "prompts not recorded"
	].filter(Boolean).join(" · ");
}
var pa = [
	["all", "All"],
	["hurts", "Hurts"],
	["untested", "No test"]
];
function ma(e, t = "all") {
	let n = (e) => +(e.help.kind === "hurts"), r = (e) => e.with_without && typeof e.with_without.win_rate == "number" ? e.with_without.win_rate : 1;
	return e.map((e) => ({
		...e,
		help: da(e.with_without)
	})).filter((e) => t === "hurts" ? e.help.kind === "hurts" : t !== "untested" || e.help.kind === "untested").sort((e, t) => n(t) - n(e) || (n(e) ? r(e) - r(t) : 0) || (t.runs || 0) - (e.runs || 0) || (t.cost_usd || 0) - (e.cost_usd || 0) || Wr(e.name, t.name));
}
function ha(e, t, n) {
	if (!n) return [];
	let r = [];
	for (let i of e.catalog.skills) {
		let a = t ? i.agent_tools.filter((e) => e === t) : i.agent_tools.slice();
		if (a.length === 0) continue;
		let o = (Ur(n.skills, i.name) || {}).with_without;
		if (da(o).kind !== "hurts") continue;
		let s = i.instances.map((t) => e.instances.get(t)).filter((e) => e && a.some((t) => ni(e, t))).map((e) => e.path), c = Ni(o.vs_placebo) === "hurts" ? ", and against the placebo too" : "";
		r.push({
			kind: "HURTS",
			name: i.name,
			agent_tools: a,
			paths: s,
			cell: o,
			message: `Answers were worse with ${i.name} in its with/without test (${fa(o)})${c}`
		});
	}
	let i = (e) => typeof e.cell.win_rate == "number" ? e.cell.win_rate : 1;
	return r.sort((e, t) => i(e) - i(t) || Wr(e.name, t.name));
}
function ga(e, t) {
	return (Fi(e) || []).find((e) => e.skill === t && e.kind !== "new-version") || null;
}
function _a(e) {
	return e && e.skills === 0 ? "nothing to check" : e.check === "pass" ? "all clear" : e.check === "fail" ? "needs attention" : e.check;
}
var va = "sources:\n  - ~/team-skills/skills";
function ya(e) {
	let t = new Set(), n = [], r = (e, r) => {
		t.has(e) || (t.add(e), n.push({
			path: e,
			what: r
		}));
	};
	for (let t of e.sources) r(t.path, t.exists === !1 ? "not on this machine" : t.skills ? li(t.skills, "skill") : "empty");
	for (let t of e.agent_tools) for (let e of t.folders || []) r(e.path, e.exists ? "empty" : "not on this machine");
	let i = e.config || {};
	return {
		folders: n,
		config: {
			path: i.path,
			what: i.found ? e.sources.length === 0 ? "no sources listed" : `${li(e.sources.length, "source")} listed` : "no configuration file yet"
		}
	};
}
async function ba(e, { clipboard: t, legacy: n }) {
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
var xa = [
	["sources", "Sources"],
	["ignore", "Ignore list"],
	["forks", "Known forks"],
	["agents", "Agent tool folders"],
	["access", "Page access"],
	["other", "Usage and checks"]
];
function Sa(e) {
	let t = String(e);
	return /^[A-Za-z0-9_~./@+-][A-Za-z0-9_~./@+ -]*$/.test(t) && !/ $/.test(t) && !/^(true|false|yes|no|y|n|on|off|null|~)$/i.test(t) && !/^[-+]?(\d[\d_]*\.?[\d_]*|\.\d+)(e[-+]?\d+)?$/i.test(t) && !/^(0[xob]|[-+]?\.(inf|nan)$|\d{4}-\d\d-\d\d)/i.test(t) ? t : JSON.stringify(t);
}
function Ca(e, t) {
	return t.length === 0 ? `${e}: []` : [`${e}:`, ...t].join("\n");
}
function wa(e) {
	return e.layout && e.layout !== "flat" ? `  - path: ${Sa(e.path)}\n    layout: ${Sa(e.layout)}` : `  - ${Sa(e.path)}`;
}
function Ta(e, t = -1) {
	return Ca("sources", (e || []).filter((e, n) => n !== t).map(wa));
}
function Ea(e, t = -1) {
	return Ca("ignore", (e || []).filter((e, n) => n !== t).map((e) => `  - ${Sa(e)}`));
}
function Da(e, t = -1) {
	return Ca("known_forks", (e || []).filter((e, n) => n !== t).map((e) => `  - path: ${Sa(e.path)}\n    reason: ${Sa(e.reason)}`));
}
function Oa(e, t) {
	let n = ["agents:", `  ${e}:`];
	return t.enabled === !1 && n.push("    enabled: false"), Array.isArray(t.folders) && n.push(t.folders.length ? "    folders:" : "    folders: []", ...t.folders.map((e) => `      - ${Sa(e)}`)), n.length === 2 ? `agents:\n  ${e}: {}` : n.join("\n");
}
function ka(e) {
	let t = e && e.host ? `\n  host: ${Sa(e.host)}` : "", n = e && e.port !== null && e.port !== void 0 ? `\n  port: ${String(e.port)}` : "";
	return t || n ? `ui:${t}${n}` : "ui: {}";
}
var Aa = new Set([
	"ui.host",
	"ui.port",
	"usage.window_days"
]), ja = [
	30,
	60,
	90,
	180
];
function Ma(e, t) {
	return Aa.has(e) ? t == null || t === "" ? `skill-hall config unset ${e}` : `skill-hall config set ${e} ${$i(t)}` : null;
}
function Na(e, t, n) {
	let r = n ? {
		key: "size",
		label: "Size",
		value: n.not_counted ? "-" : `~${n.body_tokens_estimate} tokens`,
		sub: n.not_counted ? "not counted: a link out of the skill's folder" : `body, an estimate; ${li(n.files, "file")}`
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
	let i = Ur(e.skills, t) || null, a = da(i ? i.with_without : null), o = i ? i.with_without : null, s = e.sources && typeof e.sources.usage_events == "number" ? e.sources.usage_events : null, c = i && typeof i.runs == "number" && s !== 0 ? i.runs : null, l = i && typeof i.cost_usd == "number" ? i.cost_usd : null;
	return {
		measured: !0,
		tiles: [
			{
				key: "help",
				label: "Does it help?",
				kind: a.kind,
				word: a.word,
				value: o ? Ji(o.win_rate) : "-",
				sub: o ? `${Yi(o.interval)} · ${typeof o.prompts == "number" ? li(o.prompts, "prompt") : "- prompts"}` : "no with/without test yet"
			},
			{
				key: "runs",
				label: `Runs, ${e.days} days`,
				value: c === null ? "-" : String(c),
				sub: c === null ? "no usage recorded" : i.last_used ? `last ${Ei(i.last_used)}` : "not used"
			},
			{
				key: "cost",
				label: "Cost",
				value: Pa(l),
				sub: l === null ? "not measured" : `${Pa(i.cost_per_run_usd)} a run, ${e.days} days`
			},
			r
		]
	};
}
function Pa(e) {
	return typeof e == "number" ? "$" + (e >= .01 || e === 0 ? e.toFixed(2) : e.toFixed(4)) : "-";
}
function Fa(e, t) {
	let n = t ? Xi(t.comparisons && t.comparisons.vs_without) : null;
	return n && n.rows.length ? `Answers were worse with this skill in ${n.tally.lost} of ${li(n.rows.length, "prompt")}: the blind judge preferred the answer without it (${fa(e)}).` : `Answers were worse with this skill: the blind judge preferred the answer without it (${fa(e)}).`;
}
function Ia(e, t, n, r) {
	return [...ha(e, t, n).filter((e) => e.name === r), ...oi(ii(e, t).filter((e) => e.name === r))];
}
function La(e) {
	return `known_forks:\n  - path: ${/^[~/A-Za-z0-9._@+-][A-Za-z0-9._@+/~-]*$/.test(String(e)) ? String(e) : JSON.stringify(String(e))}\n    reason: why this copy is meant to differ`;
}
var Ra = [
	[4, "4 weeks"],
	[12, "12 weeks"],
	[26, "26 weeks"]
], za = /^[A-Za-z0-9.\-_:@/[\]]{1,100}$/;
function Ba(e, t) {
	let n = ((e || {}).models || {}).by_model || {}, r = t ? Ur(n, t) : null;
	return r ? {
		...e,
		runs: r.runs || {},
		other_runs: r.other_runs || []
	} : null;
}
function Va(e) {
	let t = (e || {}).models || {}, n = Object.values(t.by_model || {}).reduce((e, t) => e + (t.total || 0), 0), r = Object.entries(t.no_model || {}).filter(([, e]) => e > 0).sort((e, t) => t[1] - e[1] || Wr(e[0], t[0]));
	return {
		known: n,
		unknown: r.reduce((e, [, t]) => e + t, 0),
		tools: r
	};
}
var Ha = [
	["helps", "helps"],
	["none", "no detectable effect"],
	["hurts", "hurts"],
	["noverdict", "no verdict"],
	["untested", "not tested"]
];
function Ua(e, t) {
	return Array.isArray(e) ? e.slice(-t) : [];
}
function Wa(e, t) {
	let n = String(e || "").replace(/^\d{4}-/, "");
	return e === t ? `${n} so far` : n;
}
function Ga(e, t) {
	return new Set([...e.skills.values()].filter((e) => ei(e, t)).map((e) => e.name));
}
function Ka(e, t, n, r) {
	let i = [
		"helps",
		"none",
		"hurts",
		"noverdict",
		"untested",
		"total"
	], a = Ua(e.weeks, r).map((e) => ({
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
		let e = t ? Ur(t.skills, i) : null, s = da(e ? e.with_without : null).kind, c = Ua(o, r);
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
function qa(e, t, n) {
	let r = (e.weeks || []).length;
	if (r < 2 * n) return null;
	let i = 0;
	for (let [a, o] of Object.entries(e.runs || {})) if (t.has(a)) for (let e of o.slice(r - 2 * n, r - n)) i += typeof e == "number" ? e : 0;
	return i;
}
function Ja(e, t, n = 40) {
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
var Ya = [
	[0, "none"],
	[1, "1"],
	[2, "2 to 4"],
	[5, "5 to 9"],
	[10, "10 to 19"],
	[20, "20 or more"]
];
function Xa(e) {
	let t = 0;
	return Ya.forEach(([n], r) => {
		e >= n && (t = r);
	}), e > 0 ? t : 0;
}
function Za(e, t, n) {
	let r = [];
	for (let [i, a] of Object.entries(e.runs || {})) {
		if (!t.has(i)) continue;
		let e = Ua(a, n), o = e.reduce((e, t) => e + t, 0), s = Ua(a, 4).reduce((e, t) => e + t, 0), c = a.length >= 8 ? a.slice(-8, -4).reduce((e, t) => e + t, 0) : null, l = 0;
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
	return r.filter((e) => e.total > 0 || e.recent > 0 || e.before > 0).sort((e, t) => t.total - e.total || Wr(e.name, t.name));
}
function Qa(e) {
	return e.before === null || e.before === 0 ? null : Math.round((e.recent - e.before) / e.before * 100);
}
function $a(e, t = 4) {
	return {
		rising: e.filter((e) => e.recent > 0 && (e.before === 0 || (Qa(e) ?? 0) > 0)).sort((e, t) => (t.before === 0 ? 1e400 : Qa(t)) - (e.before === 0 ? 1e400 : Qa(e)) || t.recent - e.recent).slice(0, t),
		fading: e.filter((e) => e.before > 0 && e.recent < e.before).sort((e, t) => Qa(e) - Qa(t) || t.before - e.before).slice(0, t)
	};
}
function eo(e) {
	return typeof e == "number" ? e < 1e4 ? `${(e / 1e3).toFixed(1)} s` : e < 12e4 ? `${Math.round(e / 1e3)} s` : `${Math.round(e / 6e4)} min` : "-";
}
var to = /^[a-z0-9][a-z0-9-]{0,40}$/, no = "unknown";
function ro(e) {
	return e && Array.isArray(e.snags) ? e.snags.filter((e) => e && typeof e.skill == "string") : [];
}
function io(e) {
	return typeof e.tool == "string" && e.tool ? e.tool : no;
}
function ao(e, { skill: t = "", agent: n = "" } = {}) {
	return e.filter((e) => (!t || e.skill === t) && (!n || io(e) === n));
}
function oo(e) {
	let t = (t) => {
		let n = new Map();
		for (let r of e) n.set(t(r), (n.get(t(r)) || 0) + 1);
		return [...n.entries()].sort((e, t) => t[1] - e[1] || Wr(e[0], t[0]));
	};
	return {
		skills: t((e) => e.skill),
		agents: t(io)
	};
}
function so(e) {
	let t = new Map();
	for (let n of e) t.has(n.skill) || t.set(n.skill, []), t.get(n.skill).push(n);
	let n = (e) => e.reduce((e, t) => String(t.ts) > e ? String(t.ts) : e, "");
	return [...t.entries()].map(([e, t]) => ({
		skill: e,
		snags: [...t].sort((e, t) => Wr(String(t.ts), String(e.ts)))
	})).sort((e, t) => Wr(n(t.snags), n(e.snags)) || Wr(e.skill, t.skill));
}
// src/app/core.tsx
var U = zr, co = (0, v.createContext)(null);
function W() {
	let e = (0, v.useContext)(co);
	if (!e) throw Error("outside the app");
	return e;
}
function lo(e) {
	let t = U.formatRoute(e);
	if (typeof t != "string" || !t.startsWith("#/")) throw Error("not a route of this page");
	return t;
}
function G({ to: e, className: t, children: n, label: r, log: i, current: a }) {
	return (0, x.jsx)("a", {
		href: lo(e),
		className: t ?? "sh-link",
		"aria-label": r,
		"aria-current": a ? "page" : void 0,
		onClick: () => z(i ?? "link.open", { to: lo(e) }),
		children: n
	});
}
var uo = {
	hurts: "bg-hurts-bg text-hurts ring-1 ring-hurts/30",
	helps: "bg-helps-bg text-helps",
	none: "bg-muted text-muted-foreground",
	noverdict: "bg-caution-bg text-caution",
	untested: "border border-dashed border-border text-muted-foreground",
	ok: "bg-helps-bg text-helps"
}, fo = {
	hurts: Yt,
	helps: Zt,
	none: Dt,
	noverdict: $e,
	untested: qe,
	ok: Le
};
function po({ kind: e, word: t, size: n = "sm", className: r }) {
	let i = fo[e] || $e;
	return (0, x.jsxs)("span", {
		"data-verdict": e,
		className: H("inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full font-semibold", n === "lg" ? "px-3 py-1.5 text-sm" : "px-2 py-0.5 text-xs", uo[e] || uo.none, r),
		children: [
			(0, x.jsx)(i, {
				className: n === "lg" ? "size-4" : "size-3.5",
				"aria-hidden": !0
			}),
			" ",
			t
		]
	});
}
var mo = {
	DUPLICATE: "Duplicate",
	FORK: "Fork",
	PARSE: "Parse error",
	UNREADABLE: "Unreadable",
	HURTS: "Hurts"
}, ho = {
	HURTS: "bg-hurts-bg text-hurts",
	DUPLICATE: "bg-dup-bg text-dup",
	FORK: "bg-fork-bg text-fork",
	PARSE: "bg-caution-bg text-caution",
	UNREADABLE: "bg-hurts-bg text-hurts"
};
function go({ kind: e }) {
	return (0, x.jsxs)("span", {
		"data-finding": e,
		className: H("inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide", ho[e] || "bg-muted text-muted-foreground"),
		children: [e === "HURTS" && (0, x.jsx)($t, {
			className: "size-3",
			"aria-hidden": !0
		}), mo[e] || e]
	});
}
function _o({ children: e, className: t }) {
	return (0, x.jsx)("span", {
		className: H("inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground", t),
		children: e
	});
}
function vo({ iso: e }) {
	let { text: t, exact: n } = U.whenText(e, new Date());
	return (0, x.jsx)("time", {
		dateTime: e || void 0,
		title: n || void 0,
		children: t
	});
}
function yo(e) {
	return e >= 1e3 ? `${(e / 1e3).toFixed(e >= 1e4 ? 0 : 1)}k` : String(e);
}
var bo = {
	helps: "bg-helps/35",
	hurts: "bg-hurts/40",
	none: "bg-muted-foreground/25",
	noverdict: "bg-caution/30"
}, xo = {
	helps: "bg-helps",
	hurts: "bg-hurts",
	none: "bg-foreground",
	noverdict: "bg-caution"
};
function So({ interval: e, rate: t, kind: n, noise: r, className: i }) {
	let a = (e) => `${Math.max(0, Math.min(100, e * 100))}%`;
	return (0, x.jsxs)("span", {
		"aria-hidden": !0,
		"data-track": "interval",
		className: H("relative block h-3 w-full min-w-24 rounded-full bg-muted", i),
		children: [
			r && (0, x.jsx)("span", {
				className: "absolute inset-y-0 rounded-full bg-info/15",
				style: {
					left: a(r[0]),
					right: `calc(100% - ${a(r[1])})`
				}
			}),
			(0, x.jsx)("span", {
				"data-half": "",
				className: "absolute inset-y-[-2px] left-1/2 border-l border-dashed border-muted-foreground/60"
			}),
			e && (0, x.jsx)("span", {
				className: H("absolute inset-y-0.5 rounded-full", bo[n] || bo.none),
				style: {
					left: a(e[0]),
					right: `calc(100% - ${a(e[1])})`
				}
			}),
			typeof t == "number" && (0, x.jsx)("span", {
				className: H("absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card", xo[n] || xo.none),
				style: { left: a(t) }
			})
		]
	});
}
function Co({ text: e, label: t, name: n = "command" }) {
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
					let t = await U.copyText(e, {
						clipboard: navigator.clipboard,
						legacy: () => (c(), document.execCommand("copy"))
					});
					z("copy", {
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
function wo({ title: e, eyebrow: t, actions: n, children: r, className: i, id: a, tone: o }) {
	return (0, x.jsxs)("section", {
		"aria-labelledby": a,
		className: H("sh-card wb-enter min-w-0 p-5", o === "hurts" && "ring-1 ring-hurts/40", i),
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
function To({ rows: e }) {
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
function K({ children: e, className: t }) {
	return (0, x.jsx)("p", {
		className: H("text-sm text-muted-foreground", t),
		children: e
	});
}
function Eo({ paths: e }) {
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
				z("paths.more", { n: e.length }), n(!0);
			},
			children: [e.length - 3, " more"]
		}) })]
	});
}
var Do = "This page was made without the local measures (a published site leaves them out). Run skill-hall ui on this machine to see them.";
function Oo({ name: e, value: t, options: n, onChange: r, label: i }) {
	return (0, x.jsx)("div", {
		role: "group",
		"aria-label": i,
		className: "inline-flex max-w-full flex-wrap gap-1 rounded-full bg-muted p-1",
		children: n.map(([n, i]) => (0, x.jsx)("button", {
			type: "button",
			"aria-pressed": n === t,
			"data-filter": String(n),
			onClick: () => {
				z(`${e}.choose`, { value: n }), r(n);
			},
			className: H("inline-flex h-8 items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", n === t && "bg-card text-foreground shadow-sm"),
			children: i
		}, String(n)))
	});
}
function ko({ value: e, options: t, label: n }) {
	return (0, x.jsx)("nav", {
		"aria-label": n,
		className: "inline-flex max-w-full flex-wrap gap-1 rounded-full bg-muted p-1",
		children: t.map(([t, n, r]) => (0, x.jsx)("a", {
			href: lo(r),
			"aria-current": t === e ? "page" : void 0,
			"data-filter": t,
			onClick: () => z("tab.open", { to: lo(r) }),
			className: H("inline-flex h-8 items-center rounded-full px-3 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", t === e && "bg-card text-foreground shadow-sm"),
			children: n
		}, t))
	});
}
// node_modules/@base-ui/utils/mergeObjects.mjs
function Ao(e, t) {
	if (e && !t) return e;
	if (!e && t) return t;
	if (e || t) return {
		...e,
		...t
	};
}
// node_modules/@base-ui/react/merge-props/mergeProps.mjs
var jo = {};
function Mo(e, t, n, r, i) {
	if (!n && !r && !i && !e) return Po(t);
	let a = Po(e);
	return t && (a = Fo(a, t)), n && (a = Fo(a, n)), r && (a = Fo(a, r)), i && (a = Fo(a, i)), a;
}
function No(e) {
	if (e.length === 0) return jo;
	if (e.length === 1) return Po(e[0]);
	let t = Po(e[0]);
	for (let n = 1; n < e.length; n += 1) t = Fo(t, e[n]);
	return t;
}
function Po(e) {
	return Ro(e) ? { ...e(jo) } : Io(e);
}
function Fo(e, t) {
	return Ro(t) ? t(e) : q(e, t);
}
function Io(e) {
	let t = { ...e };
	for (let e in t) {
		let n = t[e];
		Lo(e, n) && (t[e] = Bo(n));
	}
	return t;
}
function q(e, t) {
	if (!t) return e;
	for (let n in t) {
		let r = t[n];
		switch (n) {
			case "style":
				e[n] = Ao(e.style, r);
				break;
			case "className":
				e[n] = Ho(e.className, r);
				break;
			default: e[n] = Lo(n, r) ? zo(e[n], r) : r;
		}
	}
	return e;
}
function Lo(e, t) {
	let n = e.charCodeAt(0), r = e.charCodeAt(1), i = e.charCodeAt(2);
	return n === 111 && r === 110 && i >= 65 && i <= 90 && (typeof t == "function" || t === void 0);
}
function Ro(e) {
	return typeof e == "function";
}
function zo(e, t) {
	return t ? e ? (...n) => {
		let r = n[0];
		if (Uo(r)) {
			let i = r;
			Vo(i);
			let a = t(...n);
			return i.baseUIHandlerPrevented || e?.(...n), a;
		}
		let i = t(...n);
		return e?.(...n), i;
	} : Bo(t) : e;
}
function Bo(e) {
	return e && ((...t) => {
		let n = t[0];
		return Uo(n) && Vo(n), e(...t);
	});
}
function Vo(e) {
	return e.preventBaseUIHandler = () => {
		e.baseUIHandlerPrevented = !0;
	}, e;
}
function Ho(e, t) {
	return t ? e ? t + " " + e : t : e;
}
function Uo(e) {
	return typeof e == "object" && !!e && "nativeEvent" in e;
}
// node_modules/@base-ui/utils/useRefWithInit.mjs
var Wo = {};
function Go(e, t) {
	let n = v.useRef(Wo);
	return n.current === Wo && (n.current = e(t)), n;
}
// node_modules/@base-ui/utils/useMergedRefs.mjs
function Ko(e, t, n, r) {
	let i = Go(Jo).current;
	return Yo(i, e, t, n, r) && Zo(i, [
		e,
		t,
		n,
		r
	]), i.callback;
}
function qo(e) {
	let t = Go(Jo).current;
	return Xo(t, e) && Zo(t, e), t.callback;
}
function Jo() {
	return {
		callback: null,
		cleanup: null,
		refs: []
	};
}
function Yo(e, t, n, r, i) {
	return e.refs[0] !== t || e.refs[1] !== n || e.refs[2] !== r || e.refs[3] !== i;
}
function Xo(e, t) {
	return e.refs.length !== t.length || e.refs.some((e, n) => e !== t[n]);
}
function Zo(e, t) {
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
var Qo = 19;
function $o(e) {
	return Qo >= e;
}
// node_modules/@base-ui/utils/getReactElementRef.mjs
function es(e) {
	if (!v.isValidElement(e)) return null;
	let t = e, n = t.props;
	return ($o(19) ? n?.ref : t.ref) ?? null;
}
// node_modules/@base-ui/utils/empty.mjs
function ts() {}
var ns = Object.freeze([]), rs = Object.freeze({});
// node_modules/@base-ui/react/internals/getStateAttributesProps.mjs
function is(e, t) {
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
function as(e, t) {
	return typeof e == "function" ? e(t) : e;
}
// node_modules/@base-ui/react/utils/resolveStyle.mjs
function os(e, t) {
	return typeof e == "function" ? e(t) : e;
}
// node_modules/@base-ui/react/internals/useRenderElement.mjs
function ss(e, t, n = {}) {
	let r = t.render;
	n.enabled !== !1 && (r = ds(r));
	let i = cs(t, n, r);
	if (n.enabled === !1) return null;
	let a = n.state ?? rs;
	return fs(e, r, i, a);
}
function cs(e, t, n) {
	let { className: r, style: i } = e, { state: a = rs, ref: o, props: s, stateAttributesMapping: c, enabled: l = !0 } = t, u = l ? as(r, a) : void 0, d = l ? os(i, a) : void 0, f = l ? is(a, c) : rs, p = l && s ? ls(s) : void 0, m = l ? Ao(f, p) ?? {} : rs;
	return typeof document < "u" && (l ? m.ref = Array.isArray(o) ? qo([
		m.ref,
		es(n),
		...o
	]) : Ko(m.ref, es(n), o) : Ko(null, null)), l ? (u !== void 0 && (m.className = Ho(m.className, u)), d !== void 0 && (m.style = Ao(m.style, d)), m) : rs;
}
function ls(e) {
	return Array.isArray(e) ? No(e) : Mo(void 0, e);
}
var us = Symbol.for("react.lazy");
function ds(e) {
	if (e?.$$typeof !== us) return e;
	let t = v.Children.toArray(e)[0];
	return v.isValidElement(t) ? t : e;
}
function fs(e, t, n, r) {
	if (t) {
		if (typeof t == "function") return t(n, r);
		let e = Mo(n, t.props);
		return e.ref = n.ref, v.cloneElement(t, e);
	}
	return ps(e, n);
}
function ps(e, t) {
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
// node_modules/@base-ui/react/use-render/useRender.mjs
function ms(e) {
	return ss(e.defaultTagName ?? "div", e, e);
}
// node_modules/class-variance-authority/dist/index.mjs
var hs = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, gs = on, _s = (e, t) => (n) => {
	if (t?.variants == null) return gs(e, n?.class, n?.className);
	let { variants: r, defaultVariants: i } = t, a = Object.keys(r).map((e) => {
		let t = n?.[e], a = i?.[e];
		if (t === null) return null;
		let o = hs(t) || hs(a);
		return r[e][o];
	}), o = n && Object.entries(n).reduce((e, t) => {
		let [n, r] = t;
		return r === void 0 || (e[n] = r), e;
	}, {});
	return gs(e, a, t?.compoundVariants?.reduce((e, t) => {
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
}, vs = 768;
function ys() {
	let [e, t] = v.useState(void 0);
	return v.useEffect(() => {
		let e = window.matchMedia("(max-width: 767px)"), n = () => {
			t(window.innerWidth < vs);
		};
		return e.addEventListener("change", n), t(window.innerWidth < vs), () => e.removeEventListener("change", n);
	}, []), !!e;
}
// node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function bs() {
	return typeof window < "u";
}
function xs(e) {
	return ws(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function Ss(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function Cs(e) {
	return ((ws(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function ws(e) {
	return bs() ? e instanceof Node || e instanceof Ss(e).Node : !1;
}
function Ts(e) {
	return bs() ? e instanceof Element || e instanceof Ss(e).Element : !1;
}
function Es(e) {
	return bs() ? e instanceof HTMLElement || e instanceof Ss(e).HTMLElement : !1;
}
function Ds(e) {
	return !bs() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof Ss(e).ShadowRoot;
}
function Os(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = zs(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function ks(e) {
	return /^(table|td|th)$/.test(xs(e));
}
function As(e) {
	try {
		if (e.matches(":popover-open")) return !0;
	} catch {}
	try {
		return e.matches(":modal");
	} catch {
		return !1;
	}
}
var js = /transform|translate|scale|rotate|perspective|filter/, Ms = /paint|layout|strict|content/, Ns = (e) => !!e && e !== "none", Ps;
function Fs(e) {
	let t = Ts(e) ? zs(e) : e;
	return Ns(t.transform) || Ns(t.translate) || Ns(t.scale) || Ns(t.rotate) || Ns(t.perspective) || !Ls() && (Ns(t.backdropFilter) || Ns(t.filter)) || js.test(t.willChange || "") || Ms.test(t.contain || "");
}
function Is(e) {
	let t = Vs(e);
	for (; Es(t) && !Rs(t);) {
		if (Fs(t)) return t;
		if (As(t)) return null;
		t = Vs(t);
	}
	return null;
}
function Ls() {
	return Ps ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none");
}
function Rs(e) {
	return /^(html|body|#document)$/.test(xs(e));
}
function zs(e) {
	return Ss(e).getComputedStyle(e);
}
function Bs(e) {
	return Ts(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function Vs(e) {
	if (xs(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || Ds(e) && e.host || Cs(e);
	return Ds(t) ? t.host : t;
}
function Hs(e) {
	let t = Vs(e);
	return Rs(t) ? (e.ownerDocument || e).body : Es(t) && Os(t) ? t : Hs(t);
}
function Us(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = Hs(e), i = r === e.ownerDocument?.body, a = Ss(r);
	if (i) {
		let e = Ws(a);
		return t.concat(a, a.visualViewport || [], Os(r) ? r : [], e && n ? Us(e) : []);
	}
	return t.concat(r, Us(r, [], n));
}
function Ws(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
// node_modules/@base-ui/utils/safeReact.mjs
var Gs = { ...v }, Ks = Gs.useInsertionEffect, qs = Ks && Ks !== Gs.useLayoutEffect ? Ks : (e) => e();
function J(e) {
	let t = Go(Js).current;
	return t.next = e, qs(t.effect), t.trampoline;
}
function Js() {
	let e = {
		next: void 0,
		callback: Ys,
		trampoline: (...t) => e.callback?.(...t),
		effect: () => {
			e.callback = e.next;
		}
	};
	return e;
}
function Ys() {}
var Y = typeof document < "u" ? v.useLayoutEffect : () => {};
// node_modules/@base-ui/utils/formatErrorMessage.mjs
function Xs(e, t) {
	return function(n, ...r) {
		let i = new URL(e);
		return i.searchParams.set("code", n.toString()), r.forEach((e) => i.searchParams.append("args[]", e)), `${t} error #${n}; visit ${i} for the full message.`;
	};
}
var Zs = Xs("https://base-ui.com/production-error", "Base UI"), Qs = v.createContext(void 0);
function $s(e = !1) {
	let t = v.useContext(Qs);
	if (t === void 0 && !e) throw Error(Zs(16));
	return t;
}
// node_modules/@base-ui/react/utils/useFocusableWhenDisabled.mjs
function ec(e) {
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
function tc(e) {
	return e?.ownerDocument || document;
}
// node_modules/@base-ui/react/utils/dispatchClickWithModifiers.mjs
function nc(e, t, { detail: n = 0, pointerType: r = "" } = {}) {
	e.dispatchEvent(new (Ss(e)).PointerEvent("click", {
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
function rc(e = {}) {
	let { disabled: t = !1, focusableWhenDisabled: n, tabIndex: r = 0, native: i = !0, composite: a } = e, o = v.useRef(null), s = $s(!0), c = a ?? s !== void 0, { props: l } = ec({
		focusableWhenDisabled: n,
		disabled: t,
		composite: c,
		tabIndex: r,
		isNativeButton: i
	}), u = v.useCallback(() => {
		let e = o.current;
		ic(e) && c && t && l.disabled === void 0 && e.disabled && (e.disabled = !1);
	}, [
		t,
		l.disabled,
		c
	]);
	return Y(u, [u]), {
		getButtonProps: v.useCallback((e = {}) => {
			let { onClick: n, onMouseDown: r, onKeyUp: a, onKeyDown: o, onPointerDown: s, ...u } = e;
			return Mo({
				onClick(e) {
					t ? e.preventDefault() : n?.(e);
				},
				onMouseDown(e) {
					t || r?.(e);
				},
				onKeyDown(e) {
					if (t || (Vo(e), o?.(e), e.baseUIHandlerPrevented)) return;
					let n = e.target === e.currentTarget, r = e.currentTarget, a = ic(r), s = !i && ac(r), l = n && (i ? a : !s), u = e.key === "Enter", d = e.key === " ", f = r.getAttribute("role"), p = f?.startsWith("menuitem") || f === "option" || f === "gridcell";
					if (n && c && d) {
						if (e.defaultPrevented && p) return;
						e.preventDefault(), (!i || a) && (e.preventBaseUIHandler(), nc(r, e));
					} else !l || i || !d && !u ? n && s && d && e.preventDefault() : e.defaultPrevented || (e.preventDefault(), u && (e.preventBaseUIHandler(), nc(r, e)));
				},
				onKeyUp(e) {
					t || (Vo(e), a?.(e), e.target === e.currentTarget && i && c && ic(e.currentTarget) && e.key === " " ? e.preventDefault() : e.baseUIHandlerPrevented || e.target !== e.currentTarget || i || c || e.defaultPrevented || e.key !== " " || (e.preventBaseUIHandler(), nc(e.currentTarget, e)));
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
		buttonRef: J((e) => {
			o.current = e, u();
		})
	};
}
function ic(e) {
	return Es(e) && e.tagName === "BUTTON";
}
function ac(e) {
	return Es(e) && e.tagName === "A" && !!e.href;
}
// node_modules/@base-ui/react/button/Button.mjs
var oc = v.forwardRef(function(e, t) {
	let { render: n, className: r, disabled: i = !1, focusableWhenDisabled: a = !1, nativeButton: o = !0, style: s, ...c } = e, { getButtonProps: l, buttonRef: u } = rc({
		disabled: i,
		focusableWhenDisabled: a,
		native: o
	});
	return ss("button", e, {
		state: { disabled: i },
		ref: [t, u],
		props: [c, l]
	});
}), sc = _s("focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 rounded-lg border border-transparent bg-clip-padding text-sm font-medium focus-visible:ring-3 aria-invalid:ring-3 active:not-aria-[haspopup]:translate-y-px [&_svg:not([class*='size-'])]:size-4 group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", {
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
function cc({ className: e, variant: t = "default", size: n = "default", ...r }) {
	return (0, x.jsx)(oc, {
		"data-slot": "button",
		className: H(sc({
			variant: t,
			size: n,
			className: e
		})),
		...r
	});
}
// node_modules/@base-ui/react/field/control/FieldControlDataAttributes.mjs
var lc = "data-valid", uc = "data-invalid", dc = {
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
}, fc = {
	disabled: !1,
	valid: null,
	touched: !1,
	dirty: !1,
	filled: !1,
	focused: !1
}, pc = { valid(e) {
	return e === null ? null : e ? { [lc]: "" } : { [uc]: "" };
} }, mc = {
	invalid: void 0,
	name: void 0,
	validityData: {
		state: dc,
		errors: [],
		error: "",
		value: "",
		initialValue: null
	},
	setValidityData: ts,
	disabled: void 0,
	setTouched: ts,
	setDirty: ts,
	setFilled: ts,
	setFocused: ts,
	focusOwnerRef: { current: void 0 },
	validationMode: "onSubmit",
	shouldValidateOnChange: () => !1,
	state: fc,
	registerFieldControl: ts,
	validation: {
		getValidationProps: (e, t = rs) => t,
		inputRef: { current: null },
		registeredInputs: new Map(),
		registerInput: ts,
		getInputControl: () => null,
		commit: async () => {},
		change: ts
	}
}, hc = v.createContext(mc);
function gc(e = !0) {
	let t = v.useContext(hc);
	if (t.setValidityData === ts && !e) throw Error(Zs(28));
	return t;
}
// node_modules/@base-ui/react/internals/form-context/FormContext.mjs
var _c = v.createContext({
	elementRef: { current: null },
	formRef: { current: { fields: new Map() } },
	errors: {},
	clearErrors: ts,
	validationMode: "onSubmit",
	submitCountRef: { current: 0 }
});
function vc() {
	return v.useContext(_c);
}
// node_modules/@base-ui/utils/useForcedRerendering.mjs
function yc() {
	let [, e] = v.useState({});
	return v.useCallback(() => {
		e({});
	}, []);
}
// node_modules/@base-ui/utils/useId.mjs
var bc = 0;
function xc(e, t = "mui") {
	let n = v.useRef(void 0), r = yc(), i = e ?? n.current;
	return v.useEffect(() => {
		n.current ?? (bc += 1, n.current = `${t}-${bc}`, e ?? r());
	}, [
		e,
		t,
		r
	]), i;
}
var Sc = Gs.useId;
function Cc(e, t) {
	if (Sc !== void 0) {
		let n = Sc();
		return e ?? (t ? `${t}-${n}` : n);
	}
	return xc(e, t);
}
// node_modules/@base-ui/react/internals/useBaseUiId.mjs
function wc(e) {
	return Cc(e, "base-ui");
}
// node_modules/@base-ui/react/internals/labelable-provider/LabelableContext.mjs
var Tc = v.createContext({
	controlId: void 0,
	registerControlId: ts,
	resetControlId: ts,
	labelId: void 0,
	setLabelId: ts,
	messageIds: [],
	setMessageIds: ts,
	getDescriptionProps: (e) => e
});
function Ec() {
	return v.useContext(Tc);
}
// node_modules/@base-ui/react/internals/labelable-provider/useAriaLabelledBy.mjs
function Dc(e, t, n, r = !0, i, a) {
	let [o, s] = v.useState(), c = wc(i ? `${i}-label` : void 0), l = !!a?.trim(), u = e ?? (l ? void 0 : t) ?? o;
	return Y(() => {
		let i = e || t || l || !r ? void 0 : Oc(n.current, c);
		o !== i && s(i);
	}), u;
}
function Oc(e, t) {
	let n = kc(e);
	if (n) return !n.id && t && (n.id = t), n.id || void 0;
}
function kc(e) {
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
function Ac(e = {}) {
	let { id: t, enabled: n = !0 } = e, { controlId: r, registerControlId: i, resetControlId: a } = Ec(), o = wc(), s = Go(() => Symbol()), c = v.useRef(!1), l = v.useRef(!1), u = J(() => {
		c.current && i !== ts && (c.current = !1, i(s.current, void 0));
	});
	return Y(() => {
		if (!n || i === ts) {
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
	]), Y(() => u, [u]), (n ? r : void 0) ?? t ?? o;
}
// node_modules/@base-ui/utils/platform/shared.mjs
function jc() {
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
var { userAgent: Mc, platform: Nc, maxTouchPoints: Pc } = jc(), Fc = Mc.toLowerCase(), Ic = Nc.toLowerCase(), Lc = /^i(os$|p)/.test(Ic) || Ic === "macintel" && Pc > 1, Rc = "android", zc = Ic === Rc || Fc.includes(Rc), Bc = !Lc && Ic.startsWith("mac");
Ic.startsWith("win"), !zc && /^(linux|chrome os)/.test(Ic);
var Vc = Bc || Lc, Hc = typeof CSS < "u" && !!CSS.supports?.("-webkit-backdrop-filter:none");
!Hc && Fc.includes("firefox"), !Hc && Fc.includes("chrom");
// node_modules/@base-ui/utils/platform/screen-reader.mjs
var Uc = Vc, Wc = /jsdom|happydom/.test(Fc);
// node_modules/@base-ui/utils/shadowDom.mjs
function Gc(e) {
	let t = e.activeElement;
	for (; t?.shadowRoot?.activeElement != null;) t = t.shadowRoot.activeElement;
	return t;
}
function X(e, t) {
	if (!e || !t) return !1;
	let n = t.getRootNode?.();
	if (e.contains(t)) return !0;
	if (n && Ds(n)) {
		let n = t;
		for (; n;) {
			if (e === n) return !0;
			n = n.parentNode || n.host;
		}
	}
	return !1;
}
function Kc(e, t) {
	let n = e;
	for (; n;) {
		if (Ts(n) && n.matches(t)) return n;
		n = n.assignedSlot ?? n.parentNode ?? (Ds(n) ? n.host : null);
	}
	return null;
}
function qc(e) {
	return "composedPath" in e ? e.composedPath()[0] ?? e.target : e.target;
}
// node_modules/@base-ui/react/floating-ui-react/utils/constants.mjs
var Jc = "data-base-ui-focusable", Yc = "input:not([type='hidden']):not([disabled]),[contenteditable]:not([contenteditable='false']),textarea:not([disabled])", Xc = "data-starting-style", Zc = "data-ending-style", Qc = { [Xc]: "" }, $c = { [Zc]: "" }, el = { transitionStatus(e) {
	return e === "starting" ? Qc : e === "ending" ? $c : null;
} }, tl = "data-open", nl = "data-closed", rl = "data-anchor-hidden", il = "data-popup-open", al = "data-pressed", ol = { [il]: "" }, sl = {
	[il]: "",
	[al]: ""
}, cl = { [tl]: "" }, ll = { [nl]: "" }, ul = { [rl]: "" }, dl = { open(e) {
	return e ? ol : null;
} }, fl = { open(e) {
	return e ? sl : null;
} }, pl = {
	open(e) {
		return e ? cl : ll;
	},
	anchorHidden(e) {
		return e ? ul : null;
	}
}, ml = {
	...pl,
	...el
}, hl = "data-trigger-disabled";
// node_modules/@base-ui/react/floating-ui-react/utils/element.mjs
function gl(e, t) {
	if (!Ts(e)) return !1;
	let n = e;
	if (t.hasElement(n)) return !n.hasAttribute(hl);
	for (let [, e] of t.entries()) if (X(e, n)) return !e.hasAttribute(hl);
	return !1;
}
function _l(e, t) {
	if (t == null) return !1;
	if ("composedPath" in e) return e.composedPath().includes(t);
	let n = e;
	return n.target != null && t.contains(n.target);
}
function vl(e) {
	return e.matches("html,body");
}
function yl(e) {
	return Es(e) && e.matches("input:not([type='hidden']):not([disabled]),[contenteditable]:not([contenteditable='false']),textarea:not([disabled])");
}
function bl(e) {
	return Kc(e, `button,a[href],[role="button"],select,[tabindex]:not([tabindex="-1"]),${Yc}`) != null;
}
function xl(e) {
	return e ? e.getAttribute("role") === "combobox" && yl(e) : !1;
}
function Sl(e) {
	if (!e || Wc) return !0;
	try {
		return e.matches(":focus-visible");
	} catch {
		return !0;
	}
}
function Cl(e) {
	return e ? e.hasAttribute("data-base-ui-focusable") ? e : e.querySelector("[data-base-ui-focusable]") || e : null;
}
// node_modules/@base-ui/react/floating-ui-react/utils/nodes.mjs
function wl(e, t, n = !0) {
	return e.filter((e) => e.parentId === t).flatMap((t) => [...!n || t.context?.open ? [t] : [], ...wl(e, t.id, n)]);
}
function Tl(e, t) {
	let n = [], r = e.find((e) => e.id === t)?.parentId;
	for (; r;) {
		let t = e.find((e) => e.id === r);
		r = t?.parentId, t && (n = n.concat(t));
	}
	return n;
}
// node_modules/@base-ui/react/floating-ui-react/utils/event.mjs
function El(e) {
	e.preventDefault(), e.stopPropagation();
}
function Dl(e) {
	return "nativeEvent" in e;
}
function Ol(e) {
	return e.pointerType === "" && e.isTrusted ? !0 : zc && e.pointerType ? e.type === "click" && e.buttons === 1 : e.detail === 0 && !e.pointerType;
}
function kl(e) {
	return Wc ? !1 : !zc && e.width === 0 && e.height === 0 || e.type === "pointerdown" && e.width === 1 && e.height === 1 && e.pressure === 0 && e.detail === 0 && e.pointerType === "mouse" && (zc || e.buttons === 0) || e.width < 1 && e.height < 1 && e.pressure === 0 && e.detail === 0 && e.pointerType === "touch";
}
function Al(e, t) {
	let n = ["mouse", "pen"];
	return t || n.push("", void 0), n.includes(e);
}
function jl(e) {
	let t = e.type;
	return t === "click" || t === "mousedown" || t === "keydown" || t === "keyup";
}
// node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
var Ml = Math.min, Nl = Math.max, Pl = Math.round, Fl = Math.floor, Il = (e) => ({
	x: e,
	y: e
}), Ll = {
	left: "right",
	right: "left",
	bottom: "top",
	top: "bottom"
};
function Rl(e, t, n) {
	return Nl(e, Ml(t, n));
}
function zl(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function Bl(e) {
	return e.split("-")[0];
}
function Vl(e) {
	return e.split("-")[1];
}
function Hl(e) {
	return e === "x" ? "y" : "x";
}
function Ul(e) {
	return e === "y" ? "height" : "width";
}
function Wl(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function Gl(e) {
	return Hl(Wl(e));
}
function Kl(e, t, n) {
	n === void 0 && (n = !1);
	let r = Vl(e), i = Gl(e), a = Ul(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
	return t.reference[a] > t.floating[a] && (o = tu(o)), [o, tu(o)];
}
function ql(e) {
	let t = tu(e);
	return [
		Jl(e),
		t,
		Jl(t)
	];
}
function Jl(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
var Yl = ["left", "right"], Xl = ["right", "left"], Zl = ["top", "bottom"], Ql = ["bottom", "top"];
function $l(e, t, n) {
	switch (e) {
		case "top":
		case "bottom": return n ? t ? Xl : Yl : t ? Yl : Xl;
		case "left":
		case "right": return t ? Zl : Ql;
		default: return [];
	}
}
function eu(e, t, n, r) {
	let i = Vl(e), a = $l(Bl(e), n === "start", r);
	return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(Jl)))), a;
}
function tu(e) {
	let t = Bl(e);
	return Ll[t] + e.slice(t.length);
}
function nu(e) {
	return {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function ru(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : nu(e);
}
function iu(e) {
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
function au(e) {
	return e.visibility === "hidden" || e.visibility === "collapse";
}
function ou(e, t = e ? zs(e) : null) {
	return !e || !e.isConnected || !t || au(t) ? !1 : typeof e.checkVisibility == "function" ? e.checkVisibility() : t.display !== "none" && t.display !== "contents";
}
// node_modules/@base-ui/react/floating-ui-react/utils/tabbable.mjs
var su = "a[href],button,input,select,textarea,summary,details,iframe,object,embed,[tabindex],[contenteditable]:not([contenteditable=\"false\"]),audio[controls],video[controls]";
function cu(e) {
	let t = e.assignedSlot;
	if (t) return t;
	if (e.parentElement) return e.parentElement;
	let n = e.getRootNode();
	return Ds(n) ? n.host : null;
}
function lu(e) {
	for (let t of Array.from(e.children)) if (xs(t) === "summary") return t;
	return null;
}
function uu(e, t) {
	let n = lu(t);
	return !!n && (e === n || X(n, e));
}
function du(e) {
	let t = e ? xs(e) : "";
	return e != null && e.matches(su) && (t !== "summary" || e.parentElement != null && xs(e.parentElement) === "details" && lu(e.parentElement) === e) && (t !== "details" || lu(e) == null) && (t !== "input" || e.type !== "hidden");
}
function fu(e) {
	if (!du(e) || !e.isConnected || e.matches(":disabled")) return !1;
	for (let t = e; t; t = cu(t)) {
		let n = t !== e, r = xs(t) === "slot";
		if (t.hasAttribute("inert") || n && xs(t) === "details" && !t.open && !uu(e, t) || t.hasAttribute("hidden") || !r && !pu(t, n)) return !1;
	}
	return !0;
}
function pu(e, t) {
	let n = zs(e);
	return t ? n.display !== "none" : ou(e, n);
}
function mu(e) {
	let t = e.tabIndex;
	if (t < 0) {
		let t = xs(e);
		if (t === "details" || t === "audio" || t === "video" || Es(e) && e.isContentEditable) return 0;
	}
	return t;
}
function hu(e) {
	if (xs(e) !== "input") return null;
	let t = e;
	return t.type === "radio" && t.name !== "" ? t : null;
}
function gu(e, t) {
	let n = hu(e);
	if (!n) return !0;
	let r = t.find((e) => {
		let t = hu(e);
		return t?.name === n.name && t.form === n.form && t.checked;
	});
	return r ? r === n : t.find((e) => {
		let t = hu(e);
		return t?.name === n.name && t.form === n.form;
	}) === n;
}
function _u(e) {
	if (Es(e) && xs(e) === "slot") {
		let t = e.assignedElements({ flatten: !0 });
		if (t.length > 0) return t;
	}
	return Es(e) && e.shadowRoot ? Array.from(e.shadowRoot.children) : Array.from(e.children);
}
function vu(e, t) {
	_u(e).forEach((e) => {
		du(e) && t.push(e), vu(e, t);
	});
}
function yu(e, t, n) {
	_u(e).forEach((e) => {
		Es(e) && e.matches(t) && n.push(e), yu(e, t, n);
	});
}
function bu(e) {
	return fu(e) && mu(e) >= 0;
}
function xu(e) {
	let t = [];
	return vu(e, t), t.filter(fu);
}
function Su(e) {
	let t = xu(e);
	return t.filter((e) => mu(e) >= 0 && gu(e, t));
}
function Cu(e, t) {
	let n = Su(e), r = n.length;
	if (r === 0) return;
	let i = Gc(tc(e)), a = n.indexOf(i);
	return n[a === -1 ? t === 1 ? 0 : r - 1 : a + t];
}
function wu(e) {
	return Cu(tc(e).body, 1) || e;
}
function Tu(e) {
	return Cu(tc(e).body, -1) || e;
}
function Eu(e, t, n) {
	if (!e) return null;
	let r = [];
	vu(tc(e).body, r);
	let i = r.indexOf(e);
	if (i === -1) return null;
	let a = r.filter(fu);
	for (let e = 1; e < r.length; e += 1) {
		let o = r[(i + t * e + r.length) % r.length];
		if (!X(n, o) && bu(o) && gu(o, a)) return o;
	}
	return r[i];
}
function Du(e, t) {
	let n = t || e.currentTarget, r = e.relatedTarget;
	return !r || !X(n, r);
}
function Ou(e) {
	Su(e).forEach((e) => {
		e.dataset.tabindex = e.getAttribute("tabindex") || "", e.setAttribute("tabindex", "-1");
	});
}
function ku(e) {
	let t = [];
	yu(e, "[data-tabindex]", t), t.forEach((e) => {
		let t = e.dataset.tabindex;
		delete e.dataset.tabindex, t ? e.setAttribute("tabindex", t) : e.removeAttribute("tabindex");
	});
}
// node_modules/@base-ui/utils/useOnMount.mjs
function Au(e) {
	v.useEffect(e, ns);
}
// node_modules/@base-ui/utils/useTimeout.mjs
var ju = 0, Mu = class e {
	static create() {
		return new e();
	}
	currentId = ju;
	start(e, t) {
		this.clear(), this.currentId = setTimeout(() => {
			this.currentId = ju, t();
		}, e);
	}
	isStarted() {
		return this.currentId !== ju;
	}
	clear = () => {
		this.currentId !== ju && (clearTimeout(this.currentId), this.currentId = ju);
	};
	disposeEffect = () => this.clear;
};
function Nu() {
	let e = Go(Mu.create).current;
	return Au(e.disposeEffect), e;
}
// node_modules/@base-ui/utils/useAnimationFrame.mjs
var Pu = null;
globalThis.requestAnimationFrame;
var Fu = new class {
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
}(), Iu = class e {
	static create() {
		return new e();
	}
	static request(e) {
		return Fu.request(e);
	}
	static cancel(e) {
		return Fu.cancel(e);
	}
	currentId = Pu;
	request(e) {
		this.cancel(), this.currentId = Fu.request(() => {
			this.currentId = Pu, e();
		});
	}
	cancel = () => {
		this.currentId !== Pu && (Fu.cancel(this.currentId), this.currentId = Pu);
	};
	disposeEffect = () => this.cancel;
};
function Lu() {
	let e = Go(Iu.create).current;
	return Au(e.disposeEffect), e;
}
// node_modules/@base-ui/react/utils/resolveRef.mjs
function Ru(e) {
	return e == null ? e : "current" in e ? e.current : e;
}
// node_modules/@base-ui/react/utils/getFiniteAnimations.mjs
function zu(e, t) {
	return e.getAnimations(t).filter((e) => {
		let t = e.effect?.getTiming();
		return t?.duration !== 1e400 && t?.iterations !== 1e400;
	});
}
// node_modules/@base-ui/react/internals/useAnimationsFinished.mjs
var Bu = l(h(), 1), Vu = null;
function Hu(e) {
	if (!Vu) {
		let e = [];
		Vu = e, queueMicrotask(() => {
			Vu = null, Bu.flushSync(() => {
				for (let t of e) t();
			});
		});
	}
	Vu.push(e);
}
function Uu(e, t = !1, n = !1) {
	let r = Lu();
	return J((i, a = null) => {
		r.cancel();
		let o = Ru(e);
		if (o == null) return;
		let s = o, c = () => {
			n ? Hu(() => {
				a?.aborted || i();
			}) : Bu.flushSync(i);
		};
		if (typeof s.getAnimations != "function" || globalThis.BASE_UI_ANIMATIONS_DISABLED) {
			i();
			return;
		}
		function l() {
			Promise.all(zu(s).map((e) => e.finished.then(ts))).then(() => {
				a?.aborted || c();
			}, () => {
				a?.aborted || (zu(s).some((e) => e.pending || e.playState !== "finished") ? l() : c());
			});
		}
		if (t) {
			let e = Xc;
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
function Wu(e) {
	let { enabled: t = !0, open: n, ref: r, batch: i = !1, onComplete: a } = e, o = J(a), s = Uu(r, n, i);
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
function Gu(e, t = !1, n = !1, r = !1) {
	let [i, a] = v.useState(e && t ? "idle" : void 0), [o, s] = v.useState(e && !r);
	return e && !o && (s(!0), a("starting")), !e && o && i !== "ending" && !n && a("ending"), !e && !o && i === "ending" && a(void 0), Y(() => {
		if (!e && o && i !== "ending" && n) {
			let e = Iu.request(() => {
				a("ending");
			});
			return () => {
				Iu.cancel(e);
			};
		}
	}, [
		e,
		o,
		i,
		n
	]), Y(() => {
		if (!e || t || i === void 0) return;
		let n = Iu.request(() => {
			a(void 0);
		});
		return () => {
			Iu.cancel(n);
		};
	}, [
		t,
		e,
		i
	]), Y(() => {
		if (!e || !t) return;
		e && o && i !== "idle" && a("starting");
		let n = Iu.request(() => {
			a("idle");
		});
		return () => {
			Iu.cancel(n);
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
function Ku(e, t, n) {
	let { setFocused: r, focusOwnerRef: i } = gc(), a = J((t) => {
		(t ? !e : i.current === a) && (i.current = t && a, n?.(t), r(t));
	});
	return Y(() => {
		let e = t.current;
		return e?.getRootNode()?.activeElement === e && a(!0), () => a(!1);
	}, [
		e,
		t,
		a
	]), a;
}
// node_modules/@base-ui/react/internals/field-register-control/useRegisterFieldControl.mjs
function qu(e, t, n, r, i = !0, a) {
	let { registerFieldControl: o } = gc(), s = Go(() => Symbol());
	Y(() => {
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
	]), Y(() => {
		let e = s.current;
		return () => {
			o(e, void 0);
		};
	}, [o, s]);
}
// node_modules/@base-ui/react/internals/useValueChanged.mjs
function Ju(e, t) {
	let n = v.useRef(e), r = J(t);
	Y(() => {
		n.current !== e && r(n.current), n.current = e;
	}, [e, r]);
}
// node_modules/@base-ui/react/internals/createBaseUIEventDetails.mjs
function Z(e, t, n, r) {
	let i = !1, a = !1, o = r ?? rs;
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
var Yu = "none", Xu = "trigger-press", Q = "trigger-hover", Zu = "trigger-focus", Qu = "outside-press", $u = "close-press", ed = "focus-out", td = "escape-key", nd = "disabled", rd = "imperative-action", id = v.forwardRef(function(e, t) {
	let { render: n, className: r, id: i, name: a, value: o, disabled: s = !1, onValueChange: c, defaultValue: l, autoFocus: u = !1, style: d, ...f } = e, { state: p, name: m, disabled: h, setTouched: g, setDirty: _, validityData: y, setFilled: b, validationMode: x, validation: S } = gc(), { clearErrors: C, elementRef: w, submitCountRef: T } = vc(), E = h || s, D = m ?? a, O = {
		...p,
		disabled: E
	}, { labelId: k } = Ec(), A = Ac({ id: i }), j = o !== void 0, M = o == null ? void 0 : String(o), N = J(() => S.inputRef.current?.value);
	qu(S.inputRef, A, M, N, !E, a), Y(() => {
		let e = M ?? S.inputRef.current?.value;
		e !== void 0 && b(e !== "");
	}, [
		M,
		l,
		S.inputRef,
		b
	]), Ju(M, () => {
		M !== void 0 && (C(D), _(M !== (y.initialValue ?? "")), S.change(M));
	});
	let ee = v.useRef(null), P = Ku(E, ee), F = Nu();
	return ss("input", e, {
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
					let t = e.currentTarget.value, n = Z(Yu, e.nativeEvent);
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
		stateAttributesMapping: pc
	});
}), ad = v.forwardRef(function(e, t) {
	return (0, x.jsx)(id, {
		ref: t,
		...e
	});
});
// src/components/ui/input.tsx
function od({ className: e, type: t, ...n }) {
	return (0, x.jsx)(ad, {
		type: t,
		"data-slot": "input",
		className: H("dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 h-8 rounded-lg border bg-transparent px-2.5 py-1 text-base transition-colors file:h-6 file:text-sm file:font-medium focus-visible:ring-3 aria-invalid:ring-3 md:text-sm w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50", e),
		...n
	});
}
// node_modules/@base-ui/react/dialog/root/DialogRootContext.mjs
var sd = v.createContext(void 0);
function cd(e) {
	let t = v.useContext(sd);
	if (!e && t === void 0) throw Error(Zs(27));
	return t;
}
// node_modules/@base-ui/react/dialog/backdrop/DialogBackdrop.mjs
var ld = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, forceRender: a = !1, ...o } = e, s = cd(), c = s.useState("open"), l = s.useState("nested"), u = s.useState("mounted");
	return ss("div", e, {
		state: {
			open: c,
			transitionStatus: s.useState("transitionStatus")
		},
		ref: [s.context.backdropRef, t],
		stateAttributesMapping: ml,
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
}), ud = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, disabled: a = !1, nativeButton: o = !0, ...s } = e, c = cd(), l = c.useState("open"), { getButtonProps: u, buttonRef: d } = rc({
		disabled: a,
		native: o
	}), f = { disabled: a };
	function p(e) {
		l && c.setOpen(!1, Z($u, e.nativeEvent));
	}
	return ss("button", e, {
		state: f,
		ref: [t, d],
		props: [
			{ onClick: p },
			s,
			u
		]
	});
}), dd = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, id: a, ...o } = e, s = cd(), c = wc(a);
	return s.useSyncedValueWithCleanup("descriptionElementId", c), ss("p", e, {
		ref: t,
		props: [{ id: c }, o]
	});
});
// node_modules/@base-ui/react/floating-ui-react/hooks/useHoverShared.mjs
function fd(e, t) {
	return t != null && !Al(t) ? 0 : typeof e == "function" ? e() : e;
}
function pd(e, t, n) {
	let r = fd(e, n);
	return typeof r == "number" ? r : r?.[t];
}
function md(e) {
	return typeof e == "function" ? e() : e;
}
function hd(e, t) {
	return t || e === "click" || e === "mousedown";
}
function gd(e) {
	return e?.includes("mouse") && e !== "mousedown";
}
// node_modules/@base-ui/react/floating-ui-react/components/FloatingDelayGroup.mjs
var _d = v.createContext({
	hasProvider: !1,
	timeoutMs: 0,
	delayRef: { current: 0 },
	initialDelayRef: { current: 0 },
	timeout: new Mu(),
	currentIdRef: { current: null },
	currentContextRef: { current: null }
});
function vd(e, t) {
	e.current = t.current;
}
function yd(e, t = { open: !1 }) {
	let { open: n } = t, r = e.useState("floatingId"), { currentIdRef: i, delayRef: a, timeoutMs: o, initialDelayRef: s, currentContextRef: c, hasProvider: l, timeout: u } = v.useContext(_d), [d, f] = v.useState(!1), p = v.useRef(n);
	return Y(() => {
		p.current = n;
	}, [n]), Y(() => {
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
	]), Y(() => {
		if (!n) return;
		let t = c.current, o = i.current;
		u.clear(), c.current = {
			onOpenChange: e.setOpen,
			setIsInstantPhase: f
		}, i.current = r, a.current = {
			open: 0,
			close: pd(s.current, "close")
		}, o !== null && o !== r ? (f(!0), t?.setIsInstantPhase(!0), t?.onOpenChange(!1, Z(Yu))) : (f(!1), t?.setIsInstantPhase(!1));
	}, [
		n,
		r,
		e,
		i,
		a,
		s,
		c,
		u
	]), Y(() => () => {
		if (i.current === r) {
			if (c.current = null, !p.current) return;
			i.current = null, vd(a, s), u.clear();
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
function bd(...e) {
	return () => {
		for (let t = 0; t < e.length; t += 1) {
			let n = e[t];
			n && n();
		}
	};
}
// node_modules/@base-ui/utils/useValueAsRef.mjs
function xd(e) {
	let t = Go(Sd, e).current;
	return t.next = e, Y(t.effect), t;
}
function Sd(e) {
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
var Cd = {
	clipPath: "inset(50%)",
	overflow: "hidden",
	whiteSpace: "nowrap",
	border: 0,
	padding: 0,
	width: 1,
	height: 1,
	margin: -1
}, wd = {
	...Cd,
	position: "fixed",
	margin: 0,
	top: 0,
	left: 0
}, Td = {
	...Cd,
	position: "absolute"
}, Ed = v.forwardRef(function(e, t) {
	let [n, r] = v.useState();
	Y(() => {
		Uc && Hc && r("button");
	}, []);
	let i = {
		tabIndex: 0,
		role: n
	};
	return (0, x.jsx)("span", {
		...e,
		ref: t,
		style: wd,
		"aria-hidden": !n || void 0,
		...i,
		"data-base-ui-focus-guard": ""
	});
});
// node_modules/@base-ui/react/floating-ui-react/utils/createAttribute.mjs
function Dd(e) {
	return `data-base-ui-${e}`;
}
// node_modules/@base-ui/react/floating-ui-react/utils/enqueueFocus.mjs
var Od = 0;
function kd(e, t = {}) {
	let { preventScroll: n = !1, sync: r = !1, shouldFocus: i } = t;
	cancelAnimationFrame(Od);
	function a() {
		(!i || i()) && e?.focus({ preventScroll: n });
	}
	if (r) return a(), ts;
	let o = requestAnimationFrame(a);
	return Od = o, () => {
		Od === o && (cancelAnimationFrame(o), Od = 0);
	};
}
// node_modules/@base-ui/react/floating-ui-react/utils/markOthers.mjs
var Ad = "data-base-ui-inert", jd = new WeakMap(), Md = new WeakSet(), Nd = new WeakMap(), Pd = 0;
function Fd(e) {
	return e ? Ds(e) ? e.host : Fd(e.parentNode) : null;
}
var Id = (e, t) => t.map((t) => {
	if (e.contains(t)) return t;
	let n = Fd(t);
	return e.contains(n) ? n : null;
}).filter((e) => e != null), Ld = (e) => {
	let t = new Set();
	return e.forEach((e) => {
		let n = e;
		for (; n && !t.has(n);) t.add(n), n = n.parentNode;
	}), t;
}, Rd = (e, t, n) => {
	let r = [], i = (e) => {
		e && !n.has(e) && Array.from(e.children).forEach((e) => {
			xs(e) !== "script" && (t.has(e) ? i(e) : r.push(e));
		});
	};
	return i(e), r;
};
function zd(e, t, n, { mark: r = !0 }) {
	let i = Id(t, e), a = r ? Rd(t, Ld(i), new Set(i)) : [], o = [], s = [];
	if (n) {
		let e = Id(t, Array.from(t.querySelectorAll("[aria-live]"))), n = i.concat(e);
		Rd(t, Ld(n), new Set(n)).forEach((e) => {
			let t = e.getAttribute("aria-hidden"), n = t !== null && t !== "false", r = (jd.get(e) || 0) + 1;
			jd.set(e, r), o.push(e), r === 1 && n && Md.add(e), n || e.setAttribute("aria-hidden", "true");
		});
	}
	return r && a.forEach((e) => {
		let t = (Nd.get(e) || 0) + 1;
		Nd.set(e, t), s.push(e), t === 1 && e.setAttribute(Ad, "");
	}), Pd += 1, () => {
		o.forEach((e) => {
			let t = (jd.get(e) || 0) - 1;
			jd.set(e, t), t || (Md.has(e) || e.removeAttribute("aria-hidden"), Md.delete(e));
		}), r && s.forEach((e) => {
			let t = (Nd.get(e) || 0) - 1;
			Nd.set(e, t), t || e.removeAttribute(Ad);
		}), --Pd, Pd || (jd = new WeakMap(), Md = new WeakSet(), Nd = new WeakMap());
	};
}
function Bd(e, t = {}) {
	let { ariaHidden: n = !1, mark: r = !0 } = t;
	return zd(e, tc(e[0]).body, n, { mark: r });
}
// node_modules/@base-ui/react/internals/constants.mjs
var Vd = { style: { transition: "none" } }, Hd = "data-base-ui-click-trigger", Ud = { fallbackAxisSide: "end" }, Wd = {
	clipPath: "inset(50%)",
	position: "fixed",
	top: 0,
	left: 0
}, Gd = v.createContext(null), Kd = () => v.useContext(Gd), qd = Dd("portal");
function Jd(e = {}) {
	let { ref: t, container: n, componentProps: r = rs, elementProps: i } = e, a = Cc(), o = Kd()?.portalNode, [s, c] = v.useState(null), [l, u] = v.useState(null), d = J((e) => {
		e !== null && u(e);
	}), f = v.useRef(null);
	Y(() => {
		if (n === null) {
			f.current && (f.current = null, u(null), c(null));
			return;
		}
		let e = (n && (ws(n) ? n : n.current)) ?? o ?? document.body;
		e == null ? f.current && (f.current = null, u(null), c(null)) : f.current !== e && (f.current = e, u(null), c(e));
	}, [n, o]);
	let p = ss("div", r, {
		ref: [t, d],
		props: [{
			id: a,
			[qd]: ""
		}, i]
	}), m = s && p ? Bu.createPortal(p, s) : null;
	return {
		node: l,
		nodeId: v.isValidElement(p) ? p.props.id : void 0,
		subtree: m
	};
}
var Yd = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, children: a, container: o, portalOwnerRole: s, ...c } = e, { node: l, nodeId: u, subtree: d } = Jd({
		container: o,
		ref: t,
		componentProps: e,
		elementProps: c
	}), f = v.useRef(null), p = v.useRef(null), m = v.useRef(null), h = v.useRef(null), [g, _] = v.useState(null), y = v.useRef(!1), b = g?.modal, S = g?.open, C = !!g && !g.modal && g.open && !!l;
	v.useEffect(() => {
		if (!l || b) return;
		function e(e) {
			l && e.relatedTarget && Du(e) && (e.type === "focusin" ? y.current &&= (ku(l), !1) : (Ou(l), y.current = !0));
		}
		return bd($(l, "focusin", e, !0), $(l, "focusout", e, !0));
	}, [l, b]), Y(() => {
		l && S === !0 && y.current && (ku(l), y.current = !1);
	}, [S, l]);
	let w = v.useMemo(() => ({
		beforeOutsideRef: f,
		afterOutsideRef: p,
		beforeInsideRef: m,
		afterInsideRef: h,
		portalNode: l,
		setFocusManagerState: _
	}), [l]);
	return (0, x.jsxs)(v.Fragment, { children: [d, (0, x.jsxs)(Gd.Provider, {
		value: w,
		children: [
			C && l && (0, x.jsx)(Ed, {
				"data-type": "outside",
				ref: f,
				onFocus: (e) => {
					Du(e, l) ? m.current?.focus() : Tu(g ? g.domReference : null)?.focus();
				}
			}),
			C && l && (0, x.jsx)("span", {
				role: s,
				"aria-owns": u,
				style: Wd
			}),
			l && Bu.createPortal(a, l),
			C && l && (0, x.jsx)(Ed, {
				"data-type": "outside",
				ref: p,
				onFocus: (e) => {
					Du(e, l) ? h.current?.focus() : (wu(g ? g.domReference : null)?.focus(), g?.closeOnFocusOut && g?.onOpenChange(!1, Z("focus-out", e.nativeEvent)));
				}
			})
		]
	})] });
});
// node_modules/@base-ui/react/floating-ui-react/utils/createEventEmitter.mjs
function Xd() {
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
var Zd = class {
	nodesRef = { current: [] };
	events = Xd();
	addNode(e) {
		this.nodesRef.current.push(e);
	}
	removeNode(e) {
		let t = this.nodesRef.current.findIndex((t) => t === e);
		t !== -1 && this.nodesRef.current.splice(t, 1);
	}
}, Qd = v.createContext(null), $d = v.createContext(null), ef = () => v.useContext(Qd)?.id || null, tf = (e) => {
	let t = v.useContext($d);
	return e ?? t;
};
function nf(e) {
	let t = Cc(), n = tf(e), r = ef();
	return Y(() => {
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
function rf(e) {
	let { children: t, id: n } = e, r = ef();
	return (0, x.jsx)(Qd.Provider, {
		value: v.useMemo(() => ({
			id: n,
			parentId: r
		}), [n, r]),
		children: t
	});
}
function af(e) {
	let { children: t, externalTree: n } = e, r = Go(() => n ?? new Zd()).current;
	return (0, x.jsx)($d.Provider, {
		value: r,
		children: t
	});
}
// node_modules/@base-ui/react/floating-ui-react/components/FloatingFocusManager.mjs
function of(e, t) {
	let n = Ss(qc(e));
	return e instanceof n.KeyboardEvent ? "keyboard" : e instanceof n.FocusEvent ? t || "keyboard" : "pointerType" in e ? e.pointerType || (Ol(e) ? "keyboard" : t || "mouse") : "touches" in e ? "touch" : e instanceof n.MouseEvent ? t || (e.detail === 0 ? "keyboard" : "mouse") : "";
}
var sf = 20, cf = [];
function lf() {
	cf = cf.filter((e) => e.deref()?.isConnected);
}
function uf(e) {
	lf(), e && xs(e) !== "body" && (cf.push(new WeakRef(e)), cf.length > sf && (cf = cf.slice(-20)));
}
function df() {
	return lf(), cf[cf.length - 1]?.deref();
}
function ff(e) {
	return e ? bu(e) ? e : Su(e)[0] || e : null;
}
function pf(e) {
	if (e.hasAttribute("tabindex") && !e.hasAttribute("data-tabindex") || !e.getAttribute("role")?.includes("dialog")) return;
	let t = xu(e).filter((e) => {
		let t = e.getAttribute("data-tabindex") || "";
		return bu(e) || e.hasAttribute("data-tabindex") && !t.startsWith("-");
	}), n = e.getAttribute("tabindex");
	t.length === 0 ? n !== "0" && (e.setAttribute("tabindex", "0"), e.setAttribute("data-tabindex", "0")) : (n !== "-1" || e.hasAttribute("data-tabindex") && e.getAttribute("data-tabindex") !== "-1") && (e.setAttribute("tabindex", "-1"), e.setAttribute("data-tabindex", "-1"));
}
function mf(e) {
	let { context: t, children: n, disabled: r = !1, initialFocus: i = !0, returnFocus: a = !0, explicitReturnFocus: o, restoreFocus: s = !1, modal: c = !0, closeOnFocusOut: l = !0, openInteractionType: u = "", nextFocusableElement: d, previousFocusableElement: f, beforeContentFocusGuardRef: p, externalTree: m, getInsideElements: h } = e, g = t.useState("open"), _ = t.useState("domReferenceElement"), y = t.useState("floatingElement"), { events: b, dataRef: S } = t.context, C = J(() => S.current.floatingContext?.nodeId), w = i === !1, T = xl(_) && w, E = xd(i), D = xd(a), O = xd(o), k = xd(u), A = xd(g), j = tf(m), M = Kd(), N = v.useRef(!1), ee = v.useRef(!1), P = v.useRef(!1), F = v.useRef(null), te = v.useRef(""), ne = v.useRef(""), re = v.useRef(null), ie = v.useRef(null), ae = Ko(re, p, M?.beforeInsideRef), oe = Ko(ie, M?.afterInsideRef), se = Nu(), ce = Nu(), le = Lu(), ue = M != null, I = Cl(y), de = J((e = I) => e ? Su(e) : []), fe = J(() => h?.().filter((e) => e != null) ?? []);
	v.useEffect(() => {
		if (r || !c) return;
		function e(e) {
			e.key === "Tab" && X(I, Gc(tc(I))) && de().length === 0 && !T && El(e);
		}
		return $(tc(I), "keydown", e);
	}, [
		r,
		I,
		c,
		T,
		de
	]), v.useEffect(() => {
		if (r || !g) return;
		let e = tc(I);
		function t() {
			P.current = !1;
		}
		function n(e) {
			let t = qc(e), n = fe(), r = X(y, t) || X(_, t) || X(M?.portalNode, t) || n.some((e) => e === t || X(e, t));
			P.current = !r, ne.current = e.pointerType || "keyboard", Kc(t, "[data-base-ui-click-trigger]") && (ee.current = !0, ce.start(0, () => {
				ee.current = !1;
			}));
		}
		function i() {
			ne.current = "keyboard";
		}
		return bd($(e, "pointerdown", n, !0), $(e, "pointerup", t, !0), $(e, "pointercancel", t, !0), $(e, "keydown", i, !0), t);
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
		let e = tc(I);
		function n() {
			ee.current = !0, ce.start(0, () => {
				ee.current = !1;
			});
		}
		function i(e) {
			let t = qc(e);
			bu(t) && (F.current = t);
		}
		function a(n) {
			let r = n.relatedTarget, i = n.currentTarget, a = qc(n);
			c && r == null && a != null && X(y, a) && uf(a), queueMicrotask(() => {
				let o = C(), l = t.context.triggerElements, u = fe(), p = r?.hasAttribute(Dd("focus-guard")) && [
					re.current,
					ie.current,
					M?.beforeInsideRef.current,
					M?.afterInsideRef.current,
					M?.beforeOutsideRef.current,
					M?.afterOutsideRef.current,
					Ru(f),
					Ru(d)
				].includes(r), m = !(X(_, r) || X(y, r) || X(r, y) || X(M?.portalNode, r) || u.some((e) => e === r || X(e, r)) || l.hasMatchingElement((e) => X(e, r)) || p || j && (wl(j.nodesRef.current, o).find((e) => X(e.context?.elements.floating, r) || X(e.context?.elements.domReference, r)) || Tl(j.nodesRef.current, o).find((e) => [e.context?.elements.floating, Cl(e.context?.elements.floating)].includes(r) || e.context?.elements.domReference === r)));
				if (i === _ && I && pf(I), s && i !== _ && !ou(a) && Gc(e) === e.body) {
					if (Es(I) && (I.focus(), s === "popup")) {
						le.request(() => {
							I.focus();
						});
						return;
					}
					let e = de(), t = F.current, n = (t && e.includes(t) ? t : null) || e[e.length - 1] || I;
					Es(n) && n.focus();
				}
				S.current.insideReactTree ? S.current.insideReactTree = !1 : (T || !c) && r && m && !ee.current && (T || r !== df()) && (N.current = !0, t.setOpen(!1, Z(ed, n)));
			});
		}
		function o() {
			P.current || (S.current.insideReactTree = !0, se.start(0, () => {
				S.current.insideReactTree = !1;
			}));
		}
		let u = Es(_) ? _ : null;
		if (y || u) return bd(u && $(u, "focusout", a), u && $(u, "pointerdown", n), y && $(y, "focusin", i), y && $(y, "focusout", a), y && M && $(y, "focusout", o, !0));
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
		let e = Array.from(M?.portalNode?.querySelectorAll(`[${Dd("portal")}]`) || []), t = (j ? Tl(j.nodesRef.current, C()) : []).find((e) => xl(e.context?.elements.domReference || null))?.context?.elements.domReference, n = Bd([
			y,
			...e,
			re.current,
			ie.current,
			M?.beforeOutsideRef.current,
			M?.afterOutsideRef.current,
			...fe(),
			t,
			Ru(f),
			Ru(d),
			T ? _ : null
		].filter((e) => e != null), {
			ariaHidden: c || T,
			mark: !1
		}), i = Bd([y, ...e].filter((e) => e != null));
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
	]), Y(() => {
		if (!g || r || !Es(I)) return;
		te.current = "", ne.current = "";
		let e = tc(I), t = Gc(e);
		queueMicrotask(() => {
			let n = E.current, r = typeof n == "function" ? n(k.current || "") : n;
			if (r === void 0 || r === !1 || X(I, t)) return;
			let i = null, a = () => (i ??= de(I), i[0] || I), o;
			o = r === !0 || r === null ? a() : Ru(r), o ||= a();
			let s = X(I, Gc(e)), c = S.current.openEvent, l = c?.type === "mousedown" && Ol(c);
			kd(o, {
				sync: l,
				preventScroll: o === I,
				shouldFocus() {
					if (!A.current) return !1;
					if (s) return !0;
					let t = Gc(e);
					return !(t !== o && X(I, t));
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
	Y(() => {
		if (r || !I) {
			pe.current = null;
			return;
		}
		pe.current &&= (pe.current.cancelled = !0, null);
		let e = tc(I), t = Gc(e), n = k.current == null;
		uf(t);
		function i(e) {
			if (e.open || (te.current = of(e.nativeEvent, ne.current)), (e.reason === "focus-out" && e.triggerElement?.hasAttribute(Dd("focus-guard")) || e.reason === "trigger-hover" && e.nativeEvent.type === "mouseleave") && (N.current = !0), e.reason === "outside-press") {
				if (e.nested) N.current = !1;
				else if (Ol(e.nativeEvent) || kl(e.nativeEvent)) N.current = !1;
				else {
					let e = !1;
					tc(I).createElement("div").focus({ get preventScroll() {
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
			let a = _?.isConnected ? _ : null, o = t?.isConnected && xs(t) !== "body" ? t : null, s = n ? o || a : a || o;
			return s ||= df() || null, typeof i == "boolean" ? s : Ru(i) || s || null;
		}
		return () => {
			b.off("openchange", i);
			let t = Gc(e), n = fe(), r = X(y, t) || n.some((e) => e === t || X(e, t)) || j && wl(j.nodesRef.current, C(), !1).some((e) => X(e.context?.elements.floating, t)), o = D.current, s = te.current, c = a(s), l = { cancelled: !1 };
			pe.current = l, queueMicrotask(() => {
				pe.current === l && (pe.current = null);
				let n = ff(c), i = O.current ?? typeof o != "boolean";
				if (!l.cancelled && o && !N.current && Es(n) && (i || n === t || t === e.body || r)) {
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
	]), Y(() => {
		if (!Hc || g || !y) return;
		let e = Gc(tc(y));
		Es(e) && yl(e) && X(y, e) && e.blur();
	}, [g, y]), Y(() => {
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
	]), Y(() => {
		if (!r && I) return pf(I), () => {
			queueMicrotask(lf);
		};
	}, [r, I]);
	let L = !r && (!c || !T) && (ue || c);
	return (0, x.jsxs)(v.Fragment, { children: [
		L && (0, x.jsx)(Ed, {
			"data-type": "inside",
			ref: ae,
			onFocus: (e) => {
				if (c) {
					let e = de();
					kd(e[e.length - 1]);
				} else M?.portalNode && (N.current = !1, Du(e, M.portalNode) ? wu(_)?.focus() : Ru(f ?? M.beforeOutsideRef)?.focus());
			}
		}),
		n,
		L && (0, x.jsx)(Ed, {
			"data-type": "inside",
			ref: oe,
			onFocus: (e) => {
				c ? kd(de()[0]) : M?.portalNode && (l && (N.current = !0), Du(e, M.portalNode) ? Tu(_)?.focus() : Ru(d ?? M.afterOutsideRef)?.focus());
			}
		})
	] });
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useClick.mjs
function hf(e, t = {}) {
	let { enabled: n = !0, event: r = "click", toggle: i = !0, ignoreMouse: a = !1, stickIfOpen: o = !0, touchOpenDelay: s = 0, reason: c = Xu } = t, l = e.context.dataRef, u = v.useRef(void 0), d = Lu(), f = Nu(), p = v.useMemo(() => {
		function t(t, n, r, i) {
			let a = Z(c, n, r);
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
				u.current = Al(e.pointerType, !0) && kl(e.nativeEvent) ? "virtual" : e.pointerType;
			},
			onMouseDown(i) {
				let o = u.current, s = i.nativeEvent, c = e.select("open");
				if (i.button !== 0 || r === "click" || Al(o, !0) && a) return;
				let l = n(c, i.currentTarget, (e) => e === "click" || e === "mousedown"), f = qc(s), p = yl(f);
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
				r === "mousedown" && o ? u.current = void 0 : Al(o, !0) && a || t(n(e.select("open"), i.currentTarget, (e) => e === "click" || e === "mousedown" || e === "keydown" || e === "keyup"), i.nativeEvent, i.currentTarget, o);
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
	return v.useMemo(() => n ? { reference: p } : rs, [n, p]);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useClientPoint.mjs
function gf(e, t) {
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
function _f(e) {
	return e != null && e.clientX != null;
}
function vf(e, t = {}) {
	let { enabled: n = !0, axis: r = "both" } = t, i = e.useState("open"), a = e.useState("floatingElement"), o = e.useState("domReferenceElement"), s = e.context.dataRef, c = v.useRef(!1), l = v.useRef(null), [u, d] = v.useState(), [f, p] = v.useState([]), m = J((t) => {
		e.set("positionReference", t);
	}), h = J((t, n, i) => {
		c.current || (!s.current.openEvent || _f(s.current.openEvent)) && e.set("positionReference", gf(i ?? o, {
			x: t,
			y: n,
			axis: r,
			dataRef: s,
			pointerType: u
		}));
	}), g = J((e) => {
		i ? l.current || (h(e.clientX, e.clientY, e.currentTarget), p([])) : h(e.clientX, e.clientY, e.currentTarget);
	}), _ = Al(u) ? a : i;
	v.useEffect(() => {
		if (!n) {
			m(o);
			return;
		}
		if (!_) return;
		function e() {
			l.current?.(), l.current = null;
		}
		let t = Ss(a);
		function r(t) {
			let n = qc(t);
			X(a, n) ? e() : h(t.clientX, t.clientY);
		}
		return !s.current.openEvent || _f(s.current.openEvent) ? l.current = $(t, "mousemove", r) : m(o), e;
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
function yf() {
	return !1;
}
function bf(e) {
	return {
		escapeKey: typeof e == "boolean" ? e : e?.escapeKey ?? !1,
		outsidePress: typeof e == "boolean" ? e : e?.outsidePress ?? !0
	};
}
function xf(e, t = {}) {
	let { enabled: n = !0, escapeKey: r = !0, outsidePress: i = !0, outsidePressEvent: a = "sloppy", referencePress: o = yf, bubbles: s, externalTree: c } = t, l = e.useState("open"), u = e.useState("floatingElement"), { dataRef: d, events: f } = e.context, p = tf(c), m = J(typeof i == "function" ? i : () => !1), h = typeof i == "function" ? m : i, g = h !== !1, _ = J(() => a), { escapeKey: y, outsidePress: b } = bf(s), x = v.useRef(!1), S = v.useRef(!1), C = v.useRef(!1), w = v.useRef(!1), T = v.useRef(!1), E = v.useRef(""), D = v.useRef(null), O = Nu(), k = Nu(), A = Nu(), j = J(() => {
		k.clear(), d.current.insideReactTree = !1;
	}), M = J((e) => {
		let t = d.current.floatingContext?.nodeId;
		return (p ? wl(p.nodesRef.current, t) : []).some((t) => t.context?.open && !t.context.dataRef.current[e]);
	}), N = J((t) => _l(t, e.select("floatingElement")) || _l(t, e.select("domReferenceElement"))), ee = J((t) => {
		o() && e.setOpen(!1, Z(Xu, t.nativeEvent));
	}), P = J((t) => {
		if (!l || !n || !r || t.key !== "Escape") return;
		let i = Dl(t) ? t.nativeEvent : t;
		if (T.current || i.isComposing || !y && M("__escapeKeyBubbles")) return;
		let a = Z(td, i);
		e.setOpen(!1, a), a.isCanceled || t.preventDefault(), !y && !a.isPropagationAllowed && t.stopPropagation();
	}), F = J(() => {
		d.current.insideReactTree = !0, k.start(0, j);
	}), te = J((t) => {
		if (!l || !n || t.button !== 0) return;
		let r = qc(t.nativeEvent);
		X(e.select("floatingElement"), r) && (x.current || (x.current = !0, S.current = !1));
	}), ne = J((e) => {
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
		let t = new Mu(), i = tc(u);
		function a() {
			A.clear(), T.current = !0;
		}
		function o() {
			T.current = !0, A.start(Hc ? 5 : 0, () => {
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
			let t = d.current.floatingContext?.nodeId, n = p && wl(p.nodesRef.current, t).some((t) => _l(e, t.context?.elements.floating));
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
			let r = qc(n), i = `[${Dd("inert")}]`, a = Ts(r) ? r.getRootNode() : null, o = Array.from((Ds(a) ? a : tc(e.select("floatingElement"))).querySelectorAll(i)), s = e.context.triggerElements;
			if (r && (s.hasElement(r) || s.hasMatchingElement((e) => X(e, r)))) return;
			let c = Ts(r) ? r : null;
			for (; c && !Rs(c);) {
				let e = Vs(c);
				if (Rs(e) || !Ts(e)) break;
				c = e;
			}
			if (!(o.length && Ts(r) && !vl(r) && !X(r, e.select("floatingElement")) && o.every((e) => !X(c, e)))) {
				if (Es(r) && !("touches" in n)) {
					let e = Rs(r), t = zs(r), i = /auto|scroll/, a = e || i.test(t.overflowX), o = e || i.test(t.overflowY), s = a && r.clientWidth > 0 && r.scrollWidth > r.clientWidth, c = o && r.clientHeight > 0 && r.scrollHeight > r.clientHeight, l = t.direction === "rtl", u = c && (l ? n.offsetX <= r.offsetWidth - r.clientWidth : n.offsetX > r.clientWidth), d = s && n.offsetY > r.clientHeight;
					if (u || d) return;
				}
				if (!v(n)) {
					if (f() === "intentional") {
						if (n.detail !== 0 && !Ol(n) && !w.current) return;
						if (C.current) {
							t.clear(), C.current = !1;
							return;
						}
					}
					typeof h == "function" && !h(n) || M("__outsidePressBubbles") || (e.setOpen(!1, Z(Qu, n)), j());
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
			let n = qc(e);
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
		let le = bd(r && bd($(i, "keydown", P), $(i, "compositionstart", a), $(i, "compositionend", o)), g && bd($(i, "click", re, !0), $(i, "pointerdown", re, !0), $(i, "pointerup", ie, !0), $(i, "pointercancel", ie, !0), $(i, "mousedown", re, !0), $(i, "mouseup", ie, !0), $(i, "touchstart", ne, {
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
function Sf(e) {
	let { popupStore: t, treatPopupAsFloatingElement: n = !1, floatingRootContext: r, floatingId: i, nested: a, onOpenChange: o } = e, s = t.useState("open"), c = t.useState("activeTriggerElement"), l = t.useState(n ? "popupElement" : "positionerElement"), u = o;
	return t.useSyncedValue("floatingId", i), Y(() => {
		let e = {
			open: s,
			floatingId: i,
			referenceElement: c,
			floatingElement: l
		};
		Ts(c) && (e.domReferenceElement = c), r.state.positionReference === r.state.referenceElement && (e.positionReference = c), r.update(e);
	}, [
		s,
		i,
		c,
		l,
		r
	]), r.context.onOpenChange = u, r.context.nested = a, r;
}
// node_modules/@base-ui/react/internals/useUnmountAfterClose.mjs
function Cf(e) {
	let { open: t, ref: n, preventUnmountOnClose: r, setPreventUnmountOnClose: i, onUnmount: a, animateInitialOpen: o } = e, s = J(i), { mounted: c, setMounted: l, transitionStatus: u } = Gu(t, !1, !1, o), d = !t && r;
	Y(() => {
		t && s(!1);
	}, [t, s]);
	let f = v.useRef(c), p = v.useRef(!1), m = yc(), h = () => {
		f.current = !1, l(!1), a();
	};
	Y(() => {
		f.current = c, p.current && (p.current = !1, !t && c && h());
	});
	let g = J(() => {
		f.current && (t ? (p.current = !0, m()) : h());
	});
	return Wu({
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
var wf = {
	tabIndex: -1,
	[Jc]: ""
};
function Tf(e) {
	return (t) => t !== "touch" || e.current;
}
function Ef(e, t = !1) {
	let n = Cc(), r = ef() != null, i = Go(() => e(n, r)).current;
	return Sf({
		popupStore: i,
		treatPopupAsFloatingElement: t,
		floatingRootContext: i.state.floatingRootContext,
		floatingId: n,
		nested: r,
		onOpenChange: i.setOpen
	}), i;
}
function Df({ handle: e, store: t }) {
	return Y(() => e.attachStore(t), [e, t]), null;
}
function Of(e) {
	let t = e.context.triggerElements.size;
	e.select("open") && e.state.triggerCount !== t && e.set("triggerCount", t);
}
function kf(e, t) {
	let n = v.useRef(null);
	return J((r) => {
		let i = n.current;
		if (i !== null) {
			if (i.element === r && i.store === t && i.id === e) return;
			n.current = null;
			let a = i.store;
			a.context.triggerElements.getById(i.id) === i.element && (a.context.triggerElements.delete(i.id), Of(a));
		}
		r !== null && e !== void 0 && (n.current = {
			store: t,
			id: e,
			element: r
		}, t.context.triggerElements.add(e, r), Of(t));
	});
}
function Af(e, t, n, r = !1) {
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
function jf(e) {
	let t = !1;
	return e.preventUnmountOnClose = () => {
		t = !0;
	}, () => t;
}
function Mf(e, t, n, r = {}) {
	let i = n.reason, a = i === Q, o = t && i === "trigger-focus", s = !t && (i === "trigger-press" || i === "escape-key"), c = jf(n);
	if (e.context.onOpenChange?.(t, n), n.isCanceled) return;
	r.onBeforeDispatch?.(), e.state.floatingRootContext.dispatchOpenChange(t, n);
	let l = () => {
		let i = Af(e.state, t, n.trigger, c()), l = {
			...r.extraState,
			...i
		};
		o ? l.instantType = "focus" : s ? l.instantType = "dismiss" : a && (l.instantType = void 0), e.update(l);
	};
	a ? Bu.flushSync(l) : l();
}
function Nf(e, t, n, r) {
	let i = n.useState("isMountedByTrigger", e), a = kf(e, n), o = J((t) => {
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
	}), s = J((e) => {
		a(e), e && o(e);
	});
	return Y(() => (s(t.current), () => s(null)), [
		s,
		t,
		n,
		e
	]), Y(() => {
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
function Pf(e, t = {}) {
	let { closeOnActiveTriggerUnmount: n = !1 } = t, r = v.useRef(null), i = e.useState("open");
	Y(() => {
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
				let t = Z(Yu);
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
function Ff(e, t, n, r) {
	let { mounted: i, transitionStatus: a, forceUnmount: o } = Cf({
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
	return Go(() => (t.set("mounted", i), null)), t.useSyncedValues({
		mounted: i,
		transitionStatus: a
	}), {
		forceUnmount: o,
		transitionStatus: a
	};
}
function If(e, t) {
	e.useSyncedValues(t), Y(() => () => {
		e.update({
			activeTriggerProps: rs,
			inactiveTriggerProps: rs,
			popupProps: rs
		});
	}, [e]);
}
function Lf(e, t) {
	Y(() => {
		!t && e.state.openMethod !== null && e.set("openMethod", null);
	}, [t, e]), Y(() => () => {
		e.state.openMethod !== null && e.set("openMethod", null);
	}, [e]);
}
// node_modules/@base-ui/react/utils/popups/popupTriggerMap.mjs
var Rf = class {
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
}, zf = o(((e) => {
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
})), Bf = o(((e, t) => {
	t.exports = zf();
})), Vf = o(((e) => {
	var t = d(), n = Bf();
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
})), Hf = o(((e, t) => {
	t.exports = Vf();
})), Uf = [], Wf = void 0;
function Gf() {
	return Wf;
}
function Kf(e) {
	Uf.push(e);
}
function qf(e) {
	let t = (t, n) => {
		let r = Go(Yf).current, i;
		try {
			Wf = r;
			for (let e of Uf) e.before(r);
			i = e(t, n);
			for (let e of Uf) e.after(r);
			r.didInitialize = !0;
		} finally {
			Wf = void 0;
		}
		return i;
	};
	return t.displayName = e.displayName || e.name, t;
}
function Jf(e) {
	return v.forwardRef(qf(e));
}
function Yf() {
	return { didInitialize: !1 };
}
// node_modules/@base-ui/utils/store/useStore.mjs
var Xf = Bf(), Zf = Hf(), Qf = $o(19) ? tp : np;
function $f(e, t, n, r, i) {
	return Qf(e, t, n, r, i);
}
function ep(e, t, n, r, i) {
	let a = v.useCallback(() => t(e.getSnapshot(), n, r, i), [
		e,
		t,
		n,
		r,
		i
	]);
	return (0, Xf.useSyncExternalStore)(e.subscribe, a, a);
}
Kf({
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
		}), (0, Xf.useSyncExternalStore)(e.subscribe, e.getSnapshot, e.getSnapshot));
	}
});
function tp(e, t, n, r, i) {
	let a = Gf();
	if (!a) return ep(e, t, n, r, i);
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
function np(e, t, n, r, i) {
	return (0, Zf.useSyncExternalStoreWithSelector)(e.subscribe, e.getSnapshot, e.getSnapshot, (e) => t(e, n, r, i));
}
// node_modules/@base-ui/utils/store/Store.mjs
var rp = class {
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
		return $f(this, e, t, n, r);
	}
}, ip = class extends rp {
	constructor(e, t = {}, n) {
		super(e), this.context = t, this.selectors = n;
	}
	useSyncedValue(e, t) {
		v.useDebugValue(e);
		let n = this;
		Y(() => {
			n.state[e] !== t && n.set(e, t);
		}, [
			n,
			e,
			t
		]);
	}
	useSyncedValueWithCleanup(e, t) {
		let n = this;
		Y(() => (n.state[e] !== t && n.set(e, t), () => {
			n.set(e, void 0);
		}), [
			n,
			e,
			t
		]);
	}
	useSyncedValues(e) {
		let t = this;
		Y(() => {
			t.update(e);
		}, [t, ...Object.values(e)]);
	}
	useControlledProp(e, t) {
		v.useDebugValue(e);
		let n = this, r = t !== void 0;
		Y(() => {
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
		return v.useDebugValue(e), $f(this, this.selectors[e], t, n, r);
	}
	useContextCallback(e, t) {
		v.useDebugValue(e);
		let n = J(t ?? ts);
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
}, ap = {
	open: (e) => e.open,
	transitionStatus: (e) => e.transitionStatus,
	domReferenceElement: (e) => e.domReferenceElement,
	referenceElement: (e) => e.positionReference ?? e.referenceElement,
	floatingElement: (e) => e.floatingElement,
	floatingId: (e) => e.floatingId
}, op = class extends ip {
	constructor(e) {
		let { syncOnly: t, nested: n, onOpenChange: r, triggerElements: i, ...a } = e;
		super({
			...a,
			positionReference: a.referenceElement,
			domReferenceElement: a.referenceElement
		}, {
			onOpenChange: r,
			dataRef: { current: {} },
			events: Xd(),
			nested: n,
			triggerElements: i
		}, ap), this.syncOnly = t;
	}
	syncOpenEvent = (e, t) => {
		(!e || !this.state.open || t != null && jl(t)) && (this.context.dataRef.current.openEvent = e ? t : void 0);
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
function sp(e, t, n = !1) {
	return {
		open: !1,
		openProp: void 0,
		mounted: !1,
		transitionStatus: void 0,
		floatingRootContext: new op({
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
		activeTriggerProps: rs,
		inactiveTriggerProps: rs,
		popupProps: rs
	};
}
var cp = (e) => e.triggerIdProp ?? e.activeTriggerId, lp = (e) => e.openProp ?? e.open, up = (e) => (e.popupElement?.id ?? e.floatingId) || void 0;
function dp(e, t) {
	return t !== void 0 && lp(e) && cp(e) === t;
}
function fp(e, t) {
	return dp(e, t) ? !0 : t !== void 0 && lp(e) && cp(e) == null && !e.openedWithoutTrigger && e.triggerCount === 1;
}
var pp = {
	open: lp,
	mounted: (e) => e.mounted,
	transitionStatus: (e) => lp(e) && !e.mounted ? "starting" : e.transitionStatus,
	floatingRootContext: (e) => e.floatingRootContext,
	triggerCount: (e) => e.triggerCount,
	preventUnmountingOnClose: (e) => e.preventUnmountingOnClose,
	payload: (e) => e.payload,
	activeTriggerId: cp,
	activeTriggerElement: (e) => e.mounted ? e.activeTriggerElement : null,
	popupId: up,
	isTriggerActive: (e, t) => t !== void 0 && cp(e) === t,
	isOpenedByTrigger: (e, t) => dp(e, t),
	isMountedByTrigger: (e, t) => t !== void 0 && cp(e) === t && e.mounted,
	triggerProps: (e, t) => t ? e.activeTriggerProps : e.inactiveTriggerProps,
	triggerPopupId: (e, t) => fp(e, t) ? up(e) : void 0,
	popupProps: (e) => e.popupProps,
	popupElement: (e) => e.popupElement,
	positionerElement: (e) => e.positionerElement
};
// node_modules/@base-ui/react/utils/popups/usePopupHandleStore.mjs
function mp(e) {
	let t = v.useCallback((t) => e === void 0 ? ts : e.subscribeStore(t), [e]), n = v.useCallback(() => e === void 0 ? void 0 : e.store, [e]);
	return (0, Xf.useSyncExternalStore)(t, n, () => e?.serverStore);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useFocus.mjs
var hp = Bc && Hc;
function gp(e, t = {}) {
	let { enabled: n = !0, delay: r } = t, { events: i, dataRef: a } = e.context, o = v.useRef(!1), s = v.useRef(null), c = v.useRef(!0), l = Nu();
	v.useEffect(() => {
		let t = e.select("domReferenceElement");
		if (!n) return;
		let r = Ss(t);
		function i() {
			let t = e.select("domReferenceElement");
			!e.select("open") && Es(t) && t === Gc(tc(t)) && (o.current = !0, s.current = t);
		}
		function a() {
			c.current = !0;
		}
		function l() {
			c.current = !1;
		}
		return bd($(r, "blur", i), hp && $(r, "keydown", a, !0), hp && $(r, "pointerdown", l, !0));
	}, [e, n]), v.useEffect(() => {
		if (!n) return;
		function t(t) {
			if (t.reason === "trigger-press" || t.reason === "escape-key") {
				let t = e.select("domReferenceElement");
				Ts(t) && (s.current = t, o.current = !0);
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
				let a = qc(n.nativeEvent);
				if (Ts(a)) {
					if (hp && !n.relatedTarget) {
						if (!c.current && !yl(a)) return;
					} else if (!Sl(a)) return;
				}
				let u = gl(n.relatedTarget, e.context.triggerElements), { nativeEvent: d, currentTarget: f } = n;
				e.select("open") && u || !r ? e.setOpen(!0, Z(Zu, d, f)) : l.start(r, () => {
					o.current || e.setOpen(!0, Z(Zu, d, f));
				});
			},
			onBlur(n) {
				t();
				let r = n.relatedTarget, i = n.nativeEvent, o = Ts(r) && r.hasAttribute(Dd("focus-guard")) && r.getAttribute("data-type") === "outside";
				l.start(0, () => {
					let t = e.select("domReferenceElement"), n = Gc(tc(t));
					!r && n === t || X(a.current.floatingContext?.refs.floating.current, n) || X(t, n) || o || gl(r ?? n, e.context.triggerElements) || e.setOpen(!1, Z(Zu, i));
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
var _p = class e {
	pointerType = void 0;
	interactedInside = !1;
	handler = void 0;
	blockMouseMove = !0;
	performedPointerEventsMutation = !1;
	pointerEventsScopeElement = null;
	pointerEventsReferenceElement = null;
	pointerEventsFloatingElement = null;
	restTimeoutPending = !1;
	openChangeTimeout = new Mu();
	restTimeout = new Mu();
	handleCloseOptions = void 0;
	static create() {
		return new e();
	}
	dispose = () => {
		this.openChangeTimeout.clear(), this.restTimeout.clear();
	};
	disposeEffect = () => this.dispose;
}, vp = new WeakMap();
function yp(e) {
	if (!e.performedPointerEventsMutation) return;
	let t = e.pointerEventsScopeElement;
	t && vp.get(t) === e && (e.pointerEventsScopeElement?.style.removeProperty("pointer-events"), e.pointerEventsReferenceElement?.style.removeProperty("pointer-events"), e.pointerEventsFloatingElement?.style.removeProperty("pointer-events"), vp.delete(t)), e.performedPointerEventsMutation = !1, e.pointerEventsScopeElement = null, e.pointerEventsReferenceElement = null, e.pointerEventsFloatingElement = null;
}
function bp(e, t) {
	let { scopeElement: n, referenceElement: r, floatingElement: i } = t, a = vp.get(n);
	a && a !== e && yp(a), yp(e), e.performedPointerEventsMutation = !0, e.pointerEventsScopeElement = n, e.pointerEventsReferenceElement = r, e.pointerEventsFloatingElement = i, vp.set(n, e), n.style.pointerEvents = "none", r.style.pointerEvents = "auto", i.style.pointerEvents = "auto";
}
function xp(e) {
	let t = e.context.dataRef.current, n = Go(() => t.hoverInteractionState ?? _p.create()).current;
	return t.hoverInteractionState ||= n, Au(t.hoverInteractionState.disposeEffect), t.hoverInteractionState;
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useHoverFloatingInteraction.mjs
function Sp(e, t = {}) {
	let { enabled: n = !0, closeDelay: r = 0, nodeId: i } = t, a = e.useState("open"), o = e.useState("floatingElement"), s = e.useState("domReferenceElement"), { dataRef: c } = e.context, l = tf(), u = ef(), d = xp(e), f = Nu(), p = J(() => hd(c.current.openEvent?.type, d.interactedInside)), m = J(() => gd(c.current.openEvent?.type)), h = J(() => {
		yp(d);
	});
	Y(() => {
		a || (d.pointerType = void 0, d.restTimeoutPending = !1, d.interactedInside = !1, h());
	}, [
		a,
		d,
		h
	]), v.useEffect(() => h, [h]), Y(() => {
		if (n && a && d.handleCloseOptions?.blockPointerEvents && m() && Ts(s) && o) {
			let e = s, t = o, n = tc(o), r = l?.nodesRef.current.find((e) => e.id === u)?.context?.elements.floating;
			r && (r.style.pointerEvents = "");
			let i = d.pointerEventsScopeElement === t ? null : d.pointerEventsScopeElement, a = r === t ? null : r, c = d.handleCloseOptions?.getScope?.() ?? i ?? a ?? Kc(e, "[data-rootownerid]") ?? n.body;
			return bp(d, {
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
			return !!(l && u && wl(l.nodesRef.current, u).length > 0);
		}
		function a(t) {
			let n = pd(r, "close", d.pointerType), i = () => {
				e.setOpen(!1, Z(Q, t)), l?.events.emit("floating.closed", t);
			};
			n ? d.openChangeTimeout.start(n, i) : (d.openChangeTimeout.clear(), i());
		}
		function s(e) {
			let t = qc(e);
			bl(t) ? d.interactedInside = Kc(t, "[aria-haspopup]") != null : d.interactedInside = !1;
		}
		function g() {
			d.openChangeTimeout.clear(), f.clear(), l?.events.off("floating.closed", v), h();
		}
		function _(n) {
			if (t() && l) {
				l.events.on("floating.closed", v);
				return;
			}
			if (gl(n.relatedTarget, e.context.triggerElements)) return;
			let r = c.current.floatingContext?.nodeId ?? i, o = n.relatedTarget;
			l && r && Ts(o) && wl(l.nodesRef.current, r, !1).some((e) => X(e.context?.elements.floating, o)) || (d.handler ? d.handler(n) : (h(), m() && !p() && a(n)));
		}
		function v(n) {
			l && u && !t() && f.start(0, () => {
				l.events.off("floating.closed", v), e.setOpen(!1, Z(Q, n)), l.events.emit("floating.closed", n);
			});
		}
		let y = o;
		return bd(y && $(y, "mouseenter", g), y && $(y, "mouseleave", _), y && $(y, "pointerdown", s, !0), () => {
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
var Cp = { current: null };
function wp(e, t = {}) {
	let { enabled: n = !0, delay: r = 0, handleClose: i = null, mouseOnly: a = !1, restMs: o = 0, move: s = !0, triggerElementRef: c = Cp, externalTree: l, isActiveTrigger: u = !0, getHandleCloseContext: d, isClosing: f, shouldOpen: p, guardStaleOpen: m = !1 } = t, { dataRef: h, events: g } = e.context, _ = tf(l), y = xp(e), b = v.useRef(!1), x = xd(i), S = xd(r), C = xd(o), w = xd(n), T = xd(p), E = xd(f), D = J(() => hd(h.current.openEvent?.type, y.interactedInside)), O = J(() => T.current?.() !== !1), k = J((t, n, r) => {
		let i = e.context.triggerElements;
		if (i.hasElement(n)) return !t || !X(t, n);
		if (!Ts(r)) return !1;
		let a = r;
		return i.hasMatchingElement((e) => X(e, a)) && (!t || !X(t, a));
	}), A = J(() => {
		y.handler &&= (tc(e.select("domReferenceElement")).removeEventListener("mousemove", y.handler), void 0);
	}), j = J(() => {
		yp(y);
	});
	return u && (y.handleCloseOptions = i?.__options), v.useEffect(() => A, [A]), v.useEffect(() => {
		if (!n) return;
		function e(e) {
			e.open ? b.current = !1 : (b.current = e.reason === Q, A(), y.openChangeTimeout.clear(), y.restTimeout.clear(), y.blockMouseMove = !0, y.restTimeoutPending = !1);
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
			let r = pd(S.current, "close", y.pointerType);
			r ? y.openChangeTimeout.start(r, () => {
				e.setOpen(!1, Z(Q, t)), _?.events.emit("floating.closed", t);
			}) : n && (y.openChangeTimeout.clear(), e.setOpen(!1, Z(Q, t)), _?.events.emit("floating.closed", t));
		}
		let r = c.current ?? (u ? e.select("domReferenceElement") : null);
		if (!Ts(r)) return;
		function i(t) {
			if (y.openChangeTimeout.clear(), y.blockMouseMove = !1, a && !Al(y.pointerType)) return;
			let n = md(C.current), r = pd(S.current, "open", y.pointerType), i = qc(t), o = t.currentTarget ?? null, s = e.select("domReferenceElement"), c = o;
			if (Ts(i) && !e.context.triggerElements.hasElement(i)) {
				for (let t of e.context.triggerElements.elements()) if (X(t, i)) {
					c = t;
					break;
				}
			}
			Ts(o) && Ts(s) && !e.context.triggerElements.hasElement(o) && X(o, s) && (c = s);
			let l = c != null && k(s, c, i), u = e.select("open"), d = E.current?.() ?? e.select("transitionStatus") === "ending", f = !u && d && b.current, p = !l && Ts(c) && Ts(s) && X(s, c) && f, m = n > 0 && !r, h = l && (u || f) || p, g = !u || l;
			h ? O() && e.setOpen(!0, Z(Q, t, c)) : m || (r ? y.openChangeTimeout.start(r, () => {
				g && O() && e.setOpen(!0, Z(Q, t, c));
			}) : g && O() && e.setOpen(!0, Z(Q, t, c)));
		}
		function o(n) {
			if (D()) {
				j();
				return;
			}
			A();
			let r = tc(e.select("domReferenceElement"));
			y.restTimeout.clear(), y.restTimeoutPending = !1;
			let i = h.current.floatingContext ?? d?.();
			if (!gl(n.relatedTarget, e.context.triggerElements)) {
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
				} else y.pointerType === "touch" && X(e.select("floatingElement"), n.relatedTarget) || t(n);
			}
		}
		function l(e) {
			X(r, e.relatedTarget) || (y.openChangeTimeout.clear(), y.restTimeout.clear(), y.restTimeoutPending = !1);
		}
		let f = m ? $(r, "mouseout", l) : void 0;
		return s ? bd($(r, "mousemove", i, { once: !0 }), $(r, "mouseenter", i), $(r, "mouseleave", o), f) : bd($(r, "mouseenter", i), $(r, "mouseleave", o), f);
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
				if (a && !Al(y.pointerType)) return;
				if (o && s && y.handleCloseOptions?.blockPointerEvents) {
					let t = e.select("floatingElement");
					if (t) {
						let e = y.handleCloseOptions?.getScope?.() ?? r.ownerDocument.body;
						bp(y, {
							scopeElement: e,
							referenceElement: r,
							floatingElement: t
						});
					}
				}
				let c = md(C.current);
				if (o && !s || c === 0 || !s && y.restTimeoutPending && t.movementX ** 2 + t.movementY ** 2 < 2) return;
				y.restTimeout.clear();
				function l() {
					if (y.restTimeoutPending = !1, D()) return;
					let t = e.select("open");
					!y.blockMouseMove && (!t || s) && O() && e.setOpen(!0, Z(Q, n, r));
				}
				y.pointerType === "touch" ? Bu.flushSync(() => {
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
var Tp = .1, Ep = Tp * Tp, Dp = .5;
function Op(e, t, n, r, i, a) {
	return r >= t != a >= t && e <= (i - n) * (t - r) / (a - r) + n;
}
function kp(e, t, n, r, i, a, o, s, c, l) {
	let u = !1;
	return Op(e, t, n, r, i, a) && (u = !u), Op(e, t, i, a, o, s) && (u = !u), Op(e, t, o, s, c, l) && (u = !u), Op(e, t, c, l, n, r) && (u = !u), u;
}
function Ap(e, t, n) {
	return e >= n.x && e <= n.x + n.width && t >= n.y && t <= n.y + n.height;
}
function jp(e, t, n, r, i, a) {
	return e >= Math.min(n, i) && e <= Math.max(n, i) && t >= Math.min(r, a) && t <= Math.max(r, a);
}
function Mp(e = {}) {
	let { blockPointerEvents: t = !1 } = e, n = new Mu(), r = ({ x: e, y: t, placement: r, elements: i, onClose: a, nodeId: o, tree: s }) => {
		let c = r?.split("-")[0], l = !1, u = null, d = null, f = typeof performance < "u" ? performance.now() : 0;
		function p(e, t) {
			let n = performance.now(), r = n - f;
			if (u === null || d === null || r === 0) return u = e, d = t, f = n, !1;
			let i = e - u, a = t - d, o = i * i + a * a, s = r * r * Ep;
			return u = e, d = t, f = n, o < s;
		}
		function m() {
			n.clear(), a();
		}
		return function(r) {
			n.clear();
			let a = i.domReference, u = i.floating;
			if (!a || !u || c == null || e == null || t == null) return;
			let { clientX: d, clientY: f } = r, h = qc(r), g = r.type === "mouseleave", _ = X(u, h), v = X(a, h);
			if (_ && (l = !0, !g)) return;
			if (v && (l = !1, !g)) {
				l = !0;
				return;
			}
			if (g && Ts(r.relatedTarget) && X(u, r.relatedTarget)) return;
			function y() {
				return !!(s && wl(s.nodesRef.current, o).length > 0);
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
					j = jp(d, f, D, x.top + 1, O, S.bottom - 1);
					break;
				case "bottom":
					j = jp(d, f, D, S.top + 1, O, x.bottom - 1);
					break;
				case "left":
					j = jp(d, f, S.right - 1, A, x.left + 1, k);
					break;
				case "right": j = jp(d, f, x.right - 1, A, S.left + 1, k);
			}
			if (j) return;
			if (l && !Ap(d, f, x) || !g && p(d, f)) {
				b();
				return;
			}
			let M = !1;
			switch (c) {
				case "top": {
					let n = T ? Dp / 2 : Dp * 4, r = T || C ? e + n : e - n, i = T ? e - n : C ? e + n : e - n, a = t + Dp + 1, o = C || T ? S.bottom - Dp : S.top, s = C ? T ? S.bottom - Dp : S.top : S.bottom - Dp;
					M = kp(d, f, r, a, i, a, S.left, o, S.right, s);
					break;
				}
				case "bottom": {
					let n = T ? Dp / 2 : Dp * 4, r = T || C ? e + n : e - n, i = T ? e - n : C ? e + n : e - n, a = t - Dp, o = C || T ? S.top + Dp : S.bottom, s = C ? T ? S.top + Dp : S.bottom : S.top + Dp;
					M = kp(d, f, r, a, i, a, S.left, o, S.right, s);
					break;
				}
				case "left": {
					let n = E ? Dp / 2 : Dp * 4, r = E || w ? t + n : t - n, i = E ? t - n : w ? t + n : t - n, a = e + Dp + 1, o = w || E ? S.right - Dp : S.left, s = w ? E ? S.right - Dp : S.left : S.right - Dp;
					M = kp(d, f, o, S.top, s, S.bottom, a, r, a, i);
					break;
				}
				case "right": {
					let n = E ? Dp / 2 : Dp * 4, r = E || w ? t + n : t - n, i = E ? t - n : w ? t + n : t - n, a = e - Dp, o = w || E ? S.left + Dp : S.right, s = w ? E ? S.left + Dp : S.right : S.left + Dp;
					M = kp(d, f, a, r, a, i, o, S.top, s, S.bottom);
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
function Np(e, t, n) {
	let { reference: r, floating: i } = e, a = Wl(t), o = Gl(t), s = Ul(o), c = Bl(t), l = a === "y", u = r.x + r.width / 2 - i.width / 2, d = r.y + r.height / 2 - i.height / 2, f = r[s] / 2 - i[s] / 2, p;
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
	let m = Vl(t);
	return m && (p[o] += f * (m === "end" ? 1 : -1) * (n && l ? -1 : 1)), p;
}
async function Pp(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = zl(t, e), p = ru(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = iu(await i.getClippingRect({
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
	}, y = iu(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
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
var Fp = 50, Ip = async (e, t, n) => {
	let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
		...o,
		detectOverflow: Pp
	}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
		reference: e,
		floating: t,
		strategy: i
	}), { x: u, y: d } = Np(l, r, c), f = r, p = 0, m = {};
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
		}, x && p < Fp && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}) : x.rects), {x: u, y: d} = Np(l, f, c)), n = -1);
	}
	return {
		x: u,
		y: d,
		placement: f,
		strategy: i,
		middlewareData: m
	};
}, Lp = function(e) {
	return e === void 0 && (e = {}), {
		name: "flip",
		options: e,
		async fn(t) {
			var n;
			let { placement: r, middlewareData: i, rects: a, initialPlacement: o, platform: s, elements: c } = t, { mainAxis: l = !0, crossAxis: u = !0, fallbackPlacements: d, fallbackStrategy: f = "bestFit", fallbackAxisSideDirection: p = "none", flipAlignment: m = !0, ...h } = zl(e, t);
			if ((n = i.arrow) != null && n.alignmentOffset) return {};
			let g = Bl(r), _ = Wl(o), v = Bl(o) === o, y = await (s.isRTL == null ? void 0 : s.isRTL(c.floating)), b = d || (v || !m ? [tu(o)] : ql(o)), x = p !== "none";
			!d && x && b.push(...eu(o, m, p, y));
			let S = [o, ...b], C = await s.detectOverflow(t, h), w = [], T = i.flip?.overflows || [];
			if (l && w.push(C[g]), u) {
				let e = Kl(r, a, y);
				w.push(C[e[0]], C[e[1]]);
			}
			if (T = [...T, {
				placement: r,
				overflows: w
			}], !w.every((e) => e <= 0)) {
				let e = (i.flip?.index || 0) + 1, t = S[e];
				if (t && (u !== "alignment" || _ === Wl(t) || T.every((e) => Wl(e.placement) !== _ || e.overflows[0] > 0))) return {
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
								let t = Wl(e.placement);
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
}, Rp = new Set(["left", "top"]);
async function zp(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = Bl(n), s = Vl(n), c = Wl(n) === "y", l = Rp.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = zl(t, e), { mainAxis: f, crossAxis: p, alignmentAxis: m } = typeof d == "number" ? {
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
var Bp = function(e) {
	return e === void 0 && (e = 0), {
		name: "offset",
		options: e,
		async fn(t) {
			var n;
			let { x: r, y: i, placement: a, middlewareData: o } = t, s = await zp(t, e);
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
}, Vp = function(e) {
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
			} }, ...l } = zl(e, t), u = {
				x: n,
				y: r
			}, d = await a.detectOverflow(t, l), f = Wl(i), p = Hl(f), m = u[p], h = u[f], g = (e, t) => Rl(t + d[e === "y" ? "top" : "left"], t, t - d[e === "y" ? "bottom" : "right"]);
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
}, Hp = function(e) {
	return e === void 0 && (e = {}), {
		options: e,
		fn(t) {
			let { x: n, y: r, placement: i, rects: a, middlewareData: o } = t, { offset: s = 0, mainAxis: c = !0, crossAxis: l = !0 } = zl(e, t), u = {
				x: n,
				y: r
			}, d = Wl(i), f = Hl(d), p = u[f], m = u[d], h = zl(s, t), g = typeof h == "number" ? {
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
				let e = f === "y" ? "width" : "height", t = Rp.has(Bl(i)), n = a.reference[d] - a.floating[e] + (t && o.offset?.[d] || 0) + (t ? 0 : g.crossAxis), r = a.reference[d] + a.reference[e] + (t ? 0 : o.offset?.[d] || 0) - (t ? g.crossAxis : 0);
				m < n ? m = n : m > r && (m = r);
			}
			return {
				[f]: p,
				[d]: m
			};
		}
	};
}, Up = function(e) {
	return e === void 0 && (e = {}), {
		name: "size",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = zl(e, t), c = await i.detectOverflow(t, s), l = Bl(n), u = Vl(n), d = Wl(n) === "y", { width: f, height: p } = r.floating, m, h;
			l === "top" || l === "bottom" ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
			let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = Ml(p - c[m], g), y = Ml(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
			b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * Nl(c.left, c.right) : S = p - 2 * Nl(c.top, c.bottom)), await o({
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
function Wp(e) {
	let t = zs(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = Es(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = Pl(n) !== a || Pl(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function Gp(e) {
	return Ts(e) ? e : e.contextElement;
}
function Kp(e) {
	let t = Gp(e);
	if (!Es(t)) return Il(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = Wp(t), o = (a ? Pl(n.width) : n.width) / r, s = (a ? Pl(n.height) : n.height) / i;
	return o && Number.isFinite(o) || (o = 1), s && Number.isFinite(s) || (s = 1), {
		x: o,
		y: s
	};
}
var qp = Il(0);
function Jp(e) {
	let t = Ss(e);
	return !Ls() || !t.visualViewport ? qp : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function Yp(e, t, n) {
	return t === void 0 && (t = !1), !!n && t && n === Ss(e);
}
function Xp(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = Gp(e), o = Il(1);
	t && (r ? Ts(r) && (o = Kp(r)) : o = Kp(e));
	let s = Yp(a, n, r) ? Jp(a) : Il(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = Ss(a), t = Ts(r) ? Ss(r) : r, n = e, i = Ws(n);
		for (; i && t !== n;) {
			let e = Kp(i), t = i.getBoundingClientRect(), r = zs(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = Ss(i), i = Ws(n);
		}
	}
	return iu({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function Zp(e, t) {
	let n = Bs(e).scrollLeft;
	return t ? t.left + n : Xp(Cs(e)).left + n;
}
function Qp(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - Zp(e, n),
		y: n.top + t.scrollTop
	};
}
function $p(e) {
	let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = Cs(r), s = t ? As(t.floating) : !1;
	if (r === o || s && a) return n;
	let c = {
		scrollLeft: 0,
		scrollTop: 0
	}, l = Il(1), u = Il(0), d = Es(r);
	if ((d || !a) && ((xs(r) !== "body" || Os(o)) && (c = Bs(r)), d)) {
		let e = Xp(r);
		l = Kp(r), u.x = e.x + r.clientLeft, u.y = e.y + r.clientTop;
	}
	let f = o && !d && !a ? Qp(o, c) : Il(0);
	return {
		width: n.width * l.x,
		height: n.height * l.y,
		x: n.x * l.x - c.scrollLeft * l.x + u.x + f.x,
		y: n.y * l.y - c.scrollTop * l.y + u.y + f.y
	};
}
function em(e) {
	return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function tm(e) {
	let t = Bs(e), n = e.ownerDocument.body, r = Nl(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = Nl(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + Zp(e), o = -t.scrollTop;
	return zs(n).direction === "rtl" && (a += Nl(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
var nm = 25;
function rm(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = Ss(e), a = Cs(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !Ls() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	if (Zp(a) <= 0) {
		let e = a.ownerDocument, t = e.body, n = getComputedStyle(t), r = e.compatMode === "CSS1Compat" && parseFloat(n.marginLeft) + parseFloat(n.marginRight) || 0, i = Math.abs(a.clientWidth - t.clientWidth - r), o = getComputedStyle(a).scrollbarGutter === "stable both-edges" ? i / 2 : i;
		o <= nm && (s -= o);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function im(e, t) {
	let n = Xp(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = Kp(e);
	return {
		width: e.clientWidth * a.x,
		height: e.clientHeight * a.y,
		x: i * a.x,
		y: r * a.y
	};
}
function am(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = rm(e, n, t);
	else if (t === "document") r = tm(Cs(e));
	else if (Ts(t)) r = im(t, n);
	else {
		let n = Jp(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return iu(r);
}
function om(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = Us(e, [], !1).filter((e) => Ts(e) && xs(e) !== "body"), i = null, a = zs(e).position === "fixed", o = a ? Vs(e) : e;
	for (; Ts(o) && !Rs(o);) {
		let e = zs(o), t = Fs(o), n = i ? i.position : a ? "fixed" : "";
		!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, o = Vs(o);
	}
	return t.set(e, r), r;
}
function sm(e) {
	let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? As(t) ? [] : om(t, this._c) : [].concat(n), r], o = am(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
	for (let e = 1; e < a.length; e++) {
		let n = am(t, a[e], i);
		s = Nl(n.top, s), c = Ml(n.right, c), l = Ml(n.bottom, l), u = Nl(n.left, u);
	}
	return {
		width: c - u,
		height: l - s,
		x: u,
		y: s
	};
}
function cm(e) {
	let { width: t, height: n } = Wp(e);
	return {
		width: t,
		height: n
	};
}
function lm(e, t, n) {
	let r = Es(t), i = Cs(t), a = n === "fixed", o = Xp(e, !0, a, t), s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = Il(0);
	if ((r || !a) && ((xs(t) !== "body" || Os(i)) && (s = Bs(t)), r)) {
		let e = Xp(t, !0, a, t);
		c.x = e.x + t.clientLeft, c.y = e.y + t.clientTop;
	}
	!r && i && (c.x = Zp(i));
	let l = i && !r && !a ? Qp(i, s) : Il(0);
	return {
		x: o.left + s.scrollLeft - c.x - l.x,
		y: o.top + s.scrollTop - c.y - l.y,
		width: o.width,
		height: o.height
	};
}
function um(e) {
	return zs(e).position === "static";
}
function dm(e, t) {
	if (!Es(e) || zs(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return Cs(e) === n && (n = n.ownerDocument.body), n;
}
function fm(e, t) {
	let n = Ss(e);
	if (As(e)) return n;
	if (!Es(e)) {
		let t = Vs(e);
		for (; t && !Rs(t);) {
			if (Ts(t) && !um(t)) return t;
			t = Vs(t);
		}
		return n;
	}
	let r = dm(e, t);
	for (; r && ks(r) && um(r);) r = dm(r, t);
	return r && Rs(r) && um(r) && !Fs(r) ? n : r || Is(e) || n;
}
var pm = async function(e) {
	let t = this.getOffsetParent || fm, n = await (0, this.getDimensions)(e.floating);
	return {
		reference: lm(e.reference, await t(e.floating), e.strategy),
		floating: {
			x: 0,
			y: 0,
			width: n.width,
			height: n.height
		}
	};
};
function mm(e) {
	return zs(e).direction === "rtl";
}
var hm = {
	convertOffsetParentRelativeRectToViewportRelativeRect: $p,
	getDocumentElement: Cs,
	getClippingRect: sm,
	getOffsetParent: fm,
	getElementRects: pm,
	getClientRects: em,
	getDimensions: cm,
	getScale: Kp,
	isElement: Ts,
	isRTL: mm
};
function gm(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function _m(e, t, n) {
	let r = null, i, a = Cs(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = Fl(d), h = Fl(a.clientWidth - (u + f)), g = Fl(a.clientHeight - (d + p)), _ = Fl(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: Nl(0, Ml(1, c)) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!gm(l, e.getBoundingClientRect())) return s();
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
	let c = Ss(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function vm(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = Gp(e), u = i || a ? [...l ? Us(l) : [], ...t ? Us(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? _m(l, n, a) : null, f = -1, p = null;
	o && (p = new ResizeObserver((e) => {
		let [r] = e;
		r && r.target === l && p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		})), n();
	}), l && !c && p.observe(l), t && p.observe(t));
	let m, h = c ? Xp(e) : null;
	c && g();
	function g() {
		let t = Xp(e);
		h && !gm(h, t) && n(), h = t, m = requestAnimationFrame(g);
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && cancelAnimationFrame(m);
	};
}
var ym = Bp, bm = Vp, xm = Lp, Sm = Up, Cm = Hp, wm = (e, t, n) => {
	let r = new Map(), i = n ?? {}, a = {
		...hm,
		...i.platform,
		_c: r
	};
	return Ip(e, t, {
		...i,
		platform: a
	});
}, Tm = typeof document < "u" ? v.useLayoutEffect : function() {};
function Em(e, t) {
	if (e === t) return !0;
	if (typeof e != typeof t) return !1;
	if (typeof e == "function" && e.toString() === t.toString()) return !0;
	let n, r, i;
	if (e && t && typeof e == "object") {
		if (Array.isArray(e)) {
			if (n = e.length, n !== t.length) return !1;
			for (r = n; r-- !== 0;) if (!Em(e[r], t[r])) return !1;
			return !0;
		}
		if (i = Object.keys(e), n = i.length, n !== Object.keys(t).length) return !1;
		for (r = n; r-- !== 0;) if (!{}.hasOwnProperty.call(t, i[r])) return !1;
		for (r = n; r-- !== 0;) {
			let n = i[r];
			if (!(n === "_owner" && e.$$typeof) && !Em(e[n], t[n])) return !1;
		}
		return !0;
	}
	return e !== e && t !== t;
}
function Dm(e) {
	return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function Om(e, t) {
	let n = Dm(e);
	return Math.round(t * n) / n;
}
function km(e) {
	let t = v.useRef(e);
	return Tm(() => {
		t.current = e;
	}), t;
}
function Am(e) {
	e === void 0 && (e = {});
	let { placement: t = "bottom", strategy: n = "absolute", middleware: r = [], platform: i, elements: { reference: a, floating: o } = {}, transform: s = !0, whileElementsMounted: c, open: l } = e, [u, d] = v.useState({
		x: 0,
		y: 0,
		strategy: n,
		placement: t,
		middlewareData: {},
		isPositioned: !1
	}), [f, p] = v.useState(r);
	Em(f, r) || p(r);
	let [m, h] = v.useState(null), [g, _] = v.useState(null), y = v.useCallback((e) => {
		e !== C.current && (C.current = e, h(e));
	}, []), b = v.useCallback((e) => {
		e !== w.current && (w.current = e, _(e));
	}, []), x = a || m, S = o || g, C = v.useRef(null), w = v.useRef(null), T = v.useRef(u), E = c != null, D = km(c), O = km(i), k = km(l), A = v.useCallback(() => {
		if (!C.current || !w.current) return;
		let e = {
			placement: t,
			strategy: n,
			middleware: f
		};
		O.current && (e.platform = O.current), wm(C.current, w.current, e).then((e) => {
			let t = {
				...e,
				isPositioned: k.current !== !1
			};
			j.current && !Em(T.current, t) && (T.current = t, Bu.flushSync(() => {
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
	Tm(() => {
		l === !1 && T.current.isPositioned && (T.current.isPositioned = !1, d((e) => ({
			...e,
			isPositioned: !1
		})));
	}, [l]);
	let j = v.useRef(!1);
	Tm(() => (j.current = !0, () => {
		j.current = !1;
	}), []), Tm(() => {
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
		let t = Om(N.floating, u.x), r = Om(N.floating, u.y);
		return s ? {
			...e,
			transform: "translate(" + t + "px, " + r + "px)",
			...Dm(N.floating) >= 1.5 && { willChange: "transform" }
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
var jm = (e, t) => {
	let n = ym(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, Mm = (e, t) => {
	let n = bm(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, Nm = (e, t) => ({
	fn: Cm(e).fn,
	options: [e, t]
}), Pm = (e, t) => {
	let n = xm(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, Fm = (e, t) => {
	let n = Sm(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, Im = v.createContext(void 0);
function Lm() {
	let e = v.useContext(Im);
	if (e === void 0) throw Error(Zs(26));
	return e;
}
var Rm = new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End"
]), zm = "--nested-dialogs", Bm = "data-nested-dialog-open", Vm = {
	...pl,
	...el,
	nestedDialogOpen(e) {
		return e ? { [Bm]: "" } : null;
	}
}, Hm = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, finalFocus: a, initialFocus: o, ...s } = e, c = cd(), l = c.useState("descriptionElementId"), u = c.useState("disablePointerDismissal"), d = c.useState("floatingRootContext"), f = c.useState("popupProps"), p = c.useState("modal"), m = c.useState("mounted"), h = c.useState("nested"), g = c.useState("nestedOpenDialogCount"), _ = c.useState("open"), v = c.useState("openMethod"), y = c.useState("titleElementId"), b = c.useState("transitionStatus"), S = c.useState("role"), C = d.useState("floatingId");
	Lm(), Wu({
		open: _,
		ref: c.context.popupRef,
		onComplete() {
			_ && c.context.onOpenChangeComplete?.(!0);
		}
	});
	let w = o === void 0 ? Tf(c.context.popupRef) : o, T = g > 0, E = c.useStateSetter("popupElement"), D = ss("div", e, {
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
				...wf,
				hidden: !m,
				onKeyDown(e) {
					Rm.has(e.key) && e.stopPropagation();
				},
				style: { [zm]: g }
			},
			s
		],
		ref: [
			t,
			c.context.popupRef,
			E
		],
		stateAttributesMapping: Vm
	});
	return (0, x.jsx)(mf, {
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
function Um(e) {
	return $o(19) ? e : e ? "true" : void 0;
}
// node_modules/@base-ui/react/utils/InternalBackdrop.mjs
var Wm = v.forwardRef(function(e, t) {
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
}), Gm = v.forwardRef(function(e, t) {
	let { keepMounted: n = !1, ...r } = e, i = cd(), a = i.useState("mounted"), o = i.useState("modal"), s = i.useState("open");
	return a || n ? (0, x.jsx)(Im.Provider, {
		value: n,
		children: (0, x.jsxs)(Yd, {
			ref: t,
			...r,
			children: [a && o === !0 && (0, x.jsx)(Wm, {
				ref: i.context.internalBackdropRef,
				inert: Um(!s)
			}), e.children]
		})
	}) : null;
}), Km = {}, qm = {}, Jm = "";
function Ym(e, t) {
	return Os(e) ? e : t;
}
function Xm(e, t, n) {
	return /hidden|clip/.test(e.getComputedStyle(Ym(t, n)).overflowY);
}
function Zm(e) {
	if (typeof document > "u") return !1;
	let t = tc(e);
	return Ss(t).innerWidth - t.documentElement.clientWidth > 0;
}
function Qm(e) {
	if (!(typeof CSS < "u" && CSS.supports && CSS.supports("scrollbar-gutter", "stable")) || typeof document > "u") return !1;
	let t = tc(e), n = t.documentElement, r = Ym(n, t.body), i = r.style.overflowY, a = n.style.scrollbarGutter;
	n.style.scrollbarGutter = "stable", r.style.overflowY = "scroll";
	let o = r.offsetWidth;
	r.style.overflowY = "hidden";
	let s = r.offsetWidth;
	return r.style.overflowY = i, n.style.scrollbarGutter = a, o === s;
}
function $m(e) {
	let t = tc(e), n = Ym(t.documentElement, t.body), r = {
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
function eh(e) {
	let t = tc(e), n = t.documentElement, r = t.body, i = Ss(n), a = 0, o = 0, s = !1, c = Iu.create();
	if (Hc && (i.visualViewport?.scale ?? 1) !== 1) return () => {};
	function l() {
		let t = i.getComputedStyle(n), c = i.getComputedStyle(r), l = (t.scrollbarGutter || "").includes("both-edges") ? "stable both-edges" : "stable";
		a = n.scrollTop, o = n.scrollLeft, Km = {
			scrollbarGutter: n.style.scrollbarGutter,
			overflowY: n.style.overflowY,
			overflowX: n.style.overflowX
		}, Jm = n.style.scrollBehavior, qm = {
			position: r.style.position,
			height: r.style.height,
			width: r.style.width,
			boxSizing: r.style.boxSizing,
			overflowY: r.style.overflowY,
			overflowX: r.style.overflowX,
			scrollBehavior: r.style.scrollBehavior
		};
		let u = n.scrollHeight > n.clientHeight, d = n.scrollWidth > n.clientWidth, f = t.overflowY === "scroll" || c.overflowY === "scroll", p = t.overflowX === "scroll" || c.overflowX === "scroll", m = Math.max(0, i.innerWidth - r.clientWidth), h = Math.max(0, i.innerHeight - r.clientHeight), g = parseFloat(c.marginTop) + parseFloat(c.marginBottom), _ = parseFloat(c.marginLeft) + parseFloat(c.marginRight), v = Ym(n, r);
		(s = Qm(e)) ? (n.style.scrollbarGutter = l, v.style.overflowY = "hidden", v.style.overflowX = "hidden") : (Object.assign(n.style, {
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
		Object.assign(n.style, Km), Object.assign(r.style, qm), s || (n.scrollTop = a, n.scrollLeft = o, n.removeAttribute("data-base-ui-scroll-locked"), n.style.scrollBehavior = Jm);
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
var th = new class {
	lockCount = 0;
	restore = null;
	timeoutLock = Mu.create();
	timeoutUnlock = Mu.create();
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
		let t = tc(e), n = t.documentElement, r = t.body, i = Ss(n);
		if (Xm(i, n, r)) {
			let t = new i.MutationObserver(() => {
				Xm(i, n, r) || (t.disconnect(), this.restore = null, this.lock(e));
			}), a = { attributes: !0 };
			t.observe(n, a), t.observe(r, a), this.restore = () => t.disconnect();
			return;
		}
		let a = Lc || !Zm(e);
		this.restore = a ? $m(e) : eh(e);
	}
}();
function nh(e = !0, t = null) {
	Y(() => {
		if (e) return th.acquire(t);
	}, [e, t]);
}
// node_modules/@base-ui/react/dialog/root/useDialogRoot.mjs
function rh({ store: e, parentContext: t, isDrawer: n }) {
	let r = e.useState("open"), i = e.useState("mounted"), a = e.useState("disablePointerDismissal"), o = e.useState("modal"), s = e.useState("popupElement"), c = e.useState("floatingRootContext"), [l, u] = v.useState(0), [d, f] = v.useState(0), p = l === 0, m = xf(c, {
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
			let n = qc(t);
			if (p && !a) {
				if (o) {
					let t = e.context.internalBackdropRef.current, r = e.context.backdropRef.current;
					return t || r ? t === n || r === n || X(n, s) && !n?.hasAttribute("data-base-ui-portal") : !0;
				}
				return !0;
			}
			return !1;
		},
		escapeKey: p
	});
	return nh(r && o === !0, s), e.useContextCallback("onNestedDialogOpen", (t, n) => {
		(e.select("open") || e.select("mounted")) && (u(t), f(n));
	}), Y(() => {
		!r && !i && (u(0), f(0));
	}, [r, i]), Y(() => (t?.onNestedDialogOpen && r && t.onNestedDialogOpen(l + 1, d + +!!n), () => {
		t?.onNestedDialogOpen && r && t.onNestedDialogOpen(0, 0);
	}), [
		n,
		r,
		l,
		d,
		t
	]), If(e, {
		activeTriggerProps: m.reference,
		inactiveTriggerProps: m.trigger,
		popupProps: m.floating,
		nestedOpenDialogCount: l,
		nestedOpenDrawerCount: d
	}), null;
}
// node_modules/@base-ui/react/dialog/store/DialogStore.mjs
var ih = {
	...pp,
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
}, ah = class extends ip {
	constructor(e, t, n) {
		let r = new Rf(), i = oh(e, r, t, n);
		super(i, sh(r), ih);
	}
	setOpen = (e, t) => {
		t.preventUnmountOnClose = () => {
			this.set("preventUnmountingOnClose", !0);
		}, !e && t.trigger == null && this.state.activeTriggerId != null && (t.trigger = this.state.activeTriggerElement ?? void 0), this.context.onOpenChange?.(e, t), t.isCanceled || (this.state.floatingRootContext.dispatchOpenChange(e, t), this.update(Af(this.state, e, t.trigger)));
	};
};
function oh(e, t, n, r = !1) {
	return {
		...sp(t, n, r),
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
function sh(e) {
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
function ch(e, t) {
	let { children: n, open: r, defaultOpen: i = !1, onOpenChange: a, onOpenChangeComplete: o, disablePointerDismissal: s = !1, modal: c = !0, actionsRef: l, handle: u, triggerId: d, defaultTriggerId: f = null } = t, p = e === "drawer", m = e === "alert-dialog", h = m ? !0 : c, g = m || s, _ = m ? "alertdialog" : "dialog", y = cd(!0), b = {
		modal: h,
		disablePointerDismissal: g,
		nested: y != null,
		role: _
	}, S = Ef((e, t) => new ah({
		open: i,
		openProp: r,
		activeTriggerId: f,
		triggerIdProp: d,
		...b
	}, e, t), !0);
	S.useControlledProp("openProp", r), S.useControlledProp("triggerIdProp", d), S.useSyncedValues(b), S.useContextCallback("onOpenChange", a), S.useContextCallback("onOpenChangeComplete", o);
	let C = S.useState("open"), w = S.useState("mounted"), T = S.useState("payload");
	Lf(S, C), Pf(S);
	let { forceUnmount: E } = Ff(C, S);
	v.useImperativeHandle(l, () => ({
		unmount: E,
		close: () => S.setOpen(!1, Z(rd))
	}), [E, S]);
	let D = C || w || u != null;
	return (0, x.jsxs)(sd.Provider, {
		value: S,
		children: [
			u && (0, x.jsx)(Df, {
				handle: u,
				store: S
			}),
			D && (0, x.jsx)(rh, {
				store: S,
				parentContext: y?.context,
				isDrawer: p
			}),
			typeof n == "function" ? n({ payload: T }) : n
		]
	});
}
// node_modules/@base-ui/react/dialog/root/DialogRoot.mjs
var lh = qf(function(e) {
	return ch("dialog", e);
}), uh = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, id: a, ...o } = e, s = cd(), c = wc(a);
	return s.useSyncedValueWithCleanup("titleElementId", c), ss("h2", e, {
		ref: t,
		props: [{ id: c }, o]
	});
});
// node_modules/@base-ui/utils/useEnhancedClickHandler.mjs
function dh(e) {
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
function fh(e, t) {
	let { onClick: n, onPointerDown: r } = dh(J((n, r) => {
		(typeof e == "function" ? e() : e) || t(r || (Lc ? "touch" : ""));
	}));
	return v.useMemo(() => ({
		onClick: n,
		onPointerDown: r
	}), [n, r]);
}
// src/components/ui/sheet.tsx
function ph({ ...e }) {
	return (0, x.jsx)(lh, {
		"data-slot": "sheet",
		...e
	});
}
function mh({ ...e }) {
	return (0, x.jsx)(Gm, {
		"data-slot": "sheet-portal",
		...e
	});
}
function hh({ className: e, ...t }) {
	return (0, x.jsx)(ld, {
		"data-slot": "sheet-overlay",
		className: H("bg-black/10 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 z-50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0", e),
		...t
	});
}
function gh({ className: e, children: t, side: n = "right", showCloseButton: r = !0, ...i }) {
	return (0, x.jsxs)(mh, { children: [(0, x.jsx)(hh, {}), (0, x.jsxs)(Hm, {
		"data-slot": "sheet-content",
		"data-side": n,
		className: H("bg-popover text-popover-foreground fixed z-50 flex flex-col gap-4 bg-clip-padding text-sm shadow-lg transition duration-200 ease-in-out data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem]", e),
		...i,
		children: [t, r && (0, x.jsxs)(ud, {
			"data-slot": "sheet-close",
			render: (0, x.jsx)(cc, {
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
function _h({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "sheet-header",
		className: H("gap-0.5 p-4 flex flex-col", e),
		...t
	});
}
function vh({ className: e, ...t }) {
	return (0, x.jsx)(uh, {
		"data-slot": "sheet-title",
		className: H("text-foreground text-base font-medium ", e),
		...t
	});
}
function yh({ className: e, ...t }) {
	return (0, x.jsx)(dd, {
		"data-slot": "sheet-description",
		className: H("text-muted-foreground text-sm", e),
		...t
	});
}
// node_modules/@base-ui/react/tooltip/root/TooltipRootContext.mjs
var bh = v.createContext(void 0);
function xh(e) {
	let t = v.useContext(bh);
	if (t === void 0 && !e) throw Error(Zs(72));
	return t;
}
// node_modules/@base-ui/react/tooltip/store/TooltipStore.mjs
var Sh = {
	...pp,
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
}, Ch = class extends ip {
	constructor(e, t, n) {
		let r = new Rf();
		super(wh(e, r, t, n), Th(r), Sh);
	}
	setOpen = (e, t) => {
		Mf(this, e, t, { extraState: { openChangeReason: t.reason } });
	};
	cancelPendingOpen(e) {
		this.state.floatingRootContext.dispatchOpenChange(!1, Z(Xu, e));
	}
};
function wh(e, t, n, r = !1) {
	return {
		...sp(t, n, r),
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
function Th(e) {
	return {
		popupRef: v.createRef(),
		onOpenChange: void 0,
		onOpenChangeComplete: void 0,
		triggerElements: e
	};
}
// node_modules/@base-ui/react/tooltip/root/TooltipRoot.mjs
var Eh = qf(function(e) {
	let { disabled: t = !1, defaultOpen: n = !1, open: r, disableHoverablePopup: i = !1, trackCursorAxis: a = "none", actionsRef: o, onOpenChange: s, onOpenChangeComplete: c, handle: l, triggerId: u, defaultTriggerId: d = null, children: f } = e, p = Ef((e, t) => new Ch({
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
	}), Pf(p, { closeOnActiveTriggerUnmount: !0 });
	let { forceUnmount: b, transitionStatus: S } = Ff(h, p), C = p.useState("isInstantPhase"), w = p.useState("instantType"), T = p.useState("lastOpenChangeReason"), E = v.useRef(null);
	Y(() => {
		m && t && p.setOpen(!1, Z(nd));
	}, [
		m,
		t,
		p
	]), Y(() => {
		S === "ending" && T === "none" || S !== "ending" && C ? (w !== "delay" && (E.current = w), p.set("instantType", "delay")) : E.current !== null && (p.set("instantType", E.current), E.current = null);
	}, [
		S,
		C,
		T,
		w,
		p
	]), Y(() => {
		h && (g ?? p.set("payload", void 0));
	}, [
		p,
		g,
		h
	]), v.useImperativeHandle(o, () => ({
		unmount: b,
		close: () => p.setOpen(!1, Z(rd))
	}), [b, p]);
	let D = h || _ || !t && a !== "none";
	return (0, x.jsxs)(bh.Provider, {
		value: p,
		children: [
			l && (0, x.jsx)(Df, {
				handle: l,
				store: p
			}),
			D && (0, x.jsx)(Dh, {
				store: p,
				disabled: t,
				trackCursorAxis: a
			}),
			typeof f == "function" ? f({ payload: y }) : f
		]
	});
});
function Dh({ store: e, disabled: t, trackCursorAxis: n }) {
	let r = e.useState("floatingRootContext"), i = xf(r, {
		enabled: !t,
		referencePress: () => e.select("closeOnClick")
	}), a = vf(r, {
		enabled: !t && n !== "none",
		axis: n === "none" ? void 0 : n
	}), o = v.useMemo(() => Mo(a.reference, i.reference), [a.reference, i.reference]);
	return If(e, {
		activeTriggerProps: o,
		inactiveTriggerProps: o,
		popupProps: i.floating ?? rs
	}), null;
}
// node_modules/@base-ui/react/tooltip/provider/TooltipProviderContext.mjs
var Oh = v.createContext(void 0);
function kh() {
	return v.useContext(Oh);
}
// node_modules/@base-ui/react/tooltip/trigger/TooltipTrigger.mjs
var Ah = "data-base-ui-tooltip-trigger";
function jh(e) {
	let t = qc(e);
	return Ts(t) ? t : null;
}
var Mh = Jf(function(e, t) {
	let { render: n, className: r, style: i, handle: a, payload: o, disabled: s, delay: c, closeOnClick: l = !0, closeDelay: u, id: d, ...f } = e, p = xh(!0), m = mp(a) ?? p;
	if (!m) throw Error(Zs(82));
	let h = wc(d), g = m.useState("isTriggerActive", h), _ = m.useState("isOpenedByTrigger", h), y = m.useState("floatingRootContext"), b = v.useRef(null), x = u ?? 0, { registerTrigger: S, isMountedByThisTrigger: C } = Nf(h, b, m, {
		payload: o,
		closeOnClick: l,
		closeDelay: x
	}), w = kh(), { activeIdRef: T, delayRef: E, isInstantPhase: D, hasProvider: O } = yd(y, { open: _ }), k = xp(y);
	m.useSyncedValue("isInstantPhase", D);
	let A = m.useState("disabled"), j = s ?? A, M = xd(j), N = m.useState("trackCursorAxis"), ee = m.useState("disableHoverablePopup"), P = v.useRef(!1), F = Nu(), te = v.useRef(void 0);
	function ne() {
		return O && T.current != null ? 0 : c ?? w ?? 600;
	}
	function re(e) {
		let t = b.current;
		if (!t || !e) return !1;
		let n = Kc(e, `[${Ah}]`);
		return n !== null && n !== t && X(t, n);
	}
	function ie(e) {
		let t = re(e);
		return P.current = t, t && (k.openChangeTimeout.clear(), k.restTimeout.clear(), k.restTimeoutPending = !1, F.clear()), t;
	}
	let ae = wp(y, {
		enabled: !j,
		mouseOnly: !0,
		move: !1,
		handleClose: !ee && N !== "both" ? Mp() : null,
		restMs: ne,
		delay() {
			return u == null && O ? { close: pd(E.current, "close") } : { close: x };
		},
		triggerElementRef: b,
		isActiveTrigger: g,
		isClosing: () => m.select("transitionStatus") === "ending",
		shouldOpen() {
			return !P.current;
		}
	}), oe = gp(y, { enabled: !j }).reference, se = (e) => {
		let t = P.current, n = jh(e), r = ie(n), i = b.current, a = i && n && X(i, n);
		if (r && m.select("open") && m.select("lastOpenChangeReason") === "trigger-hover") m.setOpen(!1, Z(Q, e));
		else if (t && !r && a && !M.current && !m.select("open") && i && Al(te.current)) {
			let t = () => {
				P.current || M.current || m.select("open") || m.setOpen(!0, Z(Q, e, i));
			}, n = ne();
			n === 0 ? (F.clear(), t()) : F.start(n, t);
		}
	}, ce = m.useState("appliedTriggerProps", C || N !== "none");
	return ss("button", e, {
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
					re(jh(e.nativeEvent)) && e.preventBaseUIHandler();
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
				[hl]: j ? "" : void 0,
				[Ah]: j ? void 0 : ""
			},
			f
		],
		stateAttributesMapping: dl
	});
}), Nh = v.createContext(void 0);
function Ph() {
	let e = v.useContext(Nh);
	if (e === void 0) throw Error(Zs(70));
	return e;
}
// node_modules/@base-ui/react/utils/FloatingPortalLite.mjs
var Fh = v.forwardRef(function(e, t) {
	let { children: n, container: r, className: i, render: a, style: o, ...s } = e, { node: c, subtree: l } = Jd({
		container: r,
		ref: t,
		componentProps: e,
		elementProps: s
	});
	return !l && !c ? null : (0, x.jsxs)(v.Fragment, { children: [l, c && Bu.createPortal(n, c)] });
}), Ih = v.forwardRef(function(e, t) {
	let { keepMounted: n = !1, ...r } = e;
	return xh().useState("mounted") || n ? (0, x.jsx)(Nh.Provider, {
		value: n,
		children: (0, x.jsx)(Fh, {
			ref: t,
			...r
		})
	}) : null;
}), Lh = v.createContext(void 0);
function Rh() {
	let e = v.useContext(Lh);
	if (e === void 0) throw Error(Zs(71));
	return e;
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useFloating.mjs
function zh(e) {
	let { nodeId: t, externalTree: n, rootContext: r } = e, i = r.useState("referenceElement"), a = r.useState("floatingElement"), o = r.useState("domReferenceElement"), s = r.useState("open"), c = r.useState("floatingId"), [l, u] = v.useState(null), d = v.useRef(null), f = tf(n), p = v.useMemo(() => ({
		reference: i,
		floating: a,
		domReference: o
	}), [
		i,
		a,
		o
	]), m = Am({
		...e,
		elements: {
			...p,
			...l && { reference: l }
		}
	}), h = v.useCallback((e) => {
		let t = Ts(e) ? {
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
	return Y(() => {
		o && (d.current = o);
	}, [o]), Y(() => {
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
var Bh = v.createContext(void 0);
function Vh() {
	return v.useContext(Bh)?.direction ?? "ltr";
}
// node_modules/@base-ui/react/floating-ui-react/middleware/arrow.mjs
var Hh = (e) => ({
	name: "arrow",
	options: e,
	async fn(t) {
		let { x: n, y: r, placement: i, rects: a, platform: o, elements: s, middlewareData: c } = t, { element: l, padding: u = 0 } = zl(e, t) || {};
		if (l == null) return {};
		let d = ru(u), f = {
			x: n,
			y: r
		}, p = Gl(i), m = Ul(p), h = await o.getDimensions(l), g = p === "y", _ = g ? "top" : "left", v = g ? "bottom" : "right", y = g ? "clientHeight" : "clientWidth", b = a.reference[m] + a.reference[p] - f[p] - a.floating[m], x = f[p] - a.reference[p], S = s.floating[y] || a.floating[m], C = b / 2 - x / 2, w = S / 2 - h[m] / 2 - 1, T = Math.min(d[_], w), E = Math.min(d[v], w), D = T, O = S - h[m] - E, k = S / 2 - h[m] / 2 + C, A = Rl(D, k, O), j = !c.arrow && Vl(i) != null && k !== A && a.reference[m] / 2 - (k < D ? T : E) - h[m] / 2 < 0, M = j ? k < D ? k - D : k - O : 0;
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
}), Uh = (e, t) => {
	let { name: n, fn: r } = Hh(e);
	return {
		name: n,
		fn: r,
		options: [e, t]
	};
}, Wh = {
	name: "hide",
	async fn(e) {
		let { width: t, height: n, x: r, y: i } = e.rects.reference, a = t === 0 && n === 0 && r === 0 && i === 0, o = await e.platform.detectOverflow(e, { elementContext: "reference" });
		return { data: { referenceHidden: o.top - n >= 0 || o.right - t >= 0 || o.bottom - n >= 0 || o.left - t >= 0 || a } };
	}
}, Gh = {
	sideX: "left",
	sideY: "top"
}, Kh = "--available-width", qh = "--available-height", Jh = "--anchor-width", Yh = "--anchor-height", Xh = "--transform-origin", Zh = Kh, Qh = qh;
function $h(e, t, n) {
	let r = e === "inline-start" || e === "inline-end";
	return {
		top: "top",
		right: r ? n ? "inline-start" : "inline-end" : "right",
		bottom: "bottom",
		left: r ? n ? "inline-end" : "inline-start" : "left"
	}[t];
}
function eg(e, t, n) {
	let { rects: r, placement: i } = e;
	return {
		side: $h(t, Bl(i), n),
		align: Vl(i) || "center",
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
function tg(e) {
	return ng(e, zh);
}
function ng(e, t) {
	let { anchor: n, positionMethod: r = "absolute", side: i = "bottom", sideOffset: a = 0, align: o = "center", alignOffset: s = 0, collisionBoundary: c, collisionPadding: l = 5, sticky: u = !1, arrowPadding: d = 5, disableAnchorTracking: f = !1, inline: p, keepMounted: m = !1, floatingRootContext: h, mounted: g, collisionAvoidance: _, shift: y, nodeId: b, adaptiveOrigin: x, lazyFlip: S = !1, externalTree: C } = e, w = _.side || "flip", T = _.align || "flip", E = _.fallbackAxisSide || "end", D = y?.crossAxis ?? !1, O = y?.rootBoundary, k = typeof n == "function" ? n : void 0, A = J(k), j = k ? A : n, M = xd(n), N = xd(g), ee = Vh() === "rtl", [P, F] = v.useState(null);
	!g && P !== null && F(null);
	let te = S === "placement", ne = P ? Bl(P) : null, re = P && te ? Vl(P) || "center" : null, ie = ne || {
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
	}, fe = v.useRef(null), pe = xd(a), L = xd(s), me = typeof a == "function" ? 0 : a, he = typeof s == "function" ? 0 : s, ge = [];
	p && ge.push(p), ge.push(jm((e) => {
		let t = eg(e, i, ee), n = typeof pe.current == "function" ? pe.current(t) : pe.current, r = typeof L.current == "function" ? L.current(t) : L.current;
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
	let _e = T === "none" && w !== "shift", R = !_e && (u || D || w === "shift"), ve = w === "none" ? null : Pm({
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
	}), ye = _e ? null : Mm({
		...de,
		rootBoundary: O,
		mainAxis: T !== "none",
		crossAxis: R,
		limiter: u || D ? void 0 : Nm((e) => {
			if (!fe.current) return {};
			let { width: t, height: n } = fe.current.getBoundingClientRect(), r = Wl(Bl(e.placement)), i = r === "y" ? t : n, a = r === "y" ? se.left + se.right : se.top + se.bottom;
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
	w === "shift" || T === "shift" || ae === "center" ? ge.push(ye, ve) : ge.push(ve, ye), ge.push(Fm({
		...de,
		apply({ elements: { floating: e }, availableWidth: t, availableHeight: n, rects: r }) {
			if (!N.current) return;
			let i = e.style;
			i.setProperty(Zh, `${t}px`), i.setProperty(Qh, `${n}px`);
			let a = Ss(e).devicePixelRatio || 1, { x: o, y: s, width: c, height: l } = r.reference, u = (Math.round((o + c) * a) - Math.round(o * a)) / a, d = (Math.round((s + l) * a) - Math.round(s * a)) / a;
			i.setProperty(Jh, `${u}px`), i.setProperty(Yh, `${d}px`);
		}
	}), Uh((e) => ({
		element: fe.current || tc(e.elements.floating).createElement("div"),
		padding: fe.current ? d : 0
	}), [d]), {
		name: "transformOrigin",
		fn(e) {
			let { elements: { floating: t }, middlewareData: n, placement: r, platform: o, rects: s, y: c } = e, l = Bl(r), u = Vl(r), d = Wl(l) === "y", f = fe.current, p = typeof a == "function" ? a(eg(e, i, ee)) : a, m;
			m = !f && u && Math.abs(d ? n.shift?.x || 0 : n.shift?.y || 0) <= 1 ? u === "start" === (d && o.isRTL?.(t) === !0) ? "100%" : "0%" : `${(d ? n.arrow?.x || 0 : n.arrow?.y || 0) + (d ? f?.clientWidth || 0 : f?.clientHeight || 0) / 2}px`;
			let h = l === "top" || l === "left" ? `calc(100% + ${p}px)` : `${-p}px`;
			return R && d && Math.abs(n.shift?.y || 0) > p && (h = `${s.reference.y + s.reference.height / 2 - c}px`), t.style.setProperty(Xh, d ? `${m} ${h}` : `${h} ${m}`), {};
		}
	}, Wh, x), Y(() => {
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
		whileElementsMounted: m ? void 0 : (...e) => vm(...e, be),
		nodeId: b,
		externalTree: C
	}), { sideX: je, sideY: Me } = Te.adaptiveOrigin || Gh, Ne = ke ? r : "fixed", Pe = v.useMemo(() => {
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
		}, e[Zh] = "100vw", e[Qh] = "100vh", ke || (e.opacity = 0), e;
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
	Y(() => {
		if (!g) return;
		let e = M.current, t = typeof e == "function" ? e() : e, n = (rg(t) ? t.current : t) || null;
		n !== Fe.current && (xe.setPositionReference(n), Fe.current = n);
	}, [
		g,
		xe,
		j,
		M
	]), v.useEffect(() => {
		if (!g) return;
		let e = M.current;
		typeof e != "function" && rg(e) && e.current !== Fe.current && (xe.setPositionReference(e.current), Fe.current = e.current);
	}, [
		g,
		xe,
		j,
		M
	]), v.useEffect(() => {
		if (m && g && Se.reference && Se.floating) return vm(Se.reference, Se.floating, Ee, be);
	}, [
		m,
		g,
		Se,
		Ee,
		be
	]);
	let Ie = Bl(De), Le = $h(i, Ie, ee), Re = Vl(De) || "center", ze = !!Te.hide?.referenceHidden;
	Y(() => {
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
function rg(e) {
	return e != null && "current" in e;
}
// node_modules/@base-ui/react/internals/getDisabledMountTransitionStyles.mjs
function ig(e) {
	return e === "starting" ? Vd : rs;
}
// node_modules/@base-ui/react/utils/usePositioner.mjs
function ag(e, t, { styles: n, transitionStatus: r, props: i, refs: a, hidden: o, inert: s = !1 }) {
	let c = { ...n };
	return s && (c.pointerEvents = "none"), ss("div", e, {
		state: t,
		ref: a,
		props: [
			{
				role: "presentation",
				hidden: o,
				style: c
			},
			ig(r),
			i
		],
		stateAttributesMapping: pl
	});
}
// node_modules/@base-ui/react/tooltip/positioner/TooltipPositioner.mjs
var og = v.forwardRef(function(e, t) {
	let { render: n, className: r, anchor: i, positionMethod: a = "absolute", side: o = "top", align: s = "center", sideOffset: c = 0, alignOffset: l = 0, collisionBoundary: u = "clipping-ancestors", collisionPadding: d = 5, arrowPadding: f = 5, sticky: p = !1, disableAnchorTracking: m = !1, collisionAvoidance: h = Ud, style: g, ..._ } = e, y = xh(), b = Ph(), S = y.useState("open"), C = y.useState("mounted"), w = y.useState("trackCursorAxis"), T = y.useState("disableHoverablePopup"), E = y.useState("floatingRootContext"), D = y.useState("instantType"), O = y.useState("transitionStatus"), k = tg({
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
	}), A = ag(e, v.useMemo(() => ({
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
	return (0, x.jsx)(Lh.Provider, {
		value: k,
		children: A
	});
}), sg = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e, o = xh(), { side: s, align: c } = Rh(), l = o.useState("open"), u = o.useState("instantType"), d = o.useState("transitionStatus"), f = o.useState("popupProps"), p = o.useState("floatingRootContext"), m = o.useState("disabled"), h = o.useState("closeDelay");
	Wu({
		open: l,
		ref: o.context.popupRef,
		onComplete() {
			l && o.context.onOpenChangeComplete?.(!0);
		}
	}), Sp(p, {
		enabled: !m,
		closeDelay: h
	});
	let g = o.useStateSetter("popupElement");
	return ss("div", e, {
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
			wf,
			f,
			ig(d),
			a
		],
		stateAttributesMapping: ml
	});
}), cg = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e, o = xh(), { arrowRef: s, side: c, align: l, arrowUncentered: u, arrowStyles: d } = Rh();
	return ss("div", e, {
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
		stateAttributesMapping: pl
	});
});
// src/components/ui/tooltip.tsx
function lg({ ...e }) {
	return (0, x.jsx)(Eh, {
		"data-slot": "tooltip",
		...e
	});
}
function ug({ ...e }) {
	return (0, x.jsx)(Mh, {
		"data-slot": "tooltip-trigger",
		...e
	});
}
function dg({ className: e, side: t = "top", sideOffset: n = 4, align: r = "center", alignOffset: i = 0, children: a, ...o }) {
	return (0, x.jsx)(Ih, { children: (0, x.jsx)(og, {
		align: r,
		alignOffset: i,
		side: t,
		sideOffset: n,
		className: "isolate z-50",
		children: (0, x.jsxs)(sg, {
			"data-slot": "tooltip-content",
			className: H("data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 w-fit max-w-xs origin-(--transform-origin) bg-foreground text-background", e),
			...o,
			children: [a, (0, x.jsx)(cg, { className: "size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 z-50 bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5" })]
		})
	}) });
}
// src/components/ui/sidebar.tsx
var fg = "sidebar_state", pg = 604800, mg = "16rem", hg = "18rem", gg = "3rem", _g = "b", vg = v.createContext(null);
function yg() {
	let e = v.useContext(vg);
	if (!e) throw Error("useSidebar must be used within a SidebarProvider.");
	return e;
}
function bg({ defaultOpen: e = !0, open: t, onOpenChange: n, className: r, style: i, children: a, ...o }) {
	let s = ys(), [c, l] = v.useState(!1), [u, d] = v.useState(e), f = t ?? u, p = v.useCallback((e) => {
		let t = typeof e == "function" ? e(f) : e;
		n ? n(t) : d(t), document.cookie = `${fg}=${t}; path=/; max-age=${pg}`;
	}, [n, f]), m = v.useCallback(() => s ? l((e) => !e) : p((e) => !e), [
		s,
		p,
		l
	]);
	v.useEffect(() => {
		let e = (e) => {
			e.key === _g && (e.metaKey || e.ctrlKey) && (e.preventDefault(), m());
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
	return (0, x.jsx)(vg.Provider, {
		value: g,
		children: (0, x.jsx)("div", {
			"data-slot": "sidebar-wrapper",
			style: {
				"--sidebar-width": mg,
				"--sidebar-width-icon": gg,
				...i
			},
			className: H("group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar", r),
			...o,
			children: a
		})
	});
}
function xg({ side: e = "left", variant: t = "sidebar", collapsible: n = "offcanvas", className: r, children: i, dir: a, ...o }) {
	let { isMobile: s, state: c, openMobile: l, setOpenMobile: u } = yg();
	return n === "none" ? (0, x.jsx)("div", {
		"data-slot": "sidebar",
		className: H("flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground", r),
		...o,
		children: i
	}) : s ? (0, x.jsx)(ph, {
		open: l,
		onOpenChange: u,
		...o,
		children: (0, x.jsxs)(gh, {
			dir: a,
			"data-sidebar": "sidebar",
			"data-slot": "sidebar",
			"data-mobile": "true",
			className: "w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden",
			style: { "--sidebar-width": hg },
			side: e,
			children: [(0, x.jsxs)(_h, {
				className: "sr-only",
				children: [(0, x.jsx)(vh, { children: "Sidebar" }), (0, x.jsx)(yh, { children: "Displays the mobile sidebar." })]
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
			className: H("transition-[width] duration-200 ease-linear relative w-(--sidebar-width) bg-transparent", "group-data-[collapsible=offcanvas]:w-0", "group-data-[side=right]:rotate-180", t === "floating" || t === "inset" ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)")
		}), (0, x.jsx)("div", {
			"data-slot": "sidebar-container",
			"data-side": e,
			className: H("fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)] md:flex", t === "floating" || t === "inset" ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l", r),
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
function Sg({ className: e, onClick: t, ...n }) {
	let { toggleSidebar: r } = yg();
	return (0, x.jsxs)(cc, {
		"data-sidebar": "trigger",
		"data-slot": "sidebar-trigger",
		variant: "ghost",
		size: "icon-sm",
		className: H("", e),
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
function Cg({ className: e, ...t }) {
	return (0, x.jsx)("main", {
		"data-slot": "sidebar-inset",
		className: H("bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2 relative flex w-full flex-1 flex-col", e),
		...t
	});
}
function wg({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "sidebar-header",
		"data-sidebar": "header",
		className: H("gap-2 p-2 flex flex-col", e),
		...t
	});
}
function Tg({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "sidebar-footer",
		"data-sidebar": "footer",
		className: H("gap-2 p-2 flex flex-col", e),
		...t
	});
}
function Eg({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "sidebar-content",
		"data-sidebar": "content",
		className: H("no-scrollbar gap-0 flex min-h-0 flex-1 flex-col overflow-auto group-data-[collapsible=icon]:overflow-hidden", e),
		...t
	});
}
function Dg({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "sidebar-group",
		"data-sidebar": "group",
		className: H("p-2 relative flex w-full min-w-0 flex-col", e),
		...t
	});
}
function Og({ className: e, render: t, ...n }) {
	return ms({
		defaultTagName: "div",
		props: Mo({ className: H("text-sidebar-foreground/70 ring-sidebar-ring h-8 rounded-md px-2 text-xs font-medium transition-[margin,opacity] duration-200 ease-linear group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0 focus-visible:ring-2 [&>svg]:size-4 flex shrink-0 items-center outline-hidden [&>svg]:shrink-0", e) }, n),
		render: t,
		state: {
			slot: "sidebar-group-label",
			sidebar: "group-label"
		}
	});
}
function kg({ className: e, ...t }) {
	return (0, x.jsx)("ul", {
		"data-slot": "sidebar-menu",
		"data-sidebar": "menu",
		className: H("gap-0 flex w-full min-w-0 flex-col", e),
		...t
	});
}
function Ag({ className: e, ...t }) {
	return (0, x.jsx)("li", {
		"data-slot": "sidebar-menu-item",
		"data-sidebar": "menu-item",
		className: H("group/menu-item relative", e),
		...t
	});
}
var jg = _s("ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground gap-2 rounded-md p-2 text-left text-sm transition-[width,height,padding] group-has-data-[sidebar=menu-action]/menu-item:pr-8 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! focus-visible:ring-2 data-active:font-medium peer/menu-button group/menu-button flex w-full items-center overflow-hidden outline-hidden disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate", {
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
function Mg({ render: e, isActive: t = !1, variant: n = "default", size: r = "default", tooltip: i, className: a, ...o }) {
	let { isMobile: s, state: c } = yg(), l = ms({
		defaultTagName: "button",
		props: Mo({ className: H(jg({
			variant: n,
			size: r
		}), a) }, o),
		render: i ? (0, x.jsx)(ug, { render: e }) : e,
		state: {
			slot: "sidebar-menu-button",
			sidebar: "menu-button",
			size: r,
			active: t
		}
	});
	return i ? (typeof i == "string" && (i = { children: i }), (0, x.jsxs)(lg, { children: [l, (0, x.jsx)(dg, {
		side: "right",
		align: "center",
		hidden: c !== "collapsed" || s,
		...i
	})] })) : l;
}
function Ng({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "sidebar-menu-badge",
		"data-sidebar": "menu-badge",
		className: H("text-sidebar-foreground peer-hover/menu-button:text-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent-foreground pointer-events-none absolute right-1 flex h-5 min-w-5 rounded-md px-1 text-xs font-medium peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 flex items-center justify-center tabular-nums select-none group-data-[collapsible=icon]:hidden", e),
		...t
	});
}
// node_modules/@base-ui/utils/useControlled.mjs
function Pg({ controlled: e, default: t, name: n, state: r = "value" }) {
	let { current: i } = v.useRef(e !== void 0), [a, o] = v.useState(() => t);
	return [i && e !== void 0 ? e : a, v.useCallback((e) => {
		i || o(e);
	}, [])];
}
// node_modules/@base-ui/react/switch/root/SwitchRootContext.mjs
var Fg = v.createContext(void 0);
function Ig() {
	let e = v.useContext(Fg);
	if (e === void 0) throw Error(Zs(63));
	return e;
}
// node_modules/@base-ui/react/switch/root/SwitchRootDataAttributes.mjs
var Lg = "data-checked", Rg = "data-unchecked", zg = {
	...pc,
	checked(e) {
		return e ? { [Lg]: "" } : { [Rg]: "" };
	}
}, Bg = v.forwardRef(function(e, t) {
	let { checked: n, className: r, defaultChecked: i, "aria-labelledby": a, form: o, id: s, inputRef: c, name: l, nativeButton: u = !1, onCheckedChange: d, readOnly: f = !1, required: p = !1, disabled: m = !1, render: h, uncheckedValue: g, value: _, style: y, ...b } = e, { clearErrors: S } = vc(), { state: C, setTouched: w, setDirty: T, validityData: E, setFilled: D, validationMode: O, disabled: k, name: A, validation: j } = gc(), { labelId: M } = Ec(), N = k || m, ee = A ?? l, P = v.useRef(null), F = Ko(P, c, j.inputRef), te = v.useRef(null), ne = Ku(N, te), re = wc(), ie = Ac({ id: s }), ae = u ? void 0 : ie, [oe, se] = Pg({
		controlled: n,
		default: !!i,
		name: "Switch",
		state: "checked"
	});
	qu(te, re, oe, void 0, !N, l), Y(() => {
		D(oe);
	}, [oe, D]), Ju(oe, () => {
		S(ee), T(oe !== E.initialValue), j.change(oe);
	});
	let { getButtonProps: ce, buttonRef: le } = rc({
		disabled: N,
		native: u
	}), ue = Dc(a, M, P, !u, ae, b["aria-label"]), I = {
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
			t && nc(t, e);
		}
	}, de = {
		...j.getValidationProps(N),
		checked: oe,
		disabled: N,
		form: o,
		id: ae,
		name: ee,
		required: p,
		style: ee ? Td : wd,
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
			let t = e.currentTarget.checked, n = Z(Yu, e.nativeEvent);
			d?.(t, n), n.isCanceled || se(t);
		},
		onClick(e) {
			e.stopPropagation();
		},
		onFocus() {
			te.current?.focus();
		},
		..._ === void 0 ? rs : { value: _ }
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
	]), pe = ss("span", e, {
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
		stateAttributesMapping: zg
	});
	return (0, x.jsxs)(Fg.Provider, {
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
}), Vg = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e;
	return ss("span", e, {
		state: Ig(),
		ref: t,
		stateAttributesMapping: zg,
		props: a
	});
});
// src/components/ui/switch.tsx
function Hg({ className: e, size: t = "default", ...n }) {
	return (0, x.jsx)(Bg, {
		"data-slot": "switch",
		"data-size": t,
		className: H("data-checked:bg-primary data-unchecked:bg-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 dark:data-unchecked:bg-input/80 shrink-0 rounded-full border border-transparent focus-visible:ring-3 aria-invalid:ring-3 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:border-transparent data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] peer group/switch relative inline-flex items-center transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-disabled:cursor-not-allowed data-disabled:opacity-50", e),
		...n,
		children: (0, x.jsx)(Vg, {
			"data-slot": "switch-thumb",
			className: "bg-background dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground rounded-full group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 pointer-events-none block ring-0 transition-transform"
		})
	});
}
// src/components/workbench/theme-toggle.tsx
var Ug = "wb-theme", Wg = "relative after:absolute after:-inset-1 after:content-['']";
function Gg() {
	try {
		let e = localStorage.getItem(Ug);
		if (e) return e === "dark";
	} catch {}
	return typeof window < "u" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}
function Kg() {
	typeof document < "u" && document.documentElement.classList.toggle("dark", Gg());
}
function qg() {
	let [e, t] = (0, v.useState)(Gg);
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
			(0, x.jsx)(Hg, {
				className: Wg,
				checked: e,
				onCheckedChange: (e) => {
					t(e);
					try {
						localStorage.setItem(Ug, e ? "dark" : "light");
					} catch {}
					z("theme.toggle", { dark: e });
				}
			})
		]
	});
}
// src/components/workbench/app-shell.tsx
function Jg({ className: e }) {
	return (0, x.jsx)(Sg, {
		className: H("-ml-1.5 size-8 shrink-0 md:hidden", e),
		"aria-label": "Open navigation",
		onClick: () => z("nav.toggle")
	});
}
function Yg({ brand: e, status: t, groups: n, active: r, onNavigate: i, actions: a, nav: o, footer: s, header: c, aside: l, trigger: u = "shell", children: d }) {
	return (0, v.useEffect)(Kg, []), (0, x.jsxs)(bg, { children: [(0, x.jsxs)(xg, {
		className: "border-r-0",
		children: [
			(0, x.jsxs)(wg, {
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
			(0, x.jsx)(Eg, {
				className: "px-1",
				children: o ?? n.map((e) => (0, x.jsxs)(Dg, { children: [(0, x.jsx)(Og, {
					className: "text-xs font-medium",
					children: e.label
				}), (0, x.jsx)(kg, { children: e.items.map(({ id: e, label: t, icon: n, count: a }) => (0, x.jsxs)(Ag, { children: [(0, x.jsxs)(Mg, {
					isActive: e === r,
					onClick: () => {
						z("nav.open", { id: e }), i?.(e);
					},
					className: "h-9 text-muted-foreground hover:text-foreground data-[active=true]:bg-background data-[active=true]:font-medium data-[active=true]:text-foreground data-[active=true]:shadow-sm",
					children: [
						(0, x.jsx)(n, { className: H(e === r && "text-primary") }),
						" ",
						(0, x.jsx)("span", { children: t })
					]
				}), a !== void 0 && (0, x.jsx)(Ng, {
					className: "text-xs font-normal tabular-nums text-muted-foreground",
					children: a
				})] }, e)) })] }, e.label))
			}),
			s && (0, x.jsx)(Tg, {
				className: "p-3",
				children: s
			})
		]
	}), (0, x.jsx)(Cg, {
		className: "wb-wash min-w-0",
		children: (0, x.jsxs)("div", {
			className: "flex-1 px-4 pb-8 md:px-8",
			children: [
				u === "shell" && (0, x.jsx)("div", {
					className: "pt-3 md:hidden",
					children: (0, x.jsx)(Jg, {})
				}),
				c,
				(0, x.jsxs)("div", {
					className: H("grid grid-cols-1 gap-6 pt-4", l && "xl:grid-cols-[minmax(0,1fr)_360px]"),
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
function Xg({ crumbs: e = [], title: t, actions: n, lead: r }) {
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
var Zg = 1, Qg = .9, $g = .8, e_ = .17, t_ = .1, n_ = .999, r_ = .9999, i_ = .99, a_ = /[\\\/_+.#"@\[\(\{&]/, o_ = /[\\\/_+.#"@\[\(\{&]/g, s_ = /[\s-]/, c_ = /[\s-]/g;
function l_(e, t, n, r, i, a, o) {
	if (a === t.length) return i === e.length ? Zg : i_;
	var s = `${i},${a}`;
	if (o[s] !== void 0) return o[s];
	for (var c = r.charAt(a), l = n.indexOf(c, i), u = 0, d, f, p, m; l >= 0;) d = l_(e, t, n, r, l + 1, a + 1, o), d > u && (l === i ? d *= Zg : a_.test(e.charAt(l - 1)) ? (d *= $g, p = e.slice(i, l - 1).match(o_), p && i > 0 && (d *= n_ ** +p.length)) : s_.test(e.charAt(l - 1)) ? (d *= Qg, m = e.slice(i, l - 1).match(c_), m && i > 0 && (d *= n_ ** +m.length)) : (d *= e_, i > 0 && (d *= n_ ** +(l - i))), e.charAt(l) !== t.charAt(a) && (d *= r_)), (d < t_ && n.charAt(l - 1) === r.charAt(a + 1) || r.charAt(a + 1) === r.charAt(a) && n.charAt(l - 1) !== r.charAt(a)) && (f = l_(e, t, n, r, l + 1, a + 2, o), f * t_ > d && (d = f * t_)), d > u && (u = d), l = n.indexOf(c, l + 1);
	return o[s] = u, u;
}
function u_(e) {
	return e.toLowerCase().replace(c_, " ");
}
function d_(e, t, n) {
	return e = n && n.length > 0 ? `${e + " " + n.join(" ")}` : e, l_(e, t, u_(e), u_(t), 0, 0, {});
}
// node_modules/@radix-ui/utils/dist/can-use-dom.mjs
var f_ = !!(typeof window < "u" && window.document && window.document.createElement), p_ = Object.defineProperty, m_ = (e, t) => p_(e, "name", {
	value: t,
	configurable: !0
});
function h_(e, t, { checkForDefaultPrevented: n = !0 } = {}) {
	return m_(function(r) {
		if (e?.(r), n === !1 || !r || !r.defaultPrevented) return t?.(r);
	}, "handleEvent");
}
m_(h_, "composeEventHandlers");
function g_(e) {
	if (!f_) throw Error("Cannot access window outside of the DOM");
	return e?.ownerDocument?.defaultView ?? window;
}
m_(g_, "getOwnerWindow");
function __(e) {
	if (!f_) throw Error("Cannot access document outside of the DOM");
	return e?.ownerDocument ?? document;
}
m_(__, "getOwnerDocument");
function v_(e, t = !1) {
	let { activeElement: n } = __(e);
	if (!n?.nodeName) return null;
	if (y_(n) && n.contentDocument) return v_(n.contentDocument.body, t);
	if (t) {
		let e = n.getAttribute("aria-activedescendant");
		if (e) {
			let t = __(n).getElementById(e);
			if (t) return t;
		}
	}
	return n;
}
m_(v_, "getActiveElement");
function y_(e) {
	return e.tagName === "IFRAME";
}
m_(y_, "isFrame");
// node_modules/@radix-ui/react-compose-refs/dist/index.mjs
var b_ = Object.defineProperty, x_ = (e, t) => b_(e, "name", {
	value: t,
	configurable: !0
});
function S_(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
x_(S_, "setRef");
function C_(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = S_(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : S_(e[t], null);
			}
		};
	};
}
x_(C_, "composeRefs");
function w_(...e) {
	return v.useCallback(C_(...e), e);
}
x_(w_, "useComposedRefs");
// node_modules/@radix-ui/react-context/dist/index.mjs
var T_ = Object.defineProperty, E_ = (e, t) => T_(e, "name", {
	value: t,
	configurable: !0
});
function D_(e, t) {
	let n = v.createContext(t);
	n.displayName = e + "Context";
	let r = E_((e) => {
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
	return E_(i, "useContext"), [r, i];
}
E_(D_, "createContext");
function O_(e, t = []) {
	let n = [];
	function r(t, r) {
		let i = v.createContext(r);
		i.displayName = t + "Context";
		let a = n.length;
		n = [...n, r];
		let o = E_((t) => {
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
		return E_(s, "useContext"), [o, s];
	}
	E_(r, "createContext");
	let i = E_(() => {
		let t = n.map((e) => v.createContext(e));
		return E_(function(n) {
			let r = n?.[e] || t;
			return v.useMemo(() => ({ [`__scope${e}`]: {
				...n,
				[e]: r
			} }), [n, r]);
		}, "useScope");
	}, "createScope");
	return i.scopeName = e, [r, k_(i, ...t)];
}
E_(O_, "createContextScope");
function k_(...e) {
	let t = e[0];
	if (e.length === 1) return t;
	let n = E_(() => {
		let n = e.map((e) => ({
			useScope: e(),
			scopeName: e.scopeName
		}));
		return E_(function(e) {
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
E_(k_, "composeContextScopes");
// node_modules/@radix-ui/react-use-layout-effect/dist/index.mjs
var A_ = globalThis?.document ? v.useLayoutEffect : () => {}, j_ = Object.defineProperty, M_ = (e, t) => j_(e, "name", {
	value: t,
	configurable: !0
}), N_ = v.useId || (() => void 0), P_ = 0;
function F_(e) {
	let [t, n] = v.useState(N_());
	return A_(() => {
		e || n((e) => e ?? String(P_++));
	}, [e]), e || (t ? `radix-${t}` : "");
}
M_(F_, "useId");
// node_modules/@radix-ui/react-use-effect-event/dist/index.mjs
var I_ = Object.defineProperty, L_ = (e, t) => I_(e, "name", {
	value: t,
	configurable: !0
}), R_ = v.useEffectEvent, z_ = v.useInsertionEffect;
function B_(e) {
	if (typeof R_ == "function") return R_(e);
	let t = v.useRef(() => {
		throw Error("Cannot call an event handler while rendering.");
	});
	return typeof z_ == "function" ? z_(() => {
		t.current = e;
	}) : A_(() => {
		t.current = e;
	}), v.useMemo(() => ((...e) => t.current?.(...e)), []);
}
L_(B_, "useEffectEvent");
// node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
var V_ = Object.defineProperty, H_ = (e, t) => V_(e, "name", {
	value: t,
	configurable: !0
}), U_ = v.useInsertionEffect || A_;
function W_({ prop: e, defaultProp: t, onChange: n = H_(() => {}, "onChange"), caller: r }) {
	let [i, a, o] = G_({
		defaultProp: t,
		onChange: n
	}), s = e !== void 0;
	return [s ? e : i, v.useCallback((t) => {
		if (s) {
			let n = K_(t) ? t(e) : t;
			n !== e && o.current?.(n);
		} else a(t);
	}, [
		s,
		e,
		a,
		o
	])];
}
H_(W_, "useControllableState");
function G_({ defaultProp: e, onChange: t }) {
	let [n, r] = v.useState(e), i = v.useRef(n), a = v.useRef(t);
	return U_(() => {
		a.current = t;
	}, [t]), v.useEffect(() => {
		i.current !== n && (a.current?.(n), i.current = n);
	}, [n, i]), [
		n,
		r,
		a
	];
}
H_(G_, "useUncontrolledState");
function K_(e) {
	return typeof e == "function";
}
H_(K_, "isFunction");
var q_ = Symbol("RADIX:SYNC_STATE");
function J_(e, t, n, r) {
	let { prop: i, defaultProp: a, onChange: o, caller: s } = t, c = i !== void 0, l = B_(o), u = [{
		...n,
		state: a
	}];
	r && u.push(r);
	let [d, f] = v.useReducer((t, n) => {
		if (n.type === q_) return {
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
			type: q_,
			state: i
		});
	}, [
		i,
		d.state,
		c
	]), [h, f];
}
H_(J_, "useControllableStateReducer");
// node_modules/@radix-ui/utils/dist/type-checking.mjs
var Y_ = Object.defineProperty, X_ = (e, t) => Y_(e, "name", {
	value: t,
	configurable: !0
});
function Z_(e) {
	return !(!e || {}.toString.call(e) !== "[object Function]");
}
X_(Z_, "isFunction");
function Q_(e) {
	return typeof e == "object" && !!e && "then" in e;
}
X_(Q_, "isPromiseLike");
// node_modules/@radix-ui/utils/dist/react.mjs
var $_ = Object.defineProperty, e1 = (e, t) => $_(e, "name", {
	value: t,
	configurable: !0
}), t1 = v.use, n1 = Symbol.for("react.lazy");
function r1(e) {
	return typeof e == "object" && !!e && "$$typeof" in e && e.$$typeof === n1 && "_payload" in e && Q_(e._payload);
}
e1(r1, "isLazyComponent");
function i1(e) {
	let t = e;
	for (; r1(t) && typeof t1 == "function";) t = t1(t._payload);
	return t;
}
e1(i1, "useUnwrappedLazy");
// node_modules/@radix-ui/react-slot/dist/index.mjs
var a1 = Object.defineProperty, o1 = (e, t) => a1(e, "name", {
	value: t,
	configurable: !0
}), s1 = v.use;
function c1(e) {
	let t = v.forwardRef((t, n) => {
		let { children: r, ...i } = t, a = null, o = !1, s = [];
		r = i1(r), v.Children.forEach(r, (e) => {
			if (m1(e)) {
				o = !0;
				let t = e, n = "child" in t.props ? t.props.child : t.props.children;
				for (; r1(n) && typeof s1 == "function";) n = s1(n._payload);
				a = d1(t, n), s.push(a?.props?.children);
			} else s.push(e);
		}), a ? a = v.cloneElement(a, void 0, s) : !o && v.Children.count(r) === 1 && v.isValidElement(r) && (a = r);
		let c = a ? p1(a) : void 0, l = w_(n, c);
		if (!a) {
			if (r || r === 0) throw Error(o ? _1(e) : g1(e));
			return r;
		}
		let u = f1(i, a.props ?? {});
		return a.type !== v.Fragment && (u.ref = n ? l : c), v.cloneElement(a, u);
	});
	return t.displayName = `${e}.Slot`, t;
}
o1(c1, "createSlot");
var l1 = Symbol.for("radix.slottable");
function u1(e) {
	let t = o1((e) => "child" in e ? e.children(e.child) : e.children, "Slottable");
	return t.displayName = `${e}.Slottable`, t.__radixId = l1, t;
}
o1(u1, "createSlottable");
var d1 = o1((e, t) => "child" in e.props ? v.isValidElement(t) ? v.cloneElement(t, void 0, e.props.children(t.props.children)) : null : v.isValidElement(t) ? t : null, "getSlottableElementFromSlottable");
function f1(e, t) {
	let n = { ...t };
	for (let r in t) {
		let i = e[r], a = t[r];
		/^on[A-Z]/.test(r) ? i && a ? n[r] = (...e) => {
			let t = a(...e);
			return i(...e), t;
		} : i && (n[r] = i) : r === "style" ? n[r] = {
			...i,
			...a
		} : r === "className" ? n[r] = [i, a].filter(Boolean).join(" ") : r === "aria-describedby" && (n[r] = h1(a, i));
	}
	return {
		...e,
		...n
	};
}
o1(f1, "mergeProps");
function p1(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
o1(p1, "getElementRef");
function m1(e) {
	return v.isValidElement(e) && typeof e.type == "function" && "__radixId" in e.type && e.type.__radixId === l1;
}
o1(m1, "isSlottable");
function h1(...e) {
	let t = new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
o1(h1, "concatAriaDescribedby");
var g1 = o1((e) => `${e} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), _1 = o1((e) => `${e} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), v1 = Object.defineProperty, y1 = (e, t) => v1(e, "name", {
	value: t,
	configurable: !0
}), b1 = [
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
	let n = c1(`Primitive.${t}`), r = v.forwardRef((e, r) => {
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
function x1(e, t) {
	e && Bu.flushSync(() => e.dispatchEvent(t));
}
y1(x1, "dispatchDiscreteCustomEvent");
// node_modules/@radix-ui/react-use-callback-ref/dist/index.mjs
var S1 = Object.defineProperty, C1 = (e, t) => S1(e, "name", {
	value: t,
	configurable: !0
}), w1 = v.useInsertionEffect;
function T1(e) {
	let t = v.useRef(e);
	return typeof w1 == "function" ? w1(() => {
		t.current = e;
	}) : A_(() => {
		t.current = e;
	}), v.useMemo(() => ((...e) => t.current?.(...e)), []);
}
C1(T1, "useCallbackRef");
// node_modules/@radix-ui/react-dismissable-layer/dist/index.mjs
var E1 = Object.defineProperty, D1 = (e, t) => E1(e, "name", {
	value: t,
	configurable: !0
}), O1 = "dismissableLayer.update", k1 = "dismissableLayer.pointerDownOutside", A1 = "dismissableLayer.focusOutside", j1, M1 = v.createContext({
	layers: new Set(),
	layersWithOutsidePointerEventsDisabled: new Set(),
	branches: new Set(),
	dismissableSurfaces: new Set()
}), N1 = v.forwardRef(D1(function(e, t) {
	let { disableOutsidePointerEvents: n = !1, deferPointerDownOutside: r = !1, onEscapeKeyDown: i, onPointerDownOutside: a, onFocusOutside: o, onInteractOutside: s, onDismiss: c, ...l } = e, u = v.useContext(M1), [d, f] = v.useState(null), p = d?.ownerDocument ?? globalThis?.document, [, m] = v.useState({}), h = w_(t, f), g = Array.from(u.layers), [_] = [...u.layersWithOutsidePointerEventsDisabled].slice(-1), y = _ ? g.indexOf(_) : -1, b = d ? g.indexOf(d) : -1, S = u.layersWithOutsidePointerEventsDisabled.size > 0 || n, C = b >= y, w = v.useRef(!1), T = L1((e) => {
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
	}), E = R1((e) => {
		if (r && w.current) return;
		let t = e.target;
		[...u.branches].some((e) => e.contains(t)) || (o?.(e), s?.(e), e.defaultPrevented || c?.());
	}, p), D = d ? b === g.length - 1 : !1, O = T1((e) => {
		e.key === "Escape" && (e.isComposing || e.keyCode === 229 || (i?.(e), !e.defaultPrevented && c && (e.preventDefault(), c())));
	});
	return v.useEffect(() => {
		if (D) return p.addEventListener("keydown", O, { capture: !0 }), () => p.removeEventListener("keydown", O, { capture: !0 });
	}, [
		p,
		D,
		O
	]), v.useEffect(() => {
		if (d) return n && (u.layersWithOutsidePointerEventsDisabled.size === 0 && (j1 = p.body.style.pointerEvents, p.body.style.pointerEvents = "none"), u.layersWithOutsidePointerEventsDisabled.add(d)), u.layers.add(d), z1(), () => {
			n && (u.layersWithOutsidePointerEventsDisabled.delete(d), u.layersWithOutsidePointerEventsDisabled.size === 0 && (p.body.style.pointerEvents = j1));
		};
	}, [
		d,
		p,
		n,
		u
	]), v.useEffect(() => () => {
		d && (u.layers.delete(d), u.layersWithOutsidePointerEventsDisabled.delete(d), z1());
	}, [d, u]), v.useEffect(() => {
		let e = D1(() => m({}), "handleUpdate");
		return document.addEventListener(O1, e), () => document.removeEventListener(O1, e);
	}, []), (0, x.jsx)(b1.div, {
		...l,
		ref: h,
		style: {
			pointerEvents: S ? C ? "auto" : "none" : void 0,
			...e.style
		},
		onFocusCapture: h_(e.onFocusCapture, E.onFocusCapture),
		onBlurCapture: h_(e.onBlurCapture, E.onBlurCapture),
		onPointerDownCapture: h_(e.onPointerDownCapture, T.onPointerDownCapture)
	});
}, "DismissableLayer")), P1 = D1(() => {}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function F1() {
	let e = v.useContext(M1), [t, n] = v.useState(null);
	return v.useEffect(() => {
		if (t) return e.dismissableSurfaces.add(t), t.addEventListener("click", P1), () => {
			e.dismissableSurfaces.delete(t), t.removeEventListener("click", P1);
		};
	}, [t, e.dismissableSurfaces]), n;
}
D1(F1, "useDismissableLayerSurface");
var I1 = D1(() => !0, "IS_TRUE");
function L1(e, t) {
	let { ownerDocument: n = globalThis?.document, deferPointerDownOutside: r = !1, isDeferredPointerDownOutsideRef: i, dismissableSurfaces: a, shouldHandlePointerDownOutside: o = I1 } = t, s = T1(e), c = v.useRef(!1), l = v.useRef(!1), u = v.useRef(new Map()), d = v.useRef((e) => {});
	return v.useEffect(() => {
		let e = !0, t = new Set();
		function f() {
			l.current = !1, i.current = !1, u.current.clear();
		}
		D1(f, "resetOutsideInteraction");
		function p() {
			return Array.from(u.current.values()).some(Boolean);
		}
		D1(p, "isOutsideInteractionIntercepted");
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
		D1(m, "handleInteractionCapture");
		function h(e) {
			l.current && u.current.set(e.type, !1);
		}
		D1(h, "handleInteractionBubble");
		let g = D1((t) => {
			if (t.target && !c.current) {
				let a = function() {
					n.removeEventListener("click", d.current);
					let e = p();
					f(), e || B1(k1, s, m, { discrete: !0 });
				};
				if (D1(a, "handleAndDispatchPointerDownOutsideEvent"), !o(t.target)) {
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
	]), { onPointerDownCapture: D1(() => c.current = !0, "onPointerDownCapture") };
}
D1(L1, "usePointerDownOutside");
function R1(e, t = globalThis?.document) {
	let n = T1(e), r = v.useRef(!1);
	return v.useEffect(() => {
		let e = D1((e) => {
			e.target && !r.current && B1(A1, n, { originalEvent: e }, { discrete: !1 });
		}, "handleFocus");
		return t.addEventListener("focusin", e), () => t.removeEventListener("focusin", e);
	}, [t, n]), {
		onFocusCapture: D1(() => r.current = !0, "onFocusCapture"),
		onBlurCapture: D1(() => r.current = !1, "onBlurCapture")
	};
}
D1(R1, "useFocusOutside");
function z1() {
	let e = new CustomEvent(O1);
	document.dispatchEvent(e);
}
D1(z1, "dispatchUpdate");
function B1(e, t, n, { discrete: r }) {
	let i = n.originalEvent.target, a = new CustomEvent(e, {
		bubbles: !1,
		cancelable: !0,
		detail: n
	});
	t && i.addEventListener(e, t, { once: !0 }), r ? x1(i, a) : i.dispatchEvent(a);
}
D1(B1, "handleAndDispatchCustomEvent");
// node_modules/@radix-ui/react-focus-scope/dist/index.mjs
var V1 = Object.defineProperty, H1 = (e, t) => V1(e, "name", {
	value: t,
	configurable: !0
}), U1 = "focusScope.autoFocusOnMount", W1 = "focusScope.autoFocusOnUnmount", G1 = {
	bubbles: !1,
	cancelable: !0
}, K1 = v.forwardRef(H1(function(e, t) {
	let { loop: n = !1, trapped: r = !1, branches: i, onMountAutoFocus: a, onUnmountAutoFocus: o, ...s } = e, [c, l] = v.useState(null), u = T1(a), d = T1(o), f = v.useRef(null), p = w_(t, l), m = v.useRef(i);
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
			h(t) ? f.current = t : r0(f.current, { select: !0 });
		}
		H1(e, "handleFocusIn");
		function t(e) {
			if (g.paused || !c) return;
			let t = e.relatedTarget;
			t !== null && (h(t) || r0(f.current, { select: !0 }));
		}
		H1(t, "handleFocusOut");
		function n(e) {
			if (document.activeElement === document.body && !h(f.current)) {
				for (let t of e) if (t.removedNodes.length > 0) {
					r0(c);
					return;
				}
			}
		}
		H1(n, "handleMutations"), document.addEventListener("focusin", e), document.addEventListener("focusout", t);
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
			i0.add(g);
			let e = document.activeElement;
			if (!c.contains(e)) {
				let t = new CustomEvent(U1, G1);
				c.addEventListener(U1, u), c.dispatchEvent(t), t.defaultPrevented || (Z1(s0($1(c)), { select: !0 }), document.activeElement === e && r0(c));
			}
			return () => {
				c.removeEventListener(U1, u);
				let t = c.ownerDocument, n = CustomEvent;
				setTimeout(() => {
					let r = new n(W1, G1);
					c.addEventListener(W1, d), c.dispatchEvent(r), r.defaultPrevented || r0(e ?? t.body, { select: !0 }), c.removeEventListener(W1, d), i0.remove(g);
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
			let t = e.currentTarget, [r, a] = Q1(t);
			r && a ? !e.shiftKey && i === a ? (e.preventDefault(), n && r0(r, { select: !0 })) : e.shiftKey && i === r && (e.preventDefault(), n && r0(a, { select: !0 })) : i === t && e.preventDefault();
		}
	}, [
		n,
		r,
		g.paused
	]);
	return (0, x.jsx)(b1.div, {
		tabIndex: -1,
		...s,
		ref: p,
		onKeyDown: _
	});
}, "FocusScope")), q1 = v.createContext(null);
function J1({ registry: e, children: t }) {
	return e ? (0, x.jsx)(q1.Provider, {
		value: e,
		children: t
	}) : t;
}
H1(J1, "FocusScopeBranchProvider");
function Y1() {
	let [e, t] = v.useState([]);
	return {
		nodes: e,
		registry: v.useMemo(() => ({
			add: H1((e) => t((t) => t.includes(e) ? t : [...t, e]), "add"),
			remove: H1((e) => t((t) => t.filter((t) => t !== e)), "remove")
		}), [])
	};
}
H1(Y1, "useFocusScopeBranchRegistry");
function X1(e) {
	let t = v.useContext(q1);
	v.useEffect(() => {
		if (e && t) return t.add(e), () => t.remove(e);
	}, [e, t]);
}
H1(X1, "useFocusScopeBranch");
function Z1(e, { select: t = !1 } = {}) {
	let n = document.activeElement;
	for (let r of e) if (r0(r, { select: t }), document.activeElement !== n) return;
}
H1(Z1, "focusFirst");
function Q1(e) {
	let t = $1(e);
	return [e0(t, e), e0(t.reverse(), e)];
}
H1(Q1, "getTabbableEdges");
function $1(e) {
	let t = [], n = e.ownerDocument.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: H1((e) => {
		let t = e.tagName === "INPUT" && e.type === "hidden";
		return e.disabled || e.hidden || t ? NodeFilter.FILTER_SKIP : e.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	}, "acceptNode") });
	for (; n.nextNode();) t.push(n.currentNode);
	return t;
}
H1($1, "getTabbableCandidates");
function e0(e, t) {
	let n = typeof t.checkVisibility == "function" && t.checkVisibility({ checkVisibilityCSS: !0 });
	for (let r of e) if (!(n ? !r.checkVisibility({ checkVisibilityCSS: !0 }) : t0(r, { upTo: t }))) return r;
}
H1(e0, "findVisible");
function t0(e, { upTo: t }) {
	if (getComputedStyle(e).visibility === "hidden") return !0;
	for (; e;) {
		if (t !== void 0 && e === t) return !1;
		if (getComputedStyle(e).display === "none") return !0;
		e = e.parentElement;
	}
	return !1;
}
H1(t0, "isHidden");
function n0(e) {
	return e.tagName === "INPUT" && typeof e.select == "function";
}
H1(n0, "isSelectableInput");
function r0(e, { select: t = !1 } = {}) {
	if (e && e.focus) {
		let n = (e.ownerDocument ?? document).activeElement;
		e.focus({ preventScroll: !0 }), e !== n && n0(e) && t && e.select();
	}
}
H1(r0, "focus");
var i0 = a0();
function a0() {
	let e = [];
	return {
		add(t) {
			let n = e[0];
			t !== n && n?.pause(), e = o0(e, t), e.unshift(t);
		},
		remove(t) {
			e = o0(e, t), e[0]?.resume();
		}
	};
}
H1(a0, "createFocusScopesStack");
function o0(e, t) {
	let n = [...e], r = n.indexOf(t);
	return r !== -1 && n.splice(r, 1), n;
}
H1(o0, "arrayRemove");
function s0(e) {
	return e.filter((e) => e.tagName !== "A");
}
H1(s0, "removeLinks");
// node_modules/@radix-ui/react-portal/dist/index.mjs
var c0 = Object.defineProperty, l0 = v.forwardRef(((e, t) => c0(e, "name", {
	value: t,
	configurable: !0
}))(function(e, t) {
	let { container: n, ...r } = e, [i, a] = v.useState(!1);
	A_(() => a(!0), []);
	let o = n || i && globalThis?.document?.body;
	return o ? Bu.createPortal((0, x.jsx)(b1.div, {
		...r,
		ref: t
	}), o) : null;
}, "Portal")), u0 = Object.defineProperty, d0 = (e, t) => u0(e, "name", {
	value: t,
	configurable: !0
});
function f0(e, t) {
	return v.useReducer((e, n) => t[e][n] ?? e, e);
}
d0(f0, "useStateMachine");
var p0 = d0((e) => {
	let { present: t, children: n } = e, r = m0(t), i = typeof n == "function" ? n({ present: r.isPresent }) : v.Children.only(n), a = g0(r.ref, v0(i));
	return typeof n == "function" || r.isPresent ? v.cloneElement(i, { ref: a }) : null;
}, "Presence");
function m0(e) {
	let [t, n] = v.useState(), r = v.useRef(null), i = v.useRef(e), a = v.useRef("none"), o = v.useRef(void 0), [s, c] = f0(e ? "mounted" : "unmounted", {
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
		s === "mounted" ? (a.current = o.current ?? _0(r.current), o.current = void 0) : a.current = "none";
	}, [s]), A_(() => {
		let t = r.current, n = i.current;
		if (n !== e) {
			let r = a.current, s = _0(t);
			e ? (o.current = s, c("MOUNT")) : s === "none" || t?.display === "none" ? c("UNMOUNT") : c(n && r !== s ? "ANIMATION_OUT" : "UNMOUNT"), i.current = e;
		}
	}, [e, c]), A_(() => {
		if (t) {
			let e, n = t.ownerDocument.defaultView ?? window, o = d0((a) => {
				let o = _0(r.current).includes(CSS.escape(a.animationName));
				if (a.target === t && o && (c("ANIMATION_END"), !i.current)) {
					let r = t.style.animationFillMode;
					t.style.animationFillMode = "forwards", e = n.setTimeout(() => {
						t.style.animationFillMode === "forwards" && (t.style.animationFillMode = r);
					});
				}
			}, "handleAnimationEnd"), s = d0((e) => {
				e.target === t && (a.current = _0(r.current));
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
				r.current = t, o.current = _0(t);
			} else r.current = null;
			n(e);
		}, [])
	};
}
d0(m0, "usePresence");
function h0(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
d0(h0, "setRef");
function g0(...e) {
	let t = v.useRef(e);
	return t.current = e, v.useCallback((e) => {
		let n = t.current, r = !1, i = n.map((t) => {
			let n = h0(t, e);
			return !r && typeof n == "function" && (r = !0), n;
		});
		if (r) return () => {
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				typeof t == "function" ? t() : h0(n[e], null);
			}
		};
	}, []);
}
d0(g0, "useStableComposedRefs");
function _0(e) {
	return e?.animationName || "none";
}
d0(_0, "getAnimationName");
function v0(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
d0(v0, "getElementRef");
// node_modules/@radix-ui/react-focus-guards/dist/index.mjs
var y0 = Object.defineProperty, b0 = (e, t) => y0(e, "name", {
	value: t,
	configurable: !0
}), x0 = 0, S0 = null;
function C0(e) {
	return w0(), e.children;
}
b0(C0, "FocusGuards");
function w0() {
	v.useEffect(() => {
		S0 ||= {
			start: T0(),
			end: T0()
		};
		let { start: e, end: t } = S0;
		return document.body.firstElementChild !== e && document.body.insertAdjacentElement("afterbegin", e), document.body.lastElementChild !== t && document.body.insertAdjacentElement("beforeend", t), x0++, () => {
			x0 === 1 && (S0?.start.remove(), S0?.end.remove(), S0 = null), x0 = Math.max(0, x0 - 1);
		};
	}, []);
}
b0(w0, "useFocusGuards");
function T0() {
	let e = document.createElement("span");
	return e.setAttribute("data-radix-focus-guard", ""), e.tabIndex = 0, e.style.outline = "none", e.style.opacity = "0", e.style.position = "fixed", e.style.pointerEvents = "none", e;
}
b0(T0, "createFocusGuard");
// node_modules/tslib/tslib.es6.mjs
var E0 = function() {
	return E0 = Object.assign || function(e) {
		for (var t, n = 1, r = arguments.length; n < r; n++) for (var i in t = arguments[n]) Object.prototype.hasOwnProperty.call(t, i) && (e[i] = t[i]);
		return e;
	}, E0.apply(this, arguments);
};
function D0(e, t) {
	var n = {};
	for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && t.indexOf(r) < 0 && (n[r] = e[r]);
	if (e != null && typeof Object.getOwnPropertySymbols == "function") for (var i = 0, r = Object.getOwnPropertySymbols(e); i < r.length; i++) t.indexOf(r[i]) < 0 && Object.prototype.propertyIsEnumerable.call(e, r[i]) && (n[r[i]] = e[r[i]]);
	return n;
}
function O0(e, t, n) {
	if (n || arguments.length === 2) for (var r = 0, i = t.length, a; r < i; r++) (a || !(r in t)) && (a ||= Array.prototype.slice.call(t, 0, r), a[r] = t[r]);
	return e.concat(a || Array.prototype.slice.call(t));
}
// node_modules/react-remove-scroll-bar/dist/es2015/constants.js
var k0 = "right-scroll-bar-position", A0 = "width-before-scroll-bar", j0 = "with-scroll-bars-hidden", M0 = "--removed-body-scroll-bar-size";
// node_modules/use-callback-ref/dist/es2015/assignRef.js
function N0(e, t) {
	return typeof e == "function" ? e(t) : e && (e.current = t), e;
}
// node_modules/use-callback-ref/dist/es2015/useRef.js
function P0(e, t) {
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
var F0 = typeof window < "u" ? v.useLayoutEffect : v.useEffect, I0 = new WeakMap();
function L0(e, t) {
	var n = P0(t || null, function(t) {
		return e.forEach(function(e) {
			return N0(e, t);
		});
	});
	return F0(function() {
		var t = I0.get(n);
		if (t) {
			var r = new Set(t), i = new Set(e), a = n.current;
			r.forEach(function(e) {
				i.has(e) || N0(e, null);
			}), i.forEach(function(e) {
				r.has(e) || N0(e, a);
			});
		}
		I0.set(n, e);
	}, [e]), n;
}
// node_modules/use-sidecar/dist/es2015/medium.js
function R0(e) {
	return e;
}
function z0(e, t) {
	t === void 0 && (t = R0);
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
function B0(e) {
	e === void 0 && (e = {});
	var t = z0(null);
	return t.options = E0({
		async: !0,
		ssr: !1
	}, e), t;
}
// node_modules/use-sidecar/dist/es2015/exports.js
var V0 = function(e) {
	var t = e.sideCar, n = D0(e, ["sideCar"]);
	if (!t) throw Error("Sidecar: please provide `sideCar` property to import the right car");
	var r = t.read();
	if (!r) throw Error("Sidecar medium not found");
	return v.createElement(r, E0({}, n));
};
V0.isSideCarExport = !0;
function H0(e, t) {
	return e.useMedium(t), V0;
}
// node_modules/react-remove-scroll/dist/es2015/medium.js
var U0 = B0(), W0 = function() {}, G0 = v.forwardRef(function(e, t) {
	var n = v.useRef(null), r = v.useState({
		onScrollCapture: W0,
		onWheelCapture: W0,
		onTouchMoveCapture: W0
	}), i = r[0], a = r[1], o = e.forwardProps, s = e.children, c = e.className, l = e.removeScrollBar, u = e.enabled, d = e.shards, f = e.sideCar, p = e.noRelative, m = e.noIsolation, h = e.inert, g = e.allowPinchZoom, _ = e.as, y = _ === void 0 ? "div" : _, b = e.gapMode, x = D0(e, [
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
	]), S = f, C = L0([n, t]), w = E0(E0({}, x), i);
	return v.createElement(v.Fragment, null, u && v.createElement(S, {
		sideCar: U0,
		removeScrollBar: l,
		shards: d,
		noRelative: p,
		noIsolation: m,
		inert: h,
		setCallbacks: a,
		allowPinchZoom: !!g,
		lockRef: n,
		gapMode: b
	}), o ? v.cloneElement(v.Children.only(s), E0(E0({}, w), { ref: C })) : v.createElement(y, E0({}, w, {
		className: c,
		ref: C
	}), s));
});
G0.defaultProps = {
	enabled: !0,
	removeScrollBar: !0,
	inert: !1
}, G0.classNames = {
	fullWidth: A0,
	zeroRight: k0
};
// node_modules/get-nonce/dist/es2015/index.js
var K0 = function() {
	if (typeof __webpack_nonce__ < "u") return __webpack_nonce__;
};
// node_modules/react-style-singleton/dist/es2015/singleton.js
function q0() {
	if (!document) return null;
	var e = document.createElement("style");
	e.type = "text/css";
	var t = K0();
	return t && e.setAttribute("nonce", t), e;
}
function J0(e, t) {
	e.styleSheet ? e.styleSheet.cssText = t : e.appendChild(document.createTextNode(t));
}
function Y0(e) {
	(document.head || document.getElementsByTagName("head")[0]).appendChild(e);
}
var X0 = function() {
	var e = 0, t = null;
	return {
		add: function(n) {
			e == 0 && (t = q0()) && (J0(t, n), Y0(t)), e++;
		},
		remove: function() {
			e--, !e && t && (t.parentNode && t.parentNode.removeChild(t), t = null);
		}
	};
}, Z0 = function() {
	var e = X0();
	return function(t, n) {
		v.useEffect(function() {
			return e.add(t), function() {
				e.remove();
			};
		}, [t && n]);
	};
}, Q0 = function() {
	var e = Z0();
	return function(t) {
		return e(t.styles, t.dynamic), null;
	};
}, $0 = {
	left: 0,
	top: 0,
	right: 0,
	gap: 0
}, ev = function(e) {
	return parseInt(e || "", 10) || 0;
}, tv = function(e) {
	var t = window.getComputedStyle(document.body), n = t[e === "padding" ? "paddingLeft" : "marginLeft"], r = t[e === "padding" ? "paddingTop" : "marginTop"], i = t[e === "padding" ? "paddingRight" : "marginRight"];
	return [
		ev(n),
		ev(r),
		ev(i)
	];
}, nv = function(e) {
	if (e === void 0 && (e = "margin"), typeof window > "u") return $0;
	var t = tv(e), n = document.documentElement.clientWidth, r = window.innerWidth;
	return {
		left: t[0],
		top: t[1],
		right: t[2],
		gap: Math.max(0, r - n + t[2] - t[0])
	};
}, rv = Q0(), iv = "data-scroll-locked", av = function(e, t, n, r) {
	var i = e.left, a = e.top, o = e.right, s = e.gap;
	return n === void 0 && (n = "margin"), `
  .${j0} {
   overflow: hidden ${r};
   padding-right: ${s}px ${r};
  }
  body[${iv}] {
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
  
  .${k0} {
    right: ${s}px ${r};
  }
  
  .${A0} {
    margin-right: ${s}px ${r};
  }
  
  .${k0} .${k0} {
    right: 0 ${r};
  }
  
  .${A0} .${A0} {
    margin-right: 0 ${r};
  }
  
  body[${iv}] {
    ${M0}: ${s}px;
  }
`;
}, ov = function() {
	var e = parseInt(document.body.getAttribute("data-scroll-locked") || "0", 10);
	return isFinite(e) ? e : 0;
}, sv = function() {
	v.useEffect(function() {
		return document.body.setAttribute(iv, (ov() + 1).toString()), function() {
			var e = ov() - 1;
			e <= 0 ? document.body.removeAttribute(iv) : document.body.setAttribute(iv, e.toString());
		};
	}, []);
}, cv = function(e) {
	var t = e.noRelative, n = e.noImportant, r = e.gapMode, i = r === void 0 ? "margin" : r;
	sv();
	var a = v.useMemo(function() {
		return nv(i);
	}, [i]);
	return v.createElement(rv, { styles: av(a, !t, i, n ? "" : "!important") });
}, lv = !1;
if (typeof window < "u") try {
	var uv = Object.defineProperty({}, "passive", { get: function() {
		return lv = !0, !0;
	} });
	window.addEventListener("test", uv, uv), window.removeEventListener("test", uv, uv);
} catch {
	lv = !1;
}
var dv = lv ? { passive: !1 } : !1, fv = function(e) {
	return e.tagName === "TEXTAREA";
}, pv = function(e, t) {
	if (!(e instanceof Element)) return !1;
	var n = window.getComputedStyle(e);
	return n[t] !== "hidden" && !(n.overflowY === n.overflowX && !fv(e) && n[t] === "visible");
}, mv = function(e) {
	return pv(e, "overflowY");
}, hv = function(e) {
	return pv(e, "overflowX");
}, gv = function(e, t) {
	var n = t.ownerDocument, r = t;
	do {
		if (typeof ShadowRoot < "u" && r instanceof ShadowRoot && (r = r.host), yv(e, r)) {
			var i = bv(e, r);
			if (i[1] > i[2]) return !0;
		}
		r = r.parentNode;
	} while (r && r !== n.body);
	return !1;
}, _v = function(e) {
	return [
		e.scrollTop,
		e.scrollHeight,
		e.clientHeight
	];
}, vv = function(e) {
	return [
		e.scrollLeft,
		e.scrollWidth,
		e.clientWidth
	];
}, yv = function(e, t) {
	return e === "v" ? mv(t) : hv(t);
}, bv = function(e, t) {
	return e === "v" ? _v(t) : vv(t);
}, xv = function(e, t) {
	return e === "h" && t === "rtl" ? -1 : 1;
}, Sv = function(e, t, n, r, i) {
	var a = xv(e, window.getComputedStyle(t).direction), o = a * r, s = n.target, c = t.contains(s), l = !1, u = o > 0, d = 0, f = 0;
	do {
		if (!s) break;
		var p = bv(e, s), m = p[0], h = p[1] - p[2] - a * m;
		(m || h) && yv(e, s) && (d += h, f += m);
		var g = s.parentNode;
		s = g && g.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? g.host : g;
	} while (!c && s !== document.body || c && (t.contains(s) || t === s));
	return (u && (i && Math.abs(d) < 1 || !i && o > d) || !u && (i && Math.abs(f) < 1 || !i && -o > f)) && (l = !0), l;
}, Cv = function(e) {
	return "changedTouches" in e ? [e.changedTouches[0].clientX, e.changedTouches[0].clientY] : [0, 0];
}, wv = function(e) {
	return [e.deltaX, e.deltaY];
}, Tv = function(e) {
	return e && "current" in e ? e.current : e;
}, Ev = function(e, t) {
	return e[0] === t[0] && e[1] === t[1];
}, Dv = function(e) {
	return `
  .block-interactivity-${e} {pointer-events: none;}
  .allow-interactivity-${e} {pointer-events: all;}
`;
}, Ov = 0, kv = [];
function Av(e) {
	var t = v.useRef([]), n = v.useRef([0, 0]), r = v.useRef(), i = v.useState(Ov++)[0], a = v.useState(Q0)[0], o = v.useRef(e);
	v.useEffect(function() {
		o.current = e;
	}, [e]), v.useEffect(function() {
		if (e.inert) {
			document.body.classList.add(`block-interactivity-${i}`);
			var t = O0([e.lockRef.current], (e.shards || []).map(Tv), !0).filter(Boolean);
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
		var i = Cv(e), a = n.current, s = "deltaX" in e ? e.deltaX : a[0] - i[0], c = "deltaY" in e ? e.deltaY : a[1] - i[1], l, u = e.target, d = Math.abs(s) > Math.abs(c) ? "h" : "v";
		if ("touches" in e && d === "h" && u.type === "range") return !1;
		var f = window.getSelection(), p = f && f.anchorNode;
		if (p && (p === u || p.contains(u))) return !1;
		var m = gv(d, u);
		if (!m) return !0;
		if (m ? l = d : (l = d === "v" ? "h" : "v", m = gv(d, u)), !m) return !1;
		if (!r.current && "changedTouches" in e && (s || c) && (r.current = l), !l) return !0;
		var h = r.current || l;
		return Sv(h, t, e, h === "h" ? s : c, !0);
	}, []), c = v.useCallback(function(e) {
		var n = e;
		if (kv.length && kv[kv.length - 1] === a) {
			var r = "deltaY" in n ? wv(n) : Cv(n), i = t.current.filter(function(e) {
				return e.name === n.type && (e.target === n.target || n.target === e.shadowParent) && Ev(e.delta, r);
			})[0];
			if (i && i.should) n.cancelable && n.preventDefault();
			else if (!i) {
				var c = (o.current.shards || []).map(Tv).filter(Boolean).filter(function(e) {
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
			shadowParent: jv(r)
		};
		t.current.push(a), setTimeout(function() {
			t.current = t.current.filter(function(e) {
				return e !== a;
			});
		}, 1);
	}, []), u = v.useCallback(function(e) {
		n.current = Cv(e), r.current = void 0;
	}, []), d = v.useCallback(function(t) {
		l(t.type, wv(t), t.target, s(t, e.lockRef.current));
	}, []), f = v.useCallback(function(t) {
		l(t.type, Cv(t), t.target, s(t, e.lockRef.current));
	}, []);
	v.useEffect(function() {
		return kv.push(a), e.setCallbacks({
			onScrollCapture: d,
			onWheelCapture: d,
			onTouchMoveCapture: f
		}), document.addEventListener("wheel", c, dv), document.addEventListener("touchmove", c, dv), document.addEventListener("touchstart", u, dv), function() {
			kv = kv.filter(function(e) {
				return e !== a;
			}), document.removeEventListener("wheel", c, dv), document.removeEventListener("touchmove", c, dv), document.removeEventListener("touchstart", u, dv);
		};
	}, []);
	var p = e.removeScrollBar, m = e.inert;
	return v.createElement(v.Fragment, null, m ? v.createElement(a, { styles: Dv(i) }) : null, p ? v.createElement(cv, {
		noRelative: e.noRelative,
		gapMode: e.gapMode
	}) : null);
}
function jv(e) {
	for (var t = null; e !== null;) e instanceof ShadowRoot && (t = e.host, e = e.host), e = e.parentNode;
	return t;
}
// node_modules/react-remove-scroll/dist/es2015/sidecar.js
var Mv = H0(U0, Av), Nv = v.forwardRef(function(e, t) {
	return v.createElement(G0, E0({}, e, {
		ref: t,
		sideCar: Mv
	}));
});
Nv.classNames = G0.classNames;
// node_modules/@radix-ui/utils/dist/aria-hidden.mjs
var Pv = Object.defineProperty, Fv = (e, t) => Pv(e, "name", {
	value: t,
	configurable: !0
}), Iv = new WeakMap(), Lv = new WeakMap(), Rv = 0, zv = new Map(), Bv = new Set([
	"link",
	"meta",
	"noscript",
	"script",
	"style",
	"template"
]), Vv = "[aria-live], [data-radix-aria-hidden-exclude]", Hv = "radix-aria-hidden-exclude-mount", Uv = "radix-aria-hidden-exclude-unmount";
function Wv(e) {
	e.dispatchEvent(new Event(Hv, {
		bubbles: !0,
		composed: !0
	}));
}
Fv(Wv, "notifyExcludedElementMounted");
function Gv(e) {
	e.dispatchEvent(new Event(Uv, {
		bubbles: !0,
		composed: !0
	}));
}
Fv(Gv, "notifyExcludedElementUnmounting");
function Kv(e) {
	return e && (e.host || Kv(e.parentNode));
}
Fv(Kv, "unwrapHost");
function qv(e, t) {
	let n = new Set();
	for (let r of t) if (e.contains(r)) n.add(r);
	else {
		let t = Kv(r);
		t && e.contains(t) && n.add(t);
	}
	return n;
}
Fv(qv, "correctTargets");
function Jv(e, t, n, r) {
	let i = qv(t, e), a = zv.get(n) ?? new WeakMap();
	zv.set(n, a);
	let o = new Set(), s = new WeakSet(), c = new Set(i);
	for (let e of t.querySelectorAll(Vv)) c.add(e);
	let l = new Set(), u = new Set(), d = !1;
	return f(t, c), Rv++, t.addEventListener(Hv, _), t.addEventListener(Uv, v), () => {
		d = !0, t.removeEventListener(Hv, _), t.removeEventListener(Uv, v);
		for (let e of o) m(e);
		Rv--, Rv || (Iv = new WeakMap(), Lv = new WeakMap(), zv.clear());
	};
	function f(e, t) {
		l = new Set(), u = new Set(c);
		for (let e of t) y(e);
		b(e), l.clear(), u.clear();
	}
	function p(e) {
		let t = e.getAttribute(r), i = r === "inert" ? t !== null : t !== null && t !== "false", s = (Iv.get(e) || 0) + 1, c = (a.get(e) || 0) + 1;
		Iv.set(e, s), a.set(e, c), o.add(e), s === 1 && i && Lv.set(e, !0), c === 1 && e.setAttribute(n, "true"), i || e.setAttribute(r, "true");
	}
	function m(e) {
		let t = Iv.get(e) - 1, i = a.get(e) - 1;
		Iv.set(e, t), a.set(e, i), o.delete(e), t || (Lv.has(e) || e.removeAttribute(r), Lv.delete(e)), i || e.removeAttribute(n);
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
			for (let t of e.children) if (!Bv.has(t.localName)) {
				if (l.has(t)) b(t);
				else try {
					p(t);
				} catch {}
			}
		}
	}
}
Fv(Jv, "applyAttributeToOthers");
function Yv(e, t, n = "data-aria-hidden") {
	return Jv(e, t, n, "aria-hidden");
}
Fv(Yv, "hideOthers");
function Xv(e, t, n = "data-inert-ed") {
	return Jv(e, t, n, "inert");
}
Fv(Xv, "inertOthers");
function Zv() {
	return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
Fv(Zv, "supportsInert");
function Qv(e, t, n = "data-suppressed") {
	return (Zv() ? Xv : Yv)(e, t, n);
}
Fv(Qv, "suppressOthers");
// node_modules/@radix-ui/react-dialog/dist/index.mjs
var $v = Object.defineProperty, ey = (e, t) => $v(e, "name", {
	value: t,
	configurable: !0
}), ty = "Dialog", [ny, ry] = O_(ty), [iy, ay] = ny(ty), oy = ey((e) => {
	let { __scopeDialog: t, children: n, open: r, defaultOpen: i, onOpenChange: a, modal: o = !0 } = e, s = v.useRef(null), c = v.useRef(null), { nodes: l, registry: u } = Y1(), [d, f] = W_({
		prop: r,
		defaultProp: i ?? !1,
		onChange: a,
		caller: ty
	}), p = F_(), m = F_(), [h, g] = v.useState(p), [_, y] = v.useState(m), [b, S] = v.useState(() => new Set()), [C, w] = v.useState(0);
	return (0, x.jsx)(iy, {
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
}, "Dialog"), sy = "DialogPortal", [cy, ly] = ny(sy, { forceMount: void 0 }), uy = ey((e) => {
	let { __scopeDialog: t, forceMount: n, children: r, container: i } = e, a = ay(sy, t);
	return (0, x.jsx)(cy, {
		scope: t,
		forceMount: n,
		children: v.Children.map(r, (e) => (0, x.jsx)(p0, {
			present: n || a.open,
			children: (0, x.jsx)(l0, {
				asChild: !0,
				container: i,
				children: e
			})
		}))
	});
}, "DialogPortal"), dy = "DialogOverlay", fy = v.forwardRef(ey(function(e, t) {
	let n = ly(dy, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = ay(dy, e.__scopeDialog);
	return a.modal ? (0, x.jsx)(p0, {
		present: r || a.open,
		children: (0, x.jsx)(my, {
			...i,
			ref: t
		})
	}) : null;
}, "DialogOverlay")), py = c1("DialogOverlay.RemoveScroll"), my = v.forwardRef(ey(function(e, t) {
	let { __scopeDialog: n, ...r } = e, i = ay(dy, n), a = w_(t, F1());
	return (0, x.jsx)(Nv, {
		as: py,
		allowPinchZoom: !0,
		shards: v.useMemo(() => [i.contentRef, ...i.branchNodes.map((e) => ({ current: e }))], [i.contentRef, i.branchNodes]),
		children: (0, x.jsx)(b1.div, {
			"data-state": xy(i.open),
			...r,
			ref: a,
			style: {
				pointerEvents: "auto",
				...r.style
			}
		})
	});
}, "DialogOverlayImpl")), hy = "DialogContent", gy = v.forwardRef(ey(function(e, t) {
	let n = ly(hy, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = ay(hy, e.__scopeDialog);
	return (0, x.jsx)(p0, {
		present: r || a.open,
		children: a.modal ? (0, x.jsx)(_y, {
			...i,
			ref: t
		}) : (0, x.jsx)(vy, {
			...i,
			ref: t
		})
	});
}, "DialogContent")), _y = v.forwardRef(ey(function(e, t) {
	let n = ay(hy, e.__scopeDialog), r = v.useRef(null), i = w_(t, n.contentRef, r);
	return v.useEffect(() => {
		let e = r.current;
		if (e) {
			let t = e.ownerDocument;
			return Yv(new Set([e]), t.body);
		}
	}, []), (0, x.jsx)(yy, {
		...e,
		ref: i,
		trapFocus: n.open,
		disableOutsidePointerEvents: n.open,
		onCloseAutoFocus: h_(e.onCloseAutoFocus, (e) => {
			e.preventDefault(), n.triggerRef.current?.focus();
		}),
		onPointerDownOutside: h_(e.onPointerDownOutside, (e) => {
			let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0;
			(t.button === 2 || n) && e.preventDefault();
		}),
		onFocusOutside: h_(e.onFocusOutside, (e) => e.preventDefault())
	});
}, "DialogContentModal")), vy = v.forwardRef(ey(function(e, t) {
	let n = ay(hy, e.__scopeDialog), r = v.useRef(!1), i = v.useRef(!1);
	return (0, x.jsx)(yy, {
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
}, "DialogContentNonModal")), yy = v.forwardRef(ey(function(e, t) {
	let { __scopeDialog: n, trapFocus: r, onOpenAutoFocus: i, onCloseAutoFocus: a, "aria-describedby": o, children: s, id: c, ...l } = e, u = ay(hy, n);
	w0();
	let { setContentId: d } = u;
	return A_(() => (d(Sy(c) || void 0), () => d(void 0)), [c, d]), (0, x.jsx)(J1, {
		registry: u.branchRegistry,
		children: (0, x.jsx)(K1, {
			asChild: !0,
			loop: !0,
			trapped: r,
			branches: u.branchNodes,
			onMountAutoFocus: i,
			onUnmountAutoFocus: a,
			children: (0, x.jsx)(N1, {
				role: "dialog",
				id: u.contentId,
				"aria-labelledby": u.titlePresent ? u.titleId : void 0,
				"aria-describedby": u.descriptionPresent ? by(o, ...u.descriptionIds) : o,
				"data-state": xy(u.open),
				...l,
				ref: t,
				deferPointerDownOutside: !0,
				onDismiss: () => u.onOpenChange(!1),
				children: s
			})
		})
	});
}, "DialogContentImpl"));
function by(...e) {
	let t = new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
ey(by, "concatAriaDescribedby");
function xy(e) {
	return e ? "open" : "closed";
}
ey(xy, "getState");
function Sy(e) {
	return typeof e == "number" ? String(e) : e;
}
ey(Sy, "toValidId");
// node_modules/cmdk/dist/index.mjs
var Cy = "[cmdk-group=\"\"]", wy = "[cmdk-group-items=\"\"]", Ty = "[cmdk-group-heading=\"\"]", Ey = "[cmdk-item=\"\"]", Dy = `${Ey}:not([aria-disabled="true"])`, Oy = "cmdk-item-select", ky = "data-value", Ay = (e, t, n) => d_(e, t, n), jy = v.createContext(void 0), My = () => v.useContext(jy), Ny = v.createContext(void 0), Py = () => v.useContext(Ny), Fy = v.createContext(void 0), Iy = v.forwardRef((e, t) => {
	let n = Xy(() => ({
		search: "",
		value: e.value ?? e.defaultValue ?? "",
		selectedItemId: void 0,
		filtered: {
			count: 0,
			items: new Map(),
			groups: new Set()
		}
	})), r = Xy(() => new Set()), i = Xy(() => new Map()), a = Xy(() => new Map()), o = Xy(() => new Set()), s = Jy(e), { label: c, children: l, value: u, onValueChange: d, filter: f, shouldFilter: p, loop: m, disablePointerSelection: h = !1, vimBindings: g = !0, ..._ } = e, y = F_(), b = F_(), x = F_(), S = v.useRef(null), C = $y();
	Yy(() => {
		if (u !== void 0) {
			let e = u.trim();
			n.current.value = e, w.emit();
		}
	}, [u]), Yy(() => {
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
		let r = s.current?.filter ?? Ay;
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
			let t = e.closest(wy);
			t ? t.appendChild(e.parentElement === t ? e : e.closest(`${wy} > *`)) : r.appendChild(e.parentElement === r ? e : e.closest(`${wy} > *`));
		}), t.sort((e, t) => t[1] - e[1]).forEach((e) => {
			let t = S.current?.querySelector(`${Cy}[${ky}="${encodeURIComponent(e[0])}"]`);
			t?.parentElement.appendChild(t);
		});
	}
	function O() {
		let e = M().find((e) => e.getAttribute("aria-disabled") !== "true")?.getAttribute(ky);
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
		t && (t.parentElement?.firstChild === t && ((e = t.closest(Cy)?.querySelector(Ty)) == null || e.scrollIntoView({ block: "nearest" })), t.scrollIntoView({ block: "nearest" }));
	}
	function j() {
		return S.current?.querySelector(`${Ey}[aria-selected="true"]`);
	}
	function M() {
		return Array.from(S.current?.querySelectorAll(Dy) || []);
	}
	function N(e) {
		let t = M()[e];
		t && w.setState("value", t.getAttribute(ky));
	}
	function ee(e) {
		var t;
		let n = j(), r = M(), i = r.findIndex((e) => e === n), a = r[i + e];
		(t = s.current) != null && t.loop && (a = i + e < 0 ? r[r.length - 1] : i + e === r.length ? r[0] : r[i + e]), a && w.setState("value", a.getAttribute(ky));
	}
	function P(e) {
		let t = j()?.closest(Cy), n;
		for (; t && !n;) t = e > 0 ? Ky(t, Cy) : qy(t, Cy), n = t?.querySelector(Dy);
		n ? w.setState("value", n.getAttribute(ky)) : ee(e);
	}
	let F = () => N(M().length - 1), te = (e) => {
		e.preventDefault(), e.metaKey ? F() : e.altKey ? P(1) : ee(1);
	}, ne = (e) => {
		e.preventDefault(), e.metaKey ? N(0) : e.altKey ? P(-1) : ee(-1);
	};
	return v.createElement(b1.div, {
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
						let e = new Event(Oy);
						t.dispatchEvent(e);
					}
				}
			}
		}
	}, v.createElement("label", {
		"cmdk-label": "",
		htmlFor: T.inputId,
		id: T.labelId,
		style: n2
	}, c), t2(e, (e) => v.createElement(Ny.Provider, { value: w }, v.createElement(jy.Provider, { value: T }, e))));
}), Ly = v.forwardRef((e, t) => {
	let n = F_(), r = v.useRef(null), i = v.useContext(Fy), a = My(), o = Jy(e), s = o.current?.forceMount ?? i?.forceMount;
	Yy(() => {
		if (!s) return a.item(n, i?.id);
	}, [s]);
	let c = Qy(n, r, [
		e.value,
		e.children,
		r
	], e.keywords), l = Py(), u = Zy((e) => e.value && e.value === c.current), d = Zy((e) => s || a.filter() === !1 ? !0 : !e.search || e.filtered.items.get(n) > 0);
	v.useEffect(() => {
		let t = r.current;
		if (t && !e.disabled) return t.addEventListener(Oy, f), () => t.removeEventListener(Oy, f);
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
	return v.createElement(b1.div, {
		ref: C_(r, t),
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
}), Ry = v.forwardRef((e, t) => {
	let { heading: n, children: r, forceMount: i, ...a } = e, o = F_(), s = v.useRef(null), c = v.useRef(null), l = F_(), u = My(), d = Zy((e) => i || u.filter() === !1 ? !0 : !e.search || e.filtered.groups.has(o));
	Yy(() => u.group(o), []), Qy(o, s, [
		e.value,
		e.heading,
		c
	]);
	let f = v.useMemo(() => ({
		id: o,
		forceMount: i
	}), [i]);
	return v.createElement(b1.div, {
		ref: C_(s, t),
		...a,
		"cmdk-group": "",
		role: "presentation",
		hidden: !d || void 0
	}, n && v.createElement("div", {
		ref: c,
		"cmdk-group-heading": "",
		"aria-hidden": !0,
		id: l
	}, n), t2(e, (e) => v.createElement("div", {
		"cmdk-group-items": "",
		role: "group",
		"aria-labelledby": n ? l : void 0
	}, v.createElement(Fy.Provider, { value: f }, e))));
}), zy = v.forwardRef((e, t) => {
	let { alwaysRender: n, ...r } = e, i = v.useRef(null), a = Zy((e) => !e.search);
	return !n && !a ? null : v.createElement(b1.div, {
		ref: C_(i, t),
		...r,
		"cmdk-separator": "",
		role: "separator"
	});
}), By = v.forwardRef((e, t) => {
	let { onValueChange: n, ...r } = e, i = e.value != null, a = Py(), o = Zy((e) => e.search), s = Zy((e) => e.selectedItemId), c = My();
	return v.useEffect(() => {
		e.value != null && a.setState("search", e.value);
	}, [e.value]), v.createElement(b1.input, {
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
}), Vy = v.forwardRef((e, t) => {
	let { children: n, label: r = "Suggestions", ...i } = e, a = v.useRef(null), o = v.useRef(null), s = Zy((e) => e.selectedItemId), c = My();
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
	}, []), v.createElement(b1.div, {
		ref: C_(a, t),
		...i,
		"cmdk-list": "",
		role: "listbox",
		tabIndex: -1,
		"aria-activedescendant": s,
		"aria-label": r,
		id: c.listId
	}, t2(e, (e) => v.createElement("div", {
		ref: C_(o, c.listInnerRef),
		"cmdk-list-sizer": ""
	}, e)));
}), Hy = v.forwardRef((e, t) => {
	let { open: n, onOpenChange: r, overlayClassName: i, contentClassName: a, container: o, ...s } = e;
	return v.createElement(oy, {
		open: n,
		onOpenChange: r
	}, v.createElement(uy, { container: o }, v.createElement(fy, {
		"cmdk-overlay": "",
		className: i
	}), v.createElement(gy, {
		"aria-label": e.label,
		"cmdk-dialog": "",
		className: a
	}, v.createElement(Iy, {
		ref: t,
		...s
	}))));
}), Uy = v.forwardRef((e, t) => Zy((e) => e.filtered.count === 0) ? v.createElement(b1.div, {
	ref: t,
	...e,
	"cmdk-empty": "",
	role: "presentation"
}) : null), Wy = v.forwardRef((e, t) => {
	let { progress: n, children: r, label: i = "Loading...", ...a } = e;
	return v.createElement(b1.div, {
		ref: t,
		...a,
		"cmdk-loading": "",
		role: "progressbar",
		"aria-valuenow": n,
		"aria-valuemin": 0,
		"aria-valuemax": 100,
		"aria-label": i
	}, t2(e, (e) => v.createElement("div", { "aria-hidden": !0 }, e)));
}), Gy = Object.assign(Iy, {
	List: Vy,
	Item: Ly,
	Input: By,
	Group: Ry,
	Separator: zy,
	Dialog: Hy,
	Empty: Uy,
	Loading: Wy
});
function Ky(e, t) {
	let n = e.nextElementSibling;
	for (; n;) {
		if (n.matches(t)) return n;
		n = n.nextElementSibling;
	}
}
function qy(e, t) {
	let n = e.previousElementSibling;
	for (; n;) {
		if (n.matches(t)) return n;
		n = n.previousElementSibling;
	}
}
function Jy(e) {
	let t = v.useRef(e);
	return Yy(() => {
		t.current = e;
	}), t;
}
var Yy = typeof window > "u" ? v.useEffect : v.useLayoutEffect;
function Xy(e) {
	let t = v.useRef();
	return t.current === void 0 && (t.current = e()), t;
}
function Zy(e) {
	let t = Py(), n = () => e(t.snapshot());
	return v.useSyncExternalStore(t.subscribe, n, n);
}
function Qy(e, t, n, r = []) {
	let i = v.useRef(), a = My();
	return Yy(() => {
		var o;
		let s = (() => {
			for (let e of n) {
				if (typeof e == "string") return e.trim();
				if (typeof e == "object" && "current" in e) return e.current ? e.current.textContent?.trim() : i.current;
			}
		})(), c = r.map((e) => e.trim());
		a.value(e, s, c), (o = t.current) == null || o.setAttribute(ky, s), i.current = s;
	}), i;
}
var $y = () => {
	let [e, t] = v.useState(), n = Xy(() => new Map());
	return Yy(() => {
		n.current.forEach((e) => e()), n.current = new Map();
	}, [e]), (e, r) => {
		n.current.set(e, r), t({});
	};
};
function e2(e) {
	let t = e.type;
	return typeof t == "function" ? t(e.props) : "render" in t ? t.render(e.props) : e;
}
function t2({ asChild: e, children: t }, n) {
	return e && v.isValidElement(t) ? v.cloneElement(e2(t), { ref: t.ref }, n(t.props.children)) : n(t);
}
var n2 = {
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
function r2({ ...e }) {
	return (0, x.jsx)(lh, {
		"data-slot": "dialog",
		...e
	});
}
function i2({ ...e }) {
	return (0, x.jsx)(Gm, {
		"data-slot": "dialog-portal",
		...e
	});
}
function a2({ className: e, ...t }) {
	return (0, x.jsx)(ld, {
		"data-slot": "dialog-overlay",
		className: H("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 isolate z-50", e),
		...t
	});
}
function o2({ className: e, children: t, showCloseButton: n = !0, ...r }) {
	return (0, x.jsxs)(i2, { children: [(0, x.jsx)(a2, {}), (0, x.jsxs)(Hm, {
		"data-slot": "dialog-content",
		className: H("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 ring-foreground/10 grid max-w-[calc(100%-2rem)] gap-4 rounded-xl p-4 text-sm ring-1 duration-100 sm:max-w-sm fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 outline-none", e),
		...r,
		children: [t, n && (0, x.jsxs)(ud, {
			"data-slot": "dialog-close",
			render: (0, x.jsx)(cc, {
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
function s2({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "dialog-header",
		className: H("gap-2 flex flex-col", e),
		...t
	});
}
function c2({ className: e, showCloseButton: t = !1, children: n, ...r }) {
	return (0, x.jsxs)("div", {
		"data-slot": "dialog-footer",
		className: H("bg-muted/50 -mx-4 -mb-4 rounded-b-xl border-t p-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", e),
		...r,
		children: [n, t && (0, x.jsx)(ud, {
			render: (0, x.jsx)(cc, { variant: "outline" }),
			children: "Close"
		})]
	});
}
function l2({ className: e, ...t }) {
	return (0, x.jsx)(uh, {
		"data-slot": "dialog-title",
		className: H("text-base leading-none font-medium ", e),
		...t
	});
}
function u2({ className: e, ...t }) {
	return (0, x.jsx)(dd, {
		"data-slot": "dialog-description",
		className: H("text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3", e),
		...t
	});
}
// src/components/ui/input-group.tsx
function d2({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "input-group",
		role: "group",
		className: H("group/input-group border-input dark:bg-input/30 has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:border-ring has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-destructive/40 has-disabled:[&:not(:has([popover]_:disabled))]:bg-input/50 dark:has-disabled:[&:not(:has([popover]_:disabled))]:bg-input/80 h-8 rounded-lg border transition-colors in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:[&:not(:has([popover]_:disabled))]:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:ring-3 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-3 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5 relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto", e),
		...t
	});
}
var f2 = _s("text-muted-foreground h-auto gap-2 py-1.5 text-sm font-medium group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4 flex cursor-text items-center justify-center select-none", {
	variants: { align: {
		"inline-start": "pl-2 has-[>button]:ml-[-0.3rem] has-[>kbd]:ml-[-0.15rem] order-first",
		"inline-end": "pr-2 has-[>button]:mr-[-0.3rem] has-[>kbd]:mr-[-0.15rem] order-last",
		"block-start": "px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2 order-first w-full justify-start",
		"block-end": "px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2 order-last w-full justify-start"
	} },
	defaultVariants: { align: "inline-start" }
});
function p2({ className: e, align: t = "inline-start", ...n }) {
	return (0, x.jsx)("div", {
		role: "group",
		"data-slot": "input-group-addon",
		"data-align": t,
		className: H(f2({ align: t }), e),
		onClick: (e) => {
			e.target.closest("button") || e.currentTarget.parentElement?.querySelector("input")?.focus();
		},
		...n
	});
}
// src/components/ui/command.tsx
function m2({ className: e, ...t }) {
	return (0, x.jsx)(Gy, {
		"data-slot": "command",
		className: H("bg-popover text-popover-foreground rounded-xl! p-1 flex size-full flex-col overflow-hidden", e),
		...t
	});
}
function h2({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "command-input-wrapper",
		className: "p-1 pb-0",
		children: (0, x.jsxs)(d2, {
			className: "bg-input/30 border-input/30 h-8! rounded-lg! shadow-none! *:data-[slot=input-group-addon]:pl-2!",
			children: [(0, x.jsx)(Gy.Input, {
				"data-slot": "command-input",
				className: H("w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50", e),
				...t
			}), (0, x.jsx)(p2, { children: (0, x.jsx)(zt, { className: "size-4 shrink-0 opacity-50" }) })]
		})
	});
}
function g2({ className: e, ...t }) {
	return (0, x.jsx)(Gy.List, {
		"data-slot": "command-list",
		className: H("no-scrollbar max-h-72 scroll-py-1 outline-none overflow-x-hidden overflow-y-auto", e),
		...t
	});
}
function _2({ className: e, ...t }) {
	return (0, x.jsx)(Gy.Empty, {
		"data-slot": "command-empty",
		className: H("py-6 text-center text-sm", e),
		...t
	});
}
function v2({ className: e, ...t }) {
	return (0, x.jsx)(Gy.Group, {
		"data-slot": "command-group",
		className: H("text-foreground **:[[cmdk-group-heading]]:text-muted-foreground overflow-hidden p-1 **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium", e),
		...t
	});
}
function y2({ className: e, children: t, ...n }) {
	return (0, x.jsxs)(Gy.Item, {
		"data-slot": "command-item",
		className: H("data-selected:bg-muted data-selected:text-foreground data-selected:*:[svg]:text-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! [&_svg:not([class*='size-'])]:size-4 group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", e),
		...n,
		children: [t, (0, x.jsx)(Le, { className: " ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" })]
	});
}
// node_modules/@base-ui/react/popover/root/PopoverRootContext.mjs
var b2 = v.createContext(void 0);
function x2(e) {
	let t = v.useContext(b2);
	if (t === void 0 && !e) throw Error(Zs(47));
	return t;
}
// node_modules/@base-ui/react/popover/store/PopoverStore.mjs
var S2 = {
	...pp,
	disabled: (e) => e.disabled,
	instantType: (e) => e.instantType === "trigger-change" && !pp.open(e) ? void 0 : e.instantType,
	openMethod: (e) => e.openMethod,
	openChangeReason: (e) => e.openChangeReason,
	isPressOpenedByTrigger: (e, t) => e.openChangeReason === "trigger-press" && pp.isOpenedByTrigger(e, t),
	isTouchPressOpen: (e, t) => t && e.openMethod === "touch" && e.openChangeReason === "trigger-press",
	hasTriggerFocusGuards: (e, t) => pp.isOpenedByTrigger(e, t) && !e.focusManagerModal,
	modal: (e) => e.modal,
	titleElementId: (e) => e.titleElementId,
	descriptionElementId: (e) => e.descriptionElementId,
	openOnHover: (e) => e.openOnHover,
	closeDelay: (e) => e.closeDelay,
	adaptiveOrigin: (e) => e.adaptiveOrigin
}, C2 = class extends ip {
	constructor(e, t, n) {
		let r = new Rf();
		super(w2(e, r, t, n), T2(r), S2);
	}
	setOpen = (e, t) => {
		let n = t.reason === Q, r = t.reason === "trigger-press" && t.event.detail === 0, i = !e && (t.reason === "escape-key" || t.reason == null), a = jf(t), o = this.select("activeTriggerId");
		if (!e && t.reason === "close-press" && t.trigger == null && o != null && (t.trigger = this.context.triggerElements.getById(o) ?? this.select("activeTriggerElement") ?? void 0), this.context.onOpenChange?.(e, t), t.isCanceled) return;
		this.state.floatingRootContext.dispatchOpenChange(e, t);
		let s = () => {
			let n = Af(this.state, e, t.trigger, a());
			n.openChangeReason = t.reason, this.update(n);
		};
		n ? (this.context.stickIfOpen = !0, this.context.stickIfOpenTimeout.start(500, () => {
			this.context.stickIfOpen = !1;
		}), Bu.flushSync(s)) : s();
		let c;
		r ? c = "click" : i ? c = "dismiss" : t.reason === "focus-out" && (c = "focus"), this.set("instantType", c);
	};
};
function w2(e, t, n, r = !1) {
	let i = {
		...sp(t, n, r),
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
function T2(e) {
	return {
		popupRef: v.createRef(),
		onOpenChange: void 0,
		onOpenChangeComplete: void 0,
		triggerFocusTargetRef: v.createRef(),
		beforeTriggerFocusGuardRef: v.createRef(),
		beforeContentFocusGuardRef: v.createRef(),
		stickIfOpenTimeout: new Mu(),
		stickIfOpen: !0,
		triggerElements: e
	};
}
// node_modules/@base-ui/react/popover/root/PopoverRoot.mjs
var E2 = qf(function({ props: e }) {
	let { children: t, open: n, defaultOpen: r = !1, onOpenChange: i, onOpenChangeComplete: a, modal: o = !1, handle: s, triggerId: c, defaultTriggerId: l = null } = e, u = O2(s, {
		modal: o,
		open: r,
		openProp: n,
		activeTriggerId: l,
		triggerIdProp: c
	});
	u.useControlledProp("openProp", n), u.useControlledProp("triggerIdProp", c);
	let d = u.useState("open"), f = u.useState("mounted"), p = u.useState("payload");
	u.useContextCallback("onOpenChange", i), u.useContextCallback("onOpenChangeComplete", a), Lf(u, d), Pf(u);
	let { forceUnmount: m } = Ff(d, u, () => {
		u.context.stickIfOpen = !0, u.set("openChangeReason", null);
	});
	u.useSyncedValues({ modal: o }), v.useEffect(() => {
		d || u.context.stickIfOpenTimeout.clear();
	}, [u, d]), v.useImperativeHandle(e.actionsRef, () => ({
		unmount: m,
		close: () => u.setOpen(!1, Z(rd))
	}), [m, u]);
	let h = d || f || s != null;
	return (0, x.jsxs)(b2.Provider, {
		value: u,
		children: [
			s && (0, x.jsx)(Df, {
				handle: s,
				store: u
			}),
			h && (0, x.jsx)(k2, {
				store: u,
				modal: o
			}),
			typeof t == "function" ? t({ payload: p }) : t
		]
	});
});
function D2(e) {
	return x2(!0) ? (0, x.jsx)(E2, { props: e }) : (0, x.jsx)(af, { children: (0, x.jsx)(E2, { props: e }) });
}
function O2(e, t) {
	let n = Ef((e, n) => new C2(t, e, n));
	return v.useEffect(() => n.context.stickIfOpenTimeout.disposeEffect(), [n]), n;
}
function k2({ store: e, modal: t }) {
	let n = xf(e.useState("floatingRootContext"), { outsidePressEvent: {
		mouse: t === "trap-focus" ? "sloppy" : "intentional",
		touch: "sloppy"
	} }), r = n.reference;
	return If(e, {
		activeTriggerProps: r,
		inactiveTriggerProps: r,
		popupProps: n.floating
	}), null;
}
// node_modules/@base-ui/react/utils/popups/useTriggerFocusGuards.mjs
function A2(e, t) {
	function n(n, r, i) {
		let a = n.currentTarget;
		Bu.flushSync(() => {
			e.setOpen(!1, Z(ed, n.nativeEvent, a));
		}), Eu(a.isConnected ? a : t.current, r, i)?.focus();
	}
	function r(t) {
		n(t, -1, e.select("positionerElement"));
	}
	function i(t) {
		let r = e.select("positionerElement");
		r && Du(t, r) ? e.context.beforeContentFocusGuardRef.current?.focus() : n(t, 1, r);
	}
	return {
		handlePreFocusGuardFocus: r,
		handleFocusTargetFocus: i
	};
}
// node_modules/@base-ui/react/popover/trigger/PopoverTrigger.mjs
var j2 = Jf(function(e, t) {
	let { render: n, className: r, style: i, disabled: a = !1, nativeButton: o = !0, handle: s, payload: c, openOnHover: l = !1, delay: u = 300, closeDelay: d = 0, id: f, ...p } = e, m = x2(!0), h = mp(s) ?? m;
	if (!h) throw Error(Zs(74));
	let g = wc(f), _ = h.useState("isTriggerActive", g), y = h.useState("floatingRootContext"), b = h.useState("isOpenedByTrigger", g), S = h.useState("triggerPopupId", g), C = v.useRef(null), { registerTrigger: w, isMountedByThisTrigger: T } = Nf(g, C, h, {
		payload: c,
		disabled: a,
		openOnHover: l,
		closeDelay: d
	}), E = h.useState("isPressOpenedByTrigger", g), D = h.useState("isTouchPressOpen", l), O = h.useState("hasTriggerFocusGuards", g), k = wp(y, {
		enabled: !a && l && !D,
		mouseOnly: !0,
		move: !1,
		handleClose: Mp(),
		restMs: u,
		delay: { close: d },
		triggerElementRef: C,
		isActiveTrigger: _,
		isClosing: () => h.select("transitionStatus") === "ending"
	}), A = hf(y, { stickIfOpen: J(() => h.context.stickIfOpen) }), j = fh(() => h.select("open"), (e) => {
		h.set("openMethod", e);
	}), M = h.useState("triggerProps", T), { getButtonProps: N, buttonRef: ee } = rc({
		disabled: a,
		native: o
	}), P = { open(e) {
		return E ? fl.open(e) : dl.open(e);
	} }, { handlePreFocusGuardFocus: F, handleFocusTargetFocus: te } = A2(h, C), ne = ss("button", e, {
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
				[Hd]: "",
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
		(0, x.jsx)(Ed, {
			ref: h.context.beforeTriggerFocusGuardRef,
			onFocus: F
		}),
		re,
		(0, x.jsx)(Ed, {
			ref: h.context.triggerFocusTargetRef,
			onFocus: te
		})
	] }) : re;
}), M2 = v.createContext(void 0);
function N2() {
	let e = v.useContext(M2);
	if (e === void 0) throw Error(Zs(45));
	return e;
}
// node_modules/@base-ui/react/popover/portal/PopoverPortal.mjs
var P2 = v.forwardRef(function(e, t) {
	let { keepMounted: n = !1, ...r } = e;
	return x2().useState("mounted") || n ? (0, x.jsx)(M2.Provider, {
		value: n,
		children: (0, x.jsx)(Yd, {
			ref: t,
			...r
		})
	}) : null;
}), F2 = v.createContext(void 0);
function I2() {
	let e = v.useContext(F2);
	if (!e) throw Error(Zs(46));
	return e;
}
// node_modules/@base-ui/react/internals/useTriggerSwitchTransition.mjs
function L2(e) {
	let { store: t, domReference: n, positionerElement: r, open: i } = e, a = v.useRef(null), o = v.useRef(null), s = Uu(r);
	Y(() => {
		i || (o.current?.abort(), o.current = null, t.state.instantType === "trigger-change" && t.set("instantType", void 0));
	}, [i, t]), Y(() => {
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
var R2 = 20;
function z2(e, t, n, r) {
	let [i, a] = v.useState(!1);
	Y(() => {
		if (!e || !t || n == null) {
			a(!1);
			return;
		}
		let r = tc(n).documentElement.clientWidth, i = n.offsetWidth;
		a(r > 0 && i > 0 && i >= r - R2);
	}, [
		e,
		t,
		n
	]), nh(e && (!t || i), r);
}
// node_modules/@base-ui/react/popover/positioner/PopoverPositioner.mjs
var B2 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, anchor: a, positionMethod: o, side: s, align: c, sideOffset: l, alignOffset: u, collisionBoundary: d = "clipping-ancestors", collisionPadding: f, arrowPadding: p, sticky: m, disableAnchorTracking: h = !1, collisionAvoidance: g = Ud, ..._ } = e, v = x2(), y = N2(), b = nf(), S = v.useState("floatingRootContext"), C = v.useState("mounted"), w = v.useState("open"), T = v.useState("openChangeReason"), E = v.useState("activeTriggerElement"), D = v.useState("modal"), O = v.useState("openMethod"), k = v.useState("positionerElement"), A = v.useState("instantType"), j = v.useState("transitionStatus"), M = tg({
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
	L2({
		store: v,
		domReference: S.useState("domReferenceElement"),
		positionerElement: k,
		open: w
	});
	let N = D === !0 && T !== "trigger-hover";
	z2(w && N, O === "touch", k, E);
	let ee = v.useStateSetter("positionerElement"), P = ag(e, {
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
	return (0, x.jsxs)(F2.Provider, {
		value: M,
		children: [C && N && (0, x.jsx)(Wm, {
			inert: Um(!w),
			cutout: E
		}), (0, x.jsx)(rf, {
			id: b,
			children: P
		})]
	});
}), V2 = v.createContext(void 0);
function H2(e) {
	let t = v.useContext(V2);
	if (t === void 0 && !e) throw Error(Zs(69));
	return t;
}
// node_modules/@base-ui/react/utils/closePart.mjs
var U2 = v.createContext(void 0);
function W2() {
	let [e, t] = v.useState(0), n = J(() => (t((e) => e + 1), () => {
		t((e) => Math.max(0, e - 1));
	}));
	return {
		context: v.useMemo(() => ({ register: n }), [n]),
		hasClosePart: e > 0
	};
}
// node_modules/@base-ui/react/popover/popup/PopoverPopup.mjs
var G2 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, initialFocus: a, finalFocus: o, ...s } = e, c = x2(), l = I2(), u = H2(!0) != null, { context: d, hasClosePart: f } = W2(), p = c.useState("open"), m = c.useState("openMethod"), h = c.useState("instantType"), g = c.useState("transitionStatus"), _ = c.useState("popupProps"), v = c.useState("titleElementId"), y = c.useState("descriptionElementId"), b = c.useState("modal"), S = c.useState("mounted"), C = c.useState("openChangeReason"), w = c.useState("activeTriggerElement"), T = c.useState("floatingRootContext"), E = T.useState("floatingId"), D = c.useState("disabled"), O = c.useState("openOnHover"), k = c.useState("closeDelay");
	Wu({
		open: p,
		ref: c.context.popupRef,
		onComplete() {
			p && c.context.onOpenChangeComplete?.(!0);
		}
	}), Sp(T, {
		enabled: O && !D,
		closeDelay: k
	});
	let A = a === void 0 ? Tf(c.context.popupRef) : a, j = b !== !1 && f;
	c.useSyncedValue("focusManagerModal", j);
	let M = c.useStateSetter("popupElement"), N = ss("div", e, {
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
				...wf,
				"aria-labelledby": v,
				"aria-describedby": y,
				onKeyDown(e) {
					u && Rm.has(e.key) && e.stopPropagation();
				}
			},
			ig(g),
			s
		],
		stateAttributesMapping: ml
	});
	return (0, x.jsx)(mf, {
		context: T,
		openInteractionType: m,
		modal: j,
		disabled: !S || C === "trigger-hover",
		initialFocus: A,
		returnFocus: o,
		restoreFocus: "popup",
		getInsideElements: () => [c.context.beforeTriggerFocusGuardRef.current],
		previousFocusableElement: Es(w) ? w : void 0,
		nextFocusableElement: c.context.triggerFocusTargetRef,
		beforeContentFocusGuardRef: c.context.beforeContentFocusGuardRef,
		children: (0, x.jsx)(U2.Provider, {
			value: d,
			children: N
		})
	});
});
// src/components/ui/popover.tsx
function K2({ ...e }) {
	return (0, x.jsx)(D2, {
		"data-slot": "popover",
		...e
	});
}
function q2({ ...e }) {
	return (0, x.jsx)(j2, {
		"data-slot": "popover-trigger",
		...e
	});
}
function J2({ className: e, align: t = "center", alignOffset: n = 0, side: r = "bottom", sideOffset: i = 4, ...a }) {
	return (0, x.jsx)(P2, { children: (0, x.jsx)(B2, {
		align: t,
		alignOffset: n,
		side: r,
		sideOffset: i,
		className: "isolate z-50",
		children: (0, x.jsx)(G2, {
			"data-slot": "popover-content",
			className: H("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 flex flex-col gap-2.5 rounded-lg p-2.5 text-sm shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 w-72 origin-(--transform-origin) outline-hidden", e),
			...a
		})
	}) });
}
// src/components/workbench/picker.tsx
function Y2({ name: e, options: t, value: n, onChange: r, placeholder: i = "Choose", label: a, variant: o = "field", search: s, className: c }) {
	let [l, u] = (0, v.useState)(!1), d = t.find((e) => e.value === n), f = [...new Set(t.map((e) => e.group ?? ""))], p = s ?? t.length > 7;
	return (0, x.jsxs)(K2, {
		open: l,
		onOpenChange: u,
		children: [(0, x.jsxs)(q2, {
			"aria-label": typeof a == "string" && o !== "chip" ? `${a}: ${d?.label ?? i}` : void 0,
			className: H("inline-flex min-w-0 items-center gap-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", o === "chip" ? "h-8 rounded-full bg-muted px-3 hover:bg-accent" : "h-9 w-full max-w-md justify-between rounded-md border bg-background px-3 hover:bg-accent/50", c),
			children: [
				d?.icon && (0, x.jsx)(d.icon, { className: "size-4 shrink-0 text-muted-foreground" }),
				a && o === "chip" && (0, x.jsxs)(x.Fragment, { children: [(0, x.jsx)("span", {
					className: "text-muted-foreground",
					children: a
				}), " "] }),
				(0, x.jsx)("span", {
					className: H("truncate", !d && "text-muted-foreground"),
					children: d?.label ?? i
				}),
				(0, x.jsx)(Ue, { className: "ml-auto size-3.5 shrink-0 opacity-50" })
			]
		}), (0, x.jsx)(J2, {
			align: "start",
			className: "w-72 p-0",
			children: (0, x.jsxs)(m2, { children: [p && (0, x.jsx)(h2, { placeholder: "Search" }), (0, x.jsxs)(g2, { children: [(0, x.jsx)(_2, { children: "No match." }), f.map((i) => (0, x.jsx)(v2, {
				heading: i || void 0,
				children: t.filter((e) => (e.group ?? "") === i).map((t) => (0, x.jsxs)(y2, {
					value: `${t.label} ${t.description ?? ""} ${(t.keywords ?? []).join(" ")}`,
					onSelect: () => {
						z(`pick.${e}`, { value: t.value }), r(t.value), u(!1);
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
						(0, x.jsx)(Le, { className: H("mt-0.5 size-4 shrink-0", t.value === n ? "opacity-100 text-primary" : "opacity-0") })
					]
				}, t.value))
			}, i || "all"))] })] })
		})]
	});
}
// src/components/workbench/load-state.tsx
function X2({ rows: e = 4, label: t = "Loading", className: n }) {
	return (0, x.jsxs)("div", {
		role: "status",
		"aria-busy": "true",
		"aria-live": "polite",
		className: H("divide-y", n),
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
function Z2({ label: e = "Loading" }) {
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
function Q2({ name: e = "view", title: t = "This didn’t load", body: n, onRetry: r, action: i }) {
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
			r && (0, x.jsxs)(cc, {
				variant: "outline",
				className: "wb-press h-9 rounded-full",
				onClick: () => {
					z(`${e}.retry`), r();
				},
				children: [(0, x.jsx)(Lt, { className: "size-4" }), " Try again"]
			}),
			i
		]
	});
}
// src/components/workbench/sparkline.tsx
function $2({ data: e, className: t, label: n, series: r, format: i = String }) {
	if (e.length < 2) return null;
	let a = Math.max(...e), o = Math.min(...e), s = (e) => 34 - (e - o) / (a - o || 1) * 30, c = e.map((t, n) => `${n / (e.length - 1) * 120},${s(t)}`).join(" "), l = e[0], u = e[e.length - 1], d = n && `${n}: ${u > l ? "up" : u < l ? "down" : "flat"} from ${i(l)} to ${i(u)}, low ${i(o)}, high ${i(a)}`, f = r ? {
		stroke: `var(--chart-${r})`,
		fill: `var(--chart-${r})`
	} : void 0;
	return (0, x.jsxs)("svg", {
		viewBox: "0 0 120 36",
		preserveAspectRatio: "none",
		className: H("h-9 w-28", t),
		...d ? {
			role: "img",
			"aria-label": d
		} : { "aria-hidden": !0 },
		children: [(0, x.jsx)("polyline", {
			points: `0,36 ${c} 120,36`,
			className: H("stroke-none", !f && "fill-primary/10"),
			style: f && {
				fill: f.fill,
				fillOpacity: .12
			}
		}), (0, x.jsx)("polyline", {
			points: c,
			className: H("fill-none", !f && "stroke-primary"),
			style: f && { stroke: f.stroke },
			strokeWidth: "2",
			strokeLinejoin: "round",
			strokeLinecap: "round",
			vectorEffect: "non-scaling-stroke"
		})]
	});
}
// src/components/workbench/stat-card.tsx
function e4({ stat: e, className: t, style: n }) {
	let { label: r, value: i, detail: a, trend: o, delta: s, live: c, loading: l, error: u } = e, d = i == null || i === "";
	return (0, x.jsxs)("div", {
		className: H("wb-enter wb-lift wb-hover-lift min-w-0 rounded-2xl bg-card p-4 md:p-5", t),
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
				children: [l ? (0, x.jsx)(Z2, { label: `Loading ${r}` }) : (0, x.jsx)("div", {
					className: "wb-num shrink-0 whitespace-nowrap font-display text-3xl font-semibold leading-none tracking-tight md:text-4xl",
					"data-empty": d || u ? "" : void 0,
					children: d || u ? "—" : i
				}), o && !l && !u && (0, x.jsx)($2, {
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
function t4({ stats: e }) {
	return (0, x.jsx)("div", {
		className: H("grid grid-cols-2 gap-3 md:gap-4", e.length === 3 && "lg:grid-cols-3", e.length >= 4 && "lg:grid-cols-4"),
		children: e.map((e, t) => (0, x.jsx)(e4, {
			stat: e,
			style: { animationDelay: `${t * 70}ms` }
		}, String(e.label)))
	});
}
// src/components/workbench/empty-state.tsx
function n4({ icon: e, title: t, body: n, action: r }) {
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
// src/components/workbench/issue-list.tsx
var r4 = {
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
function i4(e, t = 60) {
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
function a4({ path: e }) {
	let [t, n] = (0, v.useState)(!1);
	return (0, x.jsxs)("li", {
		className: "flex min-w-0 items-center gap-1",
		children: [(0, x.jsx)("code", {
			title: e,
			className: "min-w-0 truncate rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs",
			children: i4(e)
		}), (0, x.jsx)(cc, {
			type: "button",
			variant: "ghost",
			size: "icon",
			className: "wb-press size-8 shrink-0 text-muted-foreground",
			onClick: () => {
				z("issue.copy-path", { path: e }), navigator.clipboard?.writeText(e).then(() => {
					n(!0), setTimeout(() => n(!1), 1400);
				});
			},
			"aria-label": t ? "Copied" : `Copy ${e}`,
			children: t ? (0, x.jsx)(Le, { className: "size-3.5" }) : (0, x.jsx)(rt, { className: "size-3.5" })
		})]
	});
}
function o4({ issue: e, kind: t }) {
	let [n, r] = (0, v.useState)(!1), i = (0, v.useId)(), a = r4[t.tone], o = !!(e.why || e.fix || e.paths?.length || e.actions);
	return (0, x.jsxs)("li", {
		"data-kind": e.kind,
		"data-issue": e.id,
		className: "relative",
		children: [
			(0, x.jsx)("span", {
				"aria-hidden": !0,
				className: H("absolute inset-y-3 left-0 w-0.5 rounded-full", a.bar)
			}),
			(0, x.jsxs)("button", {
				type: "button",
				"aria-expanded": o ? n : void 0,
				"aria-controls": o ? i : void 0,
				disabled: !o,
				onClick: () => {
					z(n ? "issue.close" : "issue.open", {
						id: e.id,
						kind: e.kind
					}), r(!n);
				},
				className: "wb-press grid w-full grid-cols-[1fr_auto] items-start gap-x-3 gap-y-1 px-5 py-3 text-left transition-[background-color] duration-[var(--wb-dur,180ms)] hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:cursor-default disabled:hover:bg-transparent sm:grid-cols-[7.5rem_1fr_auto] sm:items-center",
				children: [
					(0, x.jsxs)("span", {
						className: H("inline-flex w-fit items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-semibold", a.badge),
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
						className: H("col-start-2 row-start-1 size-4 justify-self-end text-muted-foreground transition-transform duration-[var(--wb-dur,180ms)] sm:col-start-auto sm:row-start-auto", n && "rotate-180")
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
						children: e.paths.map((e) => (0, x.jsx)(a4, { path: e }, e))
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
function s4({ title: e = "Needs attention", id: t, issues: n, kinds: r, limit: i = 6, empty: a, loading: o, error: s, onRetry: c, className: l }) {
	let [u, d] = (0, v.useState)(null), [f, p] = (0, v.useState)(!1), m = Object.keys(r), h = (e) => {
		let t = m.indexOf(e);
		return t < 0 ? m.length : t;
	}, g = n.map((e, t) => [e, t]).sort((e, t) => h(e[0].kind) - h(t[0].kind) || e[1] - t[1]).map(([e]) => e), _ = m.map((e) => [e, g.filter((t) => t.kind === e).length]).filter(([, e]) => e > 0), y = u ? g.filter((e) => e.kind === u) : g, b = f ? y : y.slice(0, i), S = {
		label: "Issue",
		tone: "note"
	}, C = (e, t, n) => (0, x.jsxs)("button", {
		type: "button",
		"aria-pressed": u === e,
		onClick: () => {
			z("issues.filter", { kind: e }), d(e), p(!1);
		},
		className: H("wb-press inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-[background-color,color] duration-[var(--wb-dur,180ms)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", u === e ? "border-foreground bg-foreground text-background" : "bg-card text-foreground hover:bg-muted"),
		children: [
			e && (0, x.jsx)("span", {
				"aria-hidden": !0,
				className: H("size-1.5 rounded-full", r4[(r[e] ?? S).tone].bar)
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
		className: H("wb-enter rounded-2xl bg-card ring-1 ring-border", l),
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
		}), s ? (0, x.jsx)(Q2, {
			name: "issues",
			title: "Issues didn’t load",
			body: s,
			onRetry: c
		}) : o ? (0, x.jsx)(X2, {
			label: "Loading issues",
			rows: 3
		}) : n.length === 0 ? a ?? (0, x.jsx)(n4, {
			icon: (0, x.jsx)(Le, { className: "size-5" }),
			title: "Nothing needs attention",
			body: "Issues show up here as soon as a check finds one."
		}) : (0, x.jsxs)(x.Fragment, { children: [
			_.length > 1 && (0, x.jsxs)("div", {
				role: "group",
				"aria-label": "Show only",
				className: "flex flex-wrap gap-2 px-5 pb-3",
				children: [C(null, "All", n.length), _.map(([e, t]) => C(e, t === 1 ? (r[e] ?? S).label : (r[e] ?? S).plural ?? (r[e] ?? S).label, t))]
			}),
			(0, x.jsx)("ol", {
				className: "divide-y border-t",
				children: b.map((e) => (0, x.jsx)(o4, {
					issue: e,
					kind: r[e.kind] ?? S
				}, e.id))
			}),
			y.length > i && (0, x.jsx)("div", {
				className: "border-t px-5 py-2.5",
				children: (0, x.jsx)("button", {
					type: "button",
					onClick: () => {
						z("issues.more", {
							all: !f,
							n: y.length
						}), p(!f);
					},
					className: "wb-press min-h-8 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
					children: f ? "Show fewer" : `Show all ${y.length}`
				})
			})
		] })]
	});
}
// src/components/workbench/add-folder.tsx
function c4({ name: e = "folder", open: t, onOpenChange: n, title: r = "Add a folder", body: i, label: a = "Folder", placeholder: o = "~/path/to/folder", suggestions: s, optionLabel: c = "Read it as", addLabel: l = "Add", check: u, add: d, footnote: f }) {
	let p = (0, v.useId)(), m = (0, v.useId)(), [h, g] = (0, v.useState)(""), [_, y] = (0, v.useState)({ at: "idle" }), [b, S] = (0, v.useState)(), [C, w] = (0, v.useState)(null), T = () => {
		g(""), y({ at: "idle" }), w(null), S(void 0), n(!1);
	}, E = async (t = h) => {
		let n = t.trim();
		if (!n) w("Type a folder first.");
		else {
			z(`${e}.check`, {}), w(null), y({ at: "checking" });
			try {
				let e = await u(n);
				y({
					at: "checked",
					path: n,
					result: e
				}), S(e.suggested ?? e.options?.[0]?.value);
			} catch (e) {
				y({ at: "idle" }), w(e instanceof Error ? e.message : "The folder could not be checked.");
			}
		}
	}, D = async () => {
		if (_.at !== "checked" || !_.result.ok) return;
		let t = _.path, n = _;
		z(`${e}.add`, { option: b }), w(null), y({ at: "adding" });
		try {
			await d(t, b), T();
		} catch (e) {
			y(n), w(e instanceof Error ? e.message : "The folder was not added.");
		}
	}, O = _.at === "checked" ? _.result : null, k = _.at === "checking" || _.at === "adding";
	return (0, x.jsx)(r2, {
		open: t,
		onOpenChange: (e) => {
			k || (e ? n(!0) : T());
		},
		children: (0, x.jsxs)(o2, {
			className: "sm:max-w-lg",
			children: [(0, x.jsxs)(s2, { children: [(0, x.jsxs)(l2, {
				className: "flex items-center gap-2",
				children: [(0, x.jsx)(dt, {
					className: "size-4 text-muted-foreground",
					"aria-hidden": !0
				}), r]
			}), i && (0, x.jsx)(u2, { children: i })] }), (0, x.jsxs)("form", {
				className: "space-y-3",
				onSubmit: (e) => {
					e.preventDefault(), k || (O?.ok ? D() : E());
				},
				children: [
					(0, x.jsx)("label", {
						htmlFor: p,
						className: "block text-sm font-medium",
						children: a
					}),
					(0, x.jsxs)("div", {
						className: "flex gap-2",
						children: [(0, x.jsx)(od, {
							id: p,
							name: `${e}-path`,
							value: h,
							placeholder: o,
							autoComplete: "off",
							spellCheck: !1,
							"aria-describedby": m,
							className: "min-w-0 flex-1 font-mono text-sm",
							disabled: _.at === "adding",
							onChange: (e) => {
								g(e.target.value), _.at === "checked" && y({ at: "idle" }), w(null);
							}
						}), (0, x.jsxs)(cc, {
							type: "button",
							variant: "outline",
							className: "wb-press shrink-0",
							disabled: k || !h.trim(),
							onClick: () => void E(),
							children: [_.at === "checking" ? (0, x.jsx)(xt, {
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
					s && s.length > 0 && _.at !== "checked" && (0, x.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5 text-xs",
						children: [(0, x.jsx)("span", {
							className: "text-muted-foreground",
							children: "Found on this machine:"
						}), s.map((t) => (0, x.jsx)("button", {
							type: "button",
							onClick: () => {
								z(`${e}.suggestion`, {}), g(t), E(t);
							},
							className: "wb-press min-h-7 rounded-full bg-muted px-2.5 font-mono hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							children: t
						}, t))]
					}),
					(0, x.jsxs)("div", {
						"aria-live": "polite",
						children: [O && (O.ok ? (0, x.jsxs)("div", {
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
										title: O.path,
										children: O.path ?? (_.at === "checked" ? _.path : "")
									})]
								}),
								O.facts && O.facts.length > 0 && (0, x.jsx)("ul", {
									className: "flex flex-wrap gap-x-3 gap-y-1 text-muted-foreground",
									children: O.facts.map((e, t) => (0, x.jsx)("li", { children: e }, t))
								}),
								O.sample && O.sample.length > 0 && (0, x.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: ["e.g. ", (0, x.jsx)("span", {
										className: "font-mono",
										children: O.sample.join(", ")
									})]
								}),
								O.warning && (0, x.jsxs)("p", {
									className: "flex items-start gap-2 text-xs",
									children: [(0, x.jsx)($t, {
										className: "mt-0.5 size-3.5 shrink-0 text-[var(--wb-s-amber,var(--foreground))]",
										"aria-hidden": !0
									}), O.warning]
								}),
								O.options && O.options.length > 1 && (0, x.jsxs)("div", {
									className: "space-y-1 pt-1",
									children: [(0, x.jsx)("span", {
										className: "block text-xs font-medium",
										children: c
									}), (0, x.jsx)(Y2, {
										name: `${e}-option`,
										label: c,
										options: O.options,
										value: b,
										onChange: S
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
							}), (0, x.jsx)("span", { children: O.problem ?? "This folder cannot be added." })]
						})), C && (0, x.jsx)("p", {
							role: "alert",
							className: "text-sm text-[var(--wb-s-red,var(--destructive))]",
							children: C
						})]
					}),
					f && (0, x.jsx)("div", {
						className: H("border-t pt-3 text-xs text-muted-foreground"),
						children: f
					}),
					(0, x.jsxs)(c2, { children: [(0, x.jsx)(cc, {
						type: "button",
						variant: "outline",
						className: "wb-press",
						disabled: k,
						onClick: T,
						children: "Cancel"
					}), (0, x.jsxs)(cc, {
						type: "submit",
						className: "wb-press",
						children: [_.at === "adding" && (0, x.jsx)(xt, {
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
var l4 = [{
	value: "flat",
	label: "Flat",
	description: "<name>/SKILL.md"
}, {
	value: "tiers",
	label: "Tiers",
	description: "<tier>/<name>/SKILL.md"
}], u4 = "skill-hall source add ~/your/skills";
function d4(e) {
	return e instanceof E && [
		404,
		405,
		503
	].includes(e.status) ? Error(`This copy of the page cannot change the configuration. On the machine, run: ${u4}`) : e instanceof Error ? e : Error("The folder could not be checked.");
}
function f4(e) {
	let t = e.layout === "tiers" ? e.tiers : e.flat, n = [`${U.countOf(t, "skill")} ${e.layout === "tiers" ? "in tiers" : ""}`.trim(), e.git ? "in a git repository" : "not in a git repository"], r = t === 0 ? "No SKILL.md found yet. It is added anyway and read on every scan." : e.overlaps.length ? `It overlaps the source ${e.overlaps.join(", ")}: copies in both are read twice.` : e.partial ? "A large folder: the count covers part of it." : void 0;
	return {
		ok: !0,
		path: e.path,
		facts: n,
		sample: e.sample,
		warning: r,
		options: l4,
		suggested: e.layout
	};
}
async function p4(e) {
	for (let t = 0; e && Number.isInteger(e.id) && t < 240; t += 1) {
		let t = await F(e.id).catch(() => null);
		if (!t || ie(t)) break;
		await new Promise((e) => {
			setTimeout(() => e(null), 500);
		});
	}
}
function m4({ variant: e = "default", label: t = "Add a source" }) {
	let [n, r] = (0, v.useState)(!1);
	return (0, x.jsxs)(x.Fragment, { children: [(0, x.jsxs)(cc, {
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
	}), (0, x.jsx)(c4, {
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
				throw d4(e);
			}
			return t.check ? f4(t.check) : {
				ok: !1,
				problem: t.problem ?? "This folder cannot be added."
			};
		},
		add: async (e, t) => {
			let n;
			try {
				n = await oe(e, t);
			} catch (e) {
				throw d4(e);
			}
			z("source.added", { path: n.added.path }), await p4(n.job), window.location.reload();
		},
		footnote: (0, x.jsxs)(x.Fragment, { children: ["Or from a terminal: ", (0, x.jsx)("code", {
			className: "font-mono",
			children: u4
		})] })
	})] });
}
// src/views/overview.tsx
var h4 = [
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
function g4(e) {
	return e.idx.catalog.skills.filter((t) => !e.tool || t.agent_tools.includes(e.tool)).map((e) => e.name);
}
function _4(e, t) {
	let n = e && e.trends;
	if (!n || !n.runs) return;
	let r = n.weeks.length, i = t.map((e) => U.own(n.runs, e)).filter(Array.isArray);
	return Array.from({ length: r }, (e, t) => i.reduce((e, n) => e + (n[t] || 0), 0)).slice(-12);
}
function v4({ hurting: e }) {
	let t = W();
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
					className: "min-w-0 flex-1 font-display text-lg font-bold tracking-tight",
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
				let n = U.latestHelpRecord(t.bundle, e.name);
				return (0, x.jsxs)("li", {
					className: "grid gap-3 px-5 py-4 md:grid-cols-[minmax(10rem,1fr)_minmax(10rem,16rem)_auto] md:items-center",
					"data-skill": e.name,
					children: [
						(0, x.jsxs)("div", {
							className: "min-w-0",
							children: [(0, x.jsx)(G, {
								to: {
									view: "skill",
									name: e.name
								},
								className: "font-semibold hover:underline",
								children: e.name
							}), (0, x.jsxs)("p", {
								className: "mt-0.5 text-xs text-muted-foreground",
								children: [U.helpNumbers(e.cell), e.agent_tools.length ? ` · loaded by ${e.agent_tools.map((e) => U.toolName(t.idx, e)).join(", ")}` : ""]
							})]
						}),
						(0, x.jsx)(So, {
							interval: e.cell.interval,
							rate: e.cell.win_rate,
							kind: "hurts"
						}),
						(0, x.jsxs)("div", {
							className: "flex flex-wrap gap-3 text-sm",
							children: [n && (0, x.jsx)(G, {
								to: {
									view: "result",
									name: e.name,
									id: n.id
								},
								children: "Open the result"
							}), (0, x.jsx)(G, {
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
function y4({ names: e, v: t }) {
	let n = W().bundle.measures;
	if (!t) return (0, x.jsx)(wo, {
		title: "Does each skill help?",
		id: "helps",
		children: (0, x.jsx)(K, { children: Do })
	});
	if (t.unmeasured === e.length) return (0, x.jsx)(wo, {
		title: "Does each skill help?",
		id: "helps",
		children: (0, x.jsx)("div", {
			"data-state": "no-tests",
			children: (0, x.jsx)(n4, {
				icon: (0, x.jsx)(lt, { className: "size-5" }),
				title: "No skill tested yet",
				body: "A with/without test runs each prompt with the skill, without it and with a placebo, and a blind judge says which answers are better.",
				action: (0, x.jsx)(G, {
					to: { view: "setup" },
					children: "Set up the first test"
				})
			})
		})
	});
	let r = Math.max(1, e.length), i = (n.judge_checks || [])[0], a = U.labelsText(i), o = e.map((e) => ({
		name: e,
		ww: (U.own(n.skills, e) || {}).with_without
	})).filter((e) => e.ww && e.ww.reportable && e.ww.verdict !== "not loaded").sort((e, t) => +(U.verdictKind(t.ww.verdict) === "hurts") - (U.verdictKind(e.ww.verdict) === "hurts") || e.name.localeCompare(t.name));
	return (0, x.jsxs)(wo, {
		title: "Does each skill help?",
		id: "helps",
		eyebrow: `${e.length - t.unmeasured} of ${e.length} tested`,
		children: [
			(0, x.jsx)("div", {
				role: "img",
				"aria-label": h4.map(([e, n]) => `${t[e]} ${n}`).join(", "),
				className: "flex h-3 w-full overflow-hidden rounded-full bg-muted",
				children: h4.filter(([e]) => t[e] > 0).map(([e, , n]) => (0, x.jsx)("span", {
					className: H("h-full", n),
					style: { width: `${t[e] / r * 100}%` }
				}, e))
			}),
			(0, x.jsx)("ul", {
				className: "mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm",
				children: h4.map(([e, n, r]) => (0, x.jsxs)("li", {
					"data-verdict": e,
					className: "inline-flex items-center gap-1.5",
					children: [
						(0, x.jsx)("span", {
							"aria-hidden": !0,
							className: H("size-2.5 rounded-full", r)
						}),
						(0, x.jsx)("strong", {
							className: H("wb-num", e === "hurts" && t[e] > 0 && "text-hurts"),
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
					let t = U.helpState(e.ww);
					return (0, x.jsxs)("li", {
						className: "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_9rem_auto]",
						children: [
							(0, x.jsx)(G, {
								to: {
									view: "skill",
									name: e.name
								},
								className: "truncate font-medium hover:underline",
								children: e.name
							}),
							(0, x.jsx)(So, {
								interval: e.ww.interval,
								rate: e.ww.win_rate,
								kind: U.verdictKind(e.ww.verdict),
								className: "hidden sm:block"
							}),
							(0, x.jsx)(po, {
								kind: t.kind,
								word: t.word
							})
						]
					}, e.name);
				})
			}),
			(0, x.jsx)(K, {
				className: "mt-4",
				children: (0, x.jsx)("span", {
					"data-judge": i ? "checked" : "unchecked",
					children: a ? `The judge (${i.judge_model || "Claude Code's default model"}) ${a}.` : "The judge has not been checked against a person's labels yet: skill-hall judge-check measures it."
				})
			})
		]
	});
}
function b4() {
	let e = W(), t = U.nextStep(e.idx, e.tool, e.bundle.measures), n = e.bundle.measures ? U.skillRows(e.idx, e.tool).filter((t) => t.tiers.includes("always-on") && !(U.own(e.bundle.measures.skills, t.name) || {}).with_without) : [], r = e.tool ? U.toolName(e.idx, e.tool) : "", i;
	return i = !t && e.tool && U.counts(e.idx, e.tool).skills === 0 ? (0, x.jsxs)("p", {
		"data-state": "tool-empty",
		children: [
			r,
			" loads no skill on this machine. ",
			(0, x.jsx)(G, {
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
					(0, x.jsx)(go, { kind: t.finding.kind }),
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
			(0, x.jsx)(Eo, { paths: t.where }),
			t.finding.name && e.idx.skills.has(t.finding.name) && (0, x.jsx)("p", {
				className: "pt-1 text-sm",
				children: (0, x.jsxs)(G, {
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
	}), (0, x.jsxs)(wo, {
		title: "Next step",
		id: "next-step",
		tone: t && t.finding.kind === "HURTS" ? "hurts" : void 0,
		children: [i, n.length > 0 && (0, x.jsxs)("div", {
			"data-step": "unproven",
			className: "mt-4 rounded-xl bg-caution-bg/60 p-3 text-sm",
			children: [(0, x.jsxs)("p", { children: [
				(0, x.jsxs)("strong", { children: [U.countOf(n.length, "always-on skill"), " with no with/without result"] }),
				" (about ",
				n.reduce((e, t) => e + t.bodyTokens, 0),
				" body tokens, an estimate). The tier rules ask for a result that shows benefit before a skill stays always-on."
			] }), (0, x.jsx)("ul", {
				className: "mt-2 space-y-1",
				children: n.slice(0, 5).map((e) => (0, x.jsxs)("li", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						(0, x.jsx)(G, {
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
						(0, x.jsx)(G, {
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
function x4() {
	let e = W(), t = U.evalRecords(e.bundle);
	return (0, x.jsx)(wo, {
		title: "Latest results",
		id: "latest",
		actions: (0, x.jsxs)(G, {
			to: { view: "evals" },
			className: "inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline",
			children: ["All evals ", (0, x.jsx)(Te, {
				className: "size-3.5",
				"aria-hidden": !0
			})]
		}),
		children: t ? t.length === 0 ? (0, x.jsx)(K, { children: "No results yet: they show here once an evaluation runs." }) : (0, x.jsx)("ul", {
			className: "divide-y",
			children: t.slice(0, 5).map((e) => {
				let t = U.recordState(e);
				return (0, x.jsxs)("li", {
					className: "flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5",
					children: [
						(0, x.jsx)(po, {
							kind: t.kind,
							word: t.word
						}),
						(0, x.jsx)(G, {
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
								(0, x.jsx)(vo, { iso: e.generated_at })
							]
						})
					]
				}, `${e.skill}/${e.id}`);
			})
		}) : (0, x.jsx)(K, { children: Do })
	});
}
function S4() {
	let e = W(), t = U.tierCounts(e.idx), n = Math.max(1, ...t.map(([, e]) => e));
	return (0, x.jsx)(wo, {
		title: "Tiers",
		id: "tiers",
		eyebrow: "always-on, core, domain, experimental, vendor",
		children: t.length === 0 ? (0, x.jsx)(K, { children: "No source is laid out by tiers, so no skill has a tier." }) : (0, x.jsx)("ul", {
			className: "space-y-2",
			children: t.map(([e, t]) => (0, x.jsxs)("li", {
				className: "grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm",
				children: [
					(0, x.jsx)(G, {
						to: {
							view: "skills",
							query: {
								...U.emptyQuery(),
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
var C4 = {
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
};
function w4() {
	let e = W(), t = [...U.hurtingSkills(e.idx, e.tool, e.bundle.measures), ...U.rankFindings(U.findingsFor(e.idx, e.tool))].map((t, n) => {
		let { title: r, action: i, where: a } = U.findingAdvice(e.idx, t), o = t.name && e.idx.skills.has(t.name), s = t.kind === "HURTS" ? U.latestHelpRecord(e.bundle, t.name) : null, c = t.kind === "HURTS" ? t.agent_tools : t.agent_tool ? [t.agent_tool] : [];
		return {
			id: `${t.kind}-${t.name || ""}-${t.agent_tool || ""}-${n}`,
			kind: t.kind,
			title: r,
			scope: c.length ? `in ${c.map((t) => U.toolName(e.idx, t)).join(", ")}` : void 0,
			why: t.kind === "HURTS" ? void 0 : t.message,
			fix: t.kind === "PARSE" ? "Fix the front matter in the file below, then scan again." : i,
			paths: a,
			actions: (0, x.jsxs)(x.Fragment, { children: [
				o && (0, x.jsxs)(G, {
					to: {
						view: "skill",
						name: t.name
					},
					children: ["Open ", t.name]
				}),
				t.kind === "DUPLICATE" && (0, x.jsx)(G, {
					to: { view: "tools" },
					children: "See the agent tools' folders"
				}),
				t.kind === "UNREADABLE" && (0, x.jsx)(G, {
					to: { view: "sources" },
					children: "See the sources"
				}),
				s && (0, x.jsx)(G, {
					to: {
						view: "result",
						name: t.name,
						id: s.id
					},
					children: "Open the result"
				})
			] })
		};
	});
	return (0, x.jsx)(s4, {
		id: "attention",
		title: "Needs attention",
		issues: t,
		kinds: C4,
		limit: 6,
		empty: (0, x.jsx)("p", {
			className: "px-5 pb-5 text-sm text-helps",
			children: "Nothing needs attention."
		})
	});
}
function T4() {
	let e = W(), { folders: t, config: n } = U.searchedFolders(e.idx.catalog);
	return (0, x.jsx)(wo, {
		title: "No skills found yet",
		id: "first-run",
		children: (0, x.jsxs)("div", {
			"data-state": "no-skills",
			className: "space-y-3 text-sm",
			children: [
				(0, x.jsxs)("p", { children: [
					"skill-hall looked in ",
					U.countOf(t.length, "folder"),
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
				(0, x.jsx)(m4, { label: "Add your skills folder" }),
				(0, x.jsxs)("p", { children: [
					"Or add to ",
					(0, x.jsx)("code", {
						className: "sh-code",
						children: n.path
					}),
					", with your own folder:"
				] }),
				(0, x.jsx)(Co, {
					text: U.SOURCE_SNIPPET,
					label: "The lines to add",
					name: "sources"
				})
			]
		})
	});
}
function E4() {
	let e = W();
	if (e.idx.catalog.skills.length === 0) return (0, x.jsx)(P6, {
		title: "Overview",
		crumbs: ["skill-hall"],
		children: (0, x.jsx)(T4, {})
	});
	let t = e.bundle.measures, n = g4(e), r = U.counts(e.idx, e.tool), i = t ? U.verdictCounts(t, n) : null, a = U.hurtingSkills(e.idx, e.tool, t), o = t ? n.reduce((e, n) => e + ((U.own(t.skills, n) || {}).runs || 0), 0) : null, s = i ? n.length - i.unmeasured : 0, c = [
		{
			label: "Hurts answers",
			value: (0, x.jsx)("span", {
				"data-strip": "hurts",
				className: H(i && i.hurts > 0 && "text-hurts"),
				children: i ? i.hurts : "-"
			}),
			detail: i ? i.hurts ? "worse with the skill than without" : "no tested skill hurts" : "no tests on a published copy"
		},
		{
			label: "Helps",
			value: (0, x.jsx)("span", {
				className: H(i && i.helps > 0 && "text-helps"),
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
			detail: `${U.countOf(r.copies, "copy", "copies")} · ${U.countOf(r.variants, "variant")}`
		},
		t ? {
			label: `Runs, ${t.days} days`,
			value: o,
			detail: "from the usage hook",
			trend: _4(t, n)
		} : {
			label: "Copies",
			value: r.copies,
			detail: "in every folder read"
		}
	];
	return (0, x.jsxs)(P6, {
		title: "Overview",
		crumbs: ["skill-hall", e.tool ? U.toolName(e.idx, e.tool) : "all agent tools"],
		actions: (0, x.jsx)(z6, {}),
		lede: e.tool ? `What ${U.toolName(e.idx, e.tool)} loads, read from the folders it uses on this machine.` : "Every skill copy in the configured sources and in the folders each agent tool reads, and whether each one helps.",
		children: [
			a.length > 0 ? (0, x.jsx)(v4, { hurting: a }) : i && s > 0 ? (0, x.jsxs)("p", {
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
			(0, x.jsx)(t4, { stats: c }),
			(0, x.jsxs)("div", {
				className: "grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]",
				children: [(0, x.jsx)(y4, {
					names: n,
					v: i
				}), (0, x.jsx)(b4, {})]
			}),
			(0, x.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-2",
				children: [(0, x.jsx)(x4, {}), (0, x.jsx)(S4, {})]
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
			}),
			(0, x.jsx)(w4, {})
		]
	});
}
// src/components/ui/table.tsx
function D4({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "table-container",
		className: "relative w-full overflow-x-auto",
		children: (0, x.jsx)("table", {
			"data-slot": "table",
			className: H("w-full caption-bottom text-sm", e),
			...t
		})
	});
}
function O4({ className: e, ...t }) {
	return (0, x.jsx)("thead", {
		"data-slot": "table-header",
		className: H("[&_tr]:border-b", e),
		...t
	});
}
function k4({ className: e, ...t }) {
	return (0, x.jsx)("tbody", {
		"data-slot": "table-body",
		className: H("[&_tr:last-child]:border-0", e),
		...t
	});
}
function A4({ className: e, ...t }) {
	return (0, x.jsx)("tr", {
		"data-slot": "table-row",
		className: H("hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors has-aria-expanded:bg-muted/50", e),
		...t
	});
}
function j4({ className: e, ...t }) {
	return (0, x.jsx)("th", {
		"data-slot": "table-head",
		className: H("text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0", e),
		...t
	});
}
function M4({ className: e, ...t }) {
	return (0, x.jsx)("td", {
		"data-slot": "table-cell",
		className: H("p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0", e),
		...t
	});
}
// src/components/workbench/data-table.tsx
function N4({ name: e = "table", title: t, rows: n, columns: r, filterOn: i, onOpen: a, actions: o, loading: s, error: c, onRetry: l }) {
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
		z("table.sort", {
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
							(0, x.jsx)(od, {
								value: u,
								placeholder: "Filter",
								className: "h-9 rounded-full pl-9",
								onChange: (e) => d(e.target.value),
								onBlur: () => u && z("table.filter", {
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
			c ? (0, x.jsx)(Q2, {
				name: e,
				body: c,
				onRetry: l
			}) : s ? (0, x.jsx)(X2, { label: `Loading ${typeof t == "string" ? t.toLowerCase() : "rows"}` }) : h.length === 0 ? (0, x.jsx)(n4, {
				title: u ? "No matches" : "Nothing yet",
				body: u ? `Nothing matches “${u}”. Clear the filter to see all ${n.length}.` : "Rows appear here as work happens."
			}) : (0, x.jsxs)(D4, { children: [(0, x.jsx)(O4, { children: (0, x.jsx)(A4, {
				className: "hover:bg-transparent",
				children: r.map((e) => (0, x.jsx)(j4, {
					"aria-sort": f?.key === e.key ? f.dir : e.sort ? "none" : void 0,
					className: H("h-9 text-xs font-medium text-muted-foreground", e.align === "right" && "text-right", e.wide && "hidden md:table-cell"),
					children: e.sort ? (0, x.jsxs)("button", {
						type: "button",
						onClick: () => g(e.key),
						className: "inline-flex min-h-6 items-center gap-1 rounded hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						children: [e.label, f?.key === e.key ? f.dir === "ascending" ? (0, x.jsx)(je, { className: "size-3" }) : (0, x.jsx)(xe, { className: "size-3" }) : (0, x.jsx)(De, { className: "size-3 opacity-50" })]
					}) : e.label
				}, e.key))
			}) }), (0, x.jsx)(k4, { children: h.map((t) => (0, x.jsx)(A4, {
				tabIndex: a ? 0 : void 0,
				onClick: a && (() => {
					z("table.open", {
						table: e,
						id: t.id
					}), a(t);
				}),
				onKeyDown: a && ((n) => {
					n.key === "Enter" && (z("table.open", {
						table: e,
						id: t.id
					}), a(t));
				}),
				className: H(a && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"),
				children: r.map((e) => (0, x.jsx)(M4, {
					className: H(e.mono && "font-mono text-xs text-muted-foreground", e.align === "right" && "wb-num text-right", e.wide && "hidden md:table-cell", e.prose && "min-w-64 whitespace-normal"),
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
var P4 = [
	["all", "All"],
	["hurts", "Hurts"],
	["untested", "No test"],
	["problems", "Problems"],
	["unused", "Unused"]
], F4 = {
	hurts: 0,
	noverdict: 1,
	none: 2,
	helps: 3,
	untested: 4
};
function I4() {
	let e = W(), t = e.bundle.measures, n = !!t && !(t.sources && t.sources.usage_events === 0), r = {
		...U.emptyQuery(),
		...e.route.query || {}
	}, [i, a] = (0, v.useState)("all"), o = U.skillRows(e.idx, e.tool), s = U.filterRows(o, {
		...r,
		q: ""
	}), c = (0, v.useMemo)(() => s.map((n) => {
		let r = t && U.own(t.skills, n.name) || null, i = U.helpState(r ? r.with_without : null);
		return {
			id: n.name,
			name: n.name,
			description: n.description || "",
			verdict: i.word,
			rank: F4[i.kind] ?? 5,
			runs: r && typeof r.runs == "number" ? r.runs : 0,
			bodySize: n.bodyTokens,
			tools: n.tools.map((t) => U.toolName(e.idx, t)).join(", "),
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
						(0, x.jsx)(G, {
							to: {
								view: "skill",
								name: e.name
							},
							className: "font-semibold hover:underline",
							children: e.name
						}),
						e.raw.findings.map((e) => (0, x.jsx)(go, { kind: e }, e)),
						e.raw.tiers.map((e) => (0, x.jsx)(_o, { children: e }, e))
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
			render: (e) => (0, x.jsx)(po, {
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
					className: H("rounded px-1.5 py-0.5 font-mono text-[10px]", t.raw.tools.includes(e.id) ? "bg-foreground/85 text-background" : "border border-dashed border-border text-muted-foreground"),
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
			render: (e) => `~${yo(e.bodySize)}`
		}
	], p = e.idx.catalog.sources, m = U.tiersOf(o), h = e.idx.skills.size === 0;
	return (0, x.jsxs)(P6, {
		title: "Skills",
		crumbs: ["skill-hall", "skills"],
		actions: (0, x.jsx)(z6, {}),
		lede: e.tool ? `Skills ${U.toolName(e.idx, e.tool)} loads, the ones that hurt first.` : "Every skill on this machine, the ones that hurt first. Pick an agent tool to see only what it loads.",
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
					(0, x.jsx)(G, {
						to: { view: "setup" },
						children: "set one up"
					}),
					"."
				]
			}),
			(0, x.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [(0, x.jsx)(Oo, {
					name: "skills.view",
					label: "Show",
					value: i,
					onChange: a,
					options: P4.filter(([e]) => e !== "unused" || n).map(([e, t]) => [e, (0, x.jsxs)(x.Fragment, { children: [
						t,
						" ",
						(0, x.jsx)("span", {
							className: H("font-mono text-[11px]", e === "hurts" && l.hurts > 0 && "text-hurts"),
							children: l[e]
						})
					] })])
				}), (0, x.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					role: "search",
					"aria-label": "Filter the skills",
					children: [
						p.length > 1 && (0, x.jsx)(Y2, {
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
						m.length > 0 && (0, x.jsx)(Y2, {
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
						(0, x.jsx)(Y2, {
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
					U.countOf(o.length, "skill"),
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
								z("skills.clear"), a("all"), e.go({ view: "skills" });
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
						children: (0, x.jsx)(m4, { label: "Add your skills folder" })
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
			}) : (0, x.jsx)(N4, {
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
var L4 = new Map();
function R4(e, t) {
	let n = U.bundlePath(e);
	return n ? (L4.has(n) || L4.set(n, fetch(n, {
		cache: "no-store",
		credentials: "same-origin",
		redirect: "error"
	}).then((e) => {
		if (!e.ok) throw Error(`${n}: HTTP ${e.status}`);
		return t(e);
	})), L4.get(n)) : Promise.reject(Error("not a file of this bundle"));
}
var z4 = (e) => R4(e, (e) => e.text()), B4 = (e) => R4(e, (e) => e.json()), V4 = [
	["tried", "Tried"],
	["expected", "Expected"],
	["got", "Got"],
	["fix", "Suggested fix"]
], H4 = new Set([
	"tried",
	"expected",
	"got"
]), U4 = "skill-hall snag --print-skill";
function W4(e, t) {
	return t === U.SNAG_UNKNOWN_AGENT ? "Agent not recorded" : U.toolName(e, t);
}
function G4({ snag: e, showSkill: t = !1 }) {
	let n = W();
	return (0, x.jsxs)("li", {
		"data-snag": e.id,
		className: "space-y-3 py-4 first:pt-0 last:pb-0",
		children: [
			(0, x.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 text-sm",
				children: [
					t && (0, x.jsx)(G, {
						to: {
							view: "skill",
							name: e.skill
						},
						className: "font-semibold hover:underline",
						children: e.skill
					}),
					(0, x.jsx)("span", {
						className: "text-muted-foreground",
						children: (0, x.jsx)(vo, { iso: e.ts })
					}),
					(0, x.jsx)(_o, { children: W4(n.idx, e.tool || U.SNAG_UNKNOWN_AGENT) }),
					e.machine && (0, x.jsxs)(_o, { children: ["from ", e.machine] }),
					e.version && (0, x.jsxs)(_o, { children: ["SKILL.md ", e.version] })
				]
			}),
			(0, x.jsx)("dl", {
				className: "grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[minmax(7rem,max-content)_1fr]",
				children: V4.map(([t, n]) => {
					let r = typeof e[t] == "string" && e[t] ? e[t] : null;
					return !r && !H4.has(t) ? null : (0, x.jsxs)("div", {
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
				}), (0, x.jsx)(Co, {
					name: "snag-task",
					label: `Turn this snag in ${e.skill} into an evaluation task`,
					text: e.command
				})]
			})
		]
	});
}
function K4() {
	let e = W(), t = e.bundle.measures, n = e.route, r = U.snagList(t), i = typeof n.skill == "string" ? n.skill : "", a = typeof n.agent == "string" ? n.agent : "", o = U.filterSnags(r, {
		skill: i,
		agent: a
	}), s = U.groupSnags(o), c = U.snagFacets(r), l = (t) => e.go({
		view: "snags",
		skill: i,
		agent: a,
		...t
	}, "replace"), u = [{
		value: "",
		label: "All skills",
		description: U.countOf(r.length, "snag")
	}, ...c.skills.map(([e, t]) => ({
		value: e,
		label: e,
		description: U.countOf(t, "snag")
	}))], d = [{
		value: "",
		label: "All agent tools",
		description: U.countOf(r.length, "snag")
	}, ...c.agents.map(([t, n]) => ({
		value: t,
		label: W4(e.idx, t),
		description: U.countOf(n, "snag")
	}))];
	return (0, x.jsxs)(P6, {
		title: "Snags",
		crumbs: ["skill-hall", "snags"],
		lede: (0, x.jsxs)(x.Fragment, { children: ["What agents logged when a skill let them down: what they tried, what they expected, what they got and the fix they suggest. ", t ? `${U.countOf(t.snags_total || 0, "snag")} on record.` : ""] }),
		children: [
			!t && (0, x.jsx)(K, { children: "This page was made without the local measures (a published site leaves them out). Run skill-hall ui on this machine to see them." }),
			t && r.length > 0 && (0, x.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				"data-filters": "snags",
				children: [
					(0, x.jsx)(Y2, {
						name: "snag-skill",
						label: (0, x.jsx)("span", { children: "Skill " }),
						variant: "chip",
						options: u,
						value: i,
						onChange: (e) => l({ skill: e }),
						search: u.length > 8,
						className: "max-w-full"
					}),
					(0, x.jsx)(Y2, {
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
				children: [(0, x.jsx)(n4, {
					icon: (0, x.jsx)(Tt, { className: "size-5" }),
					title: r.length ? "No snag matches" : "No snag yet",
					body: r.length ? "No snag matches these filters." : "Give your agents the log-snag skill: when a skill's instructions are wrong or missing a step, they log a snag here."
				}), !r.length && (0, x.jsx)("div", {
					className: "mx-auto mt-4 max-w-xl",
					children: (0, x.jsx)(Co, {
						name: "log-snag",
						label: "Print the log-snag skill",
						text: "skill-hall snag --print-skill"
					})
				})]
			}),
			s.map((e) => (0, x.jsx)(wo, {
				id: `snags-${e.skill}`,
				eyebrow: U.countOf(e.snags.length, "snag"),
				title: (0, x.jsx)(G, {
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
					children: e.snags.map((e) => (0, x.jsx)(G4, { snag: e }, e.id))
				})
			}, e.skill)),
			t && r.length < (t.snags_total || 0) && (0, x.jsxs)(K, { children: [
				"The newest ",
				r.length,
				" of ",
				t.snags_total,
				" are shown."
			] }),
			t && r.length > 0 && (0, x.jsx)(K, {
				className: "text-xs",
				children: "Snags stay on this machine. A hub gets this machine's snags only after skill-hall config set hub.send_snags true."
			})
		]
	});
}
// src/views/skill.tsx
var q4 = [
	["Usage", "skill-hall usage: the skill-use events an agent tool's hook writes"],
	["Files read", "the read hook (Claude Code): each file in the skill's own folder a run read"],
	["Cost", "skill-hall usage collect: the cost an agent tool reports while the skill is active"],
	["Does it help", "the with/without test: with the skill, without it and with a placebo, judged blind"],
	["Latest new version", "the new-version test (--candidate): the only gate that accepts a skill edit"],
	["Lint", "skill-hall lint: the Agent Skills reference validator, on the skill's reference copy"],
	["Scan", "skill-hall scan: Gitleaks, Bandit and Semgrep over the skill's folder"]
], J4 = {
	user: "user skills",
	synced: "synced from claude.ai",
	plugin: "plugin",
	shared: "shared skills folder",
	global: "global skills",
	builtin: "built in"
};
function Y4(e) {
	if (!e) return "not evaluated";
	let t = `${e.verdict}: ${U.helpNumbers(e)}`;
	return e.reportable || (t += " (below the minimum)"), e.vs_placebo && (t += `; against the placebo: ${e.vs_placebo}`), t;
}
function X4(e) {
	if (!e) return "none tested";
	let t = [e.decision];
	if (e.try && t.push(`try ${e.try}`), e.held_out && t.push(`held-out ${e.held_out.passed ? "passed" : "failed"} (use ${e.held_out.use} of ${e.held_out.budget})`), e.judge_check === !1 && t.push("judge check failed"), typeof e.pass_rate_change == "number") {
		let n = Math.round(e.pass_rate_change * 100);
		t.push(`pass rate ${n >= 0 ? "+" : ""}${n} points`);
	}
	return e.cost_flag && t.push("costs more than double"), t.join("; ");
}
function Z4(e, t, n, r, i) {
	if (!t) return "not measured yet";
	switch (e) {
		case "Usage": return t.runs ? (0, x.jsxs)(x.Fragment, { children: [
			U.countOf(t.runs, "run"),
			" in ",
			U.countOf(t.sessions, "session"),
			" over ",
			U.countOf(n, "day"),
			"; last ",
			(0, x.jsx)(vo, { iso: t.last_used })
		] }) : `no runs in the last ${U.countOf(n, "day")}`;
		case "Cost": return typeof t.cost_usd == "number" ? `${U.moneyText(t.cost_usd)} over ${U.countOf(n, "day")}, ${U.moneyText(t.cost_per_run_usd)} a run` : "not measured";
		case "Files read": return U.filesReadText(t.files_read, (e) => U.toolName(i, e)) || `no run ended in the last ${U.countOf(n, "day")}`;
		case "Does it help": return Y4(t.with_without);
		case "Latest new version": return X4(t.new_version);
		case "Lint": return U.lintText(t.lint, r);
		case "Scan": return U.scanText(t.scan, r);
		default: return "not measured yet";
	}
}
function Q4({ skill: e, f: t, insts: n }) {
	let r = W(), i = e.name;
	if (t.kind === "HURTS") {
		let e = U.latestHelpRecord(r.bundle, i);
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
						U.hurtSentence(t.cell, e),
						U.verdictKind(t.cell.vs_placebo) === "hurts" ? " It lost against the placebo too." : ""
					]
				}),
				(0, x.jsx)("p", {
					className: "mt-2 text-sm text-foreground",
					children: "Take it out of the folders that load it, or improve it and test the new version."
				}),
				(0, x.jsxs)("p", {
					className: "mt-3 flex flex-wrap gap-4 text-sm",
					children: [
						e && (0, x.jsx)(G, {
							to: {
								view: "result",
								name: i,
								id: e.id
							},
							children: "Open the result"
						}),
						(0, x.jsx)(G, {
							to: {
								view: "setup",
								skill: i,
								candidate: !0
							},
							children: "Test a new version"
						}),
						(0, x.jsx)(G, {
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
					U.toolName(r.idx, t.agent_tool),
					" lists ",
					i,
					" ",
					U.countOf((t.listed_as || t.paths || []).length, "time"),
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
			(0, x.jsx)(Eo, { paths: t.paths }),
			(0, x.jsx)("p", {
				className: "mt-2 text-sm",
				children: (0, x.jsx)(G, {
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
		let e = (t.instances || []).map((e) => r.idx.instances.get(e)).filter(Boolean), n = e[0], o = n && U.own(U.own(r.bundle.diffs, i), n.variant);
		a = (0, x.jsxs)(x.Fragment, { children: [
			(0, x.jsxs)("p", { children: [
				(0, x.jsxs)("strong", { children: [
					U.countOf(e.length || 1, "copy", "copies"),
					" ",
					e.length === 1 ? "differs" : "differ",
					" from the reference."
				] }),
				" ",
				"Make it match the reference, or register it as a known fork with the reason it differs."
			] }),
			o && (0, x.jsx)("p", {
				className: "mt-2 text-sm",
				children: (0, x.jsx)(G, {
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
						onClick: () => z("fork.register.open", { skill: i }),
						children: "Register as a known fork"
					}),
					(0, x.jsx)(K, {
						className: "my-2",
						children: "Add these lines to the configuration file, with the real reason. skill-hall picks them up at the next scan."
					}),
					(0, x.jsx)(Co, {
						text: U.knownForkSnippet(e.path),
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
		(0, x.jsx)(Eo, { paths: t.paths }),
		(0, x.jsx)("p", {
			className: "mt-2 text-sm",
			children: (0, x.jsx)(G, {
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
			children: (0, x.jsx)(go, { kind: t.kind })
		}), a]
	});
}
function $4({ name: e, reference: t }) {
	let n = W(), { tiles: r, measured: i } = U.skillTiles(n.bundle.measures, e, t);
	return (0, x.jsxs)("div", {
		className: "space-y-2",
		children: [(0, x.jsx)("div", {
			className: H("grid grid-cols-1 gap-4 sm:grid-cols-2", r.length > 2 && "xl:grid-cols-4"),
			children: r.map((t) => (0, x.jsx)("div", {
				"data-tile": t.key,
				className: "min-w-0",
				children: (0, x.jsx)(e4, {
					className: H("h-full", t.kind === "hurts" && "ring-1 ring-hurts/40"),
					stat: {
						label: t.label,
						value: (0, x.jsx)("span", {
							className: H("text-4xl", t.kind === "hurts" && "text-hurts", t.kind === "helps" && "text-helps"),
							children: t.value
						}),
						detail: (0, x.jsxs)("span", {
							className: "flex min-w-0 flex-wrap items-center gap-2",
							children: [t.kind && (0, x.jsx)(po, {
								kind: t.kind,
								word: t.word
							}), t.key === "help" && t.kind === "untested" ? (0, x.jsx)(G, {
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
		}), !i && (0, x.jsx)(K, { children: (0, x.jsx)("span", {
			"data-state": "no-measures",
			children: "Use, cost and test results are measured on the machine that runs skill-hall ui; a published page leaves them out."
		}) })]
	});
}
function e3(e, t, n) {
	if (e.tool) {
		let t = U.toolName(e.idx, e.tool), r = n.filter((t) => U.loadedBy(t, e.tool));
		if (r.length === 0) return `${t} does not load this skill.`;
		let i = [...new Set(r.flatMap((t) => t.reached_by.filter((t) => t.agent_tool === e.tool).map((e) => e.listed_as)))];
		return `${t} loads ${r.length} of ${U.countOf(n.length, "copy", "copies")}, listed as ${i.join(", ")}.`;
	}
	return t.agent_tools.length === 0 ? "No agent tool loads this skill; it is listed because it sits in a source." : `Loaded by ${t.agent_tools.map((t) => U.toolName(e.idx, t)).join(", ")}.`;
}
function t3({ skill: e, insts: t, reference: n, more: r }) {
	let i = W(), a = i.bundle.measures, o = a ? U.own(a.skills, e.name) : null, s = (e) => {
		let t = o && (e === "Does it help" ? o.with_without : e === "Latest new version" ? o.new_version : null);
		return t && t.evaluated_at ? t.evaluated_at : "";
	}, c = n && U.own(i.bundle.texts, n.id) || {};
	return (0, x.jsxs)("div", {
		className: "space-y-6",
		children: [
			(0, x.jsx)("p", {
				"data-shown": i.tool || "all",
				className: "text-sm",
				children: e3(i, e, t)
			}),
			r.length > 0 && (0, x.jsxs)("div", {
				className: "space-y-3",
				children: [(0, x.jsx)("h2", {
					className: "font-display text-lg font-bold",
					children: "Also to fix"
				}), r.map((n, r) => (0, x.jsx)(Q4, {
					skill: e,
					f: n,
					insts: t
				}, r))]
			}),
			(0, x.jsxs)(wo, {
				title: "Measures",
				id: "measures",
				eyebrow: "what skill-hall recorded",
				children: [!a && (0, x.jsx)(K, {
					className: "mb-3",
					children: "This page was made without the local measures (a published site leaves them out). Run skill-hall ui on this machine to see them."
				}), (0, x.jsx)("dl", {
					className: "divide-y",
					"data-measures": "",
					children: q4.map(([t, n]) => (0, x.jsxs)("div", {
						"data-measure": t,
						className: "grid gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]",
						children: [(0, x.jsx)("dt", {
							className: "text-sm font-medium",
							title: n,
							children: t
						}), (0, x.jsxs)("dd", {
							className: "min-w-0 text-sm",
							children: [a ? Z4(t, o, a.days, e.name, i.idx) : (0, x.jsx)("span", {
								className: "text-muted-foreground",
								children: "not measured yet"
							}), s(t) && (0, x.jsxs)("span", {
								className: "block text-xs text-muted-foreground",
								children: ["Last run ", (0, x.jsx)(vo, { iso: s(t) })]
							})]
						})]
					}, t))
				})]
			}),
			(0, x.jsx)(r3, { name: e.name }),
			n && (0, x.jsxs)(wo, {
				title: "Size",
				id: "size",
				eyebrow: "the reference copy",
				children: [(0, x.jsx)(To, { rows: [
					["SKILL.md", n.not_counted ? "not counted: a link out of the skill's folder" : `${U.countOf(c.lines || 0, "line")}, ${U.countOf(n.skill_md_bytes, "byte")}`],
					["Listing", `about ${n.listing_tokens_estimate} tokens (name and description), an estimate`],
					["Body", n.not_counted ? "not counted" : `about ${n.body_tokens_estimate} tokens, an estimate`],
					["Whole folder", `${U.countOf(n.files, "file")}, ${U.countOf(n.bytes, "byte")}, about ${U.estimateTokens(n.bytes)} tokens`]
				] }), (0, x.jsx)(K, {
					className: "mt-3",
					children: i.idx.catalog.estimates
				})]
			})
		]
	});
}
var n3 = 3;
function r3({ name: e }) {
	let t = W().bundle.measures;
	if (!t) return null;
	let n = U.filterSnags(U.snagList(t), { skill: e }), r = U.own(t.skills, e), i = r && typeof r.snags == "number" ? r.snags : 0;
	return (0, x.jsxs)(wo, {
		title: "Snags",
		id: "skill-snags",
		eyebrow: "what agents logged when this skill let them down",
		actions: n.length > n3 ? (0, x.jsxs)(G, {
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
				U.countOf(i, "snag"),
				" in the last ",
				U.countOf(t.days, "day"),
				n.length > i ? `, ${n.length} on record` : "",
				"."
			]
		}), n.length > 0 ? (0, x.jsx)("ul", {
			className: "divide-y",
			children: n.slice(0, n3).map((e) => (0, x.jsx)(G4, { snag: e }, e.id))
		}) : (0, x.jsxs)(K, { children: [
			"None logged. Agents log one with the log-snag skill (",
			(0, x.jsx)("code", {
				className: "sh-code",
				children: U4
			}),
			" prints it)."
		] })]
	});
}
function i3({ skill: e, insts: t }) {
	let n = W(), r = new Map(e.variants.map((e) => [e.variant, e])), i = new Map(e.variants.flatMap((e) => e.registered_forks.map((e) => [e.instance, e.reason])));
	return (0, x.jsxs)(wo, {
		title: `Copies (${t.length}) and variants (${e.variants.length})`,
		id: "copies",
		eyebrow: "the reference is the copy in the first source; the others are compared with it",
		children: [(0, x.jsx)("ul", {
			className: "divide-y",
			children: t.map((t) => {
				let a = r.get(t.variant), o = a && !a.reference ? U.own(U.own(n.bundle.diffs, e.name), t.variant) : null;
				return (0, x.jsxs)("li", {
					"data-instance": "",
					className: "space-y-2 py-4",
					children: [
						(0, x.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								(0, x.jsx)("span", {
									"data-role": a && a.reference ? "reference" : i.has(t.id) ? "registered" : "differs",
									children: a && a.reference ? (0, x.jsx)(_o, {
										className: "bg-info-bg text-info",
										children: "reference"
									}) : i.has(t.id) ? (0, x.jsx)(_o, {
										className: "bg-fork-bg text-fork",
										children: "registered fork"
									}) : (0, x.jsx)(_o, {
										className: "bg-dup-bg text-dup",
										children: "differs"
									})
								}),
								(0, x.jsx)("code", {
									className: "sh-code",
									children: t.path
								}),
								o && (0, x.jsxs)(G, {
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
								(0, x.jsx)(go, { kind: "PARSE" }),
								" ",
								t.parse_error
							]
						}),
						(0, x.jsxs)("div", {
							className: "flex flex-wrap gap-1.5 text-xs text-muted-foreground",
							children: [t.reached_by.length ? t.reached_by.map((e, t) => (0, x.jsxs)(_o, {
								className: H(!e.loaded && "line-through"),
								children: [
									U.toolName(n.idx, e.agent_tool),
									" as ",
									e.listed_as,
									e.loaded ? "" : " (another copy wins)"
								]
							}, t)) : (0, x.jsx)("span", { children: "no agent tool" }), t.sources.map((e) => {
								let t = n.idx.sources.get(e.source);
								return (0, x.jsxs)(_o, { children: [
									"source ",
									e.source,
									t ? `: ${t.path}` : "",
									e.tier ? `, tier ${e.tier}` : ""
								] }, e.source);
							})]
						}),
						t.seen_at.filter((e) => e !== t.path).length > 0 && (0, x.jsxs)(K, {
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
function a3({ insts: e, value: t, onChange: n }) {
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
				z("skill.copy.pick", {}), n(e.find((e) => e.id === t.target.value) || e[0]);
			},
			children: e.map((e) => (0, x.jsx)("option", {
				value: e.id,
				children: e.path
			}, e.id))
		})]
	});
}
function o3({ inst: e }) {
	let t = W(), n = U.own(t.bundle.texts, e.id), [r, i] = (0, v.useState)(null), [a, o] = (0, v.useState)("");
	(0, v.useEffect)(() => {
		if (i(null), o(""), !n || !n.file) return;
		let e = !0;
		return z4(n.file).then((t) => e && i(t), (t) => e && o(t.message)), () => {
			e = !1;
		};
	}, [n]);
	let s = Object.entries(e.frontmatter || {}), c = r === null ? [] : U.splitLines(r), l = r === null ? { end: -1 } : U.splitFrontmatter(c);
	return (0, x.jsxs)("div", {
		className: "space-y-6",
		children: [(0, x.jsxs)(wo, {
			title: "Front matter",
			id: "front",
			children: [e.parse_error && !e.withheld && (0, x.jsxs)("p", {
				className: "mb-2 flex items-center gap-2 text-sm",
				children: [(0, x.jsx)(go, { kind: "PARSE" }), e.parse_error]
			}), e.withheld ? (0, x.jsxs)(K, { children: [
				"Not shown: ",
				e.withheld,
				"."
			] }) : s.length ? (0, x.jsx)(To, { rows: s.map(([e, t]) => [(0, x.jsx)("code", { children: e }, e), (0, x.jsx)("span", {
				className: "whitespace-pre-wrap",
				children: U.formatValue(t)
			})]) }) : (0, x.jsx)(K, { children: "No front matter could be read." })]
		}), (0, x.jsx)(wo, {
			title: "SKILL.md",
			id: "skill-md",
			eyebrow: e.path,
			children: !n || !n.file ? (0, x.jsx)(K, { children: n && n.withheld ? `Not shown: ${n.withheld}.` : "The text could not be read." }) : a ? (0, x.jsxs)(K, { children: ["The text could not be loaded: ", a] }) : r === null ? (0, x.jsx)(K, { children: (0, x.jsx)("span", {
				role: "status",
				children: "Loading the text..."
			}) }) : (0, x.jsxs)(x.Fragment, { children: [(0, x.jsxs)(K, {
				className: "mb-3",
				children: [
					U.countOf(c.length, "line"),
					"; the shaded lines are the front matter.",
					n.truncated ? ` Cut at ${t.bundle.caps.text_bytes} bytes; the file has ${n.bytes}.` : ""
				]
			}), (0, x.jsx)("pre", {
				tabIndex: 0,
				"aria-label": "SKILL.md, numbered",
				className: "max-h-[70vh] overflow-auto rounded-xl bg-muted/50 py-3 font-mono text-xs leading-relaxed",
				children: c.map((e, t) => (0, x.jsxs)("span", {
					"data-line": t <= l.end ? "fm" : "body",
					className: H("grid grid-cols-[3.5rem_1fr] pr-4", t <= l.end && "bg-info-bg/60"),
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
function s3({ inst: e }) {
	let t = W(), n = U.own(t.bundle.files, e.id) || {
		items: [],
		total: 0,
		truncated: !1,
		basis: null
	};
	return (0, x.jsxs)(wo, {
		title: `Files (${n.total})`,
		id: "files",
		eyebrow: e.path,
		children: [
			(0, x.jsx)(K, {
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
						e.link && (0, x.jsx)(_o, { children: "link" }),
						(0, x.jsxs)("span", {
							className: "wb-num text-muted-foreground",
							children: [e.bytes, " B"]
						})
					]
				}, e.path))
			}),
			n.truncated && (0, x.jsxs)(K, {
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
function c3({ name: e }) {
	let t = W(), n = U.evalRecords(t.bundle);
	if (!n) return (0, x.jsx)(K, { children: Do });
	let r = n.filter((t) => t.skill === e);
	return (0, x.jsx)(wo, {
		title: "Evals",
		id: "skill-evals",
		actions: (0, x.jsxs)("div", {
			className: "flex flex-wrap gap-3 text-sm",
			children: [(0, x.jsx)(G, {
				to: {
					view: "setup",
					skill: e
				},
				children: "Set up a with/without test"
			}), (0, x.jsx)(G, {
				to: {
					view: "setup",
					skill: e,
					candidate: !0
				},
				children: "Test a new version"
			})]
		}),
		children: r.length === 0 ? (0, x.jsx)(K, { children: "Nothing about this skill has been evaluated yet." }) : (0, x.jsx)("ul", {
			className: "divide-y",
			children: r.map((t) => {
				let n = U.recordState(t), r = t.kind === "new-version" ? t.comparisons.candidate_vs_current : t.comparisons.vs_without;
				return (0, x.jsxs)("li", {
					className: "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 py-3 sm:grid-cols-[auto_minmax(0,1fr)_12rem]",
					children: [
						(0, x.jsx)(po, {
							kind: n.kind,
							word: n.word
						}),
						(0, x.jsxs)(G, {
							to: {
								view: "result",
								name: e,
								id: t.id
							},
							children: [
								t.kind === "new-version" ? "New version" : "With/without",
								", ",
								(0, x.jsx)(vo, { iso: t.generated_at })
							]
						}),
						r && (0, x.jsx)(So, {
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
var l3 = new Map();
function u3() {
	let e = W(), t = e.idx.skills.get(e.route.name), n = t ? t.instances.map((t) => e.idx.instances.get(t)).filter(Boolean) : [], r = t ? n.find((e) => e.variant === t.reference_variant) || n[0] : null, i = t ? n.find((e) => e.id === l3.get(t.name)) || e.tool && n.find((t) => U.loadedBy(t, e.tool)) || r : null, [a, o] = (0, v.useState)(i);
	if ((0, v.useEffect)(() => o(i), [e.route.name]), !t) return (0, x.jsx)(P6, {
		title: "No skill by that name",
		crumbs: ["skill-hall", "skills"],
		children: (0, x.jsxs)("p", { children: [
			"This catalog has no skill named ",
			(0, x.jsx)("code", {
				className: "sh-code",
				children: e.route.name
			}),
			". ",
			(0, x.jsx)(G, {
				to: { view: "skills" },
				children: "Go to the skills"
			})
		] })
	});
	let s = U.SKILL_TABS.includes(e.route.tab) ? e.route.tab : "overview", c = U.skillActions(e.idx, e.tool, e.bundle.measures, t.name), l = U.sharedBy(e.idx, t), u = [...new Set(c.map((e) => e.kind))], d = e.bundle.measures, f = d ? (U.own(d.skills, t.name) || {}).with_without : null, p = U.helpState(f), m = (e) => {
		l3.set(t.name, e.id), o(e);
	}, h = r && r.withheld ? `No description shown: ${r.withheld}.` : r && r.description ? r.description : "No description.";
	return (0, x.jsxs)(P6, {
		tabTitle: s === "overview" ? t.name : `${t.name}: ${U.SKILL_TAB_LABELS[s]}`,
		crumbs: ["skills", t.name],
		title: (0, x.jsxs)("span", {
			className: "flex flex-wrap items-center gap-3 break-all",
			children: [
				(0, x.jsx)("span", {
					"data-name": "",
					children: t.name
				}),
				" ",
				d && (0, x.jsx)(po, {
					kind: p.kind,
					word: p.word,
					size: "lg"
				})
			]
		}),
		actions: (0, x.jsxs)("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [(0, x.jsxs)(G, {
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
			}), (0, x.jsxs)(G, {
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
				children: (0, x.jsxs)(G, {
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
				children: [u.map((e) => (0, x.jsx)(go, { kind: e }, e)), l ? (0, x.jsxs)(_o, { children: [
					"shared by ",
					l,
					" agent tools"
				] }) : null]
			}),
			c.length > 0 && (0, x.jsx)(Q4, {
				skill: t,
				f: c[0],
				insts: n
			}),
			(0, x.jsx)($4, {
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
					(0, x.jsx)(So, {
						interval: f.interval,
						rate: f.win_rate,
						kind: U.verdictKind(f.verdict)
					}),
					(0, x.jsx)("span", {
						className: "font-mono text-xs text-muted-foreground",
						children: U.helpNumbers(f)
					})
				]
			}),
			(0, x.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [(0, x.jsx)(ko, {
					label: "Parts of this skill's page",
					value: s,
					options: U.SKILL_TABS.map((e) => [
						e,
						U.SKILL_TAB_LABELS[e],
						{
							view: "skill",
							name: t.name,
							tab: e
						}
					])
				}), (0, x.jsx)(z6, {})]
			}),
			(0, x.jsx)("div", {
				id: "skill-panel",
				"data-tab": s,
				children: s === "copies" ? (0, x.jsx)(i3, {
					skill: t,
					insts: n
				}) : s === "text" ? (0, x.jsxs)("div", {
					className: "space-y-4",
					children: [(0, x.jsx)(a3, {
						insts: n,
						value: a || r,
						onChange: m
					}), (0, x.jsx)(o3, { inst: a || r })]
				}) : s === "files" ? (0, x.jsxs)("div", {
					className: "space-y-4",
					children: [(0, x.jsx)(a3, {
						insts: n,
						value: a || r,
						onChange: m
					}), (0, x.jsx)(s3, { inst: a || r })]
				}) : s === "evals" ? (0, x.jsx)(c3, { name: t.name }) : (0, x.jsx)(t3, {
					skill: t,
					insts: n,
					reference: r,
					more: c.slice(1)
				})
			})
		]
	});
}
var d3 = {
	add: "bg-helps-bg/70",
	del: "bg-hurts-bg/70",
	hunk: "bg-info-bg/60 text-info",
	meta: "text-muted-foreground",
	ctx: ""
};
function f3(e, t, n) {
	let r = U.toolName(e.idx, e.tool);
	return t.instances.map((t) => e.idx.instances.get(t)).filter((e) => e && e.variant === n.variant).some((t) => U.loadedBy(t, e.tool)) ? `${r} loads this copy.` : `${r} loads another copy, not this one.`;
}
function p3() {
	let e = W(), t = e.idx.skills.get(e.route.name), n = t && t.variants.find((t) => t.variant === e.route.variant), r = n && U.own(U.own(e.bundle.diffs, t.name), n.variant), [i, a] = (0, v.useState)(null), [o, s] = (0, v.useState)("");
	if ((0, v.useEffect)(() => {
		if (!r) return;
		let e = !0;
		return B4(r.file).then((t) => e && a(t), (t) => e && s(t.message)), () => {
			e = !1;
		};
	}, [r]), !r) return (0, x.jsx)(P6, {
		title: "No differences recorded",
		crumbs: ["skills", e.route.name || ""],
		children: (0, x.jsxs)("p", { children: ["This catalog has no differences for that copy. ", t && (0, x.jsxs)(G, {
			to: {
				view: "skill",
				name: t.name
			},
			children: ["Back to ", t.name]
		})] })
	});
	let c = i ? i.files.filter((e) => e.status !== "same") : [];
	return (0, x.jsxs)(P6, {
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
				children: f3(e, t, n)
			}),
			(0, x.jsx)("p", {
				className: "-mt-2",
				children: (0, x.jsxs)(G, {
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
			o ? (0, x.jsxs)(K, { children: ["The differences could not be loaded: ", o] }) : i ? (0, x.jsxs)(x.Fragment, { children: [(0, x.jsxs)(wo, { children: [(0, x.jsx)(To, { rows: [["Reference", (0, x.jsx)("code", {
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
				let t = U.diffStats(e);
				return (0, x.jsxs)(wo, {
					title: (0, x.jsx)("span", {
						className: "break-all font-mono text-base",
						children: e.path
					}),
					actions: (0, x.jsxs)("span", {
						className: "flex items-center gap-2 font-mono text-xs",
						children: [(0, x.jsx)(_o, { children: e.status }), e.status !== "binary" && (0, x.jsxs)(x.Fragment, { children: [(0, x.jsxs)("span", {
							className: "text-helps",
							children: ["+", t.adds]
						}), (0, x.jsxs)("span", {
							className: "text-hurts",
							children: ["-", t.dels]
						})] })]
					}),
					children: [e.status === "binary" || e.lines.length === 0 && e.sizes ? (0, x.jsxs)(K, { children: [
						"Binary, or too large or too long to compare line by line; sizes ",
						e.sizes?.[0] ?? "absent",
						" and ",
						e.sizes?.[1] ?? "absent",
						" bytes."
					] }) : (0, x.jsx)("pre", {
						tabIndex: 0,
						"aria-label": `Changes to ${e.path}`,
						className: "max-h-[70vh] overflow-auto rounded-xl bg-muted/40 py-2 font-mono text-xs leading-relaxed",
						children: U.diffRows(e.lines).map((e, t) => (0, x.jsx)("span", {
							"data-row": e.kind,
							className: H("block whitespace-pre-wrap break-words px-3", d3[e.kind] || ""),
							children: e.text || " "
						}, t))
					}), e.truncated && (0, x.jsx)(K, {
						className: "mt-2",
						children: "The diff of this file is cut short."
					})]
				}, e.path);
			})] }) : (0, x.jsx)(K, { children: (0, x.jsx)("span", {
				role: "status",
				children: "Loading the differences..."
			}) })
		]
	});
}
// src/views/evals.tsx
var m3 = "This page was made without the local evaluation records (a published site leaves them out). Run skill-hall ui on this machine to see them.";
function h3({ current: e }) {
	return (0, x.jsx)(ko, {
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
function g3({ skill: e, candidate: t }) {
	return (0, x.jsxs)(G, {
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
function _3(e) {
	return e.kind === "new-version" ? "new version" : "with/without";
}
function v3() {
	let e = W(), t = U.evalRecords(e.bundle), n = e.route.show || "all";
	if (!t) return (0, x.jsxs)(P6, {
		title: "Evals",
		crumbs: ["skill-hall", "evals"],
		children: [(0, x.jsx)(h3, { current: "evals" }), (0, x.jsx)(K, { children: m3 })]
	});
	let r = U.filterRecords(t, n), i = [["hurts", "Hurts"], ...U.EVAL_FILTERS.filter(([e]) => e !== "hurts")].map(([e, n]) => {
		let r = U.filterRecords(t, e).length;
		return [
			e,
			(0, x.jsxs)(x.Fragment, { children: [
				n,
				" ",
				(0, x.jsx)("span", {
					className: H("font-mono text-[11px]", e === "hurts" && r > 0 && "text-hurts"),
					children: r
				})
			] }),
			{
				view: "evals",
				show: e
			}
		];
	});
	return i.sort((e, t) => e[0] === "all" ? -1 : t[0] === "all" ? 1 : e[0] === "hurts" ? -1 : +(t[0] === "hurts")), (0, x.jsxs)(P6, {
		title: "Evals",
		crumbs: ["skill-hall", "evals"],
		actions: (0, x.jsx)(g3, {}),
		lede: "Every result the evaluator recorded on this machine, newest first: with/without (does a skill help?) and new-version tests (is a candidate no worse than the version in use?).",
		children: [(0, x.jsx)("div", {
			className: "flex flex-wrap items-center gap-3",
			children: (0, x.jsx)(h3, { current: "evals" })
		}), t.length === 0 ? (0, x.jsx)("div", {
			className: "sh-card",
			"data-state": "no-evals",
			children: (0, x.jsx)(n4, {
				title: "No evaluations yet",
				body: "Set one up, run it, and its verdict shows here.",
				action: (0, x.jsx)(G, {
					to: { view: "setup" },
					children: "Set up the first evaluation"
				})
			})
		}) : (0, x.jsxs)(x.Fragment, { children: [
			(0, x.jsx)(ko, {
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
					U.countOf(t.length, "result"),
					" shown"
				]
			}),
			r.length === 0 ? (0, x.jsx)(K, { children: (0, x.jsxs)("span", {
				"data-state": "filtered-empty",
				children: ["No result of this kind. ", (0, x.jsx)(G, {
					to: { view: "evals" },
					children: "Show all"
				})]
			}) }) : (0, x.jsx)("ul", {
				className: "sh-card divide-y overflow-hidden",
				"aria-label": "Eval records",
				children: r.map((e) => {
					let t = U.recordState(e);
					return (0, x.jsxs)("li", {
						"data-record": `${e.skill}/${e.id}`,
						className: H("grid gap-x-4 gap-y-2 px-5 py-4 md:grid-cols-[minmax(0,1.3fr)_minmax(9rem,1fr)_8rem_10rem] md:items-center", t.kind === "hurts" && "bg-hurts-bg/40"),
						children: [
							(0, x.jsxs)("div", {
								className: "flex min-w-0 flex-wrap items-center gap-2",
								children: [
									(0, x.jsx)(po, {
										kind: t.kind,
										word: t.word
									}),
									(0, x.jsx)(G, {
										to: {
											view: "result",
											name: e.skill,
											id: e.id
										},
										className: "min-w-0 truncate font-semibold hover:underline",
										children: e.skill
									}),
									(0, x.jsx)(_o, { children: _3(e) }),
									e.method.judge_current === !1 && (0, x.jsx)(_o, { children: (0, x.jsx)("span", {
										"data-fact": "older-judge",
										title: "judged with an older judge prompt: judge it again or run it again",
										children: "older judge"
									}) })
								]
							}),
							(0, x.jsx)("div", {
								className: "flex min-w-0 items-center gap-3",
								children: (0, x.jsx)(So, {
									interval: e.result.interval,
									rate: e.result.win_rate,
									kind: t.kind
								})
							}),
							(0, x.jsx)("span", {
								className: "font-mono text-xs text-muted-foreground",
								children: typeof e.result.win_rate == "number" ? `${U.pctText(e.result.win_rate)} · ${U.rangeText(e.result.interval)}` : "-"
							}),
							(0, x.jsxs)("span", {
								className: "font-mono text-xs text-muted-foreground md:text-right",
								children: [
									e.result.prompts ?? "-",
									" prompts · ",
									(0, x.jsx)(vo, { iso: e.generated_at })
								]
							})
						]
					}, `${e.skill}/${e.id}`);
				})
			}),
			(0, x.jsx)(K, { children: "Each track runs from 0 to 100%: the bar is the 95% interval of the win rate, the dot its value, the dashed line 50%." })
		] })]
	});
}
var y3 = {
	ok: Le,
	fail: rn,
	info: _t,
	unchecked: $e
}, b3 = {
	ok: "bg-helps-bg text-helps",
	fail: "bg-hurts-bg text-hurts",
	info: "bg-muted text-muted-foreground",
	unchecked: "bg-muted text-muted-foreground"
}, x3 = {
	ok: "passed",
	fail: "failed",
	info: "for information",
	unchecked: "unchecked"
};
function S3({ checks: e, label: t }) {
	return (0, x.jsx)("ul", {
		"aria-label": t,
		className: "divide-y",
		children: e.map((e, t) => {
			let n = y3[e.state] || $e;
			return (0, x.jsxs)("li", {
				"data-state": e.state,
				className: "grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-3 py-2.5 sm:grid-cols-[1.75rem_13rem_minmax(0,1fr)]",
				children: [
					(0, x.jsx)("span", {
						className: H("grid size-6 place-items-center rounded-full", b3[e.state]),
						"aria-hidden": !0,
						children: (0, x.jsx)(n, { className: "size-3.5" })
					}),
					(0, x.jsxs)("span", {
						className: "text-sm font-medium",
						children: [(0, x.jsxs)("span", {
							className: "sr-only",
							children: [x3[e.state], ": "]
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
var C3 = {
	hurts: "bg-hurts-bg text-hurts ring-hurts/40",
	helps: "bg-helps-bg text-helps ring-helps/30",
	none: "bg-muted text-foreground ring-border",
	noverdict: "bg-caution-bg text-caution ring-caution/30"
};
function w3({ rec: e, sentence: t }) {
	let n = U.recordState(e);
	return (0, x.jsxs)("section", {
		"aria-labelledby": "verdict",
		"data-verdict": n.kind,
		className: H("wb-enter rounded-2xl p-6 ring-1", C3[n.kind] || C3.none),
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
function T3({ rec: e }) {
	let t = [];
	return (e.runner.model || e.runner.backend) && t.push(["agent", e.runner.model || e.runner.backend]), t.push(["k", String(e.method.k ?? "-")]), t.push(["judge", e.method.judge_model || "Claude Code's default model"]), e.runner.version && t.push(["caliper", e.runner.version]), t.push(["sandbox", e.method.sandbox || "not recorded"]), (0, x.jsxs)("div", {
		className: "flex flex-wrap items-center gap-2 text-xs",
		children: [
			(0, x.jsxs)(_o, { children: ["finished ", (0, x.jsx)(vo, { iso: e.generated_at })] }),
			t.map(([e, t]) => (0, x.jsxs)(_o, { children: [
				e,
				" ",
				t
			] }, e)),
			e.method.judge_current === !1 && (0, x.jsx)(_o, { children: (0, x.jsxs)("span", {
				"data-fact": "older-judge",
				children: [
					"judged with an older judge prompt: judge its kept answers again with ",
					(0, x.jsx)("code", { children: "--rejudge" }),
					", or run it again"
				]
			}) }),
			e.method.answers_from && (0, x.jsx)(_o, { children: (0, x.jsxs)("span", {
				"data-fact": "answers-from",
				children: [
					"judged again: the answers of the run of ",
					(0, x.jsx)(vo, { iso: e.method.answers_from }),
					"; no agent ran"
				]
			}) })
		]
	});
}
function E3({ rec: e }) {
	let { rows: t, noise: n } = U.intervalRows(e);
	return (0, x.jsxs)(wo, {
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
				"aria-label": `${e.label}: win rate ${U.pctText(e.rate)}, 95% interval ${U.rangeText(e.interval)}${e.verdict ? `, ${e.verdict}` : ""}`,
				className: "grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[9rem_minmax(0,1fr)_9rem]",
				children: [
					(0, x.jsx)("span", {
						className: "text-sm font-medium",
						children: e.label
					}),
					(0, x.jsx)(So, {
						interval: e.interval,
						rate: e.rate,
						kind: U.verdictKind(e.verdict),
						noise: n ? n.interval : null,
						className: "h-4"
					}),
					(0, x.jsxs)("span", {
						className: "col-start-2 font-mono text-xs text-muted-foreground sm:col-start-3",
						children: [
							U.pctText(e.rate),
							" · ",
							U.rangeText(e.interval)
						]
					})
				]
			}, e.key))]
		}), (0, x.jsxs)(K, {
			className: "mt-4",
			children: [n ? `Shaded band: the noise between two runs of the same arm, ${U.rangeText(n.interval)}. ` : "No noise band was recorded. ", "Helps: lower bound above 50%. Hurts: upper bound below 50%. Otherwise no detectable effect."]
		})]
	});
}
function D3({ rec: e }) {
	let t = U.recordState(e);
	return (0, x.jsxs)(wo, {
		title: "Can this result be trusted?",
		id: "trust",
		actions: e.result.reportable ? (0, x.jsx)(po, {
			kind: "ok",
			word: "reportable"
		}) : (0, x.jsx)(po, {
			kind: "noverdict",
			word: "not reportable"
		}),
		children: [
			t.why && !e.result.reportable && (0, x.jsx)("p", {
				className: "mb-2 text-sm text-caution",
				children: t.why
			}),
			(0, x.jsx)(S3, {
				checks: U.trustChecks(e),
				label: "Checks behind this result"
			}),
			(0, x.jsx)(K, {
				className: "mt-3",
				children: "Controls (the answer-key and never-loaded skills) are separate runs; this record does not say when they last passed."
			})
		]
	});
}
function O3({ rec: e, title: t, order: n }) {
	let r = n.filter((t) => U.own(e.arms, t)).map((t) => ({
		arm: t,
		...e.arms[t]
	})), i = (e, t) => typeof e == "number" && typeof t == "number" && t > 0 ? e / t : null, a = (e, t) => typeof e == "number" ? e.toFixed(t) : "-", o = [
		["Time per attempt", (e) => i(e.wall_seconds, e.attempts) === null ? "-" : `${a(i(e.wall_seconds, e.attempts), 1)} s`],
		["Tokens per attempt", (e) => i(e.tokens, e.attempts) === null ? "-" : String(Math.round(i(e.tokens, e.attempts)))],
		["Loaded skill", (e) => U.pctText(e.activation_rate)],
		["Success", (e) => U.pctText(e.success_rate)],
		["Tool calls", (e) => a(i(e.tool_calls, e.attempts), 1)],
		["Attempts", (e) => typeof e.attempts == "number" ? String(e.attempts) : "-"]
	];
	return (0, x.jsxs)(wo, {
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
		}), (0, x.jsx)(K, {
			className: "mt-3",
			children: "No money column: caliper does not record it. Success is caliper's own grading against each task's expect: line."
		})]
	});
}
var k3 = {
	won: "bg-helps",
	lost: "bg-hurts",
	tied: "bg-muted-foreground/50",
	"-": "bg-muted"
};
function A3({ comparison: e, title: t }) {
	let { rows: n, byScore: r, tally: i } = U.promptRows(e);
	return n.length === 0 ? null : (0, x.jsxs)(wo, {
		title: t,
		id: "prompts",
		actions: (0, x.jsxs)("div", {
			className: "flex flex-wrap gap-1.5",
			children: [
				(0, x.jsx)(po, {
					kind: "helps",
					word: `${i.won} won`
				}),
				(0, x.jsx)(po, {
					kind: "none",
					word: `${i.tied} tied`
				}),
				(0, x.jsx)(po, {
					kind: "hurts",
					word: `${i.lost} lost`
				})
			]
		}),
		children: [
			(0, x.jsx)("div", {
				role: "img",
				"data-strip": "prompts",
				"aria-label": `${U.countOf(n.length, "prompt")}, highest score first: ${i.won} won, ${i.tied} tied, ${i.lost} lost`,
				className: "flex flex-wrap gap-1.5",
				children: r.map((e) => (0, x.jsx)("span", {
					"data-result": e.result,
					title: `${e.label}: ${U.pctText(e.score)}, ${e.result === "-" ? "not scored" : e.result}`,
					className: H("size-4 rounded-sm", k3[e.result])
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
								children: U.pctText(e.score)
							}),
							(0, x.jsx)("td", {
								className: H("border-b py-1 text-right", e.result === "lost" && "text-hurts", e.result === "won" && "text-helps"),
								children: e.result === "-" ? "not scored" : e.result
							})
						] }, e.label)) })]
					})
				})]
			}),
			(0, x.jsx)(K, {
				className: "mt-3",
				children: "The record keeps no prompt text or answer, so pairs cannot be shown side by side here."
			})
		]
	});
}
function j3() {
	let e = W(), t = U.findRecord(e.bundle, e.route.name, e.route.id);
	if (!t) return (0, x.jsx)(P6, {
		title: "No such result",
		crumbs: ["evals"],
		children: (0, x.jsxs)("p", { children: [
			U.evalRecords(e.bundle) ? "This machine has no result recorded under that name." : m3,
			" ",
			(0, x.jsx)(G, {
				to: { view: "evals" },
				children: "Go to the evals"
			})
		] })
	});
	let n = t.kind === "new-version", r = n ? t.comparisons.candidate_vs_current : t.comparisons.vs_without, i = U.recordState(t), a;
	if (!r || typeof r.win_rate != "number") a = "No judged pair was recorded.";
	else if (n) a = `Against the version in use, the blind judge preferred the candidate's answer in ${U.pctText(r.win_rate)} of pairs (95% interval ${U.rangeText(r.interval)}, over ${U.countOf(r.prompts ?? 0, "prompt")}).`;
	else {
		let e = t.comparisons.vs_placebo;
		a = `With ${t.skill}, the blind judge preferred its answer in ${U.pctText(r.win_rate)} of pairs against no skill (95% interval ${U.rangeText(r.interval)}, over ${U.countOf(r.prompts ?? 0, "prompt")})` + (e ? ` and in ${U.pctText(e.win_rate)} against the placebo (${U.rangeText(e.interval)})` : "") + ".", i.word === "not loaded" ? a += " The agent never loaded the skill, so this is not a verdict on it." : i.word === "not reportable" && (a += " The run does not meet every condition for a reportable result.");
	}
	return (0, x.jsxs)(P6, {
		tabTitle: `${t.skill}: ${n ? "new version" : "with/without"}`,
		crumbs: [
			"evals",
			t.skill,
			t.id
		],
		title: n ? `${t.skill}: candidate against the version in use` : `Does ${t.skill} help?`,
		actions: (0, x.jsx)(g3, {
			skill: t.skill,
			candidate: i.kind === "hurts" || n
		}),
		children: [
			(0, x.jsxs)("p", {
				className: "-mt-2 flex flex-wrap gap-4 text-sm",
				children: [(0, x.jsxs)(G, {
					to: { view: "evals" },
					className: "inline-flex items-center gap-1 text-muted-foreground hover:text-foreground",
					children: [(0, x.jsx)(Ce, {
						className: "size-3.5",
						"aria-hidden": !0
					}), "Evals"]
				}), (0, x.jsx)(G, {
					to: {
						view: "skill",
						name: t.skill
					},
					className: "text-muted-foreground hover:text-foreground",
					children: t.skill
				})]
			}),
			(0, x.jsx)(T3, { rec: t }),
			(0, x.jsx)(w3, {
				rec: t,
				sentence: a
			}),
			n && (0, x.jsxs)(wo, {
				title: "What the gate checked",
				id: "gate",
				children: [(0, x.jsx)(S3, {
					checks: U.gateChecks(t),
					label: "The gate's checks"
				}), (0, x.jsx)(K, {
					className: "mt-3",
					children: "Improvers only propose a new SKILL.md; the new-version test is the only thing that accepts one. The page shows the decision; it never changes a file."
				})]
			}),
			(0, x.jsxs)("div", {
				className: "grid gap-6 xl:grid-cols-2",
				children: [(0, x.jsx)(E3, { rec: t }), (0, x.jsx)(A3, {
					comparison: r,
					title: n ? "Prompts, candidate against the version in use" : "Prompts, against no skill"
				})]
			}),
			(0, x.jsx)(D3, { rec: t }),
			(0, x.jsx)(O3, {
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
// src/components/workbench/state-badge.tsx
var M3 = {
	running: "Running",
	review: "Needs you",
	done: "Done",
	queued: "Queued",
	paused: "Paused",
	failed: "Failed"
};
function N3({ state: e, className: t }) {
	let n = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap";
	if (e === "running") return (0, x.jsxs)("span", {
		className: H(n, "bg-primary/10 text-[color-mix(in_oklab,var(--primary),var(--foreground)_25%)]", t),
		children: [
			(0, x.jsx)("span", { className: "wb-live size-2 rounded-full bg-primary" }),
			" ",
			M3[e]
		]
	});
	if (e === "review") return (0, x.jsxs)("span", {
		className: H(n, "border border-primary/40 text-foreground", t),
		children: [
			(0, x.jsx)(at, { className: "size-3.5 text-primary" }),
			" ",
			M3[e]
		]
	});
	if (e === "failed") return (0, x.jsxs)("span", {
		className: H(n, "bg-destructive/10 text-destructive", t),
		children: [
			(0, x.jsx)($t, { className: "size-3.5" }),
			" ",
			M3[e]
		]
	});
	if (e === "done") return (0, x.jsxs)("span", {
		className: H(n, "bg-muted font-medium text-muted-foreground", t),
		children: [
			(0, x.jsx)(Le, { className: "size-3.5" }),
			" ",
			M3[e]
		]
	});
	let r = e === "paused" ? Ze : qe;
	return (0, x.jsxs)("span", {
		className: H(n, "font-medium text-muted-foreground", t),
		children: [
			(0, x.jsx)(r, { className: "size-3.5" }),
			" ",
			M3[e]
		]
	});
}
// src/views/setup.tsx
function P3({ id: e, label: t, hint: n, children: r }) {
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
var F3 = "h-10 rounded-xl bg-background font-mono text-sm";
function I3(e) {
	let [t, n] = (0, v.useState)(e);
	return (0, v.useEffect)(() => {
		if (n(e), !e) return;
		let t = !0, r = 0, i = () => F(e.id).then((e) => {
			t && (n(e), ie(e) ? z("evaluation.job.end", {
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
function L3() {
	let e = W(), t = e.route, n = e.idx.catalog.skills.map((e) => e.name), [r, i] = (0, v.useState)({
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
	})), o = (0, v.useMemo)(() => U.evalCommand(r, (e.bundle.commands || {}).evaluate), [r, e.bundle]), s = U.setupWarnings(r, n), [c, l] = (0, v.useState)(null), [u, d] = (0, v.useState)(""), f = I3(c), p = e.bundle.signin === !0 && !r.candidate, m = async () => {
		d("");
		let e = Number.parseInt(r.k, 10), t = U.judgeOf(r);
		z("evaluation.start", {
			skill: r.skill || null,
			k: e,
			placebo: !r.noPlacebo
		});
		try {
			l(await P({
				spec: r.spec,
				skill: r.skill || void 0,
				k: Number.isFinite(e) ? e : void 0,
				judge_model: t && t !== U.JUDGE_PLACEHOLDER ? t : void 0,
				arms: r.noPlacebo ? ["with", "without"] : [
					"with",
					"without",
					"placebo"
				]
			}));
		} catch (e) {
			let t = e;
			d(t.message), t.job && l(t.job), z("evaluation.start.refused", { status: t.status ?? null });
		}
	}, h = (e, t, n, i) => (0, x.jsxs)("label", {
		className: H("flex cursor-pointer gap-3 rounded-2xl p-4 ring-1 ring-border transition-colors hover:bg-muted/50", r.candidate === e && "bg-primary/5 ring-2 ring-primary"),
		children: [(0, x.jsx)("input", {
			type: "radio",
			id: i,
			name: "question",
			className: "mt-1 accent-primary",
			checked: r.candidate === e,
			onChange: () => {
				z("evaluation.question", { candidate: e }), a("candidate", e);
			}
		}), (0, x.jsxs)("span", { children: [(0, x.jsx)("span", {
			className: "block font-semibold",
			children: t
		}), (0, x.jsx)("span", {
			className: "block text-sm text-muted-foreground",
			children: n
		})] })]
	});
	return (0, x.jsxs)(P6, {
		title: "New evaluation",
		crumbs: ["evals", "new"],
		lede: "Pick the question and the few settings; the command beside it runs the test. A with/without test can also start here, on this machine.",
		children: [t.skill && (0, x.jsx)("p", {
			className: "-mt-2",
			children: (0, x.jsxs)(G, {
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
			children: [(0, x.jsx)(wo, {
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
						(0, x.jsx)(P3, {
							id: "s-spec",
							label: "Spec",
							hint: "the caliper spec file (YAML) whose tasks to run",
							children: (0, x.jsx)(od, {
								id: "s-spec",
								className: F3,
								value: r.spec,
								autoComplete: "off",
								spellCheck: !1,
								onChange: (e) => a("spec", e.target.value.trim())
							})
						}),
						(0, x.jsxs)(P3, {
							id: "s-skill",
							label: "Skill",
							hint: `${U.countOf(n.length, "skill")} in the catalog; only needed when the spec declares more than one`,
							children: [(0, x.jsx)(od, {
								id: "s-skill",
								className: F3,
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
							children: [(0, x.jsx)(P3, {
								id: "s-k",
								label: "Repeats k",
								hint: "3 or more for a reportable result",
								children: (0, x.jsx)(od, {
									id: "s-k",
									className: F3,
									inputMode: "numeric",
									value: r.k,
									onChange: (e) => a("k", e.target.value.trim())
								})
							}), (0, x.jsx)(P3, {
								id: "s-judge-pick",
								label: "Judge model",
								hint: "best a model other than the agent's; the calibrated one is the evaluator's default",
								children: (0, x.jsx)("select", {
									id: "s-judge-pick",
									value: r.judgePick,
									onChange: (e) => {
										z("evaluation.judge", { pick: e.target.value }), a("judgePick", e.target.value);
									},
									className: "h-10 w-full rounded-xl border bg-background px-3 text-sm",
									children: U.JUDGE_CHOICES.map(([e, t]) => (0, x.jsx)("option", {
										value: e,
										children: t
									}, e))
								})
							})]
						}),
						r.judgePick === "other" && (0, x.jsx)(P3, {
							id: "s-judge",
							label: "Judge model id",
							children: (0, x.jsx)(od, {
								id: "s-judge",
								className: F3,
								value: r.judge,
								placeholder: "passed to claude --model",
								autoComplete: "off",
								spellCheck: !1,
								onChange: (e) => a("judge", e.target.value.trim())
							})
						}),
						(0, x.jsx)(P3, {
							id: "s-container",
							label: "Container image",
							hint: "keeps your home folder out of the agent's reach",
							children: (0, x.jsx)(od, {
								id: "s-container",
								className: F3,
								value: r.container,
								autoComplete: "off",
								spellCheck: !1,
								onChange: (e) => a("container", e.target.value.trim())
							})
						}),
						r.candidate ? (0, x.jsxs)("div", {
							className: "grid gap-5 sm:grid-cols-2",
							children: [(0, x.jsx)(P3, {
								id: "s-candidate",
								label: "Candidate SKILL.md",
								hint: "the new version, beside its own folder",
								children: (0, x.jsx)(od, {
									id: "s-candidate",
									className: F3,
									value: r.candidateMd,
									onChange: (e) => a("candidateMd", e.target.value.trim())
								})
							}), (0, x.jsx)(P3, {
								id: "s-heldout",
								label: "Held-out spec",
								hint: "needed after 3 tries on one spec",
								children: (0, x.jsx)(od, {
									id: "s-heldout",
									className: F3,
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
											z("evaluation.placebo", { on: e.target.checked }), a("noPlacebo", !e.target.checked);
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
					(0, x.jsxs)(wo, {
						title: "Run it",
						id: "cmd",
						eyebrow: "in your terminal, or here",
						children: [
							(0, x.jsx)(Co, {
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
										children: [(0, x.jsx)(N3, { state: f.state === "done" ? "done" : f.state === "failed" ? "failed" : f.state === "queued" ? "queued" : "running" }), (0, x.jsxs)("span", {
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
											z("page.reload", { after: "evaluation" }), window.location.reload();
										},
										children: "Read the new result"
									})
								]
							})
						]
					}),
					(0, x.jsx)(wo, {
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
					!p && e.bundle.signin !== !0 && (0, x.jsx)(K, { children: "Start a test from the page only where skill-hall ui serves it; a published copy shows the command." })
				]
			})]
		})]
	});
}
// src/views/trends.tsx
function R3({ current: e }) {
	return (0, x.jsx)(ko, {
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
function z3() {
	let e = W(), t = e.bundle.measures, [n, r] = (0, v.useState)("all");
	if (!t) return (0, x.jsxs)(P6, {
		title: "Scorecard",
		crumbs: ["skill-hall", "scorecard"],
		children: [(0, x.jsx)(R3, { current: "scorecard" }), (0, x.jsx)(K, { children: Do })]
	});
	let i = [...e.idx.skills.values()].map((e) => ({
		...U.own(t.skills, e.name) || {},
		name: e.name
	})), a = !(t.sources && t.sources.usage_events === 0), o = U.scorecardRows(i, "hurts").length, s = U.scorecardRows(i, n).map((e, t) => ({
		id: e.name,
		name: e.name,
		rank: t,
		runs: e.runs || 0,
		cost: typeof e.cost_usd == "number" ? e.cost_usd : -1,
		version: X4(e.new_version),
		r: e
	}));
	return (0, x.jsxs)(P6, {
		title: "Scorecard",
		crumbs: ["skill-hall", "scorecard"],
		actions: (0, x.jsx)(z6, {}),
		lede: (0, x.jsxs)(x.Fragment, { children: [
			"Use and cost over the last ",
			t.days,
			" days and the latest test results for ",
			U.countOf(i.length, "skill"),
			". A skill that makes answers worse comes first; a value nobody measured shows as -, never as zero. Made ",
			(0, x.jsx)(vo, { iso: t.generated_at }),
			"."
		] }),
		children: [
			(0, x.jsx)(R3, { current: "scorecard" }),
			(0, x.jsx)(Oo, {
				name: "scorecard.filter",
				label: "Show",
				value: n,
				onChange: r,
				options: U.SCORE_FILTERS.map(([e, t]) => [e, e === "hurts" ? (0, x.jsxs)(x.Fragment, { children: [
					t,
					" ",
					(0, x.jsx)("span", {
						className: H("font-mono text-[11px]", o && "text-hurts"),
						children: o
					})
				] }) : t])
			}),
			i.length === 0 ? (0, x.jsx)(K, { children: (0, x.jsxs)("span", {
				"data-state": "no-skills",
				children: [
					"No skills in the catalog yet, so nothing to score. ",
					(0, x.jsx)(G, {
						to: { view: "sources" },
						children: "Add your skills folder"
					}),
					"."
				]
			}) }) : s.length === 0 ? (0, x.jsx)(K, { children: (0, x.jsx)("span", {
				"data-state": "filtered-empty",
				children: n === "hurts" ? "No skill hurts in its latest with/without test." : "Every skill has a with/without test."
			}) }) : (0, x.jsx)(N4, {
				name: "scorecard",
				rows: s,
				columns: [
					{
						key: "name",
						label: "Skill",
						sort: !0,
						render: (e) => (0, x.jsx)("span", {
							className: "block min-w-0 max-w-[16rem] whitespace-normal break-words",
							children: (0, x.jsx)(G, {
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
							children: [(0, x.jsx)(po, {
								kind: e.r.help.kind,
								word: e.r.help.word
							}), e.r.with_without && (0, x.jsx)("span", {
								className: "hidden font-mono text-[11px] text-muted-foreground lg:inline",
								children: U.helpNumbers(e.r.with_without)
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
						render: (e) => U.moneyText(e.r.cost_usd)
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
var B3 = {
	helps: "bg-helps",
	none: "bg-muted-foreground/45",
	hurts: "bg-hurts",
	noverdict: "bg-caution/70",
	untested: "bg-muted-foreground/15"
};
function V3({ items: e }) {
	return (0, x.jsx)("ul", {
		className: "flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground",
		children: e.map(([e, t]) => (0, x.jsxs)("li", {
			className: "inline-flex items-center gap-1.5",
			children: [(0, x.jsx)("span", {
				"aria-hidden": !0,
				className: H("size-2.5 rounded-sm", e)
			}), t]
		}, t))
	});
}
function H3({ head: e, rows: t }) {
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
					className: H("border-b py-1.5 font-medium text-muted-foreground", t ? "text-right" : "text-left"),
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
function U3({ label: e, weeks: t, partial: n, parts: r, short: i }) {
	let a = Math.max(1, ...t.map((e) => r.reduce((t, [n]) => t + (e[n] || 0), 0)));
	return (0, x.jsx)("div", {
		role: "img",
		"aria-label": e,
		className: "flex h-44 items-end gap-1 sm:gap-1.5",
		children: t.map((e) => (0, x.jsxs)("div", {
			className: "flex h-full min-w-0 flex-1 flex-col items-stretch justify-end",
			children: [(0, x.jsx)("div", {
				className: H("flex flex-1 flex-col justify-end overflow-hidden rounded-t-md", e.week === n && "opacity-60"),
				children: [...r].reverse().map(([t, n]) => e[t] ? (0, x.jsx)("span", {
					className: n,
					style: { height: `${e[t] / a * 100}%` }
				}, t) : null)
			}), (0, x.jsx)("span", {
				"aria-hidden": !0,
				className: "mt-1 truncate text-center font-mono text-[9px] text-muted-foreground",
				children: U.weekLabel(e.week, i ? "" : n).replace("W", "")
			})]
		}, e.week))
	});
}
function W3({ t: e, names: t, n }) {
	let r = W(), { rows: i, totals: a } = U.runsByVerdict(e, r.bundle.measures, t, n), o = U.runsBefore(e, t, n), s = a.helps + a.none + a.hurts + a.noverdict, c = a.total ? a.untested / a.total : 0, l = a.hurts ? `${U.countOf(a.hurts, "run")} in ${U.countOf(n, "week")} ${a.hurts === 1 ? "was" : "were"} of a skill that makes answers worse` : a.untested === 0 ? `Every skill run in ${U.countOf(n, "week")} was of a tested skill` : `${Math.round(c * 10)} in 10 skill runs are of skills nobody has tested`, u = o ? Math.round((a.total - o) / o * 100) : null;
	return (0, x.jsxs)("section", {
		className: "space-y-4",
		"data-chart": "runs",
		children: [(0, x.jsx)(t4, { stats: [
			{
				label: `Runs, ${U.countOf(n, "week")}`,
				value: a.total.toLocaleString("en-US"),
				delta: u ?? void 0,
				detail: u === null ? "nothing to compare with" : `${u >= 0 ? "+" : ""}${u}% against the ${U.countOf(n, "week")} before`,
				trend: i.map((e) => e.total)
			},
			{
				label: "Runs of tested skills",
				value: U.pctText(a.total ? s / a.total : null),
				detail: `${U.countOf(s, "run")} of ${a.total}`
			},
			{
				label: "Runs of a skill that hurts",
				value: (0, x.jsx)("span", {
					className: H(a.hurts && "text-hurts"),
					children: a.hurts
				}),
				detail: a.hurts ? "see the win rates below" : "none"
			}
		] }), (0, x.jsxs)(wo, {
			eyebrow: "Runs per week, by what we know about the skill",
			title: l,
			id: "t-runs",
			tone: a.hurts ? "hurts" : void 0,
			children: [
				(0, x.jsx)(V3, { items: U.TREND_KINDS.map(([e, t]) => [B3[e], t]) }),
				(0, x.jsx)("div", {
					className: "mt-4",
					children: (0, x.jsx)(U3, {
						label: `Skill runs per week for ${U.countOf(n, "week")}: ${a.helps} help, ${a.none} no detectable effect, ${a.hurts} hurt, ${a.noverdict} no verdict, ${a.untested} not tested`,
						weeks: i,
						partial: e.partial,
						parts: U.TREND_KINDS.map(([e]) => [e, B3[e]])
					})
				}),
				(0, x.jsxs)(K, {
					className: "mt-3",
					children: [
						"Each skill is counted under its latest with/without verdict, for every week. ",
						U.weekLabel(e.partial, e.partial),
						": this week is still under way."
					]
				}),
				(0, x.jsx)(H3, {
					head: [
						"Week",
						...U.TREND_KINDS.map(([, e]) => e),
						"All"
					],
					rows: i.map((t) => [
						U.weekLabel(t.week, e.partial),
						...U.TREND_KINDS.map(([e]) => String(t[e])),
						String(t.total)
					])
				})
			]
		})]
	});
}
function G3({ names: e }) {
	let t = W().bundle.measures, n = [...e].map((e) => ({
		name: e,
		ww: (U.own(t.skills, e) || {}).with_without
	})).filter((e) => e.ww).map((e) => ({
		...e,
		help: U.helpState(e.ww)
	})).sort((e, t) => Number(t.help.kind === "hurts") - Number(e.help.kind === "hurts") || (typeof t.ww.win_rate == "number" ? t.ww.win_rate : -1) - (typeof e.ww.win_rate == "number" ? e.ww.win_rate : -1) || e.name.localeCompare(t.name));
	if (n.length === 0) return (0, x.jsx)(wo, {
		eyebrow: "Latest with/without result",
		title: "No skill has been evaluated yet",
		id: "t-win",
		children: (0, x.jsxs)(K, { children: ["A with/without test runs prompts with the skill, without it and with a placebo, judged blind. ", (0, x.jsx)(G, {
			to: { view: "setup" },
			children: "Set up an evaluation"
		})] })
	});
	let r = n.filter((e) => e.help.kind === "helps").length, i = n.filter((e) => e.help.kind === "hurts").length, a = (e, t, n) => e === 1 ? `one ${t}` : `${e === 0 ? "none" : e} ${n}`, o = r || i ? `${a(r, "skill clearly helps", "skills clearly help")}; ${a(i, "clearly hurts", "clearly hurt")}` : "No evaluated skill has a clear effect yet";
	return (0, x.jsxs)(wo, {
		eyebrow: "Latest with/without result: blind win rate and its 95% interval",
		title: o[0].toUpperCase() + o.slice(1),
		id: "t-win",
		children: [(0, x.jsx)("ul", {
			className: "divide-y",
			"data-chart": "win-rate",
			children: n.map((e) => (0, x.jsxs)("li", {
				className: H("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 py-2.5 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto]", e.help.kind === "hurts" && "text-hurts"),
				children: [
					(0, x.jsx)(G, {
						to: {
							view: "skill",
							name: e.name,
							tab: "evals"
						},
						className: "truncate font-medium hover:underline",
						children: e.name
					}),
					(0, x.jsx)(So, {
						interval: e.ww.interval,
						rate: e.ww.win_rate,
						kind: U.verdictKind(e.ww.verdict),
						className: "col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto"
					}),
					(0, x.jsx)(po, {
						kind: e.help.kind,
						word: e.help.word
					})
				]
			}, e.name))
		}), (0, x.jsx)(K, {
			className: "mt-3",
			children: "Each track runs from 0 to 100%: the bar is the 95% interval, the dot the win rate, the dashed line 50%."
		})]
	});
}
var K3 = [
	"bg-muted",
	"bg-heat-1",
	"bg-heat-2",
	"bg-heat-3",
	"bg-heat-4",
	"bg-heat-5"
];
function q3({ t: e, rows: t, n }) {
	let r = t.filter((e) => e.total > 0).slice(0, 12), i = e.weeks.slice(-n);
	return (0, x.jsx)(wo, {
		eyebrow: "Runs per week, per skill: a stronger blue is more",
		title: "Who keeps coming back",
		id: "t-heat",
		children: r.length === 0 ? (0, x.jsxs)(K, { children: [
			"No catalogued skill ran in the last ",
			U.countOf(n, "week"),
			"."
		] }) : (0, x.jsxs)(x.Fragment, { children: [
			(0, x.jsx)("div", {
				className: "overflow-x-auto",
				"data-chart": "heat",
				role: "region",
				tabIndex: 0,
				"aria-label": "Runs per week, per skill (scrolls sideways)",
				children: (0, x.jsxs)("div", {
					role: "img",
					"aria-label": `Runs per week for the ${U.countOf(r.length, "skill")} used most: ${r.map((e) => `${e.name} ${e.total}`).join(", ")}`,
					className: "grid min-w-[32rem] gap-1",
					style: { gridTemplateColumns: `minmax(7rem,11rem) repeat(${i.length}, minmax(0,1fr))` },
					children: [
						(0, x.jsx)("span", {}),
						i.map((e, t) => (0, x.jsx)("span", {
							"aria-hidden": !0,
							className: "text-center font-mono text-[9px] text-muted-foreground",
							children: n > 12 && t % 2 ? "" : U.weekLabel(e.week, "").replace("W", "")
						}, e.week)),
						r.map((t) => [(0, x.jsx)("span", {
							className: "truncate pr-2 text-xs",
							children: t.name
						}, `${t.name}-n`), ...t.runs.map((n, r) => (0, x.jsx)("span", {
							title: `${t.name}, ${U.weekLabel(i[r].week, e.partial)}: ${U.countOf(n, "run")}`,
							className: H("h-5 rounded-sm", K3[U.heatLevel(n)])
						}, `${t.name}-${r}`))])
					]
				})
			}),
			(0, x.jsx)(V3, { items: U.HEAT_STEPS.map(([, e], t) => [K3[t], e]) }),
			(0, x.jsx)(H3, {
				head: [
					"Skill",
					...i.map((t) => U.weekLabel(t.week, e.partial)),
					"All"
				],
				rows: r.map((e) => [
					e.name,
					...e.runs.map(String),
					String(e.total)
				])
			})
		] })
	});
}
function J3({ rows: e }) {
	let t = W(), { rising: n, fading: r } = U.risingFading(e), i = (e) => e.before === 0 ? `new: ${U.countOf(e.recent, "run")}` : e.recent === 0 ? `stopped: ${e.before} → 0` : `${U.changePct(e) > 0 ? "+" : ""}${U.changePct(e)}% (${e.before} → ${e.recent})`, a = (e, n) => (0, x.jsx)("ul", {
		className: "divide-y",
		children: e.map((e) => {
			let r = U.own(t.bundle.measures.skills, e.name), a = U.helpState(r ? r.with_without : null);
			return (0, x.jsxs)("li", {
				className: "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 sm:grid-cols-[minmax(0,1fr)_7rem_8rem_auto]",
				children: [
					(0, x.jsx)(G, {
						to: {
							view: "skill",
							name: e.name
						},
						className: "truncate font-medium hover:underline",
						children: e.name
					}),
					(0, x.jsx)($2, {
						data: e.runs.slice(-8),
						className: "hidden h-6 w-full sm:block"
					}),
					(0, x.jsx)("span", {
						className: H("hidden font-mono text-xs sm:block", n ? "text-helps" : "text-muted-foreground"),
						children: i(e)
					}),
					(0, x.jsx)(po, {
						kind: a.kind,
						word: a.word
					})
				]
			}, e.name);
		})
	});
	return (0, x.jsx)(wo, {
		eyebrow: "Runs in the last 4 weeks against the 4 before",
		title: "Rising and fading",
		id: "t-rise",
		children: n.length === 0 && r.length === 0 ? (0, x.jsx)(K, { children: "No skill's use changed between the two spans, or there is too little to compare." }) : (0, x.jsxs)("div", {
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
function Y3({ t: e, names: t, n, picked: r }) {
	let i = e.ends, a = i.ended.slice(-n).reduce((e, t) => e + t, 0);
	if (!a) return (0, x.jsxs)(wo, {
		eyebrow: "How runs ended",
		title: "No run has an end recorded yet",
		id: "t-ends",
		children: [(0, x.jsx)("p", {
			className: "mb-3 text-sm",
			children: "Run time and failed tool calls come from the end hooks. Print the hooks block again and add the Stop, StopFailure, Interrupt, PostToolUseFailure and SessionEnd entries:"
		}), (0, x.jsx)(Co, {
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
	return (0, x.jsxs)(wo, {
		eyebrow: `How runs ended: wall time and failed tool calls${r ? ". This card counts every model." : ""}`,
		id: "t-ends",
		title: l ? `${U.countOf(s, "run")} of ${a} hit a failed tool call; ${l.name} the most often` : `No run hit a failed tool call in ${U.countOf(n, "week")}`,
		children: [
			(0, x.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-2",
				"data-chart": "ends",
				children: [(0, x.jsxs)("div", { children: [
					(0, x.jsx)("h3", {
						className: "sh-mono-label mb-2",
						children: "Median run time per week"
					}),
					(0, x.jsx)(U3, {
						short: !0,
						label: `Median run time per week: ${o.map((t) => `${U.weekLabel(t.week, e.partial)} ${U.durationText(t.median || null)}`).join(", ")}`,
						weeks: o,
						partial: e.partial,
						parts: [["median", "bg-info/70"]]
					}),
					(0, x.jsxs)(K, {
						className: "mt-2 text-xs",
						children: [
							"Tallest: ",
							U.durationText(Math.max(...o.map((e) => e.median || 0)) || null),
							"."
						]
					})
				] }), (0, x.jsxs)("div", { children: [
					(0, x.jsx)("h3", {
						className: "sh-mono-label mb-2",
						children: "Ended runs, and those with a failed tool call"
					}),
					(0, x.jsx)(U3, {
						short: !0,
						label: `Ended runs per week, with a failed tool call: ${o.map((t) => `${U.weekLabel(t.week, e.partial)} ${t.failed} of ${t.ended}`).join(", ")}`,
						weeks: o,
						partial: e.partial,
						parts: [["ok", "bg-muted-foreground/30"], ["failed", "bg-hurts"]]
					}),
					(0, x.jsx)("div", {
						className: "mt-2",
						children: (0, x.jsx)(V3, { items: [["bg-muted-foreground/30", "no failed tool call"], ["bg-hurts", "a failed tool call"]] })
					})
				] })]
			}),
			c.length > 0 && (0, x.jsx)("ul", {
				className: "mt-5 divide-y",
				children: c.slice(0, 6).map((e) => (0, x.jsxs)("li", {
					className: "grid grid-cols-2 gap-2 py-2 text-sm sm:grid-cols-[minmax(0,1fr)_repeat(4,6.5rem)]",
					children: [
						(0, x.jsx)(G, {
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
							children: ["median ", U.durationText(e.median_ms)]
						}),
						(0, x.jsxs)("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: ["p90 ", U.durationText(e.p90_ms)]
						}),
						(0, x.jsxs)("span", {
							className: H("font-mono text-xs", e.runs_with_tool_failures ? "text-hurts" : "text-muted-foreground"),
							children: [e.runs_with_tool_failures, " failed"]
						})
					]
				}, e.name))
			}),
			(0, x.jsx)(K, {
				className: "mt-3",
				children: "Wall time counts people's waits too. A failed tool call is counted by tool name only; never its arguments or error text."
			}),
			(0, x.jsx)(H3, {
				head: [
					"Week",
					"Ended",
					"Median time",
					"With a failed tool",
					"Interrupted",
					"API error"
				],
				rows: o.map((t) => [
					U.weekLabel(t.week, e.partial),
					String(t.ended),
					U.durationText(t.median || null),
					String(t.failed),
					String(t.interrupted),
					String(t.apiError)
				])
			})
		]
	});
}
function X3() {
	let e = W(), t = e.bundle.measures;
	if (!t || !t.trends) return (0, x.jsxs)(P6, {
		title: "Trends",
		crumbs: ["skill-hall", "trends"],
		children: [(0, x.jsx)(R3, { current: "trends" }), (0, x.jsx)(K, { children: Do })]
	});
	let n = t.trends, r = Math.min(e.route.weeks || U.TREND_DEFAULT, n.weeks.length), i = e.route.model && U.trendsForModel(n, e.route.model) ? e.route.model : null, a = i ? U.trendsForModel(n, i) : n, o = U.trendNames(e.idx, e.tool), s = U.skillTrendRows(a, o, r), c = (n.models || {}).by_model || {}, l = U.modelGaps(n), u = Object.values(a.runs || {}).some((e) => e.some((e) => e > 0)), d = l.known === 0 ? "No run has a model yet: only Claude Code reports the model, in the cost events skill-hall usage collect receives." : l.unknown > 0 ? `${U.countOf(l.unknown, "run")} of ${l.known + l.unknown} have no model and count only under All models: ${l.tools.map(([t, n]) => `${t === "claude-code" ? "Claude Code without skill-hall usage collect" : U.toolName(e.idx, t)} ${n}`).join(", ")}. Only Claude Code reports the model, in the cost events skill-hall usage collect receives.` : "Every run has a model, taken from the API request in its session nearest its start.";
	return (0, x.jsxs)(P6, {
		title: "Trends",
		crumbs: ["skill-hall", "trends"],
		actions: (0, x.jsx)(z6, {}),
		lede: (0, x.jsxs)(x.Fragment, { children: [
			"Usage from the agent tool's hook, run time and failures from its end hooks, verdicts from with/without tests. Made ",
			(0, x.jsx)(vo, { iso: t.generated_at }),
			"."
		] }),
		children: [
			(0, x.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [(0, x.jsx)(R3, { current: "trends" }), (0, x.jsx)(ko, {
					label: "Time range",
					value: String(r),
					options: U.TREND_RANGES.map(([t, n]) => [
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
					(0, x.jsx)(ko, {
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
					(0, x.jsx)(K, {
						className: "text-xs",
						children: (0, x.jsx)("span", {
							"data-note": "model",
							children: d
						})
					}),
					e.route.model && !i && (0, x.jsx)(K, {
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
				(0, x.jsx)(W3, {
					t: a,
					names: o,
					n: r
				}),
				(0, x.jsxs)("div", {
					className: "grid gap-6 xl:grid-cols-2",
					children: [(0, x.jsx)(G3, { names: o }), (0, x.jsx)(J3, { rows: s })]
				}),
				(0, x.jsx)(q3, {
					t: a,
					rows: s,
					n: r
				}),
				(0, x.jsx)(Y3, {
					t: n,
					names: o,
					n: r,
					picked: i
				})
			] }) : (0, x.jsxs)(x.Fragment, { children: [(0, x.jsx)(wo, {
				title: "No skill runs recorded yet",
				id: "no-runs",
				children: (0, x.jsxs)("div", {
					"data-state": "no-runs",
					className: "space-y-3 text-sm",
					children: [
						(0, x.jsxs)("p", { children: [
							"Trends draws only what skill-hall records on this machine. No run has been recorded in the last ",
							U.countOf(n.weeks.length, "week"),
							"."
						] }),
						(0, x.jsx)("p", { children: "Print the hooks block, add it to Claude Code's settings, then use a skill:" }),
						(0, x.jsx)(Co, {
							text: "skill-hall usage install claude-code",
							label: "The command that prints the hooks",
							name: "install-hooks"
						})
					]
				})
			}), (0, x.jsx)(G3, { names: o })] })
		]
	});
}
// node_modules/@base-ui/react/alert-dialog/root/AlertDialogRoot.mjs
function Z3(e) {
	return ch("alert-dialog", e);
}
// src/components/ui/alert-dialog.tsx
function Q3({ ...e }) {
	return (0, x.jsx)(Z3, {
		"data-slot": "alert-dialog",
		...e
	});
}
function $3({ ...e }) {
	return (0, x.jsx)(Gm, {
		"data-slot": "alert-dialog-portal",
		...e
	});
}
function e6({ className: e, ...t }) {
	return (0, x.jsx)(ld, {
		"data-slot": "alert-dialog-overlay",
		className: H("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 isolate z-50", e),
		...t
	});
}
function t6({ className: e, size: t = "default", ...n }) {
	return (0, x.jsxs)($3, { children: [(0, x.jsx)(e6, {}), (0, x.jsx)(Hm, {
		"data-slot": "alert-dialog-content",
		"data-size": t,
		className: H("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 bg-popover text-popover-foreground ring-foreground/10 gap-4 rounded-xl p-4 ring-1 duration-100 data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-sm group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 outline-none", e),
		...n
	})] });
}
function n6({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "alert-dialog-header",
		className: H("grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-4 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]", e),
		...t
	});
}
function r6({ className: e, ...t }) {
	return (0, x.jsx)("div", {
		"data-slot": "alert-dialog-footer",
		className: H("bg-muted/50 -mx-4 -mb-4 rounded-b-xl border-t p-4 flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end", e),
		...t
	});
}
function i6({ className: e, ...t }) {
	return (0, x.jsx)(uh, {
		"data-slot": "alert-dialog-title",
		className: H("text-base font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2 ", e),
		...t
	});
}
function a6({ className: e, ...t }) {
	return (0, x.jsx)(dd, {
		"data-slot": "alert-dialog-description",
		className: H("text-muted-foreground *:[a]:hover:text-foreground text-sm text-balance md:text-pretty *:[a]:underline *:[a]:underline-offset-3", e),
		...t
	});
}
// src/components/workbench/confirm.tsx
function o6() {
	let [e, t] = (0, v.useState)(null), n = (0, v.useRef)(() => void 0), r = (0, v.useCallback)((e) => new Promise((r) => {
		n.current = r, t(e);
	}), []), i = (r) => {
		e && z(`confirm.${e.name}`, { yes: r }), t(null), n.current(r);
	};
	return [(0, x.jsx)(Q3, {
		open: e !== null,
		onOpenChange: (t) => {
			!t && e && i(!1);
		},
		children: (0, x.jsxs)(t6, { children: [(0, x.jsxs)(n6, { children: [(0, x.jsx)(i6, { children: e?.title }), e?.body && (0, x.jsx)(a6, { children: e.body })] }), (0, x.jsxs)(r6, { children: [(0, x.jsx)(cc, {
			variant: "outline",
			onClick: () => i(!1),
			children: e?.no ?? "Cancel"
		}), (0, x.jsx)(cc, {
			variant: e?.danger ? "destructive" : "default",
			onClick: () => i(!0),
			children: e?.yes ?? "Continue"
		})] })] })
	}), r];
}
// src/views/improve.tsx
var s6 = {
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
function c6(e) {
	return e.startsWith("~/") ? `~/${U.shellWord(e.slice(2))}` : U.shellWord(e);
}
function l6(e) {
	let t = [
		"skill-hall",
		"improve",
		"propose",
		"SKILL_DIR",
		"--proposer",
		e.name
	];
	return e.name === "file" && t.push("--candidate", "PATH"), e.name === "command" && t.push("--command", "'PROGRAM ARGS'"), t.map((e, t) => t < 3 || e.startsWith("'") || e === e.toUpperCase() ? e : U.shellWord(e)).join(" ");
}
async function u6(e) {
	for (let t = 0; e && Number.isInteger(e.id) && t < 240; t += 1) {
		let t = await F(e.id).catch(() => null);
		if (!t || ie(t)) break;
		await new Promise((e) => {
			setTimeout(() => e(null), 500);
		});
	}
}
function d6({ imp: e, p: t }) {
	let n = W(), [r, i, a] = s6[t.status] || s6["not-evaluated"], o = `${e.state || "~/.local/state/skill-hall"}/improve/${t.id}/candidate/${t.skill}/SKILL.md`, s = c6(o.replace(/\/SKILL\.md$/, "")), c = t.targets || [], [l, u] = o6(), [d, f] = (0, v.useState)(""), [p, m] = (0, v.useState)(!1), h = Array.isArray((n.bundle.commands || {}).evaluate) && n.bundle.commands.evaluate.length ? n.bundle.commands.evaluate : ["skill-hall", "COMMAND"], g = async () => {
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
				z("improve.applied", { proposal: t.id }), f(`Applied to ${e.folder}${e.note ? ` (${e.note})` : ""}; reading the skills again...`), await u6(e.job), window.location.reload();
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
					(0, x.jsx)(G, {
						to: {
							view: "skill",
							name: t.skill
						},
						className: "font-semibold hover:underline",
						children: t.skill
					}),
					(0, x.jsx)(po, {
						kind: i,
						word: r
					}),
					(0, x.jsxs)("span", {
						className: "font-mono text-[11px] text-muted-foreground",
						children: [
							"by ",
							t.proposer.name || "an unknown proposer",
							t.generated_at ? (0, x.jsxs)(x.Fragment, { children: [", ", (0, x.jsx)(vo, { iso: t.generated_at })] }) : null
						]
					}),
					t.claimed && (0, x.jsx)(_o, { children: "proposer claimed a result (not a verdict)" })
				]
			}),
			(0, x.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					a,
					" ",
					t.judged && (0, x.jsx)(G, {
						to: {
							view: "result",
							name: t.skill,
							id: t.judged.id
						},
						children: "See the result"
					})
				]
			}),
			t.status === "not-evaluated" && (0, x.jsx)(Co, {
				name: "evaluate-candidate",
				label: `Evaluate ${t.skill}`,
				text: [
					...h,
					"SPEC",
					"--skill",
					U.shellWord(t.skill),
					"--candidate",
					c6(o)
				].join(" ")
			}),
			t.status === "accepted" && c.length === 0 && (0, x.jsx)(K, { children: (0, x.jsx)("span", {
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
				}), c.map((e) => (0, x.jsx)(Co, {
					name: "apply",
					label: `Apply ${t.skill}`,
					text: `skill-hall improve apply ${s} ${c6(e)}`
				}, e))]
			}),
			l
		]
	});
}
function f6() {
	let e = W(), t = e.bundle.improve;
	if (!t) return (0, x.jsxs)(P6, {
		title: "Improve",
		crumbs: ["skill-hall", "improve"],
		children: [(0, x.jsx)(h3, { current: "improve" }), (0, x.jsx)(K, { children: "This page was made without the proposals (a published site leaves them out). Run skill-hall ui on this machine to see it." })]
	});
	let n = t.proposals.filter((t) => {
		let n = e.idx.skills.get(t.skill);
		return !e.tool || !n || (n.agent_tools || []).includes(e.tool);
	}), r = t.proposals.filter((e) => e.status === "accepted").length;
	return (0, x.jsxs)(P6, {
		title: "Improve",
		crumbs: ["skill-hall", "improve"],
		actions: (0, x.jsx)(g3, { candidate: !0 }),
		lede: (0, x.jsxs)(x.Fragment, { children: [
			"Tools propose new versions of skills; only an evaluation accepts one. ",
			U.countOf(t.proposals_total, "proposal"),
			" kept, ",
			r,
			" accepted."
		] }),
		children: [(0, x.jsx)(h3, { current: "improve" }), (0, x.jsxs)("div", {
			className: "grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]",
			children: [(0, x.jsxs)(wo, {
				title: "Proposals",
				id: "i-proposals",
				children: [n.length ? (0, x.jsx)("ul", {
					className: "divide-y",
					children: n.map((e) => (0, x.jsx)(d6, {
						imp: t,
						p: e
					}, e.id))
				}) : (0, x.jsx)("div", {
					"data-state": "no-proposals",
					children: (0, x.jsx)(n4, {
						icon: (0, x.jsx)(tn, { className: "size-5" }),
						title: t.proposals.length ? "None for this agent tool" : "No proposal yet",
						body: t.proposals.length ? "No proposal is for a skill this agent tool loads." : "Run a proposer on a skill's folder; its candidate shows here with the gate's verdict."
					})
				}), t.proposals_total > t.proposals.length && (0, x.jsxs)(K, {
					className: "mt-3",
					children: [
						"The newest ",
						t.proposals.length,
						" of ",
						t.proposals_total,
						" are shown."
					]
				})]
			}), (0, x.jsxs)(wo, {
				title: "Proposers",
				id: "i-proposers",
				eyebrow: "each proposes; none decides",
				children: [
					(0, x.jsx)(K, { children: "Each gets a scratch copy of the skill folder without its evals, and nothing else of yours. What it hands back is checked and kept; its own verdict is recorded and decides nothing." }),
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
									children: [(0, x.jsx)("strong", { children: e.name }), (0, x.jsx)(_o, { children: e.builtin ? "built in" : "yours" })]
								}),
								(0, x.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: e.about
								}),
								(0, x.jsx)(Co, {
									name: "propose",
									label: `Propose with ${e.name}`,
									text: l6(e)
								})
							]
						}, e.name))
					}),
					(0, x.jsx)(K, {
						className: "mt-4 text-xs",
						children: "Add your own loop under proposers: in proposers.yaml beside the configuration file. It runs with SKILL_HALL_SKILL_DIR (the copy to edit) and SKILL_HALL_OUT (a folder for a new SKILL.md)."
					})
				]
			})]
		})]
	});
}
// src/views/settings.tsx
var p6 = {
	"claude-code": "Claude Code",
	codex: "Codex",
	pi: "Pi",
	zed: "Zed",
	opencode: "OpenCode",
	antigravity: "Antigravity",
	copilot: "GitHub Copilot"
}, m6 = {
	flat: "flat: <name>/SKILL.md",
	tiers: "tiers: <tier>/<name>/SKILL.md"
};
function h6({ summary: e, text: t }) {
	return (0, x.jsxs)("details", {
		className: "mt-2",
		children: [(0, x.jsx)("summary", {
			className: "cursor-pointer text-xs font-medium text-primary",
			onClick: () => z("settings.change.open", { summary: e }),
			children: e
		}), (0, x.jsx)("div", {
			className: "mt-2",
			children: (0, x.jsx)(Co, {
				text: t,
				label: e,
				name: "config-change"
			})
		})]
	});
}
function g6({ title: e, text: t, help: n }) {
	return (0, x.jsxs)("div", {
		className: "space-y-2 border-t pt-4",
		children: [
			(0, x.jsx)("h3", {
				className: "sh-mono-label",
				children: e
			}),
			n && (0, x.jsx)(K, {
				className: "text-xs",
				children: n
			}),
			(0, x.jsx)(Co, {
				text: t,
				label: e,
				name: "config"
			})
		]
	});
}
function _6({ children: e, data: t }) {
	return (0, x.jsx)("li", {
		className: "rounded-xl bg-muted/40 p-4",
		...Object.fromEntries(Object.entries(t || {}).map(([e, t]) => [`data-${e}`, t])),
		children: e
	});
}
function v6(e) {
	if (!e) return "not in a git repository";
	let t = e.dirty === !0 ? "uncommitted changes" : e.dirty === !1 ? "no uncommitted changes" : "status unknown";
	return e.head ? `commit ${e.head.slice(0, 12)}, ${t}` : `no commits, ${t}`;
}
function y6({ s: e }) {
	let t = W().idx.catalog.sources;
	return (0, x.jsxs)(x.Fragment, { children: [
		(0, x.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: [(0, x.jsx)(K, { children: "The skills folders you maintain, in order of precedence: where two hold a skill of the same name, the copy in the earlier one is the reference." }), (0, x.jsx)(m4, {})]
		}),
		e.sources.length === 0 ? (0, x.jsx)(K, { children: (0, x.jsx)("span", {
			"data-state": "no-sources",
			children: "The file lists no source; only the agent tools' folders are read."
		}) }) : (0, x.jsx)("ol", {
			"aria-label": "Sources",
			className: "space-y-2",
			children: e.sources.map((n, r) => {
				let i = t.find((e) => e.index === r + 1) || null;
				return (0, x.jsxs)(_6, {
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
								i && i.exists === !1 && (0, x.jsx)(_o, {
									className: "bg-hurts-bg text-hurts",
									children: "not found"
								})
							]
						}),
						(0, x.jsxs)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [
								"Layout ",
								m6[n.layout] || n.layout,
								i ? ` · ${U.countOf(i.skills || 0, "skill")} · ${v6(i.git)}` : ""
							]
						}),
						(0, x.jsx)(h6, {
							summary: `Remove source ${r + 1}: copy the change`,
							text: U.sourcesYaml(e.sources, r)
						})
					]
				}, r);
			})
		}),
		(0, x.jsx)(g6, {
			title: "In the file",
			text: U.sourcesYaml(e.sources)
		}),
		(0, x.jsx)(g6, {
			title: "Or add one in the file",
			text: U.sourcesYaml([...e.sources, {
				path: "~/your/skills",
				layout: "flat"
			}]),
			help: "Replace the last line with your folder; layout: tiers for <tier>/<name>/SKILL.md."
		})
	] });
}
function b6({ s: e }) {
	return (0, x.jsxs)(x.Fragment, { children: [
		(0, x.jsx)(K, { children: "Patterns left out of every copy's content hash, on top of git's own ignore rules. A pattern ending in / is a folder name at any depth." }),
		e.ignore.length === 0 ? (0, x.jsx)(K, { children: (0, x.jsx)("span", {
			"data-state": "no-ignore",
			children: "The file adds no pattern."
		}) }) : (0, x.jsx)("ul", {
			"aria-label": "Ignore patterns",
			className: "space-y-2",
			children: e.ignore.map((t, n) => (0, x.jsxs)(_6, { children: [(0, x.jsx)("code", {
				className: "sh-code",
				children: t
			}), (0, x.jsx)(h6, {
				summary: `Remove ${t}: copy the change`,
				text: U.ignoreYaml(e.ignore, n)
			})] }, t))
		}),
		(0, x.jsx)(g6, {
			title: "In the file",
			text: U.ignoreYaml(e.ignore)
		}),
		(0, x.jsx)(g6, {
			title: "Add a pattern",
			text: U.ignoreYaml([...e.ignore, "*.tmp"]),
			help: "Replace the last line with your pattern."
		})
	] });
}
function x6({ s: e }) {
	return (0, x.jsxs)(x.Fragment, { children: [
		(0, x.jsx)(K, { children: "Copies meant to differ from the reference, registered by location with the reason." }),
		e.known_forks.length === 0 ? (0, x.jsx)(K, { children: (0, x.jsx)("span", {
			"data-state": "no-forks",
			children: "The file registers no fork."
		}) }) : (0, x.jsx)("ul", {
			"aria-label": "Known forks",
			className: "space-y-2",
			children: e.known_forks.map((t, n) => (0, x.jsxs)(_6, { children: [
				(0, x.jsx)("code", {
					className: "sh-code",
					children: t.path
				}),
				(0, x.jsx)("p", {
					className: "mt-1 text-sm",
					children: t.reason
				}),
				(0, x.jsx)(h6, {
					summary: "Remove this fork: copy the change",
					text: U.forksYaml(e.known_forks, n)
				})
			] }, t.path))
		}),
		(0, x.jsx)(g6, {
			title: "In the file",
			text: U.forksYaml(e.known_forks)
		}),
		(0, x.jsx)(g6, {
			title: "Register a fork",
			text: U.forksYaml([...e.known_forks, {
				path: "~/path/to/the/copy",
				reason: "why it differs"
			}]),
			help: "Replace the last entry with the copy's folder and why it is meant to differ."
		})
	] });
}
function S6({ s: e }) {
	let t = W();
	return (0, x.jsxs)(x.Fragment, { children: [(0, x.jsx)(K, { children: "Each agent tool is read at its documented folders unless the file turns it off or replaces its folders." }), (0, x.jsx)("ul", {
		"aria-label": "Agent tools",
		className: "space-y-2",
		children: Object.keys(e.agents).map((n) => {
			let r = e.agents[n], i = t.idx.tools.get(n);
			return (0, x.jsxs)(_6, {
				data: { agent: n },
				children: [
					(0, x.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [(0, x.jsx)("strong", { children: i ? i.name : p6[n] || U.toolName(t.idx, n) }), (0, x.jsx)(_o, {
							className: r.enabled ? "bg-helps-bg text-helps" : "",
							children: r.enabled ? "on" : "off"
						})]
					}),
					(0, x.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: r.enabled ? Array.isArray(r.folders) ? `Folders from the file: ${r.folders.join(", ") || "none"}` : i ? `Documented folders: ${U.countOf(i.folders.length, "folder")}` : "Documented folders" : "Not read: the file turns it off."
					}),
					r.listed && (0, x.jsx)("pre", {
						tabIndex: 0,
						className: "sh-pre mt-2",
						"aria-label": `${n} in the file`,
						children: U.agentYaml(n, r)
					}),
					(0, x.jsx)(h6, {
						summary: `${r.enabled ? "Turn it off" : "Turn it on"}: copy the change`,
						text: U.agentYaml(n, {
							...r,
							enabled: !r.enabled
						})
					})
				]
			}, n);
		})
	})] });
}
function C6() {
	let [e, t] = (0, v.useState)(void 0), [n, r] = (0, v.useState)(""), [i, a] = o6(), o = (0, v.useCallback)(() => {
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
			await ne(e.name), z("machine.revoked", { name: e.name }), r(`Revoked ${e.name}.`), o();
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
			(0, x.jsx)(K, {
				className: "text-xs",
				children: "On a hub, each machine pushes its usage with a key of its own. Revoking a key is the one change this page makes here."
			}),
			e === void 0 ? (0, x.jsx)(K, { children: "Reading the machines..." }) : e === null ? (0, x.jsx)(K, { children: "The machines could not be read." }) : e.length === 0 ? (0, x.jsx)(K, { children: "No machine sends its usage here: this skill-hall ui is not a hub, or no machine has a key yet (skill-hall hub keys add NAME)." }) : (0, x.jsx)("ul", {
				className: "divide-y rounded-xl bg-muted/40",
				children: e.map((e) => (0, x.jsxs)("li", {
					"data-machine": e.name,
					className: "flex flex-wrap items-center gap-3 px-4 py-3",
					children: [
						(0, x.jsx)("strong", { children: e.name }),
						(0, x.jsxs)("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: [
								U.countOf(e.events || 0, "event"),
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
function w6({ s: e }) {
	let t = W(), n = e.ui || {}, r = n.password_set === !0 ? "on" : n.password_set === !1 ? "off" : "-";
	return (0, x.jsxs)(x.Fragment, { children: [
		(0, x.jsx)(K, { children: "Where skill-hall ui listens. Any address but 127.0.0.1 asks for the page password." }),
		(0, x.jsx)("div", {
			"data-access": "facts",
			children: (0, x.jsx)(To, { rows: [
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
		(0, x.jsx)(g6, {
			title: "In the file",
			text: U.uiYaml(n)
		}),
		(0, x.jsxs)("div", {
			className: "space-y-3 border-t pt-4",
			children: [(0, x.jsx)("h3", {
				className: "sh-mono-label",
				children: "Commands"
			}), [
				["Listen on every address", U.configCommand("ui.host", "0.0.0.0")],
				["Back to this machine only", U.configCommand("ui.host", null)],
				["Another port", U.configCommand("ui.port", n.port || 8765)],
				[r === "on" ? "Change or remove the page password" : "Choose a page password", r === "on" ? "skill-hall ui password set\nskill-hall ui password clear" : "skill-hall ui password set"]
			].map(([e, t]) => (0, x.jsxs)("div", {
				className: "space-y-1",
				children: [(0, x.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e
				}), (0, x.jsx)(Co, {
					text: t,
					label: e,
					name: "config-command"
				})]
			}, e))]
		}),
		t.bundle.signin === !0 && (0, x.jsx)(C6, {})
	] });
}
function T6({ s: e }) {
	let t = e.usage || {}, n = t.in_use || U.USAGE_WINDOWS[0];
	return (0, x.jsxs)(x.Fragment, { children: [
		(0, x.jsx)(K, { children: "How many days of use the Overview, each skill's measures and skill-hall scorecard count. A short window calls a skill you use once a season unused; a long one keeps counting a skill nobody runs any more." }),
		(0, x.jsx)("div", {
			"data-usage": "facts",
			children: (0, x.jsx)(To, { rows: [["Usage window", (0, x.jsxs)("span", {
				"data-window": String(n),
				children: [U.countOf(n, "day"), t.window_days ? " (from the file)" : " (the default)"]
			})]] })
		}),
		(0, x.jsx)("div", {
			role: "group",
			"aria-label": "Usage window",
			className: "inline-flex flex-wrap gap-1 rounded-full bg-muted p-1",
			children: U.USAGE_WINDOWS.map((e) => (0, x.jsxs)("span", {
				"aria-current": e === n ? "true" : void 0,
				className: H("rounded-full px-3 py-1 text-sm text-muted-foreground", e === n && "bg-card font-medium text-foreground shadow-sm"),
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
				U.USAGE_WINDOWS.filter((e) => e !== n).map((e) => (0, x.jsxs)("div", {
					className: "space-y-1",
					children: [(0, x.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [e, " days"]
					}), (0, x.jsx)(Co, {
						text: U.configCommand("usage.window_days", e),
						label: `${e} days`,
						name: "config-command"
					})]
				}, e)),
				t.window_days && (0, x.jsxs)("div", {
					className: "space-y-1",
					children: [(0, x.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Back to the default (30 days)"
					}), (0, x.jsx)(Co, {
						text: U.configCommand("usage.window_days", null),
						label: "Back to the default",
						name: "config-command"
					})]
				})
			]
		}),
		(0, x.jsx)(K, {
			className: "text-xs",
			children: (0, x.jsx)("span", {
				"data-state": "not-in-file",
				children: "The page picks a new window up when skill-hall ui starts again."
			})
		})
	] });
}
function E6() {
	let e = W(), t = e.bundle.settings;
	if (!t) return (0, x.jsx)(P6, {
		title: "Settings",
		crumbs: ["skill-hall", "settings"],
		children: (0, x.jsx)(K, { children: "This page was made without the configuration (a published site leaves it out). Run skill-hall ui on this machine to see it." })
	});
	let n = e.route.section, r = (U.SETTINGS_SECTIONS.find(([e]) => e === n) || U.SETTINGS_SECTIONS[0])[1], i = {
		sources: () => (0, x.jsx)(y6, { s: t }),
		ignore: () => (0, x.jsx)(b6, { s: t }),
		forks: () => (0, x.jsx)(x6, { s: t }),
		agents: () => (0, x.jsx)(S6, { s: t }),
		access: () => (0, x.jsx)(w6, { s: t }),
		other: () => (0, x.jsx)(T6, { s: t })
	};
	return (0, x.jsxs)(P6, {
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
				children: U.SETTINGS_SECTIONS.map(([e, t]) => (0, x.jsx)("a", {
					href: lo({
						view: "settings",
						section: e
					}),
					"aria-current": e === n ? "page" : void 0,
					onClick: () => z("settings.section", { key: e }),
					className: H("whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground", e === n && "bg-card text-foreground shadow-sm"),
					children: t
				}, e))
			}), (0, x.jsx)(wo, {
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
var D6 = {
	children: "in its own folders",
	grandchildren: "two levels down",
	nested: "at any depth"
};
function O6({ tool: e }) {
	let t = W().idx.catalog.findings.filter((t) => t.kind === "DUPLICATE" && t.agent_tool === e.id);
	return (0, x.jsx)(wo, {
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
						(0, x.jsx)(e4, { stat: {
							label: "Skills listed",
							value: (0, x.jsx)("span", {
								"data-count": "loads",
								children: e.loads
							})
						} }),
						(0, x.jsx)(e4, { stat: {
							label: "Listing text",
							value: (0, x.jsxs)("span", {
								className: "text-3xl",
								children: ["~", e.listing_tokens_estimate]
							}),
							detail: "tokens for names and descriptions"
						} }),
						(0, x.jsx)(e4, { stat: {
							label: "Duplicates",
							value: (0, x.jsx)("span", {
								"data-count": "tool-duplicates",
								className: H(t.length && "text-hurts"),
								children: t.length
							})
						} })
					]
				}),
				(0, x.jsx)(To, { rows: [["Two skills of one name", e.duplicate_rule]] }),
				t.length > 0 && (0, x.jsx)("ul", {
					className: "space-y-1.5",
					children: t.map((e) => (0, x.jsxs)("li", {
						className: "flex flex-wrap items-center gap-2 text-sm",
						children: [
							(0, x.jsx)(go, { kind: "DUPLICATE" }),
							(0, x.jsx)(G, {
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
								className: H("sh-code", !e.exists && "opacity-60"),
								children: e.path
							}),
							(0, x.jsx)(_o, { children: e.plugin ? `${J4[e.role] || e.role} ${e.plugin}` : J4[e.role] || e.role }),
							(0, x.jsx)(_o, { children: D6[e.depth] || e.depth }),
							(0, x.jsxs)(_o, { children: ["shown as ", e.prefix ? `${e.prefix}:name` : "name"] }),
							(0, x.jsx)(_o, {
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
function k6() {
	let e = W(), t = e.tool ? [e.idx.tools.get(e.tool)].filter(Boolean) : e.idx.catalog.agent_tools;
	return (0, x.jsx)(P6, {
		title: "Agent tools",
		crumbs: ["skill-hall", "agent tools"],
		actions: (0, x.jsx)(z6, {}),
		lede: "What each agent tool loads from the folders it reads on this machine, and what this version cannot read.",
		children: (0, x.jsx)("div", {
			"data-shown": e.tool || "all",
			className: "space-y-6",
			children: t.map((e) => (0, x.jsx)(O6, { tool: e }, e.id))
		})
	});
}
function A6() {
	let e = W(), t = e.tool ? U.toolName(e.idx, e.tool) : "", n = (t) => {
		let n = new Set();
		for (let r of e.idx.catalog.instances) r.sources.some((e) => e.source === t && e.in_layout) && U.loadedBy(r, e.tool) && n.add(r.name);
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
					}), !e.s.exists && (0, x.jsxs)(x.Fragment, { children: [(0, x.jsx)(go, { kind: "UNREADABLE" }), (0, x.jsx)("span", {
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
	return (0, x.jsxs)(P6, {
		title: "Sources",
		crumbs: ["skill-hall", "sources"],
		actions: (0, x.jsxs)(x.Fragment, { children: [(0, x.jsx)(m4, { variant: "outline" }), (0, x.jsx)(z6, {})] }),
		lede: r.length ? "The skills folders named in the configuration, in order of precedence: the first one holds the reference copy." : "The configuration names no source; only the agent tools' folders were read.",
		children: [
			(0, x.jsxs)(K, { children: [
				"Configuration: ",
				(0, x.jsx)("code", {
					className: "sh-code",
					children: e.idx.catalog.config.path
				}),
				e.idx.catalog.config.found ? "" : " (not found)"
			] }),
			r.length > 0 ? (0, x.jsx)(N4, {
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
						children: (0, x.jsx)(m4, {})
					})
				]
			}),
			o && (0, x.jsx)(wo, {
				title: "What the file says",
				id: "file-says",
				actions: (0, x.jsx)(G, {
					to: {
						view: "settings",
						section: "sources"
					},
					className: "text-sm font-medium text-primary hover:underline",
					children: "Settings: Sources"
				}),
				children: (0, x.jsx)(Co, {
					text: U.sourcesYaml(o.sources),
					label: "The sources in the file",
					name: "file-sources"
				})
			})
		]
	});
}
// src/app/frame.tsx
var j6 = {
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
}, M6 = [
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
], N6 = {
	overview: () => (0, x.jsx)(E4, {}),
	skills: () => (0, x.jsx)(I4, {}),
	skill: () => (0, x.jsx)(u3, {}),
	diff: () => (0, x.jsx)(p3, {}),
	evals: () => (0, x.jsx)(v3, {}),
	result: () => (0, x.jsx)(j3, {}),
	setup: () => (0, x.jsx)(L3, {}),
	scorecard: () => (0, x.jsx)(z3, {}),
	trends: () => (0, x.jsx)(X3, {}),
	improve: () => (0, x.jsx)(f6, {}),
	snags: () => (0, x.jsx)(K4, {}),
	tools: () => (0, x.jsx)(k6, {}),
	sources: () => (0, x.jsx)(A6, {}),
	settings: () => (0, x.jsx)(E6, {})
};
function P6({ title: e, crumbs: t, actions: n, lede: r, children: i, tabTitle: a }) {
	let o = a ?? (typeof e == "string" ? e : "skill-hall");
	return (0, v.useEffect)(() => {
		document.title = `${o} - skill-hall`;
	}, [o]), (0, x.jsxs)(x.Fragment, { children: [(0, x.jsxs)("div", {
		id: "view-head",
		tabIndex: -1,
		className: "min-w-0 outline-none",
		children: [(0, x.jsx)(Xg, {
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
function F6() {
	return (0, x.jsx)(P6, {
		title: "No such page",
		crumbs: ["skill-hall"],
		children: (0, x.jsx)("p", { children: (0, x.jsx)(G, {
			to: { view: "overview" },
			children: "Go to the overview"
		}) })
	});
}
function I6(e) {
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
function L6() {
	let { catalog: e, bundle: t } = W(), n = U.exposedOverHttp(window.location), r = I6(t), i = n ? Ut : Vt;
	return (0, x.jsxs)(K2, { children: [(0, x.jsxs)(q2, {
		id: "trust",
		"data-trust": "line",
		onClick: () => z("trust.open"),
		className: H("inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", n ? "bg-caution-bg text-caution ring-caution/30" : "bg-muted text-muted-foreground ring-transparent hover:text-foreground"),
		children: [(0, x.jsx)(i, {
			className: "size-3.5",
			"aria-hidden": !0
		}), " Local, read-only"]
	}), (0, x.jsxs)(J2, {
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
			(0, x.jsx)(To, { rows: [
				["Scanned", `${U.relativeTime(e.generated_at) || "-"} (${U.formatTime(e.generated_at)})`],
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
			(0, x.jsx)(Co, {
				text: "skill-hall ui",
				label: "The command that rescans",
				name: "rescan"
			}),
			r.signedIn && (0, x.jsx)("button", {
				type: "button",
				className: "self-start text-sm font-medium text-primary hover:underline",
				onClick: () => {
					z("signin.signout"), ee().finally(() => window.location.reload());
				},
				children: "Sign out"
			})
		]
	})] });
}
function R6() {
	let { catalog: e } = W(), t = e.summary, n = t.skills === 0 ? "none" : t.check === "pass" ? "pass" : "fail";
	return (0, x.jsxs)("div", {
		className: "space-y-3",
		children: [(0, x.jsxs)("div", {
			className: "flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground",
			children: [(0, x.jsxs)("span", {
				"data-scanned": "",
				title: U.formatTime(e.generated_at),
				children: ["Scanned ", U.relativeTime(e.generated_at) || U.formatTime(e.generated_at)]
			}), n === "fail" ? (0, x.jsx)("span", {
				"data-check": "fail",
				children: (0, x.jsx)(G, {
					to: {
						view: "overview",
						at: "attention"
					},
					className: "rounded-full bg-hurts-bg px-2 py-0.5 font-semibold text-hurts hover:underline",
					label: "Open Needs attention",
					children: U.checkWord(t)
				})
			}) : (0, x.jsx)("span", {
				"data-check": n,
				className: H("rounded-full px-2 py-0.5 font-semibold", n === "pass" ? "bg-helps-bg text-helps" : "bg-muted"),
				children: U.checkWord(t)
			})]
		}), (0, x.jsxs)("div", {
			className: "flex items-center justify-between gap-2",
			children: [(0, x.jsx)(L6, {}), (0, x.jsx)(qg, {})]
		})]
	});
}
function z6() {
	let { catalog: e, idx: t, bundle: n, tool: r, setTool: i } = W(), a = e.summary.skills, o = [{
		value: "",
		label: "All agent tools",
		description: `${a} ${a === 1 ? "skill" : "skills"}`
	}, ...e.agent_tools.map((e) => ({
		value: e.id,
		label: e.name,
		description: U.toolSubline(t, e.id, n.measures || null)
	}))];
	return (0, x.jsx)(Y2, {
		name: "agent-tool",
		label: (0, x.jsx)("span", { children: "Agent tool " }),
		variant: "chip",
		options: o,
		value: r,
		onChange: i,
		className: "max-w-full"
	});
}
function B6({ section: e }) {
	let { setOpenMobile: t, toggleSidebar: n } = yg(), { route: r } = W();
	(0, v.useEffect)(() => t(!1), [r, t]);
	let i = !M6.some(([t]) => t === e);
	return (0, x.jsxs)("nav", {
		id: "tabbar",
		"aria-label": "Sections",
		className: "fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden",
		children: [M6.map(([t, n, r]) => (0, x.jsxs)("a", {
			href: lo({ view: t }),
			"aria-current": e === t ? "page" : void 0,
			onClick: () => z("tab.open", { view: t }),
			className: H("flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground", e === t && "text-primary"),
			children: [(0, x.jsx)(r, {
				className: "size-5",
				"aria-hidden": !0
			}), n]
		}, t)), (0, x.jsxs)("button", {
			type: "button",
			"data-current": i ? "true" : void 0,
			onClick: () => {
				z("tab.menu"), n();
			},
			className: H("flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground", i && "text-primary"),
			children: [(0, x.jsx)(Ct, {
				className: "size-5",
				"aria-hidden": !0
			}), "More"]
		})]
	});
}
function V6({ section: e }) {
	let { route: t } = W(), n = (0, v.useRef)(!0), r = N6[t.view] || F6, i = `${t.view}|${t.name ?? ""}|${t.id ?? ""}|${t.section ?? ""}`;
	return (0, v.useEffect)(() => {
		if (t.at === "attention") {
			let e = document.getElementById("attention");
			e?.scrollIntoView({ block: "start" }), e?.focus({ preventScroll: !0 });
		} else n.current ? n.current = !1 : (window.scrollTo(0, 0), document.getElementById("view-head")?.focus({ preventScroll: !0 }));
	}, [i, t.at]), (0, x.jsxs)("div", {
		className: "space-y-6 pb-20 md:pb-0",
		"data-view": t.view,
		"data-section": e,
		children: [(0, x.jsx)(r, { route: t }), (0, x.jsx)(B6, { section: e })]
	});
}
function H6() {
	let { catalog: e, idx: t, tool: n, bundle: r, route: i, go: a } = W(), o = j6[i.view] || "", s = U.hurtingSkills(t, n, r.measures).length, c = s + U.findingsFor(t, n).length, l = U.counts(t, n).skills, u = U.snagList(r.measures).length, d = [{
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
	return (0, x.jsx)(Yg, {
		brand: "skill-hall",
		status: `${e.summary.skills} skills · ${e.agent_tools.length} agent tools`,
		groups: d,
		active: o,
		onNavigate: (e) => a({ view: e }),
		actions: (0, x.jsxs)("a", {
			href: lo({ view: "setup" }),
			onClick: () => z("evaluation.new", { from: "sidebar" }),
			className: "wb-glow inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
			children: [(0, x.jsx)(Ft, {
				className: "size-4",
				"aria-hidden": !0
			}), " New evaluation"]
		}),
		footer: (0, x.jsx)(R6, {}),
		children: (0, x.jsx)(V6, { section: o })
	});
}
// src/main.tsx
var U6 = "skill-hall.agent-tool";
function W6(e) {
	try {
		return window.localStorage.getItem(e) || "";
	} catch {
		return "";
	}
}
function G6(e, t) {
	try {
		t ? window.localStorage.setItem(e, t) : window.localStorage.removeItem(e);
	} catch {}
}
function K6() {
	let e = "";
	try {
		e = window.localStorage.getItem("wb-theme") || "";
	} catch {
		e = "";
	}
	let t = e ? e === "dark" : window.matchMedia?.("(prefers-color-scheme: dark)").matches;
	document.documentElement.classList.toggle("dark", !!t);
}
function q6() {
	let [e, t] = (0, v.useState)(() => U.parseRoute(window.location.hash));
	return (0, v.useEffect)(() => {
		let e = () => t(U.parseRoute(window.location.hash));
		return window.addEventListener("hashchange", e), window.addEventListener("popstate", e), () => {
			window.removeEventListener("hashchange", e), window.removeEventListener("popstate", e);
		};
	}, []), [e, (0, v.useCallback)((e, n = "push") => {
		let r = lo(e);
		n === "replace" ? window.history.replaceState(null, "", r) : window.history.pushState(null, "", r), t(U.parseRoute(r));
	}, [])];
}
function J6({ error: e }) {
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
function Y6() {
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
function X6() {
	let [e, t] = (0, v.useState)(null), [n, r] = (0, v.useState)(null), [i, a] = (0, v.useState)(""), [o, s] = q6();
	(0, v.useEffect)(() => {
		Promise.all([j(), M()]).then(([e, n]) => {
			let r = U.indexCatalog(e), i = W6(U6);
			a(r.tools.has(i) ? i : ""), t({
				catalog: e,
				bundle: n,
				idx: r
			}), z("page.load", {
				skills: e.summary.skills,
				tools: e.agent_tools.length,
				measures: !!n.measures
			});
		}, (e) => r(e.message));
	}, []);
	let c = (0, v.useCallback)((e) => {
		a(e), G6(U6, e);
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
	return n ? (0, x.jsx)(J6, { error: n }) : l ? (0, x.jsx)(co.Provider, {
		value: l,
		children: (0, x.jsx)(H6, {})
	}) : (0, x.jsx)(Y6, {});
}
K6(), (0, C.createRoot)(document.getElementById("root")).render((0, x.jsx)(v.StrictMode, { children: (0, x.jsx)(S, {
	disableStyleElements: !0,
	children: (0, x.jsx)(X6, {})
}) }));

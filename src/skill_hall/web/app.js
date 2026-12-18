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
	var t = Symbol.for("react.transitional.element"), n = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), i = Symbol.for("react.strict_mode"), a = Symbol.for("react.profiler"), o = Symbol.for("react.consumer"), s = Symbol.for("react.context"), c = Symbol.for("react.forward_ref"), l = Symbol.for("react.suspense"), u = Symbol.for("react.memo"), d = Symbol.for("react.lazy"), f = Symbol.for("react.activity"), p = Symbol.for("react.view_transition"), m = Symbol.iterator, h = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, g = Object.assign, _ = {};
	function v(e, t, n) {
		this.props = e, this.context = t, this.refs = _, this.updater = n || h;
	}
	v.prototype.isReactComponent = {}, v.prototype.setState = function(e, t) {
		if (typeof e != "object" && typeof e != "function" && e != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, e, t, "setState");
	}, v.prototype.forceUpdate = function(e) {
		this.updater.enqueueForceUpdate(this, e, "forceUpdate");
	};
	function y() {}
	y.prototype = v.prototype;
	function b(e, t, n) {
		this.props = e, this.context = t, this.refs = _, this.updater = n || h;
	}
	var x = b.prototype = new y();
	x.constructor = b, g(x, v.prototype), x.isPureReactComponent = !0;
	var S = Array.isArray;
	function C() {}
	var w = {
		H: null,
		A: null,
		T: null,
		S: null
	}, T = Object.prototype.hasOwnProperty;
	function E(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	function D(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	var O = /\/+/g;
	function k(e, t) {
		return typeof e == "object" && e && e.key != null ? function(e) {
			var t = {
				"=": "=0",
				":": "=2"
			};
			return "$" + e.replace(/[=:]/g, function(e) {
				return t[e];
			});
		}("" + e.key) : t.toString(36);
	}
	function A(e) {
		switch (e.status) {
			case "fulfilled": return e.value;
			case "rejected": throw e.reason;
			default: switch (typeof e.status == "string" ? e.then(C, C) : (e.status = "pending", e.then(function(t) {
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
	function j(e, r, i, a, o) {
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
				case d: return c = e._init, j(c(e._payload), r, i, a, o);
			}
		}
		if (c) return o = o(e), c = a === "" ? "." + k(e, 0) : a, S(o) ? (i = "", c != null && (i = c.replace(O, "$&/") + "/"), j(o, r, i, "", function(e) {
			return e;
		})) : o != null && (D(o) && (o = function(e, t) {
			return E(e.type, t, e.props);
		}(o, i + (o.key == null || e && e.key === o.key ? "" : ("" + o.key).replace(O, "$&/") + "/") + c)), r.push(o)), 1;
		c = 0;
		var l = a === "" ? "." : a + ":";
		if (S(e)) for (var u = 0; u < e.length; u++) a = e[u], s = l + k(a, u), c += j(a, r, i, s, o);
		else if (typeof (u = function(e) {
			return typeof e != "object" || !e ? null : typeof (e = m && e[m] || e["@@iterator"]) == "function" ? e : null;
		}(e)) == "function") for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + k(a, u++), c += j(a, r, i, s, o);
		else if (s === "object") {
			if (typeof e.then == "function") return j(A(e), r, i, a, o);
			throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		}
		return c;
	}
	function M(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return j(e, r, "", "", function(e) {
			return t.call(n, e, i++);
		}), r;
	}
	function N(e) {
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
	var P = typeof reportError == "function" ? reportError : function(e) {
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
	function F(e) {
		var t = w.T, n = {};
		n.types = t === null ? null : t.types, w.T = n;
		try {
			var r = e(), i = w.S;
			i !== null && i(n, r), typeof r == "object" && r && typeof r.then == "function" && r.then(C, P);
		} catch (e) {
			P(e);
		} finally {
			t !== null && n.types !== null && (t.types = n.types), w.T = t;
		}
	}
	function I(e) {
		var t = w.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else F(I.bind(null, e));
	}
	var L = {
		map: M,
		forEach: function(e, t, n) {
			M(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return M(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return M(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!D(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	};
	e.Activity = f, e.Children = L, e.Component = v, e.Fragment = r, e.Profiler = a, e.PureComponent = b, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = w, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return w.H.useMemoCache(e);
		}
	}, e.addTransitionType = I, e.cache = function(e) {
		return function() {
			return e.apply(null, arguments);
		};
	}, e.cacheSignal = function() {
		return null;
	}, e.cloneElement = function(e, t, n) {
		if (e == null) throw Error("The argument must be a React element, but you passed " + e + ".");
		var r = g({}, e.props), i = e.key;
		if (t != null) for (a in t.key !== void 0 && (i = "" + t.key), t) !T.call(t, a) || a === "key" || a === "__self" || a === "__source" || a === "ref" && t.ref === void 0 || (r[a] = t[a]);
		var a = arguments.length - 2;
		if (a === 1) r.children = n;
		else if (1 < a) {
			for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
			r.children = o;
		}
		return E(e.type, i, r);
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
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) T.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps) i[r] === void 0 && (i[r] = o[r]);
		return E(e, a, i);
	}, e.createRef = function() {
		return { current: null };
	}, e.forwardRef = function(e) {
		return {
			$$typeof: c,
			render: e
		};
	}, e.isValidElement = D, e.lazy = function(e) {
		return {
			$$typeof: d,
			_payload: {
				_status: -1,
				_result: e
			},
			_init: N
		};
	}, e.memo = function(e, t) {
		return {
			$$typeof: u,
			type: e,
			compare: t === void 0 ? null : t
		};
	}, e.startTransition = F, e.unstable_useCacheRefresh = function() {
		return w.H.useCacheRefresh();
	}, e.use = function(e) {
		return w.H.use(e);
	}, e.useActionState = function(e, t, n) {
		return w.H.useActionState(e, t, n);
	}, e.useCallback = function(e, t) {
		return w.H.useCallback(e, t);
	}, e.useContext = function(e) {
		return w.H.useContext(e);
	}, e.useDebugValue = function() {}, e.useDeferredValue = function(e, t) {
		return w.H.useDeferredValue(e, t);
	}, e.useEffect = function(e, t) {
		return w.H.useEffect(e, t);
	}, e.useEffectEvent = function(e) {
		return w.H.useEffectEvent(e);
	}, e.useId = function() {
		return w.H.useId();
	}, e.useImperativeHandle = function(e, t, n) {
		return w.H.useImperativeHandle(e, t, n);
	}, e.useInsertionEffect = function(e, t) {
		return w.H.useInsertionEffect(e, t);
	}, e.useLayoutEffect = function(e, t) {
		return w.H.useLayoutEffect(e, t);
	}, e.useMemo = function(e, t) {
		return w.H.useMemo(e, t);
	}, e.useOptimistic = function(e, t) {
		return w.H.useOptimistic(e, t);
	}, e.useReducer = function(e, t, n) {
		return w.H.useReducer(e, t, n);
	}, e.useRef = function(e) {
		return w.H.useRef(e);
	}, e.useState = function(e) {
		return w.H.useState(e);
	}, e.useSyncExternalStore = function(e, t, n) {
		return w.H.useSyncExternalStore(e, t, n);
	}, e.useTransition = function() {
		return w.H.useTransition();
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
	}, a = Symbol.for("react.portal"), o = Symbol.for("react.recoverable"), s = Symbol.for("react.optimistic_key"), c = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function l(e, t) {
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
		return function(e, t, n) {
			var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
			return {
				$$typeof: a,
				key: r == null ? null : r === s ? s : "" + r,
				children: e,
				containerInfo: t,
				implementation: n
			};
		}(e, t, null, r);
	}, e.flushSync = function(e) {
		var t = c.T, n = i.p;
		try {
			if (c.T = null, i.p = 2, e) return e();
		} finally {
			c.T = t, i.p = n, i.d.f();
		}
	}, e.preconnect = function(e, t) {
		typeof e == "string" && (t ? (t = t.crossOrigin, t = typeof t == "string" ? t === "use-credentials" ? t : "" : void 0) : t = null, i.d.C(e, t));
	}, e.prefetchDNS = function(e) {
		typeof e == "string" && i.d.D(e);
	}, e.preinit = function(e, t) {
		if (typeof e == "string" && t && typeof t.as == "string") {
			var n = t.as, r = l(n, t.crossOrigin), a = typeof t.integrity == "string" ? t.integrity : void 0, o = typeof t.fetchPriority == "string" ? t.fetchPriority : void 0;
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
					var n = l(t.as, t.crossOrigin);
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
			var n = t.as, r = l(n, t.crossOrigin);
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
				var n = l(t.as, t.crossOrigin);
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
		return c.H.useFormState(e, t, n);
	}, e.useFormStatus = function() {
		return c.H.useHostTransitionStatus();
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
		for (var t = e, n = t; n && !n.alternate;) (t = n).flags & 4098 && (e = t.return), n = t.return;
		for (; t.return;) t = t.return;
		return t.tag === 3 ? e : null;
	}
	function o(e) {
		if (e.tag === 13) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate) !== null && (t = e.memoizedState), t !== null) return t.dehydrated;
		}
		return null;
	}
	function s(e) {
		if (e.tag === 31) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate) !== null && (t = e.memoizedState), t !== null) return t.dehydrated;
		}
		return null;
	}
	function c(e) {
		if (a(e) !== e) throw Error(i(188));
	}
	function l(e) {
		var t = e.alternate;
		if (!t) {
			if ((t = a(e)) === null) throw Error(i(188));
			return t === e ? e : null;
		}
		for (var n = e, r = t;;) {
			var o = n.return;
			if (o === null) break;
			var s = o.alternate;
			if (s === null) {
				if ((r = o.return) !== null) {
					n = r;
					continue;
				}
				break;
			}
			if (o.child === s.child) {
				for (s = o.child; s;) {
					if (s === n) return c(o), e;
					if (s === r) return c(o), t;
					s = s.sibling;
				}
				throw Error(i(188));
			}
			if (n.return !== r.return) n = o, r = s;
			else {
				for (var l = !1, u = o.child; u;) {
					if (u === n) {
						l = !0, n = o, r = s;
						break;
					}
					if (u === r) {
						l = !0, r = o, n = s;
						break;
					}
					u = u.sibling;
				}
				if (!l) {
					for (u = s.child; u;) {
						if (u === n) {
							l = !0, n = s, r = o;
							break;
						}
						if (u === r) {
							l = !0, r = s, n = o;
							break;
						}
						u = u.sibling;
					}
					if (!l) throw Error(i(189));
				}
			}
			if (n.alternate !== r) throw Error(i(190));
		}
		if (n.tag !== 3) throw Error(i(188));
		return n.stateNode.current === n ? e : t;
	}
	function u(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e;
		for (e = e.child; e !== null;) {
			if ((t = u(e)) !== null) return t;
			e = e.sibling;
		}
		return null;
	}
	function f(e, t, n, r, i, a) {
		for (; e !== null;) {
			if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, r, i, a) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && f(e.child, t, n, r, i, a)) return !0;
			e = e.sibling;
		}
		return !1;
	}
	function m(e) {
		for (e = e.return; e !== null;) {
			if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
			e = e.return;
		}
		return null;
	}
	function g(e) {
		var t = !1;
		for (e = e.return; e !== null && (e.tag === 4 && (t = !0), e.tag !== 3 && e.tag !== 5 && e.tag !== 27);) e = e.return;
		return t;
	}
	function _(e) {
		var t = [null, null], n = m(e);
		return n === null || v(t, e, n.child, { foundSelf: !1 }), t;
	}
	function v(e, t, n, r) {
		for (; n !== null;) {
			if (n === t) r.foundSelf = !0;
			else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
				if (r.foundSelf) return e[1] = n, !0;
				e[0] = n;
			} else if ((n.tag !== 22 || n.memoizedState === null) && v(e, t, n.child, r)) return !0;
			n = n.sibling;
		}
		return !1;
	}
	function y(e) {
		switch (e.tag) {
			case 5:
			case 27:
			case 6: return e.stateNode;
			case 3: return e.stateNode.containerInfo;
			default: throw Error(i(559));
		}
	}
	var b = null, x = null;
	function S(e, t, n) {
		return e === n || e === t && (b = e, !0);
	}
	function C(e, t, n) {
		return e === n ? (x = e, !1) : e === t && (x !== null && (b = e), !0);
	}
	function w(e) {
		if (e === null) return null;
		do
			e = e === null ? null : e.return;
		while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
		return e || null;
	}
	function T(e, t, n) {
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
	var E = Object.assign, D = Symbol.for("react.element"), O = Symbol.for("react.transitional.element"), k = Symbol.for("react.portal"), A = Symbol.for("react.fragment"), j = Symbol.for("react.strict_mode"), M = Symbol.for("react.profiler"), N = Symbol.for("react.consumer"), P = Symbol.for("react.context"), F = Symbol.for("react.forward_ref"), I = Symbol.for("react.suspense"), L = Symbol.for("react.suspense_list"), R = Symbol.for("react.memo"), z = Symbol.for("react.lazy"), ee = Symbol.for("react.activity"), te = Symbol.for("react.legacy_hidden"), B = Symbol.for("react.memo_cache_sentinel"), ne = Symbol.for("react.view_transition"), re = Symbol.for("react.recoverable"), ie = Symbol.iterator;
	function ae(e) {
		return typeof e != "object" || !e ? null : typeof (e = ie && e[ie] || e["@@iterator"]) == "function" ? e : null;
	}
	var oe = Symbol.for("react.client.reference");
	function se(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === oe ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case A: return "Fragment";
			case M: return "Profiler";
			case j: return "StrictMode";
			case I: return "Suspense";
			case L: return "SuspenseList";
			case ee: return "Activity";
			case ne: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case k: return "Portal";
			case P: return e.displayName || "Context";
			case N: return (e._context.displayName || "Context") + ".Consumer";
			case F:
				var t = e.render;
				return e = e.displayName, e ||= (e = t.displayName || t.name || "") === "" ? "ForwardRef" : "ForwardRef(" + e + ")";
			case R: return (t = e.displayName || null) === null ? se(e.type) || "Memo" : t;
			case z:
				t = e._payload, e = e._init;
				try {
					return se(e(t));
				} catch {}
		}
		return null;
	}
	var ce = Array.isArray, V = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, le = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ue = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, de = [], fe = -1;
	function pe(e) {
		return { current: e };
	}
	function me(e) {
		0 > fe || (e.current = de[fe], de[fe] = null, fe--);
	}
	function H(e, t) {
		fe++, de[fe] = e.current, e.current = t;
	}
	var he = pe(null), ge = pe(null), _e = pe(null), ve = pe(null);
	function ye(e, t) {
		switch (H(_e, t), H(ge, e), H(he, null), t.nodeType) {
			case 9:
			case 11:
				e = (e = t.documentElement) && (e = e.namespaceURI) ? ib(e) : 0;
				break;
			default: if (e = t.tagName, t = t.namespaceURI) t = ib(t), e = ab(t, e);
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
		me(he), H(he, e);
	}
	function be() {
		me(he), me(ge), me(_e);
	}
	function xe(e) {
		var t = e.memoizedState;
		t !== null && (_5._currentValue = t.memoizedState, H(ve, e)), t = he.current;
		var n = ab(t, e.type);
		t !== n && (H(ge, e), H(he, n));
	}
	function Se(e) {
		ge.current === e && (me(he), me(ge)), ve.current === e && (me(ve), _5._currentValue = ue);
	}
	var Ce, we;
	function Te(e) {
		if (Ce === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			Ce = t && t[1] || "", we = -1 < e.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < e.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + Ce + e + we;
	}
	var Ee = !1;
	function et(e, t) {
		if (!e || Ee) return "";
		Ee = !0;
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
			Ee = !1, Error.prepareStackTrace = n;
		}
		return (n = e ? e.displayName || e.name : "") ? Te(n) : "";
	}
	function tt(e, t) {
		switch (e.tag) {
			case 26:
			case 27:
			case 5: return Te(e.type);
			case 16: return Te("Lazy");
			case 13: return e.child !== t && t !== null ? Te("Suspense Fallback") : Te("Suspense");
			case 19: return Te("SuspenseList");
			case 0:
			case 15: return et(e.type, !1);
			case 11: return et(e.type.render, !1);
			case 1: return et(e.type, !0);
			case 31: return Te("Activity");
			case 30: return Te("ViewTransition");
			default: return "";
		}
	}
	function nt(e) {
		try {
			var t = "", n = null;
			do
				t += tt(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var rt = Object.prototype.hasOwnProperty, it = t.unstable_scheduleCallback, at = t.unstable_cancelCallback, ot = t.unstable_shouldYield, st = t.unstable_requestPaint, ct = t.unstable_now, lt = t.unstable_getCurrentPriorityLevel, ut = t.unstable_ImmediatePriority, dt = t.unstable_UserBlockingPriority, ft = t.unstable_NormalPriority, pt = t.unstable_LowPriority, mt = t.unstable_IdlePriority, ht = t.log, gt = t.unstable_setDisableYieldValue, _t = null, vt = null;
	function yt(e) {
		if (typeof ht == "function" && gt(e), vt && typeof vt.setStrictMode == "function") try {
			vt.setStrictMode(_t, e);
		} catch {}
	}
	var bt = Math.clz32 ? Math.clz32 : function(e) {
		return (e >>>= 0) == 0 ? 32 : 31 - (xt(e) / St | 0) | 0;
	}, xt = Math.log, St = Math.LN2, Ct = 256, wt = 262144, Tt = 4194304;
	function Et(e) {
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
	function en(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 0x7ffffff;
		return s === 0 ? (s = r & ~a) === 0 ? o === 0 ? n || (n = r & ~e) !== 0 && (i = Et(n)) : i = Et(o) : i = Et(s) : (r = s & ~a) === 0 ? (o &= s) === 0 ? n || (n = s & ~e) !== 0 && (i = Et(n)) : i = Et(o) : i = Et(r), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function tn(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function nn(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - bt(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function rn(e, t) {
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
	function an() {
		var e = Tt;
		return !((Tt <<= 1) & 62914560) && (Tt = 4194304), e;
	}
	function on(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function sn(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function cn(e, t, n, r, i, a) {
		var o = e.pendingLanes;
		e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
		var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
		for (n = o & ~n; 0 < n;) {
			var u = 31 - bt(n), d = 1 << u;
			s[u] = 0, c[u] = -1;
			var f = l[u];
			if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
				var p = f[u];
				p !== null && (p.lane &= -536870913);
			}
			n &= ~d;
		}
		r !== 0 && ln(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
	}
	function ln(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - bt(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 0x40000000 | n & 261930;
	}
	function un(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - bt(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function dn(e, t) {
		var n = t & -t;
		return ((n = n & 42 ? 1 : fn(n)) & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function fn(e) {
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
	function pn(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 0x7ffffff ? 32 : 268435456 : 8 : 2;
	}
	function mn() {
		var e = le.p;
		return e === 0 ? (e = window.event) === void 0 ? 32 : a7(e.type) : e;
	}
	function hn(e, t) {
		var n = le.p;
		try {
			return le.p = e, t();
		} finally {
			le.p = n;
		}
	}
	var gn = Math.random().toString(36).slice(2), _n = "__reactFiber$" + gn, vn = "__reactProps$" + gn, yn = "__reactContainer$" + gn, bn = "__reactEvents$" + gn, xn = "__reactListeners$" + gn, Sn = "__reactHandles$" + gn, Cn = "__reactResources$" + gn, wn = "__reactMarker$" + gn, Tn = "__reactLoad$" + gn;
	function En(e) {
		delete e[_n], delete e[vn], delete e[xn], delete e[Sn];
	}
	function er(e) {
		var t;
		if (t = e[_n]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[yn] || n[_n]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = ax(e); e !== null;) {
					if (n = e[_n]) return n;
					e = ax(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function tr(e) {
		if (e = e[_n] || e[yn]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function nr(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function rr(e) {
		var t = e[Cn];
		return t ||= e[Cn] = {
			hoistableStyles: new Map(),
			hoistableScripts: new Map()
		};
	}
	function ir(e) {
		e[wn] = !0;
	}
	function ar(e) {
		e[Tn] = void 0;
	}
	var or = new Set(), sr = {};
	function cr(e, t) {
		lr(e, t), lr(e + "Capture", t);
	}
	function lr(e, t) {
		for (sr[e] = t, e = 0; e < t.length; e++) or.add(t[e]);
	}
	var ur = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), dr = {}, fr = {};
	function pr(e) {
		return rt.call(fr, e) ? !0 : rt.call(dr, e) ? !1 : ur.test(e) ? fr[e] = !0 : (dr[e] = !0, !1);
	}
	var mr = !1;
	function hr() {
		var e = mr;
		return mr = !1, e;
	}
	function gr(e, t, n) {
		if (pr(t)) {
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
	function _r(e, t, n) {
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
	function vr(e, t, n, r) {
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
	function yr(e) {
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
	function br(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function xr(e, t, n) {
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
	function Sr(e) {
		if (!e._valueTracker) {
			var t = br(e) ? "checked" : "value";
			e._valueTracker = xr(e, t, "" + e[t]);
		}
	}
	function Cr(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = br(e) ? e.checked ? "true" : "false" : e.value), (e = r) !== n && (t.setValue(e), !0);
	}
	var wr = /[\n"\\]/g;
	function Tr(e) {
		return e.replace(wr, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function Er(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + yr(t)) : e.value !== "" + yr(t) && (e.value = "" + yr(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : ti(e, yr(n)) : o === "number" && e.value == t ? ti(e, yr(e.value)) : ti(e, yr(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + yr(s) : e.removeAttribute("name");
	}
	function ei(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				Sr(e);
				return;
			}
			n = n == null ? "" : "" + yr(n), t = t == null ? n : "" + yr(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r ??= i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), Sr(e);
	}
	function ti(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function ni(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + yr(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function ri(e, t, n) {
		t != null && ((t = "" + yr(t)) !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + yr(n);
	}
	function ii(e, t, n, r) {
		if (t == null) {
			if (r != null) {
				if (n != null) throw Error(i(92));
				if (ce(r)) {
					if (1 < r.length) throw Error(i(93));
					r = r[0];
				}
				n = r;
			}
			t = n ??= "";
		}
		n = yr(t), e.defaultValue = n, (r = e.textContent) === n && r !== "" && r !== null && (e.value = r), Sr(e);
	}
	function ai(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var oi = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function si(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || oi.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function ci(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", mr = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (si(e, a, r), mr = !0);
		} else for (var o in t) t.hasOwnProperty(o) && si(e, o, t[o]);
	}
	function li(e) {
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
	var ui = new Map([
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
	]), di = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function fi(e) {
		return di.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function pi() {}
	var mi = null;
	function hi(e) {
		return (e = e.target || e.srcElement || window).correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var gi = null, _i = null;
	function vi(e) {
		var t = tr(e);
		if (t && (e = t.stateNode)) {
			var n = e[vn] || null;
			switch (e = t.stateNode, t.type) {
				case "input":
					if (Er(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + Tr("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[vn] || null;
								if (!a) throw Error(i(90));
								Er(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) (r = n[t]).form === e.form && Cr(r);
					}
					break;
				case "textarea":
					ri(e, n.value, n.defaultValue);
					break;
				case "select": (t = n.value) != null && ni(e, !!n.multiple, t, !1);
			}
		}
	}
	var yi = !1;
	function bi(e, t, n) {
		if (yi) return e(t, n);
		yi = !0;
		try {
			return e(t);
		} finally {
			if (yi = !1, (gi !== null || _i !== null) && (o4(), gi && (t = gi, e = _i, _i = gi = null, vi(t), e))) for (t = 0; t < e.length; t++) vi(e[t]);
		}
	}
	function xi(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[vn] || null;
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
	var Si = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, Ci = !1;
	if (Si) try {
		var wi = {};
		Object.defineProperty(wi, "passive", { get: function() {
			Ci = !0;
		} }), window.addEventListener("test", wi, wi), window.removeEventListener("test", wi, wi);
	} catch {
		Ci = !1;
	}
	var Ti = null, Ei = null, ea = null;
	function ta() {
		if (ea) return ea;
		var e, t = Ei, n = t.length, r, i = "value" in Ti ? Ti.value : Ti.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return ea = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function na(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode) === 0 && t === 13 && (e = 13) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function ra() {
		return !0;
	}
	function ia() {
		return !1;
	}
	function aa(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? ra : ia, this.isPropagationStopped = ia, this;
		}
		return E(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = ra);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = ra);
			},
			persist: function() {},
			isPersistent: ra
		}), t;
	}
	var oa = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, sa = aa(oa), ca = E({}, oa, {
		view: 0,
		detail: 0
	}), la = aa(ca), ua, da, fa, pa = E({}, ca, {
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
		getModifierState: wa,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== fa && (fa && e.type === "mousemove" ? (ua = e.screenX - fa.screenX, da = e.screenY - fa.screenY) : da = ua = 0, fa = e), ua);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : da;
		}
	}), ma = aa(pa), ha = aa(E({}, pa, { dataTransfer: 0 })), ga = aa(E({}, ca, { relatedTarget: 0 })), _a = aa(E({}, oa, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), va = aa(E({}, oa, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), ya = aa(E({}, oa, { data: 0 })), ba = {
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
	}, xa = {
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
	}, Sa = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function Ca(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = Sa[e]) ? !!t[e] : !1;
	}
	function wa() {
		return Ca;
	}
	var Ta = aa(E({}, ca, {
		key: function(e) {
			if (e.key) {
				var t = ba[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = na(e)) === 13 ? "Enter" : String.fromCharCode(e) : e.type === "keydown" || e.type === "keyup" ? xa[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: wa,
		charCode: function(e) {
			return e.type === "keypress" ? na(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? na(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), Ea = aa(E({}, pa, {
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
	})), eo = aa(E({}, oa, { submitter: 0 })), to = aa(E({}, ca, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: wa
	})), no = aa(E({}, oa, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), ro = aa(E({}, pa, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), io = aa(E({}, oa, {
		newState: 0,
		oldState: 0,
		source: 0
	})), ao = [
		9,
		13,
		27,
		32
	], oo = Si && "CompositionEvent" in window, so = null;
	Si && "documentMode" in document && (so = document.documentMode);
	var co = Si && "TextEvent" in window && !so, lo = Si && (!oo || so && 8 < so && 11 >= so), uo = " ", fo = !1;
	function po(e, t) {
		switch (e) {
			case "keyup": return ao.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function U(e) {
		return typeof (e = e.detail) == "object" && "data" in e ? e.data : null;
	}
	var mo = !1;
	function ho(e, t) {
		switch (e) {
			case "compositionend": return U(t);
			case "keypress": return t.which === 32 ? (fo = !0, uo) : null;
			case "textInput": return (e = t.data) === uo && fo ? null : e;
			default: return null;
		}
	}
	function go(e, t) {
		if (mo) return e === "compositionend" || !oo && po(e, t) ? (e = ta(), ea = Ei = Ti = null, mo = !1, e) : null;
		switch (e) {
			case "paste": return null;
			case "keypress":
				if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
					if (t.char && 1 < t.char.length) return t.char;
					if (t.which) return String.fromCharCode(t.which);
				}
				return null;
			case "compositionend": return lo && t.locale !== "ko" ? null : t.data;
			default: return null;
		}
	}
	var _o = {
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
	function vo(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!_o[e.type] : t === "textarea";
	}
	function yo(e, t, n, r) {
		gi ? _i ? _i.push(r) : _i = [r] : gi = r, t = m6(t, "onChange"), 0 < t.length && (n = new sa("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var bo = null, xo = null;
	function W(e) {
		o6(e, 0);
	}
	function So(e) {
		if (Cr(nr(e))) return e;
	}
	function Co(e, t) {
		if (e === "change") return t;
	}
	var wo = !1;
	if (Si) {
		var To;
		if (Si) {
			var Eo = "oninput" in document;
			if (!Eo) {
				var es = document.createElement("div");
				es.setAttribute("oninput", "return;"), Eo = typeof es.oninput == "function";
			}
			To = Eo;
		} else To = !1;
		wo = To && (!document.documentMode || 9 < document.documentMode);
	}
	function ts() {
		bo && (bo.detachEvent("onpropertychange", ns), xo = bo = null);
	}
	function ns(e) {
		if (e.propertyName === "value" && So(xo)) {
			var t = [];
			yo(t, xo, e, hi(e)), bi(W, t);
		}
	}
	function rs(e, t, n) {
		e === "focusin" ? (ts(), bo = t, xo = n, bo.attachEvent("onpropertychange", ns)) : e === "focusout" && ts();
	}
	function is(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return So(xo);
	}
	function as(e, t) {
		if (e === "click") return So(t);
	}
	function os(e, t) {
		if (e === "input" || e === "change") return So(t);
	}
	var ss = typeof Object.is == "function" ? Object.is : function(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	};
	function cs(e, t) {
		if (ss(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!rt.call(t, i) || !ss(e[i], t[i])) return !1;
		}
		return !0;
	}
	function ls(e) {
		if ((e ||= typeof document < "u" ? document : void 0) === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function us(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function ds(e, t) {
		var n = us(e);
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
			n = us(n);
		}
	}
	function fs(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? fs(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function ps(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = ls(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = ls(e.document);
		}
		return t;
	}
	function ms(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var G = Si && "documentMode" in document && 11 >= document.documentMode, hs = null, gs = null, _s = null, vs = !1;
	function ys(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		vs || hs == null || hs !== ls(r) || (r = hs, "selectionStart" in r && ms(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), _s && cs(_s, r) || (_s = r, r = m6(gs, "onSelect"), 0 < r.length && (t = new sa("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = hs)));
	}
	function bs(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var xs = {
		animationend: bs("Animation", "AnimationEnd"),
		animationiteration: bs("Animation", "AnimationIteration"),
		animationstart: bs("Animation", "AnimationStart"),
		transitionrun: bs("Transition", "TransitionRun"),
		transitionstart: bs("Transition", "TransitionStart"),
		transitioncancel: bs("Transition", "TransitionCancel"),
		transitionend: bs("Transition", "TransitionEnd")
	}, Ss = {}, Cs = {};
	Si && (Cs = document.createElement("div").style, "AnimationEvent" in window || (delete xs.animationend.animation, delete xs.animationiteration.animation, delete xs.animationstart.animation), "TransitionEvent" in window || delete xs.transitionend.transition);
	function ws(e) {
		if (Ss[e]) return Ss[e];
		if (!xs[e]) return e;
		var t = xs[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in Cs) return Ss[e] = t[n];
		return e;
	}
	var Ts = ws("animationend"), Es = ws("animationiteration"), ec = ws("animationstart"), tc = ws("transitionrun"), nc = ws("transitionstart"), rc = ws("transitioncancel"), ic = ws("transitionend"), ac = new Map(), oc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	oc.push("scrollEnd");
	function sc(e, t) {
		ac.set(e, t), cr(t, [e]);
	}
	var cc = 0;
	function lc(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = m2.identifierPrefix;
		var n = cc++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function uc(e) {
		if (e == null || typeof e == "string") return e;
		var t = null, n = S2;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = e[n[r]];
			if (i != null) {
				if (i === "none") return "none";
				t = t == null ? i : t + (" " + i);
			}
		}
		return t ?? e.default;
	}
	function dc(e, t) {
		return e = uc(e), (t = uc(t)) == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var fc = typeof reportError == "function" ? reportError : function(e) {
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
	}, pc = [], mc = 0, hc = 0;
	function gc() {
		for (var e = mc, t = hc = mc = 0; t < e;) {
			var n = pc[t];
			pc[t++] = null;
			var r = pc[t];
			pc[t++] = null;
			var i = pc[t];
			pc[t++] = null;
			var a = pc[t];
			if (pc[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && bc(n, i, a);
		}
	}
	function _c(e, t, n, r) {
		pc[mc++] = e, pc[mc++] = t, pc[mc++] = n, pc[mc++] = r, hc |= r, e.lanes |= r, (e = e.alternate) !== null && (e.lanes |= r);
	}
	function vc(e, t, n, r) {
		return _c(e, t, n, r), xc(e);
	}
	function yc(e, t) {
		return _c(e, null, null, t), xc(e);
	}
	function bc(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, (r = a.alternate) !== null && (r.childLanes |= n), a.tag === 22 && ((e = a.stateNode) === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - bt(n), e = a.hiddenUpdates, (r = e[i]) === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function xc(e) {
		if (50 < C2) throw C2 = 0, w2 = null, Error(i(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var K = {};
	function Sc(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function Cc(e, t, n, r) {
		return new Sc(e, t, n, r);
	}
	function q(e) {
		return !(!(e = e.prototype) || !e.isReactComponent);
	}
	function wc(e, t) {
		var n = e.alternate;
		return n === null ? (n = Cc(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 0x47f00000, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function Tc(e, t) {
		e.flags &= 0x47f00002;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function Ec(e, t, n, r, a, o) {
		var s = 0;
		if (typeof (r = e) == "function") q(r) && (s = 1);
		else if (typeof r == "string") s = r5(e, n, he.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else e: switch (r) {
			case ee: return e = Cc(31, n, t, a), e.elementType = ee, e.lanes = o, e;
			case A: return el(n.children, a, o, t);
			case j:
				s = 8, a |= 24;
				break;
			case M: return e = Cc(12, n, t, a | 2), e.elementType = M, e.lanes = o, e;
			case I: return e = Cc(13, n, t, a), e.elementType = I, e.lanes = o, e;
			case L: return e = Cc(19, n, t, a), e.elementType = L, e.lanes = o, e;
			case te:
			case ne: return e = a | 32, e = Cc(30, n, t, e), e.elementType = ne, e.lanes = o, e.stateNode = {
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
					case N:
						s = 9;
						break e;
					case F:
						s = 11;
						break e;
					case R:
						s = 14;
						break e;
					case z:
						s = 16, r = null;
						break e;
				}
				s = 29, n = Error(i(130, e === null ? "null" : typeof e, "")), r = null;
		}
		return t = Cc(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function el(e, t, n, r) {
		return e = Cc(7, e, r, t), e.lanes = n, e;
	}
	function tl(e, t, n) {
		return e = Cc(6, e, null, t), e.lanes = n, e;
	}
	function nl(e) {
		var t = Cc(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function rl(e, t, n) {
		return t = Cc(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var il = new WeakMap();
	function al(e, t) {
		if (typeof e == "object" && e) {
			var n = il.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: nt(t)
			}, il.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: nt(t)
		};
	}
	var ol = [], sl = 0, cl = null, ll = 0, ul = [], dl = 0, fl = null, pl = 1, ml = "";
	function hl(e, t) {
		ol[sl++] = ll, ol[sl++] = cl, cl = e, ll = t;
	}
	function gl(e, t, n) {
		ul[dl++] = pl, ul[dl++] = ml, ul[dl++] = fl, fl = e;
		var r = pl;
		e = ml;
		var i = 32 - bt(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - bt(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, pl = 1 << 32 - bt(t) + i | n << i | r, ml = a + e;
		} else pl = 1 << a | n << i | r, ml = e;
	}
	function _l(e) {
		e.return !== null && (hl(e, 1), gl(e, 1, 0));
	}
	function vl(e) {
		for (; e === cl;) cl = ol[--sl], ol[sl] = null, ll = ol[--sl], ol[sl] = null;
		for (; e === fl;) fl = ul[--dl], ul[dl] = null, ml = ul[--dl], ul[dl] = null, pl = ul[--dl], ul[dl] = null;
	}
	function yl(e, t) {
		ul[dl++] = pl, ul[dl++] = ml, ul[dl++] = fl, pl = t.id, ml = t.overflow, fl = e;
	}
	var bl = null, xl = null, Sl = !1, Cl = null, wl = !1, Tl = Error(i(519));
	function El(e) {
		throw au(al(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), Tl;
	}
	function eu(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[_n] = e, t[vn] = r, n) {
			case "dialog":
				s6("cancel", t), s6("close", t);
				break;
			case "iframe":
			case "object":
			case "embed":
				s6("load", t);
				break;
			case "video":
			case "audio":
				for (n = 0; n < i6.length; n++) s6(i6[n], t);
				break;
			case "source":
				s6("error", t);
				break;
			case "img":
			case "image":
			case "link":
				s6("error", t), s6("load", t);
				break;
			case "details":
				s6("toggle", t);
				break;
			case "input":
				s6("invalid", t), ei(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				s6("invalid", t);
				break;
			case "textarea": s6("invalid", t), ii(t, r.value, r.defaultValue, r.children);
		}
		typeof (n = r.children) != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || b6(t.textContent, n) ? (r.popover != null && (s6("beforetoggle", t), s6("toggle", t)), r.onScroll != null && s6("scroll", t), r.onScrollEnd != null && s6("scrollend", t), r.onClick != null && (t.onclick = pi), t = !0) : t = !1, t || El(e, !0);
	}
	function tu(e) {
		for (bl = e.return; bl;) switch (bl.tag) {
			case 5:
			case 31:
			case 13:
				wl = !1;
				return;
			case 27:
			case 3:
				wl = !0;
				return;
			default: bl = bl.return;
		}
	}
	function nu(e) {
		if (e !== bl) return !1;
		if (!Sl) return tu(e), Sl = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || sb(e.type, e.memoizedProps)), n = !n), n && xl && El(e), tu(e), t === 13) {
			if (e = e.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(317));
			xl = ix(e);
		} else if (t === 31) {
			if (e = e.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(317));
			xl = ix(e);
		} else t === 27 ? (t = xl, hb(e.type) ? (e = rx, rx = null, xl = e) : xl = t) : xl = bl ? nx(e.stateNode.nextSibling) : null;
		return !0;
	}
	function ru() {
		xl = bl = null, Sl = !1;
	}
	function iu() {
		var e = Cl;
		return e !== null && (o2 === null ? o2 = e : o2.push.apply(o2, e), Cl = null), e;
	}
	function au(e) {
		Cl === null ? Cl = [e] : Cl.push(e);
	}
	var ou = pe(null), su = null, cu = null;
	function lu(e, t, n) {
		H(ou, t._currentValue), t._currentValue = n;
	}
	function uu(e) {
		e._currentValue = ou.current, me(ou);
	}
	function du(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function fu(e, t, n, r) {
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
						o.lanes |= n, (c = o.alternate) !== null && (c.lanes |= n), du(o.return, n, e), r || (s = null);
						break e;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if ((s = a.return) === null) throw Error(i(341));
				s.lanes |= n, (o = s.alternate) !== null && (o.lanes |= n), du(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, (s = a.alternate) !== null && (s.lanes |= n), du(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
			if (s !== null) s.return = a;
			else for (s = a; s !== null;) {
				if (s === e) {
					s = null;
					break;
				}
				if ((a = s.sibling) !== null) {
					a.return = s.return, s = a;
					break;
				}
				s = s.return;
			}
			a = s;
		}
	}
	function pu(e, t, n, r) {
		e = null;
		for (var a = t, o = !1; a !== null;) {
			if (!o) {
				if (a.flags & 524288) o = !0;
				else if (a.flags & 262144) break;
			}
			if (a.tag === 10) {
				var s = a.alternate;
				if (s === null) throw Error(i(387));
				if ((s = s.memoizedProps) !== null) {
					var c = a.type;
					ss(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (a === ve.current) {
				if ((s = a.alternate) === null) throw Error(i(387));
				s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [_5] : e.push(_5));
			}
			a = a.return;
		}
		return e !== null && fu(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function J(e) {
		for (e = e.firstContext; e !== null;) {
			if (!ss(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function mu(e) {
		su = e, cu = null, (e = e.dependencies) !== null && (e.firstContext = null);
	}
	function hu(e) {
		return _u(su, e);
	}
	function gu(e, t) {
		return su === null && mu(e), _u(e, t);
	}
	function _u(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, cu === null) {
			if (e === null) throw Error(i(308));
			cu = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else cu = cu.next = t;
		return n;
	}
	var vu = typeof AbortController < "u" ? AbortController : function() {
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
	}, yu = t.unstable_scheduleCallback, bu = t.unstable_NormalPriority, xu = {
		$$typeof: P,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function Su() {
		return {
			controller: new vu(),
			data: new Map(),
			refCount: 0
		};
	}
	function Cu(e) {
		e.refCount--, e.refCount === 0 && yu(bu, function() {
			e.controller.abort();
		});
	}
	function wu(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Tu = null, Eu = null, ed = 0, td = 0, nd = null;
	function rd(e, t) {
		if (Eu === null) {
			var n = Eu = [];
			ed = 0, td = E3(), nd = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return ed++, t.then(id, id), t;
	}
	function id() {
		if (--ed === 0 && (Tu = null, Eu !== null)) {
			nd !== null && (nd.status = "fulfilled");
			var e = Eu;
			Eu = null, td = 0, nd = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function ad(e, t) {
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
	var od = V.S;
	V.S = function(e, t) {
		if (l2 = ct(), typeof t == "object" && t && typeof t.then == "function" && rd(e, t), Tu !== null) for (var n = p3; n !== null;) wu(n, Tu), n = n.next;
		if ((n = e.types) !== null) {
			for (var r = p3; r !== null;) wu(r, n), r = r.next;
			if (td !== 0) {
				(r = Tu) === null && (r = Tu = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		od !== null && od(e, t);
	};
	var sd = pe(null);
	function cd() {
		var e = sd.current;
		return e === null ? vy.pooledCache : e;
	}
	function ld(e, t) {
		t === null ? H(sd, sd.current) : H(sd, t.pool);
	}
	function ud() {
		var e = cd();
		return e === null ? null : {
			parent: xu._currentValue,
			pool: e
		};
	}
	var dd = Error(i(460)), fd = Error(i(474)), pd = Error(i(542)), md = { then: function() {} };
	function hd(e) {
		return (e = e.status) === "fulfilled" || e === "rejected";
	}
	function gd(e, t, n) {
		switch ((n = e[n]) === void 0 ? e.push(t) : n !== t && (t.then(pi, pi), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, bd(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(pi, pi);
				else {
					if ((e = vy) !== null && 100 < e.shellSuspendCounter) throw Error(i(482));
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
					case "rejected": throw e = t.reason, bd(e), e;
				}
				throw vd = t, dd;
		}
	}
	function _d(e) {
		try {
			return (0, e._init)(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (vd = e, dd) : e;
		}
	}
	var vd = null;
	function yd() {
		if (vd === null) throw Error(i(459));
		var e = vd;
		return vd = null, e;
	}
	function bd(e) {
		if (e === dd || e === pd) throw Error(i(483));
	}
	var xd = null, Sd = 0;
	function Cd(e) {
		var t = Sd;
		return Sd += 1, xd === null && (xd = []), gd(xd, e, t);
	}
	function wd(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function Td(e, t) {
		throw t.$$typeof === D ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function Ed(e) {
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
			return e = wc(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate) === null ? (t.flags |= 0x8000002, n) : (r = r.index) < n ? (t.flags |= 2, n) : r : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 0x8000002), t;
		}
		function c(e, t, n, r) {
			return t === null || t.tag !== 6 ? (t = tl(n, e.mode, r), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === A ? (e = d(e, t, n.props.children, r, n.key), wd(e, n), e) : t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === z && _d(i) === t.type) ? (t = a(t, n.props), wd(t, n), t.return = e, t) : (t = Ec(n.type, n.key, n.props, null, e.mode, r), wd(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = rl(n, e.mode, r), t.return = e, t) : (t = a(t, n.children || []), t.return = e, t);
		}
		function d(e, t, n, r, i) {
			return t === null || t.tag !== 7 ? (t = el(n, e.mode, r, i), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = tl("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case O: return n = Ec(t.type, t.key, t.props, null, e.mode, n), wd(n, t), n.return = e, n;
					case k: return t = rl(t, e.mode, n), t.return = e, t;
					case z: return t = _d(t), f(e, t, n);
				}
				if (ce(t) || ae(t)) return t = el(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, Cd(t), n);
				if (t.$$typeof === P) return f(e, gu(e, t), n);
				Td(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number" || typeof n == "bigint") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case O: return n.key === i ? l(e, t, n, r) : null;
					case k: return n.key === i ? u(e, t, n, r) : null;
					case z: return n = _d(n), p(e, t, n, r);
				}
				if (ce(n) || ae(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, Cd(n), r);
				if (n.$$typeof === P) return p(e, t, gu(e, n), r);
				Td(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case O: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case k: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case z: return r = _d(r), m(e, t, n, r, i);
				}
				if (ce(r) || ae(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, Cd(r), i);
				if (r.$$typeof === P) return m(e, t, n, gu(t, r), i);
				Td(t, r);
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
			if (h === s.length) return n(i, d), Sl && hl(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) (d = f(i, s[h], c)) !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
				return Sl && hl(i, h), l;
			}
			for (d = r(d); h < s.length; h++) (g = m(d, i, h, s[h], c)) !== null && (e && (_ = g.alternate) !== null && d.delete(_.key === null ? h : _.key), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), Sl && hl(i, h), l;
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
			if (v.done) return n(a, h), Sl && hl(a, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) (v = f(a, v.value, l)) !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
				return Sl && hl(a, g), u;
			}
			for (h = r(h); !v.done; g++, v = c.next()) (v = m(h, a, g, v.value, l)) !== null && (e && (_ = v.alternate) !== null && h.delete(_.key === null ? g : _.key), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(a, e);
			}), Sl && hl(a, g), u;
		}
		function _(e, r, o, c) {
			if (typeof o == "object" && o && o.type === A && o.key === null && o.props.ref === void 0 && (o = o.props.children), typeof o == "object" && o) {
				switch (o.$$typeof) {
					case O:
						e: {
							for (var l = o.key; r !== null;) {
								if (r.key === l) {
									if ((l = o.type) === A) {
										if (r.tag === 7) {
											n(e, r.sibling), c = a(r, o.props.children), wd(c, o), c.return = e, e = c;
											break e;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === z && _d(l) === r.type) {
										n(e, r.sibling), c = a(r, o.props), wd(c, o), c.return = e, e = c;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							o.type === A ? (c = el(o.props.children, e.mode, c, o.key), wd(c, o), c.return = e, e = c) : (c = Ec(o.type, o.key, o.props, null, e.mode, c), wd(c, o), c.return = e, e = c);
						}
						return s(e);
					case k:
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
							c = rl(o, e.mode, c), c.return = e, e = c;
						}
						return s(e);
					case z: return o = _d(o), _(e, r, o, c);
				}
				if (ce(o)) return h(e, r, o, c);
				if (ae(o)) {
					if (typeof (l = ae(o)) != "function") throw Error(i(150));
					return o = l.call(o), g(e, r, o, c);
				}
				if (typeof o.then == "function") return _(e, r, Cd(o), c);
				if (o.$$typeof === P) return _(e, r, gu(e, o), c);
				Td(e, o);
			}
			return typeof o == "string" && o !== "" || typeof o == "number" || typeof o == "bigint" ? (o = "" + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = tl(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				Sd = 0;
				var i = _(e, t, n, r);
				return xd = null, i;
			} catch (t) {
				if (t === dd || t === pd) throw t;
				var a = Cc(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var ef = Ed(!0), tf = Ed(!1), nf = !1;
	function rf(e) {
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
	function af(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function of(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function sf(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, _y & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = xc(e), bc(e, null, n), t;
		}
		return _c(e, r, t, n), xc(e);
	}
	function cf(e, t, n) {
		if ((t = t.updateQueue) !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, un(e, n);
		}
	}
	function lf(e, t) {
		var n = e.updateQueue, r = e.alternate;
		if (r !== null && (r = r.updateQueue, n === r)) {
			var i = null, a = null;
			if ((n = n.firstBaseUpdate) !== null) {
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
		} else (e = n.lastBaseUpdate) === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
	}
	var uf = !1;
	function df() {
		if (uf) {
			var e = nd;
			if (e !== null) throw e;
		}
	}
	function ff(e, t, n, r) {
		uf = !1;
		var i = e.updateQueue;
		nf = !1;
		var a = i.firstBaseUpdate, o = i.lastBaseUpdate, s = i.shared.pending;
		if (s !== null) {
			i.shared.pending = null;
			var c = s, l = c.next;
			c.next = null, o === null ? a = l : o.next = l, o = c;
			var u = e.alternate;
			u !== null && (u = u.updateQueue, (s = u.lastBaseUpdate) !== o && (s === null ? u.firstBaseUpdate = l : s.next = l, u.lastBaseUpdate = c));
		}
		if (a !== null) {
			var d = i.baseState;
			o = 0, u = l = c = null, s = a;
			do {
				var f = s.lane & -536870913, p = f !== s.lane;
				if (p ? (by & f) === f : (r & f) === f) {
					f !== 0 && f === td && (uf = !0), u !== null && (u = u.next = {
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
								if (typeof (m = h.payload) == "function") {
									d = m.call(g, d, f);
									break e;
								}
								d = m;
								break e;
							case 3: m.flags = m.flags & -65537 | 128;
							case 0:
								if (m = h.payload, (f = typeof m == "function" ? m.call(g, d, f) : m) == null) break e;
								d = E({}, d, f);
								break e;
							case 2: nf = !0;
						}
					}
					(f = s.callback) !== null && (e.flags |= 64, p && (e.flags |= 8192), (p = i.callbacks) === null ? i.callbacks = [f] : p.push(f));
				} else p = {
					lane: f,
					tag: s.tag,
					payload: s.payload,
					callback: s.callback,
					next: null
				}, u === null ? (l = u = p, c = d) : u = u.next = p, o |= f;
				if ((s = s.next) === null) {
					if ((s = i.shared.pending) === null) break;
					p = s, s = p.next, p.next = null, i.lastBaseUpdate = p, i.shared.pending = null;
				}
			} while (1);
			u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, a === null && (i.shared.lanes = 0), e2 |= o, e.lanes = o, e.memoizedState = d;
		}
	}
	function pf(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function mf(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) pf(n[e], t);
	}
	var hf = pe(null), gf = pe(0);
	function _f(e, t) {
		e = Ty, H(gf, e), H(hf, t), Ty = e | t.baseLanes;
	}
	function vf() {
		H(gf, Ty), H(hf, hf.current);
	}
	function yf() {
		Ty = gf.current, me(hf), me(gf);
	}
	var bf = pe(null), xf = null;
	function Sf(e) {
		var t = e.alternate;
		H(ep, ep.current & 1), H(bf, e), xf === null && (t === null || hf.current !== null || t.memoizedState !== null) && (xf = e);
	}
	function Cf(e) {
		H(ep, ep.current), H(bf, e), xf === null && (xf = e);
	}
	function wf(e) {
		e.tag === 22 ? (H(ep, ep.current), H(bf, e), xf === null && (xf = e)) : Tf();
	}
	function Tf() {
		H(ep, ep.current), H(bf, bf.current);
	}
	function Ef(e) {
		me(bf), xf === e && (xf = null), me(ep);
	}
	var ep = pe(0);
	function tp(e, t) {
		H(bf, bf.current), H(ep, t);
	}
	function np(e) {
		me(ep), me(bf), xf === e && (xf = null);
	}
	function rp(e) {
		for (var t = e; t !== null;) {
			if (t.tag === 13) {
				var n = t.memoizedState;
				if (n !== null && ((n = n.dehydrated) === null || E8(n) || ex(n))) return t;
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
	var ip = 0, ap = null, op = null, sp = null, cp = !1, lp = !1, up = !1, dp = 0, fp = 0, pp = null, mp = 0;
	function hp() {
		throw Error(i(321));
	}
	function gp(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!ss(e[n], t[n])) return !1;
		return !0;
	}
	function _p(e, t, n, r, i, a) {
		return ip = a, ap = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, V.H = e === null || e.memoizedState === null ? ag : og, up = !1, a = n(r, i), up = !1, lp && (a = yp(t, n, r, i)), vp(e), a;
	}
	function vp(e) {
		V.H = ig;
		var t = op !== null && op.next !== null;
		if (ip = 0, sp = op = ap = null, cp = !1, fp = 0, pp = null, t) throw Error(i(300));
		e === null || Sg || (e = e.dependencies) !== null && J(e) && (Sg = !0);
	}
	function yp(e, t, n, r) {
		ap = e;
		var a = 0;
		do {
			if (lp && (pp = null), fp = 0, lp = !1, 25 <= a) throw Error(i(301));
			if (a += 1, sp = op = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			V.H = sg, o = t(n, r);
		} while (lp);
		return o;
	}
	function bp() {
		var e = V.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? em(t) : t, e = e.useState()[0], (op === null ? null : op.memoizedState) !== e && (ap.flags |= 1024), t;
	}
	function xp() {
		var e = dp !== 0;
		return dp = 0, e;
	}
	function Sp(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function Cp(e) {
		if (cp) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			cp = !1;
		}
		ip = 0, sp = op = ap = null, lp = !1, fp = dp = 0, pp = null;
	}
	function wp() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return sp === null ? ap.memoizedState = sp = e : sp = sp.next = e, sp;
	}
	function Tp() {
		if (op === null) {
			var e = ap.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = op.next;
		var t = sp === null ? ap.memoizedState : sp.next;
		if (t !== null) sp = t, op = e;
		else {
			if (e === null) throw ap.alternate === null ? Error(i(467)) : Error(i(310));
			op = e, e = {
				memoizedState: op.memoizedState,
				baseState: op.baseState,
				baseQueue: op.baseQueue,
				queue: op.queue,
				next: null
			}, sp === null ? ap.memoizedState = sp = e : sp = sp.next = e;
		}
		return sp;
	}
	function Ep() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function em(e) {
		var t = fp;
		return fp += 1, pp === null && (pp = []), e = gd(pp, e, t), t = ap, (sp === null ? t.memoizedState : sp.next) === null && (t = t.alternate, V.H = t === null || t.memoizedState === null ? ag : og), e;
	}
	function tm(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return em(e);
			if (e.$$typeof === re) return;
			if (e.$$typeof === P) return hu(e);
		}
		throw Error(i(438, String(e)));
	}
	function nm(e) {
		var t = null, n = ap.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = ap.alternate;
			r !== null && (r = r.updateQueue) !== null && (r = r.memoCache) != null && (t = {
				data: r.data.map(function(e) {
					return e.slice();
				}),
				index: 0
			});
		}
		if (t ??= {
			data: [],
			index: 0
		}, n === null && (n = Ep(), ap.updateQueue = n), n.memoCache = t, (n = t.data[t.index]) === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = B;
		return t.index++, n;
	}
	function rm(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function im(e) {
		return am(Tp(), op, e);
	}
	function am(e, t, n) {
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
				if (f === u.lane ? (ip & f) === f : (by & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === td && (d = !0);
					else if ((ip & p) === p) {
						u = u.next, p === td && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, ap.lanes |= p, e2 |= p;
					f = u.action, up && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, ap.lanes |= f, e2 |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !ss(o, e.memoizedState) && (Sg = !0, d && (n = nd) !== null)) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function om(e) {
		var t = Tp(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			ss(o, t.memoizedState) || (Sg = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function sm(e, t, n) {
		var r = ap, a = Tp(), o = Sl;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !ss((op || a).memoizedState, n);
		if (s && (a.memoizedState = n, Sg = !0), a = a.queue, ah(um.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || sp !== null && !!(sp.memoizedState.tag & 1), eh(e ? 9 : 8, { destroy: void 0 }, lm.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, vy === null) throw Error(i(349));
			o || ip & 127 || cm(r, t, n);
		}
		return n;
	}
	function cm(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, (t = ap.updateQueue) === null ? (t = Ep(), ap.updateQueue = t, t.stores = [e]) : (n = t.stores) === null ? t.stores = [e] : n.push(e);
	}
	function lm(e, t, n, r) {
		t.value = n, t.getSnapshot = r, dm(t) && fm(e);
	}
	function um(e, t, n) {
		return n(function() {
			dm(t) && fm(e);
		});
	}
	function dm(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !ss(e, n);
		} catch {
			return !0;
		}
	}
	function fm(e) {
		var t = yc(e, 2);
		t !== null && t4(t, e, 2);
	}
	function pm(e) {
		var t = wp();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), up) {
				yt(!0);
				try {
					n();
				} finally {
					yt(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: rm,
			lastRenderedState: e
		}, t;
	}
	function mm(e, t, n, r) {
		return e.baseState = n, am(e, op, typeof r == "function" ? r : rm);
	}
	function hm(e, t, n, r, a) {
		if (tg(e)) throw Error(i(485));
		if ((e = t.action) !== null) {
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
			V.T === null ? o.isTransition = !1 : n(!0), r(o), (n = t.pending) === null ? (o.next = t.pending = o, gm(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function gm(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = V.T, o = {};
			o.types = a === null ? null : a.types, V.T = o;
			try {
				var s = n(i, r), c = V.S;
				c !== null && c(o, s), _m(e, t, s);
			} catch (n) {
				ym(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), V.T = a;
			}
		} else try {
			a = n(i, r), _m(e, t, a);
		} catch (n) {
			ym(e, t, n);
		}
	}
	function _m(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			vm(e, t, n);
		}, function(n) {
			return ym(e, t, n);
		}) : vm(e, t, n);
	}
	function vm(e, t, n) {
		t.status = "fulfilled", t.value = n, bm(t), e.state = n, (t = e.pending) !== null && ((n = t.next) === t ? e.pending = null : (n = n.next, t.next = n, gm(e, n)));
	}
	function ym(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, bm(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function bm(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function xm(e, t) {
		return t;
	}
	function Sm(e, t) {
		if (Sl) {
			var n = vy.formState;
			if (n !== null) {
				e: {
					var r = ap;
					if (Sl) {
						if (xl) {
							t: {
								for (var i = xl, a = wl; i.nodeType !== 8;) if (!a || (i = nx(i.nextSibling)) === null) {
									i = null;
									break t;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								xl = nx(i.nextSibling), r = i.data === "F!";
								break e;
							}
						}
						El(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = wp(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: xm,
			lastRenderedState: t
		}, n.queue = r, n = Th.bind(null, ap, r), r.dispatch = n, r = pm(!1), a = eg.bind(null, ap, !1, r.queue), r = wp(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = hm.bind(null, ap, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function Cm(e) {
		return wm(Tp(), op, e);
	}
	function wm(e, t, n) {
		if (t = am(e, t, xm)[0], e = im(rm)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = em(t);
		} catch (e) {
			throw e === dd ? pd : e;
		}
		else r = t;
		t = Tp();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (ap.flags |= 2048, eh(9, { destroy: void 0 }, Tm.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function Tm(e, t) {
		e.action = t;
	}
	function Em(e) {
		var t = Tp(), n = op;
		if (n !== null) return wm(t, n, e);
		Tp(), t = t.memoizedState, n = Tp();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function eh(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, (t = ap.updateQueue) === null && (t = Ep(), ap.updateQueue = t), (n = t.lastEffect) === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function th() {
		return Tp().memoizedState;
	}
	function nh(e, t, n, r) {
		var i = wp();
		ap.flags |= e, i.memoizedState = eh(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function rh(e, t, n, r) {
		var i = Tp();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		op !== null && r !== null && gp(r, op.memoizedState.deps) ? i.memoizedState = eh(t, a, n, r) : (ap.flags |= e, i.memoizedState = eh(1 | t, a, n, r));
	}
	function ih(e, t) {
		nh(8390656, 8, e, t);
	}
	function ah(e, t) {
		rh(2048, 8, e, t);
	}
	function oh(e) {
		ap.flags |= 4;
		var t = ap.updateQueue;
		if (t === null) t = Ep(), ap.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function sh(e) {
		var t = Tp().memoizedState;
		return oh({
			ref: t,
			nextImpl: e
		}), function() {
			if (_y & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function ch(e, t) {
		return rh(4, 2, e, t);
	}
	function lh(e, t) {
		return rh(4, 4, e, t);
	}
	function uh(e, t) {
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
	function dh(e, t, n) {
		n = n == null ? null : n.concat([e]), rh(4, 4, uh.bind(null, t, e), n);
	}
	function fh() {}
	function ph(e, t) {
		var n = Tp();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && gp(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function mh(e, t) {
		var n = Tp();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && gp(t, r[1])) return r[0];
		if (r = e(), up) {
			yt(!0);
			try {
				e();
			} finally {
				yt(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function hh(e, t, n) {
		return n === void 0 || ip & 0x40000000 && !(by & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = E2(), ap.lanes |= e, e2 |= e, n);
	}
	function gh(e, t, n, r) {
		return ss(n, t) ? n : hf.current === null ? !(ip & 106) || ip & 0x40000000 && !(by & 261930) ? (Sg = !0, e.memoizedState = n) : (e = E2(), ap.lanes |= e, e2 |= e, t) : (e = hh(e, n, r), ss(e, t) || (Sg = !0), e);
	}
	function _h(e, t, n, r, i) {
		var a = le.p;
		le.p = a !== 0 && 8 > a ? a : 8;
		var o = V.T, s = {};
		s.types = o === null ? null : o.types, V.T = s, eg(e, !1, t, n);
		try {
			var c = i(), l = V.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? Eh(e, t, ad(c, r), T2(e)) : Eh(e, t, r, T2(e));
		} catch (n) {
			Eh(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, T2());
		} finally {
			le.p = a, o !== null && s.types !== null && (o.types = s.types), V.T = o;
		}
	}
	function vh() {}
	function yh(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		_h(e, Y(e).queue, t, ue, n === null ? vh : function() {
			return bh(e), n(r);
		});
	}
	function Y(e) {
		var t = e.memoizedState;
		if (t !== null) return t;
		t = {
			memoizedState: ue,
			baseState: ue,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: rm,
				lastRenderedState: ue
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
				lastRenderedReducer: rm,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, (e = e.alternate) !== null && (e.memoizedState = t), t;
	}
	function bh(e) {
		var t = Y(e);
		t.next === null && (t = e.alternate.memoizedState), Eh(e, t.next.queue, {}, T2());
	}
	function xh() {
		return hu(_5);
	}
	function Sh() {
		return Tp().memoizedState;
	}
	function X() {
		return Tp().memoizedState;
	}
	function Ch(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = T2();
					e = of(n);
					var r = sf(t, e, n);
					r !== null && (t4(r, t, n), cf(r, t, n)), t = { cache: Su() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function wh(e, t, n) {
		var r = T2();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, tg(e) ? ng(t, n) : (n = vc(e, t, n, r)) !== null && (t4(n, e, r), rg(n, t, r));
	}
	function Th(e, t, n) {
		Eh(e, t, n, T2());
	}
	function Eh(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (tg(e)) ng(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer) !== null) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, ss(s, o)) return _c(e, t, i, 0), vy === null && gc(), !1;
			} catch {}
			if ((n = vc(e, t, i, r)) !== null) return t4(n, e, r), rg(n, t, r), !0;
		}
		return !1;
	}
	function eg(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: E3(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, tg(e)) {
			if (t) throw Error(i(479));
		} else (t = vc(e, n, r, 2)) !== null && t4(t, e, 2);
	}
	function tg(e) {
		var t = e.alternate;
		return e === ap || t !== null && t === ap;
	}
	function ng(e, t) {
		lp = cp = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function rg(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, un(e, n);
		}
	}
	var ig = {
		readContext: hu,
		use: tm,
		useCallback: hp,
		useContext: hp,
		useEffect: hp,
		useImperativeHandle: hp,
		useLayoutEffect: hp,
		useInsertionEffect: hp,
		useMemo: hp,
		useReducer: hp,
		useRef: hp,
		useState: hp,
		useDebugValue: hp,
		useDeferredValue: hp,
		useTransition: hp,
		useSyncExternalStore: hp,
		useId: hp,
		useHostTransitionStatus: hp,
		useFormState: hp,
		useActionState: hp,
		useOptimistic: hp,
		useMemoCache: hp,
		useCacheRefresh: hp,
		useEffectEvent: hp
	}, ag = {
		readContext: hu,
		use: tm,
		useCallback: function(e, t) {
			return wp().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: hu,
		useEffect: ih,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), nh(4194308, 4, uh.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return nh(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			nh(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = wp();
			t = t === void 0 ? null : t;
			var r = e();
			if (up) {
				yt(!0);
				try {
					e();
				} finally {
					yt(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = wp();
			if (n !== void 0) {
				var i = n(t);
				if (up) {
					yt(!0);
					try {
						n(t);
					} finally {
						yt(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = wh.bind(null, ap, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = wp();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = pm(e);
			var t = e.queue, n = Th.bind(null, ap, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: fh,
		useDeferredValue: function(e, t) {
			return hh(wp(), e, t);
		},
		useTransition: function() {
			var e = pm(!1);
			return e = _h.bind(null, ap, e.queue, !0, !1), wp().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = ap, a = wp();
			if (Sl) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), vy === null) throw Error(i(349));
				by & 127 || cm(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, ih(um.bind(null, r, o, e), [e]), r.flags |= 2048, eh(9, { destroy: void 0 }, lm.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = wp(), t = vy.identifierPrefix;
			if (Sl) {
				var n = ml, r = pl;
				n = (r & ~(1 << 32 - bt(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = dp++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = mp++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: xh,
		useFormState: Sm,
		useActionState: Sm,
		useOptimistic: function(e) {
			var t = wp();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = eg.bind(null, ap, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: nm,
		useCacheRefresh: function() {
			return wp().memoizedState = Ch.bind(null, ap);
		},
		useEffectEvent: function(e) {
			var t = wp(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (_y & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, og = {
		readContext: hu,
		use: tm,
		useCallback: ph,
		useContext: hu,
		useEffect: ah,
		useImperativeHandle: dh,
		useInsertionEffect: ch,
		useLayoutEffect: lh,
		useMemo: mh,
		useReducer: im,
		useRef: th,
		useState: function() {
			return im(rm);
		},
		useDebugValue: fh,
		useDeferredValue: function(e, t) {
			return gh(Tp(), op.memoizedState, e, t);
		},
		useTransition: function() {
			var e = im(rm)[0], t = Tp().memoizedState;
			return [typeof e == "boolean" ? e : em(e), t];
		},
		useSyncExternalStore: sm,
		useId: Sh,
		useHostTransitionStatus: xh,
		useFormState: Cm,
		useActionState: Cm,
		useOptimistic: function(e, t) {
			return mm(Tp(), op, e, t);
		},
		useMemoCache: nm,
		useCacheRefresh: X,
		useEffectEvent: sh
	}, sg = {
		readContext: hu,
		use: tm,
		useCallback: ph,
		useContext: hu,
		useEffect: ah,
		useImperativeHandle: dh,
		useInsertionEffect: ch,
		useLayoutEffect: lh,
		useMemo: mh,
		useReducer: om,
		useRef: th,
		useState: function() {
			return om(rm);
		},
		useDebugValue: fh,
		useDeferredValue: function(e, t) {
			var n = Tp();
			return op === null ? hh(n, e, t) : gh(n, op.memoizedState, e, t);
		},
		useTransition: function() {
			var e = om(rm)[0], t = Tp().memoizedState;
			return [typeof e == "boolean" ? e : em(e), t];
		},
		useSyncExternalStore: sm,
		useId: Sh,
		useHostTransitionStatus: xh,
		useFormState: Em,
		useActionState: Em,
		useOptimistic: function(e, t) {
			var n = Tp();
			return op === null ? (n.baseState = e, [e, n.queue.dispatch]) : mm(n, op, e, t);
		},
		useMemoCache: nm,
		useCacheRefresh: X,
		useEffectEvent: sh
	};
	function cg(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : E({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var Z = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = T2(), i = of(r);
			i.payload = t, n != null && (i.callback = n), (t = sf(e, i, r)) !== null && (t4(t, e, r), cf(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = T2(), i = of(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), (t = sf(e, i, r)) !== null && (t4(t, e, r), cf(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = T2(), r = of(n);
			r.tag = 2, t != null && (r.callback = t), (t = sf(e, r, n)) !== null && (t4(t, e, n), cf(t, e, n));
		}
	};
	function lg(e, t, n, r, i, a, o) {
		return typeof (e = e.stateNode).shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !cs(n, r) || !cs(i, a) : !0;
	}
	function ug(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && Z.enqueueReplaceState(t, t.state, null);
	}
	function dg(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = E({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function fg(e) {
		fc(e);
	}
	function pg(e) {
		console.error(e);
	}
	function mg(e) {
		fc(e);
	}
	function hg(e, t) {
		try {
			(0, e.onUncaughtError)(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function gg(e, t, n) {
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
	function _g(e, t, n) {
		return n = of(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			hg(e, t);
		}, n;
	}
	function vg(e) {
		return e = of(e), e.tag = 3, e;
	}
	function yg(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				gg(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			gg(t, n, r), typeof i != "function" && (f2 === null ? f2 = new Set([this]) : f2.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function bg(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if ((t = n.alternate) !== null && pu(t, n, a, !0), (n = bf.current) !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return xf === null ? p4() : n.alternate === null && Ey === 0 && (Ey = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === md ? n.flags |= 16384 : ((t = n.updateQueue) === null ? n.updateQueue = new Set([r]) : t.add(r), c3(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === md ? n.flags |= 16384 : ((t = n.updateQueue) === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue) === null ? t.retryQueue = new Set([r]) : n.add(r), c3(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return c3(e, r, a), p4(), !1;
		}
		if (Sl) return (t = bf.current) === null ? (r !== Tl && (t = Error(i(423), { cause: r }), au(al(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = al(r, n), a = _g(e.stateNode, r, a), lf(e, a), Ey !== 4 && (Ey = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== Tl && (e = Error(i(422), { cause: r }), au(al(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = al(o, n), a2 === null ? a2 = [o] : a2.push(o), Ey !== 4 && (Ey = 2), t === null) return !0;
		r = al(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = _g(n.stateNode, r, e), lf(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (f2 === null || !f2.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = vg(a), yg(a, e, n, r), lf(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var xg = Error(i(461)), Sg = !1;
	function Cg(e, t, n, r) {
		t.child = e === null ? tf(t, null, n, r) : ef(t, e.child, n, r);
	}
	function wg(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return mu(t), r = _p(e, t, n, o, a, i), s = xp(), e !== null && !Sg ? (Sp(e, t, i), w_(e, t, i)) : (Sl && s && _l(t), t.flags |= 1, Cg(e, t, r, i), t.child);
	}
	function Tg(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !q(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Eg(e, t, a, r, i)) : (e = Ec(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !T_(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? cs : n, n(o, r) && e.ref === t.ref) return w_(e, t, i);
		}
		return t.flags |= 1, e = wc(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function Eg(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (cs(a, r) && e.ref === t.ref) {
				if (Sg = !1, t.pendingProps = r = a, T_(e, i)) e.flags & 131072 && (Sg = !0);
				else return t.lanes = e.lanes, w_(e, t, i);
			}
		}
		return s_(e, t, n, r, i);
	}
	function e_(e, t, n, r) {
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
				return n_(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && ld(t, a === null ? null : a.cachePool), a === null ? vf() : _f(t, a), wf(t);
			else return r = t.lanes = 536870912, n_(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && ld(t, null), vf(), Tf()) : (ld(t, a.cachePool), _f(t, a), Tf(), t.memoizedState = null);
		return Cg(e, t, i, n), t.child;
	}
	function t_(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function n_(e, t, n, r, i) {
		var a = cd();
		return a = a === null ? null : {
			parent: xu._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && ld(t, null), vf(), wf(t), e !== null && pu(e, t, r, !0), t.childLanes = i, null;
	}
	function r_(e, t) {
		return t = g_({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function i_(e, t, n) {
		return ef(t, e.child, null, n), e = r_(t, t.pendingProps), e.flags |= 2, Ef(t), t.memoizedState = null, e;
	}
	function a_(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (Sl) {
				if (r.mode === "hidden") return e = r_(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, t_(null, e);
				if (Cf(t), (e = xl) ? (e = T8(e, wl), (e = e !== null && e.data === "&" ? e : null) !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: fl === null ? null : {
						id: pl,
						overflow: ml
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = nl(e), n.return = t, t.child = n, bl = t, xl = null)) : e = null, e === null) throw El(t);
				return t.lanes = 536870912, null;
			}
			return r_(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (Cf(t), a) {
				if (t.flags & 256) t.flags &= -257, t = i_(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (Sg || pu(e, t, n, !1), a = (n & e.childLanes) !== 0, Sg || a) {
				if (hf.current === null) {
					if ((r = vy) !== null && (s = dn(r, n)) !== 0 && s !== o.retryLane) throw o.retryLane = s, yc(e, s), t4(r, e, s), xg;
					p4();
				}
				t = i_(e, t, n);
			} else e = o.treeContext, xl = nx(s.nextSibling), bl = t, Sl = !0, Cl = null, wl = !1, e !== null && yl(t, e), t = r_(t, r), t.flags |= 0x8001000;
			return t;
		}
		return e = wc(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function o_(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function s_(e, t, n, r, i) {
		return mu(t), n = _p(e, t, n, r, void 0, i), r = xp(), e !== null && !Sg ? (Sp(e, t, i), w_(e, t, i)) : (Sl && r && _l(t), t.flags |= 1, Cg(e, t, n, i), t.child);
	}
	function c_(e, t, n, r, i, a) {
		return mu(t), t.updateQueue = null, n = yp(t, r, n, i), vp(e), r = xp(), e !== null && !Sg ? (Sp(e, t, a), w_(e, t, a)) : (Sl && r && _l(t), t.flags |= 1, Cg(e, t, n, a), t.child);
	}
	function l_(e, t, n, r, i) {
		if (mu(t), t.stateNode === null) {
			var a = K, o = n.contextType;
			typeof o == "object" && o && (a = hu(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = Z, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, rf(t), o = n.contextType, a.context = typeof o == "object" && o ? hu(o) : K, a.state = t.memoizedState, typeof (o = n.getDerivedStateFromProps) == "function" && (cg(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && Z.enqueueReplaceState(a, a.state, null), ff(t, r, a, i), df(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = dg(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = K, typeof u == "object" && u && (o = hu(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && ug(t, a, r, o), nf = !1;
			var f = t.memoizedState;
			a.state = f, ff(t, r, a, i), df(), l = t.memoizedState, s || f !== l || nf ? (typeof d == "function" && (cg(t, n, d, r), l = t.memoizedState), (c = nf || lg(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, af(e, t), o = t.memoizedProps, u = dg(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = K, typeof l == "object" && l && (c = hu(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && ug(t, a, r, c), nf = !1, f = t.memoizedState, a.state = f, ff(t, r, a, i), df();
			var p = t.memoizedState;
			o !== d || f !== p || nf || e !== null && e.dependencies !== null && J(e.dependencies) ? (typeof s == "function" && (cg(t, n, s, r), p = t.memoizedState), (u = nf || lg(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && J(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, o_(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = ef(t, e.child, null, i), t.child = ef(t, null, n, i)) : Cg(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = w_(e, t, i), e;
	}
	function u_(e, t, n, r) {
		return ru(), t.flags |= 256, Cg(e, t, n, r), t.child;
	}
	var d_ = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function f_(e) {
		return {
			baseLanes: e,
			cachePool: ud()
		};
	}
	function p_(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= r2), e;
	}
	function m_(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(ep.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (Sl) {
				if (i ? Sf(t) : Tf(), (e = xl) ? (e = T8(e, wl), (e = e !== null && e.data !== "&" ? e : null) !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: fl === null ? null : {
						id: pl,
						overflow: ml
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = nl(e), n.return = t, t.child = n, bl = t, xl = null)) : e = null, e === null) throw El(t);
				return t.lanes = ex(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (Tf(), i = t.mode, a = g_({
				mode: "hidden",
				children: a
			}, i), r = el(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = f_(n), r.childLanes = p_(e, o, n), t.memoizedState = d_, t_(null, r)) : (Sf(t), h_(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return v_(e, t, a, o, r, c, s, n);
		}
		return i ? (Tf(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = wc(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 0x47f00000, c === null ? (i = el(i, a, n, null), i.flags |= 2) : i = wc(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, t_(null, r), r = t.child, (i = e.child.memoizedState) === null ? i = f_(n) : ((a = i.cachePool) === null ? a = ud() : (s = xu._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = p_(e, o, n), t.memoizedState = d_, t_(e.child, r)) : (Sf(t), n = e.child, e = n.sibling, n = wc(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && ((o = t.deletions) === null ? (t.deletions = [e], t.flags |= 16) : o.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function h_(e, t) {
		return t = g_({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function g_(e, t) {
		return e = Cc(22, e, null, t), e.lanes = 0, e;
	}
	function __(e, t, n) {
		return ef(t, e.child, null, n), e = h_(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function v_(e, t, n, r, a, o, s, c) {
		if (n) return t.flags & 256 ? (Sf(t), t.flags &= -257, __(e, t, c)) : t.memoizedState === null ? (Tf(), o = a.fallback, s = t.mode, a = g_({
			mode: "visible",
			children: a.children
		}, s), o = el(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, ef(t, e.child, null, c), a = t.child, a.memoizedState = f_(c), a.childLanes = p_(e, r, c), t.memoizedState = d_, t_(null, a)) : (Tf(), t.child = e.child, t.flags |= 128, null);
		if (Sf(t), ex(o)) {
			if (r = o.nextSibling && o.nextSibling.dataset) var l = r.dgst;
			return (r = l) !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, au({
				value: a,
				source: null,
				stack: null
			})), __(e, t, c);
		}
		if (Sg || pu(e, t, c, !1), r = (c & e.childLanes) !== 0, Sg || r) {
			if (hf.current !== null) return __(e, t, c);
			if ((r = vy) !== null && (a = dn(r, c)) !== 0 && a !== s.retryLane) throw s.retryLane = a, yc(e, a), t4(r, e, a), xg;
			return E8(o) || p4(), __(e, t, c);
		}
		return E8(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, xl = nx(o.nextSibling), bl = t, Sl = !0, Cl = null, wl = !1, e !== null && yl(t, e), t = h_(t, a.children), t.flags |= 0x8001000, t);
	}
	function y_(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), du(e.return, t, n);
	}
	function b_(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && rp(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function x_(e, t, n, r, i, a) {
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
	function S_(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function C_(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = ep.current;
		if (t.flags & 128) return tp(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, tp(t, o), i === "backwards" && e !== null ? (S_(e), Cg(e, t, r, n), S_(e)) : Cg(e, t, r, n), r = Sl ? ll : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && y_(e, n, t);
			else if (e.tag === 19) y_(e, n, t);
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
				(n = b_(t.child)) === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, S_(t)), x_(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if ((e = i.alternate) !== null && rp(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				x_(t, !0, n, null, a, r);
				break;
			case "together":
				x_(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: (n = b_(t.child)) === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), x_(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function Q(e, t, n) {
		var r = t.pendingProps;
		return lu(t, t.type, r.value), Cg(e, t, r.children, n), t.child;
	}
	function w_(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), e2 |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (pu(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = wc(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = wc(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function T_(e, t) {
		return (e.lanes & t) !== 0 || !!((e = e.dependencies) !== null && J(e));
	}
	function E_(e, t, n) {
		switch (t.tag) {
			case 3:
				ye(t, t.stateNode.containerInfo), lu(t, xu, e.memoizedState.cache), ru();
				break;
			case 27:
			case 5:
				xe(t);
				break;
			case 4:
				ye(t, t.stateNode.containerInfo);
				break;
			case 10:
				lu(t, t.type, t.memoizedProps.value);
				break;
			case 31:
				if (t.memoizedState !== null) return t.flags |= 128, Cf(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return Sf(t), t.flags |= 128, null;
					r = pu(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? m_(e, t, n) : (Sf(t), (e = w_(e, t, n)) === null ? null : e.sibling);
				}
				Sf(t);
				break;
			case 19:
				if (t.flags & 128) return C_(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (pu(e, t, n, !1), (n & t.childLanes) !== 0), i) {
					if (r) return C_(e, t, n);
					t.flags |= 128;
				}
				if ((i = t.memoizedState) !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), tp(t, ep.current), r) break;
				return null;
			case 22: return t.lanes = 0, e_(e, t, n, t.pendingProps);
			case 24: lu(t, xu, e.memoizedState.cache);
		}
		return w_(e, t, n);
	}
	function e1(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) Sg = !0;
			else {
				if (!T_(e, n) && !(t.flags & 128)) return Sg = !1, E_(e, t, n);
				Sg = !!(e.flags & 131072);
			}
		} else Sg = !1, Sl && t.flags & 1048576 && gl(t, ll, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				e: {
					var r = t.pendingProps;
					if (e = _d(t.elementType), t.type = e, typeof e == "function") q(e) ? (r = dg(e, r), t.tag = 1, t = l_(null, t, e, r, n)) : (t.tag = 0, t = s_(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === F) {
								t.tag = 11, t = wg(null, t, e, r, n);
								break e;
							}
							if (a === R) {
								t.tag = 14, t = Tg(null, t, e, r, n);
								break e;
							}
							if (a === P) {
								t.tag = 10, t.type = e, t = Q(null, t, n);
								break e;
							}
						}
						throw t = se(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return s_(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = dg(r, t.pendingProps), l_(e, t, r, a, n);
			case 3:
				e: {
					if (ye(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, af(e, t), ff(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, lu(t, xu, r), r !== o.cache && fu(t, [xu], n, !0), df(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = u_(e, t, r, n);
							break e;
						}
						if (r !== a) {
							a = al(Error(i(424)), t), au(a), t = u_(e, t, r, n);
							break e;
						}
						for (e = (e = t.stateNode.containerInfo).nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, xl = nx(e.firstChild), bl = t, Sl = !0, Cl = null, wl = !0, n = tf(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling;
					} else {
						if (ru(), r === a) {
							t = w_(e, t, n);
							break e;
						}
						Cg(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return o_(e, t), e === null ? (n = gx(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : Sl || (t.stateNode = ob(t.type, t.pendingProps, _e.current, t)) : t.memoizedState = gx(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return xe(t), e === null && Sl && (r = t.stateNode = sx(t.type, t.pendingProps, _e.current), bl = t, wl = !0, a = xl, hb(t.type) ? (rx = a, xl = nx(r.firstChild)) : xl = a), Cg(e, t, t.pendingProps.children, n), o_(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && Sl && ((a = r = xl) && ((r = C8(r, t.type, t.pendingProps, wl)) === null ? a = !1 : (t.stateNode = r, bl = t, xl = nx(r.firstChild), wl = !1, a = !0)), a || El(t)), xe(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, sb(a, o) ? r = null : s !== null && sb(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = _p(e, t, bp, null, null, n), _5._currentValue = a), o_(e, t), Cg(e, t, r, n), t.child;
			case 6: return e === null && Sl && ((e = n = xl) && ((n = w8(n, t.pendingProps, wl)) === null ? e = !1 : (t.stateNode = n, bl = t, xl = null, e = !0)), e || El(t)), null;
			case 13: return m_(e, t, n);
			case 4: return ye(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = ef(t, null, r, n) : Cg(e, t, r, n), t.child;
			case 11: return wg(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, o_(e, t), Cg(e, t, r, n), t.child;
			case 8:
			case 12: return Cg(e, t, t.pendingProps.children, n), t.child;
			case 10: return Q(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, mu(t), a = hu(a), r = r(a), t.flags |= 1, Cg(e, t, r, n), t.child;
			case 14: return Tg(e, t, t.type, t.pendingProps, n);
			case 15: return Eg(e, t, t.type, t.pendingProps, n);
			case 19: return C_(e, t, n);
			case 31: return a_(e, t, n);
			case 22: return e_(e, t, n, t.pendingProps);
			case 24: return mu(t), r = hu(xu), e === null ? ((a = cd()) === null && (a = vy, o = Su(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, rf(t), lu(t, xu, a)) : ((e.lanes & n) !== 0 && (af(e, t), ff(t, null, null, n), df()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, lu(t, xu, r), r !== a.cache && fu(t, [xu], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), lu(t, xu, r))), Cg(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), (r = t.pendingProps).name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : Sl && _l(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : o_(e, t), Cg(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function t1(e) {
		e.flags |= 4;
	}
	function n1(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? i5(t, r) : i5(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (u4()) e.flags |= 8192;
				else throw vd = md, fd;
			}
		} else e.flags &= -16777217;
	}
	function r1(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !a5(t)) {
			if (u4()) e.flags |= 8192;
			else throw vd = md, fd;
		}
	}
	function i1(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : an(), e.lanes |= t, i2 |= t);
	}
	function a1(e, t) {
		if (!Sl) switch (e.tailMode) {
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
	function o1(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 0x47f00000, r |= i.flags & 0x47f00000, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function s1(e, t, n) {
		var r = t.pendingProps;
		switch (vl(t), t.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14:
			case 1: return o1(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), uu(xu), be(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (nu(t) ? t1(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, iu())), o1(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (t1(t), o === null ? (o1(t), n1(t, a, null, r, n)) : (o1(t), r1(t, o))) : o ? o === e.memoizedState ? (o1(t), t.flags &= -16777217) : (t1(t), o1(t), r1(t, o)) : ((e = e.memoizedProps) !== r && t1(t), o1(t), n1(t, a, e, r, n)), null;
			case 27:
				if (Se(t), n = _e.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && t1(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return o1(t), t.subtreeFlags &= -33554433, null;
					}
					e = he.current, nu(t) ? eu(t, e) : (e = sx(a, r, n), t.stateNode = e, t1(t));
				}
				return o1(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (Se(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && t1(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return o1(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = he.current, nu(t)) eu(t, o);
					else {
						var s = rb(_e.current);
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
						o[_n] = t, o[vn] = r;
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
						switch (t.stateNode = o, C6(o, a, r), a) {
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
						r && t1(t);
					}
				}
				return o1(t), t.subtreeFlags &= -33554433, n1(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && t1(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = _e.current, nu(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, (a = bl) !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[_n] = t, (e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || b6(e.nodeValue, n))) || El(t, !0);
					} else e = rb(e).createTextNode(r), e[_n] = t, t.stateNode = e;
				}
				return o1(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = nu(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(557));
							e[_n] = t;
						} else ru(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						o1(t), e = !1;
					} else n = iu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (Ef(t), t) : (Ef(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return o1(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = nu(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, !(a = a === null ? null : a.dehydrated)) throw Error(i(317));
							a[_n] = t;
						} else ru(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						o1(t), a = !1;
					} else a = iu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (Ef(t), t) : (Ef(t), null);
				}
				return Ef(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), i1(t, t.updateQueue), o1(t), null);
			case 4: return be(), e === null && u6(t.stateNode.containerInfo), t.flags |= 67108864, o1(t), null;
			case 10: return uu(t.type), o1(t), null;
			case 19:
				if (np(t), (r = t.memoizedState) === null) return o1(t), null;
				if (a = !!(t.flags & 128), (o = r.rendering) === null) {
					if (a) a1(r, !1);
					else {
						if (Ey !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if ((o = rp(e)) !== null) {
								for (t.flags |= 128, a1(r, !1), e = o.updateQueue, t.updateQueue = e, i1(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) Tc(n, e), n = n.sibling;
								return tp(t, ep.current & 1 | 2), Sl && hl(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && ct() > u2 && (t.flags |= 128, a = !0, a1(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if ((e = rp(o)) !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, i1(t, e), a1(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !Sl) return o1(t), null;
						} else 2 * ct() - r.renderingStartTime > u2 && n !== 536870912 && (t.flags |= 128, a = !0, a1(r, !1), t.lanes = 4194304);
					}
					r.isBackwards ? (o.sibling = t.child, t.child = o) : ((e = r.last) === null ? t.child = o : e.sibling = o, r.last = o);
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
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = ct(), e.sibling = null, o = ep.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || Sl ? tp(t, o) : (n = o, H(bf, t), H(ep, n), xf === null && (xf = t)), Sl && hl(t, r.treeForkCount), e;
				}
				return o1(t), null;
			case 22:
			case 23: return Ef(t), yf(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (o1(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : o1(t), (n = t.updateQueue) !== null && i1(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && me(sd), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), uu(xu), o1(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, o1(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function c1(e, t) {
		switch (vl(t), t.tag) {
			case 1: return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return uu(xu), be(), (e = t.flags) & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return Se(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (Ef(t), t.alternate === null) throw Error(i(340));
					ru();
				}
				return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (Ef(t), (e = t.memoizedState) !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					ru();
				}
				return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return np(t), (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, (e = t.memoizedState) !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return be(), null;
			case 10: return uu(t.type), null;
			case 22:
			case 23: return Ef(t), yf(), e !== null && me(sd), (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return uu(xu), null;
			default: return null;
		}
	}
	function l1(e, t) {
		switch (vl(t), t.tag) {
			case 3:
				uu(xu), be();
				break;
			case 26:
			case 27:
			case 5:
				Se(t);
				break;
			case 4:
				be();
				break;
			case 31:
				t.memoizedState !== null && Ef(t);
				break;
			case 13:
				Ef(t);
				break;
			case 19:
				np(t);
				break;
			case 10:
				uu(t.type);
				break;
			case 22:
			case 23:
				Ef(t), yf(), e !== null && me(sd);
				break;
			case 24: uu(xu);
		}
	}
	function u1(e, t) {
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
			s3(t, t.return, e);
		}
	}
	function d1(e, t, n) {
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
								s3(i, c, e);
							}
						}
					}
					r = r.next;
				} while (r !== a);
			}
		} catch (e) {
			s3(t, t.return, e);
		}
	}
	function f1(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				mf(t, n);
			} catch (t) {
				s3(e, e.return, t);
			}
		}
	}
	function p1(e, t, n) {
		n.props = dg(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			s3(e, t, n);
		}
	}
	function m1(e, t) {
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
						var i = e.stateNode, a = lc(e.memoizedProps, i);
						(i.ref === null || i.ref.name !== a) && (i.ref = e8(a)), r = i.ref;
						break;
					case 7:
						if (e.stateNode === null) {
							var o = new t8(e);
							f(e.child, !1, v8, o, void 0, void 0), e.stateNode = o;
						}
						r = e.stateNode;
						break;
					default: r = e.stateNode;
				}
				typeof n == "function" ? e.refCleanup = n(r) : n.current = r;
			}
		} catch (n) {
			s3(e, t, n);
		}
	}
	function h1(e, t) {
		var n = e.ref, r = e.refCleanup;
		if (n !== null) {
			if (typeof r == "function") try {
				r();
			} catch (n) {
				s3(e, t, n);
			} finally {
				e.refCleanup = null, (e = e.alternate) != null && (e.refCleanup = null);
			}
			else if (typeof n == "function") try {
				n(null);
			} catch (n) {
				s3(e, t, n);
			}
			else n.current = null;
		}
	}
	function g1(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) b8(e.stateNode, t[n]);
	}
	function _1(e) {
		for (var t = e.return; t !== null && (b1(t) && b8(e.stateNode, t.stateNode), !y1(t));) t = t.return;
	}
	function v1(e) {
		for (var t = e.return; t !== null && (b1(t) && x8(e.stateNode, t.stateNode), !y1(t));) t = t.return;
	}
	function y1(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function b1(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function x1(e) {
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
			s3(e, e.return, t);
		}
	}
	function S1(e, t, n) {
		try {
			var r = e.stateNode;
			T6(r, e.type, n, t), r[vn] = t;
		} catch (t) {
			s3(e, e.return, t);
		}
	}
	function C1(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && hb(e.type) || e.tag === 4;
	}
	function w1(e) {
		e: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || C1(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && hb(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function T1(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : ((t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).appendChild(i), (n = n._reactRootContainer) != null || t.onclick !== null || (t.onclick = pi)), g1(e, r), mr = !0;
		else if (i !== 4 && (i === 27 && (g1(e, r), r = null, hb(e.type) && (n = e.stateNode, t = null)), (e = e.child) !== null)) for (T1(e, t, n, r), e = e.sibling; e !== null;) T1(e, t, n, r), e = e.sibling;
	}
	function E1(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), g1(e, r), mr = !0;
		else if (i !== 4 && (i === 27 && (g1(e, r), r = null, hb(e.type) && (n = e.stateNode)), (e = e.child) !== null)) for (E1(e, t, n, r), e = e.sibling; e !== null;) E1(e, t, n, r), e = e.sibling;
	}
	function e0(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			C6(t, r, n), t[_n] = e, t[vn] = n;
		} catch (t) {
			s3(e, e.return, t);
		}
	}
	var t0 = !1, n0 = null;
	function r0(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (t0 = !0);
	}
	var i0 = null;
	function a0() {
		var e = i0;
		return i0 = null, e;
	}
	var o0 = 0;
	function s0(e, t, n, r, i) {
		return o0 = 0, c0(e.child, t, n, r, i);
	}
	function c0(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = xb(o);
					r.push(s), s.view && (a = !0);
				} else a || xb(o).view && (a = !0);
				t0 = !0, vb(o, o0 === 0 ? t : t + "_" + o0, n), o0++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || c0(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function l0(e, t) {
		for (; e !== null;) e.tag === 5 ? yb(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || l0(e.child, t), e = e.sibling;
	}
	function u0(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (u0(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				(t = dc(t.default, t.share)) !== "none" && (s0(e, n, t, null, !1) || l0(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function d0(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = lc(r, n), a = dc(r.default, n.paired ? r.share : r.enter);
			a === "none" ? u0(e) : s0(e, i, a, null, !1) ? (u0(e), n.paired || t || e4(e, r.onEnter)) : l0(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) d0(e, t), e = e.sibling;
		else u0(e);
	}
	function f0(e) {
		if (n0 !== null && n0.size !== 0) {
			var t = n0;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = dc(n.default, n.share);
								if (a !== "none" && (s0(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, e4(e, n.onShare)) : l0(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					f0(e);
				}
				e = e.sibling;
			}
		}
	}
	function p0(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = lc(t, e.stateNode), r = n0 === null ? void 0 : n0.get(n), i = dc(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (s0(e, n, i, null, !1) ? r === void 0 ? e4(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, n0.delete(n), e4(e, t.onShare)) : l0(e.child, !1)), n0 !== null && f0(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) p0(e), e = e.sibling;
		else n0 !== null && f0(e);
	}
	function m0(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = lc(t, e.stateNode);
				t = dc(t.default, t.update), e.flags &= -5, t !== "none" && s0(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && m0(e);
			e = e.sibling;
		}
	}
	function h0(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, l0(e.child, !1));
				}
				h0(e);
			}
			e = e.sibling;
		}
	}
	function g0(e) {
		if (e.tag === 30) e.stateNode.paired = null, l0(e.child, !1), h0(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) g0(e), e = e.sibling;
		else h0(e);
	}
	function _0(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? l0(e.child, !1) : e.subtreeFlags & 33554432 && _0(e), e = e.sibling;
	}
	function v0(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && o0 < a.length) {
					var l = a[o0], u = xb(c);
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
				e.flags & 4 && vb(c, o0 === 0 ? n : n + "_" + o0, i), s && e.flags & 4 || (i0 === null && (i0 = []), i0.push(c, o0 === 0 ? r : r + "_" + o0, t.memoizedProps)), o0++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : v0(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function y0(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = lc(n, r), a = dc(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(Sb);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				o0 = 0, i = v0(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || e4(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && y0(e, t);
			e = e.sibling;
		}
	}
	var b0 = !1, x0 = !1, S0 = !1, C0 = !1, w0 = typeof WeakSet == "function" ? WeakSet : Set, T0 = null, E0 = !1, ev = !1, tv = !1, nv = !1;
	function rv(e, t, n) {
		if (e = e.containerInfo, tb = T5, e = ps(e), ms(e)) {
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
		for (nb = {
			focusedElem: e,
			selectionRange: r
		}, T5 = !1, n = (n & 335544064) === n, T0 = t, t = n ? 9270 : 1024; T0 !== null;) {
			if (e = T0, n && (r = e.deletions) !== null) for (a = 0; a < r.length; a++) n && p0(r[a]);
			if (e.alternate === null && e.flags & 2) n && r0(e), iv(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && p0(r), iv(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && r0(e), iv(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, T0 = r) : (n && m0(e), iv(n));
			}
		}
		n0 = null;
	}
	function iv(e) {
		for (; T0 !== null;) {
			var t = T0, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = dg(t.type, a);
							n = o.getSnapshotBeforeUpdate(s, r), o.__reactInternalSnapshotBeforeUpdate = n;
						} catch (e) {
							s3(t, t.return, e);
						}
					}
					break;
				case 3:
					if (a & 1024) {
						if (r = t.stateNode.containerInfo, (n = r.nodeType) === 9) S8(r);
						else if (n === 1) switch (r.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								S8(r);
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
					n && r !== null && (n = lc(r.memoizedProps, r.stateNode), a = t.memoizedProps, (a = dc(a.default, a.update)) !== "none" && s0(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if ((r = t.sibling) !== null) {
				r.return = t.return, T0 = r;
				break;
			}
			T0 = t.return;
		}
	}
	function av(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				Tv(e, n), r & 4 && u1(5, n);
				break;
			case 1:
				if (Tv(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						s3(n, n.return, e);
					}
					else {
						var i = dg(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							s3(n, n.return, e);
						}
					}
				}
				r & 64 && f1(n), r & 512 && m1(n, n.return);
				break;
			case 3:
				if (Tv(e, n), r & 64 && (e = n.updateQueue) !== null) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
						case 1: t = n.child.stateNode;
					}
					try {
						mf(e, t);
					} catch (e) {
						s3(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && e0(n);
			case 26:
			case 5:
				Tv(e, n), t === null && r & 4 && x1(n), r & 512 && m1(n, n.return);
				break;
			case 12:
				Tv(e, n);
				break;
			case 31:
				Tv(e, n), r & 4 && mv(e, n);
				break;
			case 13:
				Tv(e, n), r & 4 && hv(e, n), r & 64 && (e = n.memoizedState) !== null && (e = e.dehydrated) !== null && (n = d3.bind(null, n), tx(e, n));
				break;
			case 22:
				if (!(r = n.memoizedState !== null || b0)) {
					var a = t !== null && t.memoizedState !== null || x0;
					t = b0, i = x0, b0 = r, (x0 = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), ey(e, n, r)) : Tv(e, n), b0 = t, x0 = i;
				}
				break;
			case 30:
				Tv(e, n), r & 512 && m1(n, n.return);
				break;
			case 7: r & 512 && m1(n, n.return);
			default: Tv(e, n);
		}
	}
	function ov(e, t) {
		for (e = e.child; e !== null;) sv(e, t), e = e.sibling;
	}
	function sv(e, t) {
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
					s3(e, e.return, t);
				}
				cv(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, mr = !0;
				} catch (t) {
					s3(e, e.return, t);
				}
				break;
			case 18:
				try {
					var s = e.stateNode;
					t ? _b(s, !0) : _b(e.stateNode, !1);
				} catch (t) {
					s3(e, e.return, t);
				}
				break;
			case 22:
			case 23:
				e.memoizedState === null && ov(e, t);
				break;
			default: ov(e, t);
		}
	}
	function cv(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			e: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						sv(n, r);
						break e;
					case 22:
						n.memoizedState === null && cv(n, r);
						break e;
					default: cv(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function lv(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, lv(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode) !== null && En(t), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var uv = null, dv = !1;
	function fv(e, t, n) {
		for (n = n.child; n !== null;) pv(e, t, n), n = n.sibling;
	}
	function pv(e, t, n) {
		if (vt && typeof vt.onCommitFiberUnmount == "function") try {
			vt.onCommitFiberUnmount(_t, n);
		} catch {}
		switch (n.tag) {
			case 26:
				x0 || h1(n, t), fv(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !x0 && (n = n.stateNode).parentNode.removeChild(n);
				break;
			case 27:
				x0 || h1(n, t), v1(n);
				var r = uv, i = dv;
				hb(n.type) && (uv = n.stateNode, dv = !1), fv(e, t, n), cx(n.stateNode, n.type, n.memoizedProps), uv = r, dv = i;
				break;
			case 5: x0 || h1(n, t), v1(n);
			case 6:
				if (n.tag === 6 && v1(n), r = uv, i = dv, uv = null, fv(e, t, n), uv = r, dv = i, uv !== null) {
					if (dv) try {
						(uv.nodeType === 9 ? uv.body : uv.nodeName === "HTML" ? uv.ownerDocument.body : uv).removeChild(n.stateNode), mr = !0;
					} catch (e) {
						s3(n, t, e);
					}
					else try {
						uv.removeChild(n.stateNode), mr = !0;
					} catch (e) {
						s3(n, t, e);
					}
				}
				break;
			case 18:
				uv !== null && (dv ? (e = uv, gb(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), w7(e)) : gb(uv, n.stateNode));
				break;
			case 4:
				r = uv, i = dv, uv = n.stateNode.containerInfo, dv = !0, fv(e, t, n), uv = r, dv = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				d1(2, n, t), x0 || d1(4, n, t), fv(e, t, n);
				break;
			case 1:
				x0 || (h1(n, t), typeof (r = n.stateNode).componentWillUnmount == "function" && p1(n, t, r)), fv(e, t, n);
				break;
			case 21:
				fv(e, t, n);
				break;
			case 22:
				x0 = (r = x0) || n.memoizedState !== null, fv(e, t, n), x0 = r;
				break;
			case 30:
				h1(n, t), fv(e, t, n);
				break;
			case 7:
				x0 || h1(n, t), fv(e, t, n);
				break;
			default: fv(e, t, n);
		}
	}
	function mv(e, t) {
		if (t.memoizedState === null && (e = t.alternate) !== null && (e = e.memoizedState) !== null) {
			e = e.dehydrated;
			try {
				w7(e);
			} catch (e) {
				s3(t, t.return, e);
			}
		}
	}
	function hv(e, t) {
		if (t.memoizedState === null && (e = t.alternate) !== null && (e = e.memoizedState) !== null && (e = e.dehydrated) !== null) try {
			w7(e);
		} catch (e) {
			s3(t, t.return, e);
		}
	}
	function gv(e) {
		switch (e.tag) {
			case 31:
			case 13:
			case 19:
				var t = e.stateNode;
				return t === null && (t = e.stateNode = new w0()), t;
			case 22: return e = e.stateNode, (t = e._retryCache) === null && (t = e._retryCache = new w0()), t;
			default: throw Error(i(435, e.tag));
		}
	}
	function _v(e, t) {
		var n = gv(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = f3.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function vv(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var a = 0; a < r.length; a++) {
			var o = r[a], s = e, c = t, l = c;
			e: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (hb(l.type)) {
							uv = l.stateNode, dv = !1;
							break e;
						}
						break;
					case 5:
						uv = l.stateNode, dv = !1;
						break e;
					case 3:
					case 4:
						uv = l.stateNode.containerInfo, dv = !0;
						break e;
				}
				l = l.return;
			}
			if (uv === null) throw Error(i(160));
			pv(s, c, o), uv = null, dv = !1, (s = o.alternate) !== null && (s.return = null), o.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) bv(t, e, n), t = t.sibling;
	}
	var yv = null;
	function bv(e, t, n) {
		var r = e.alternate, a = e.flags;
		switch (e.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (a & 4 && (r = e.updateQueue, (r = r === null ? null : r.events) !== null)) for (var o = 0; o < r.length; o++) {
					var s = r[o];
					s.ref.impl = s.nextImpl;
				}
				vv(t, e, n), xv(e), a & 4 && (d1(3, e, e.return), u1(3, e), d1(5, e, e.return));
				break;
			case 1:
				vv(t, e, n), xv(e), a & 512 && (x0 || r === null || h1(r, r.return)), a & 64 && b0 && (e = e.updateQueue) !== null && (t = e.callbacks) !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t));
				break;
			case 26:
				if (o = yv, vv(t, e, n), xv(e), a & 512 && (x0 || r === null || h1(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (b0) e.stateNode = ob(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									e: {
										t = e.type, n = e.memoizedProps, a = o.ownerDocument || o;
										t: switch (t) {
											case "title":
												(!(r = a.getElementsByTagName("title")[0]) || r[wn] || r[_n] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), C6(r, t, n), r[_n] = e, ir(r), t = r;
												break e;
											case "link":
												if (o = t5("link", "href", a).get(t + (n.href || ""))) {
													for (s = 0; s < o.length; s++) if ((r = o[s]).getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && r.getAttribute("rel") === (n.rel == null ? null : n.rel) && r.getAttribute("title") === (n.title == null ? null : n.title) && r.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), C6(r, t, n), a.head.appendChild(r);
												break;
											case "meta":
												if (o = t5("meta", "content", a).get(t + (n.content || ""))) {
													for (s = 0; s < o.length; s++) if ((r = o[s]).getAttribute("content") === (n.content == null ? null : "" + n.content) && r.getAttribute("name") === (n.name == null ? null : n.name) && r.getAttribute("property") === (n.property == null ? null : n.property) && r.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && r.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), C6(r, t, n), a.head.appendChild(r);
												break;
											default: throw Error(i(468, t));
										}
										r[_n] = e, ir(r), t = r;
									}
									e.stateNode = t;
								}
							} else b0 || n5(o, e.type, e.stateNode);
						} else e.stateNode = Cx(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && S1(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode) === null || x0 || t.parentNode.removeChild(t) : a.count--, n === null ? b0 || n5(o, e.type, e.stateNode) : Cx(o, n, e.memoizedProps));
				}
				break;
			case 27:
				vv(t, e, n), xv(e), a & 512 && (x0 || r === null || h1(r, r.return)), r !== null && a & 4 && S1(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = S0, S0 = !1, vv(t, e, n), S0 = o, xv(e), a & 512 && (x0 || r === null || h1(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						ai(t, ""), mr = !0;
					} catch (t) {
						s3(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, S1(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (C0 = !0);
				break;
			case 6:
				if (vv(t, e, n), xv(e), a & 4) {
					if (e.stateNode === null) throw Error(i(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, mr = !0;
					} catch (t) {
						s3(e, e.return, t);
					}
				}
				break;
			case 3:
				if (mr = !1, e5 = null, o = yv, yv = fx(t.containerInfo), vv(t, e, n), yv = o, xv(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					w7(t.containerInfo);
				} catch (t) {
					s3(e, e.return, t);
				}
				C0 && (C0 = !1, Sv(e)), mr = !1;
				break;
			case 4:
				a = S0, S0 = b0, r = hr(), o = yv, yv = fx(e.stateNode.containerInfo), vv(t, e, n), xv(e), yv = o, mr && ev && (tv = !0), mr = r, S0 = a;
				break;
			case 12:
				vv(t, e, n), xv(e);
				break;
			case 31:
				vv(t, e, n), xv(e), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, _v(e, t));
				break;
			case 13:
				vv(t, e, n), xv(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (c2 = ct()), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, _v(e, t));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = b0, l = x0, u = S0;
				b0 = c || o, S0 = u || o, x0 = l || s, vv(t, e, n), x0 = l, S0 = u, b0 = c, xv(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || b0 || x0 || (t = s || x0, n = b0, r = x0, b0 = o || b0, x0 = t, Ev(e, 2), b0 = n, x0 = r), !o && S0 || ov(e, o)), a & 4 && (t = e.updateQueue) !== null && (n = t.retryQueue) !== null && (t.retryQueue = null, _v(e, n));
				break;
			case 19:
				vv(t, e, n), xv(e), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, _v(e, t));
				break;
			case 30:
				a & 512 && (x0 || r === null || h1(r, r.return)), a = hr(), o = ev, s = (n & 335544064) === n, c = e.memoizedProps, ev = s && dc(c.default, c.update) !== "none", vv(t, e, n), xv(e), s && r !== null && mr && (e.flags |= 4), ev = o, mr = a;
				break;
			case 21: break;
			case 7: a & 512 && (x0 || r === null || h1(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: vv(t, e, n), xv(e);
		}
	}
	function xv(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (C1(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (b1(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (y1(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						E1(e, w1(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (ai(l, ""), n.flags &= -33), E1(e, w1(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						T1(e, w1(e), u, s);
						break;
					default: throw Error(i(161));
				}
			} catch (t) {
				s3(e, e.return, t);
			}
			e.flags &= -3;
		}
		t & 4096 && (e.flags &= -4097);
	}
	function Sv(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			Sv(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, T5 = !0, t.reset(), T5 = !1), e = e.sibling;
		}
	}
	function Cv(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) wv(t, e), t = t.sibling;
		else y0(t, !1);
	}
	function wv(e, t) {
		var n = e.alternate;
		if (n === null) d0(e, !1);
		else switch (e.tag) {
			case 3:
				if (nv = E0 = !1, a0(), Cv(t, e), !E0 && !tv) {
					if ((e = i0) !== null) for (var r = 0; r < e.length; r += 3) {
						n = e[r];
						var i = e[r + 1];
						yb(n, e[r + 2]), (n = n.ownerDocument.documentElement) !== null && n.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + i + ")"
						});
					}
					e = t.containerInfo, (e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement) !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate({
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
					})), nv = !0;
				}
				i0 = null;
				break;
			case 5:
				Cv(t, e);
				break;
			case 4:
				r = E0, E0 = !1, Cv(t, e), E0 && (tv = !0), E0 = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? Cv(t, e) : d0(e, !1));
				break;
			case 30:
				r = E0, i = a0(), E0 = !1, Cv(t, e), E0 && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = lc(a, o), o = lc(n.memoizedProps, o);
				var s = dc(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, o0 = 0, t = v0(e, n, t, o, s, a, !0), o0 !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (e4(e, e.memoizedProps.onUpdate), i0 = i) : i !== null && (i.push.apply(i, i0), i0 = i), E0 = e.flags & 32 ? !0 : r;
				break;
			default: Cv(t, e);
		}
	}
	function Tv(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) av(e, t.alternate, t), t = t.sibling;
	}
	function Ev(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					d1(4, n, n.return), Ev(n, r);
					break;
				case 1:
					h1(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && p1(n, n.return, i), Ev(n, r);
					break;
				case 27: r & 2 && cx(n.stateNode, n.type, n.memoizedProps);
				case 5:
					h1(n, n.return), n.tag !== 5 && n.tag !== 27 || v1(n), Ev(n, r);
					break;
				case 6:
					v1(n);
					break;
				case 26:
					h1(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || x0 || i.parentNode.removeChild(i), Ev(n, r);
					break;
				case 22:
					n.memoizedState === null && Ev(n, r);
					break;
				case 30:
					h1(n, n.return), Ev(n, r);
					break;
				case 7: h1(n, n.return);
				default: Ev(n, r);
			}
			e = e.sibling;
		}
	}
	function ey(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					ey(i, a, n), u1(4, a);
					break;
				case 1:
					if (ey(i, a, n), r = a, typeof (i = r.stateNode).componentDidMount == "function") try {
						i.componentDidMount();
					} catch (e) {
						s3(r, r.return, e);
					}
					if (r = a, (i = r.updateQueue) !== null) {
						var c = r.stateNode;
						try {
							var l = i.shared.hiddenCallbacks;
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) pf(l[i], c);
						} catch (e) {
							s3(r, r.return, e);
						}
					}
					s && o & 64 && f1(a), m1(a, a.return);
					break;
				case 27: n & 2 && e0(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || _1(a), ey(i, a, n), s && r === null && o & 4 && x1(a), m1(a, a.return);
					break;
				case 6:
					_1(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || b0 || n5(fx(c.ownerDocument), a.type, c), ey(i, a, n), s && r === null && o & 4 && x1(a), m1(a, a.return);
					break;
				case 12:
					ey(i, a, n);
					break;
				case 31:
					ey(i, a, n), s && o & 4 && mv(i, a);
					break;
				case 13:
					ey(i, a, n), s && o & 4 && hv(i, a);
					break;
				case 22:
					a.memoizedState === null && ey(i, a, n), m1(a, a.return);
					break;
				case 30:
					ey(i, a, n), m1(a, a.return);
					break;
				case 7: m1(a, a.return);
				default: ey(i, a, n);
			}
			t = t.sibling;
		}
	}
	function ty(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Cu(n));
	}
	function ny(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), (t = t.memoizedState.cache) !== e && (t.refCount++, e != null && Cu(e));
	}
	function ry(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) iy(e, t, n, r), t = t.sibling;
		else i && _0(t);
	}
	function iy(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && g0(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				ry(e, t, n, r), a & 2048 && u1(9, t);
				break;
			case 1:
				ry(e, t, n, r);
				break;
			case 3:
				ry(e, t, n, r), i && nv && (e = e.containerInfo, (e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e).style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), (e = e.ownerDocument.documentElement) !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), (t = t.memoizedState.cache) !== a && (t.refCount++, a != null && Cu(a)));
				break;
			case 12:
				if (a & 2048) {
					ry(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						s3(t, t.return, e);
					}
				} else ry(e, t, n, r);
				break;
			case 31:
			case 13:
				ry(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && g0(t), o._visibility & 2 ? ry(e, t, n, r) : (o._visibility |= 2, ay(e, t, n, r, !!(t.subtreeFlags & 10256) || !1))) : (i && s !== null && s.memoizedState === null && g0(s), o._visibility & 2 ? ry(e, t, n, r) : oy(e, t)), a & 2048 && ty(s, t);
				break;
			case 24:
				ry(e, t, n, r), a & 2048 && ny(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate) !== null && (l0(a.child, !0), l0(t.child, !0)), ry(e, t, n, r);
				break;
			default: ry(e, t, n, r);
		}
	}
	function ay(e, t, n, r, i) {
		for (i &&= !!(t.subtreeFlags & 10256) || !1, t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					ay(a, o, s, c, i), u1(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, ay(a, o, s, c, i)) : u._visibility & 2 ? ay(a, o, s, c, i) : oy(a, o), i && l & 2048 && ty(o.alternate, o);
					break;
				case 24:
					ay(a, o, s, c, i), i && l & 2048 && ny(o.alternate, o);
					break;
				default: ay(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function oy(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					oy(n, r), i & 2048 && ty(r.alternate, r);
					break;
				case 24:
					oy(n, r), i & 2048 && ny(r.alternate, r);
					break;
				default: oy(n, r);
			}
			t = t.sibling;
		}
	}
	var sy = 8192;
	function cy(e, t, n) {
		if (e.subtreeFlags & sy) for (e = e.child; e !== null;) ly(e, t, n), e = e.sibling;
	}
	function ly(e, t, n) {
		switch (e.tag) {
			case 26:
				cy(e, t, n), e.flags & sy && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && s5(n, e)) : c5(n, yv, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				cy(e, t, n), e.flags & sy && (e = e.stateNode, (t & 335544128) === t && s5(n, e));
				break;
			case 3:
			case 4:
				var r = yv;
				yv = fx(e.stateNode.containerInfo), cy(e, t, n), yv = r;
				break;
			case 22:
				e.memoizedState === null && ((r = e.alternate) !== null && r.memoizedState !== null ? (r = sy, sy = 16777216, cy(e, t, n), sy = r) : cy(e, t, n));
				break;
			case 30:
				if ((e.flags & sy) !== 0 && (r = e.memoizedProps.name) != null && r !== "auto") {
					var i = e.stateNode;
					i.paired = null, n0 === null && (n0 = new Map()), n0.set(r, i);
				}
				cy(e, t, n);
				break;
			default: cy(e, t, n);
		}
	}
	function uy(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child) !== null) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function dy(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				T0 = r, my(r, e);
			}
			uy(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) fy(e), e = e.sibling;
	}
	function fy(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				dy(e), e.flags & 2048 && d1(9, e, e.return);
				break;
			case 3:
			case 12:
				dy(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, py(e)) : dy(e);
				break;
			default: dy(e);
		}
	}
	function py(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				T0 = r, my(r, e);
			}
			uy(e);
		}
		for (e = e.child; e !== null;) {
			switch ((t = e).tag) {
				case 0:
				case 11:
				case 15:
					d1(8, t, t.return), py(t);
					break;
				case 22:
					(n = t.stateNode)._visibility & 2 && (n._visibility &= -3, py(t));
					break;
				default: py(t);
			}
			e = e.sibling;
		}
	}
	function my(e, t) {
		for (; T0 !== null;) {
			var n = T0;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					d1(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: Cu(n.memoizedState.cache);
			}
			if ((r = n.child) !== null) r.return = n, T0 = r;
			else for (n = e; T0 !== null;) {
				r = T0;
				var i = r.sibling, a = r.return;
				if (lv(r), r === n) {
					T0 = null;
					break;
				}
				if (i !== null) {
					i.return = a, T0 = i;
					break;
				}
				T0 = a;
			}
		}
	}
	var hy = {
		getCacheForType: function(e) {
			var t = hu(xu), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return hu(xu).controller.signal;
		}
	}, gy = typeof WeakMap == "function" ? WeakMap : Map, _y = 0, vy = null, yy = null, by = 0, xy = 0, $ = null, Sy = !1, Cy = !1, wy = !1, Ty = 0, Ey = 0, e2 = 0, t2 = 0, n2 = 0, r2 = 0, i2 = 0, a2 = null, o2 = null, s2 = !1, c2 = 0, l2 = 0, u2 = 1e400, d2 = null, f2 = null, p2 = 0, m2 = null, h2 = null, g2 = 0, _2 = 0, v2 = null, y2 = null, b2 = null, x2 = null, S2 = null, C2 = 0, w2 = null;
	function T2() {
		return _y & 2 && by !== 0 ? by & -by : V.T === null ? mn() : E3();
	}
	function E2() {
		if (r2 === 0) {
			if (!(by & 536870912) || Sl) {
				var e = wt;
				!((wt <<= 1) & 3932160) && (wt = 262144), r2 = e;
			} else r2 = 536870912;
		}
		return (e = bf.current) !== null && (e.flags |= 32), r2;
	}
	function e4(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = e8(lc(e.memoizedProps, n))), x2 === null && (x2 = []), x2.push(t.bind(null, r));
		}
	}
	function t4(e, t, n) {
		(e === vy && (xy === 2 || xy === 9) || e.cancelPendingCommit !== null) && (c4(e, 0), a4(e, by, r2, !1)), sn(e, n), _y & 2 && e === vy || (e === vy && (!(_y & 2) && (t2 |= n), Ey === 4 && a4(e, by, r2, !1)), y3(e));
	}
	function n4(e, t, n) {
		if (_y & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || tn(e, t), a = r ? g4(e, t) : m4(e, t, !0), o = r;
		do {
			if (a === 0) {
				Cy && !r && a4(e, t, 0, !1);
				break;
			}
			if (n = e.current.alternate, o && !i4(n)) a = m4(e, t, !1), o = !1;
			else {
				if (a === 2) {
					if (o = t, e.errorRecoveryDisabledLanes & o) var s = 0;
					else s = e.pendingLanes & -536870913, s = s === 0 ? s & 536870912 ? 536870912 : 0 : s;
					if (s !== 0) {
						t = s;
						e: {
							var c = e;
							a = a2;
							var l = c.current.memoizedState.isDehydrated;
							if (l && (c4(c, s).flags |= 256), (s = m4(c, s, !1)) !== 2 && s !== 6) {
								if (wy && !l) {
									c.errorRecoveryDisabledLanes |= o, t2 |= o, a = 4;
									break e;
								}
								o = o2, o2 = a, o !== null && (o2 === null ? o2 = o : o2.push.apply(o2, o));
							}
							a = s;
						}
						if (o = !1, a !== 2) continue;
					}
				}
				if (a === 1) {
					c4(e, 0), a4(e, t, 0, !0);
					break;
				}
				e: {
					switch (r = e, o = a) {
						case 0:
						case 1: throw Error(i(345));
						case 4: if ((t & 4194048) !== t && (t & 62914560) !== t) break;
						case 6:
							a4(r, t, r2, !Sy);
							break e;
						case 2:
							o2 = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(i(329));
					}
					if ((t & 62914560) === t && (a = c2 + 300 - ct(), 10 < a)) {
						if (a4(r, t, r2, !Sy), en(r, 0, !0) !== 0) break e;
						g2 = t, r.timeoutHandle = lb(r4.bind(null, r, n, o2, d2, s2, t, r2, t2, i2, Sy, o, "Throttled", -0, 0), a);
						break e;
					}
					r4(r, n, o2, d2, s2, t, r2, t2, i2, Sy, o, null, -0, 0);
				}
				break;
			}
		} while (1);
		y3(e);
	}
	function r4(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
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
			unsuspend: pi
		}, n0 = null, ly(t, a, d), h && (m = d, h = e.containerInfo, (h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition) != null && (m.count++, m.waitingForViewTransition = !0, m = f5.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? c2 - ct() : (a & 4194048) === a ? l2 - ct() : 0, (m = u5(d, m)) !== null) ? (g2 = a, e.cancelPendingCommit = m(C4.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), a4(e, a, o, !l)) : C4(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function i4(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue) !== null && (n = n.stores) !== null) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!ss(a(), i)) return !1;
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
	function a4(e, t, n, r) {
		t = nn(e, t), t &= ~n2, t &= ~t2, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - bt(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && ln(e, n, t);
	}
	function o4() {
		return _y & 6 ? !0 : (b3(0, !1), !1);
	}
	function s4() {
		if (yy !== null) {
			if (xy === 0) var e = yy.return;
			else e = yy, cu = su = null, Cp(e), xd = null, Sd = 0, e = yy;
			for (; e !== null;) l1(e.alternate, e), e = e.return;
			yy = null;
		}
	}
	function c4(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, ub(n)), (n = e.cancelPendingCommit) !== null && (e.cancelPendingCommit = null, n()), g2 = 0, s4(), vy = e, yy = n = wc(e.current, null), by = t, xy = 0, $ = null, Sy = !1, Cy = tn(e, t), wy = !1, i2 = r2 = n2 = t2 = e2 = Ey = 0, o2 = a2 = null, s2 = !1, Ty = nn(e, t), gc(), n;
	}
	function l4(e, t) {
		ap = null, V.H = ig, t === dd || t === pd ? (t = yd(), xy = 3) : t === fd ? (t = yd(), xy = 4) : xy = t === xg ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, $ = t, yy === null && (Ey = 1, hg(e, al(t, e.current)));
	}
	function u4() {
		var e = bf.current;
		return e === null ? !0 : (by & 4194048) === by ? xf === null : (by & 62914560) === by || by & 536870912 ? e === xf : !1;
	}
	function d4() {
		var e = V.H;
		return V.H = ig, e === null ? ig : e;
	}
	function f4() {
		var e = V.A;
		return V.A = hy, e;
	}
	function p4() {
		Ey = 4, Sy || (by & 4194048) !== by && bf.current !== null || (Cy = !0), !(e2 & 0x7ffffff) && !(t2 & 0x7ffffff) || vy === null || a4(vy, by, r2, !1);
	}
	function m4(e, t, n) {
		var r = _y;
		_y |= 2;
		var i = d4(), a = f4();
		(vy !== e || by !== t) && (d2 = null, c4(e, t)), t = !1;
		var o = Ey;
		e: do
			try {
				if (xy !== 0 && yy !== null) {
					var s = yy, c = $;
					switch (xy) {
						case 8:
							s4(), o = 6;
							break e;
						case 3:
						case 2:
						case 9:
						case 6:
							bf.current === null && (t = !0);
							var l = xy;
							if (xy = 0, $ = null, b4(e, s, c, l), n && Cy) {
								o = 0;
								break e;
							}
							break;
						default: l = xy, xy = 0, $ = null, b4(e, s, c, l);
					}
				}
				h4(), o = Ey;
				break;
			} catch (t) {
				l4(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, cu = su = null, _y = r, V.H = i, V.A = a, yy === null && (vy = null, by = 0, gc()), o;
	}
	function h4() {
		for (; yy !== null;) v4(yy);
	}
	function g4(e, t) {
		var n = _y;
		_y |= 2;
		var r = d4(), a = f4();
		vy !== e || by !== t ? (d2 = null, u2 = ct() + 500, c4(e, t)) : Cy = tn(e, t);
		e: do
			try {
				if (xy !== 0 && yy !== null) {
					t = yy;
					var o = $;
					t: switch (xy) {
						case 1:
							xy = 0, $ = null, b4(e, t, o, 1);
							break;
						case 2:
						case 9:
							if (hd(o)) {
								xy = 0, $ = null, y4(t);
								break;
							}
							t = function() {
								xy !== 2 && xy !== 9 || vy !== e || (xy = 7), y3(e);
							}, o.then(t, t);
							break e;
						case 3:
							xy = 7;
							break e;
						case 4:
							xy = 5;
							break e;
						case 7:
							hd(o) ? (xy = 0, $ = null, y4(t)) : (xy = 0, $ = null, b4(e, t, o, 7));
							break;
						case 5:
							var s = null;
							switch (yy.tag) {
								case 26: s = yy.memoizedState;
								case 5:
								case 27:
									var c = yy;
									if (s ? a5(s) : c.stateNode.complete) {
										xy = 0, $ = null;
										var l = c.sibling;
										if (l !== null) yy = l;
										else {
											var u = c.return;
											u === null ? yy = null : (yy = u, x4(u));
										}
										break t;
									}
							}
							xy = 0, $ = null, b4(e, t, o, 5);
							break;
						case 6:
							xy = 0, $ = null, b4(e, t, o, 6);
							break;
						case 8:
							s4(), Ey = 6;
							break e;
						default: throw Error(i(462));
					}
				}
				_4();
				break;
			} catch (t) {
				l4(e, t);
			}
		while (1);
		return cu = su = null, V.H = r, V.A = a, _y = n, yy === null ? (vy = null, by = 0, gc(), Ey) : 0;
	}
	function _4() {
		for (; yy !== null && !ot();) v4(yy);
	}
	function v4(e) {
		var t = e1(e.alternate, e, Ty);
		e.memoizedProps = e.pendingProps, t === null ? x4(e) : yy = t;
	}
	function y4(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = c_(n, t, t.pendingProps, t.type, void 0, by);
				break;
			case 11:
				t = c_(n, t, t.pendingProps, t.type.render, t.ref, by);
				break;
			case 5:
				Cp(t);
				var r = t;
				r === bl && (Sl ? (tu(r), r.tag === 5 && r.stateNode != null && (xl = r.stateNode)) : (tu(r), Sl = !0));
			default: l1(n, t), t = yy = Tc(t, Ty), t = e1(n, t, Ty);
		}
		e.memoizedProps = e.pendingProps, t === null ? x4(e) : yy = t;
	}
	function b4(e, t, n, r) {
		cu = su = null, Cp(t), xd = null, Sd = 0;
		var i = t.return;
		try {
			if (bg(e, i, t, n, by)) {
				Ey = 1, hg(e, al(n, e.current)), yy = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw yy = i, t;
			Ey = 1, hg(e, al(n, e.current)), yy = null;
			return;
		}
		t.flags & 32768 ? (Sl || r === 1 ? e = !0 : Cy || by & 536870912 ? e = !1 : (Sy = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = bf.current) !== null && r.tag === 13 && (r.flags |= 16384)), S4(t, e)) : x4(t);
	}
	function x4(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				S4(t, Sy);
				return;
			}
			e = t.return;
			var n = s1(t.alternate, t, Ty);
			if (n !== null) {
				yy = n;
				return;
			}
			if ((t = t.sibling) !== null) {
				yy = t;
				return;
			}
			yy = t = e;
		} while (t !== null);
		Ey === 0 && (Ey = 5);
	}
	function S4(e, t) {
		do {
			var n = c1(e.alternate, e);
			if (n !== null) {
				n.flags &= 32767, yy = n;
				return;
			}
			if ((n = e.return) !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling) !== null) {
				yy = e;
				return;
			}
			yy = e = n;
		} while (e !== null);
		Ey = 6, yy = null;
	}
	function C4(e, t, n, r, a, o, s, c, l, u, d, f) {
		e.cancelPendingCommit = null;
		do
			i3();
		while (p2 !== 0);
		if (_y & 6) throw Error(i(327));
		if (t !== null) {
			if (t === e.current) throw Error(i(177));
			e === vy && (yy = vy = null, by = 0), h2 = t, m2 = e, g2 = n, v2 = a, y2 = r, w4(e, t, n, s, c, l, f);
		}
	}
	function w4(e, t, n, r, i, a, o) {
		var s = t.lanes | t.childLanes;
		if (_2 = s, s |= hc, cn(e, n, s, r, i, a), x2 = null, (n & 335544064) === n ? (S2 = function(e) {
			var t = e.transitionTypes;
			return e.transitionTypes = null, t;
		}(e), r = 10262) : (S2 = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, function(e, t) {
			return it(e, t);
		}(ft, function() {
			return a3(), null;
		})) : (e.callbackNode = null, e.callbackPriority = 0), t0 = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
			r = V.T, V.T = null, i = le.p, le.p = 2, a = _y, _y |= 4;
			try {
				rv(e, t, n);
			} finally {
				_y = a, le.p = i, V.T = r;
			}
		}
		p2 = 1, t0 ? b2 = Tb(o, e.containerInfo, S2, e3, t3, E4, n3, a3, T4, null, null) : (e3(), t3(), n3());
	}
	function T4(e) {
		p2 !== 0 && (0, m2.onRecoverableError)(e, { componentStack: null });
	}
	function E4() {
		p2 === 3 && (p2 = 0, wv(h2, m2), p2 = 4);
	}
	function e3() {
		if (p2 === 1) {
			p2 = 0;
			var e = m2, t = h2, n = g2, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = V.T, V.T = null;
				var i = le.p;
				le.p = 2;
				var a = _y;
				_y |= 4;
				try {
					ev = tv = !1, bv(t, e, n), n = nb;
					var o = ps(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && fs(s.ownerDocument.documentElement, s)) {
						if (c !== null && ms(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = ds(s, h), v = ds(s, g);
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
					T5 = !!tb, nb = tb = null;
				} finally {
					_y = a, le.p = i, V.T = r;
				}
			}
			e.current = t, p2 = 2;
		}
	}
	function t3() {
		if (p2 === 2) {
			p2 = 0;
			var e = m2, t = h2, n = !!(t.flags & 8772);
			if (t.subtreeFlags & 8772 || n) {
				n = V.T, V.T = null;
				var r = le.p;
				le.p = 2;
				var i = _y;
				_y |= 4;
				try {
					av(e, t.alternate, t);
				} finally {
					_y = i, le.p = r, V.T = n;
				}
			}
			p2 = 3;
		}
	}
	function n3() {
		if (p2 === 4 || p2 === 3) {
			p2 = 0;
			var e = b2;
			b2 = null, st();
			var t = m2, n = h2, r = g2, i = y2, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? p2 = 5 : (p2 = 0, h2 = m2 = null, r3(t, t.pendingLanes)), (a = t.pendingLanes) === 0 && (f2 = null), pn(r), n = n.stateNode, vt && typeof vt.onCommitFiberRoot == "function") try {
				vt.onCommitFiberRoot(_t, n, void 0, (n.current.flags & 128) == 128);
			} catch {}
			if (i !== null) {
				n = V.T, a = le.p, le.p = 2, V.T = null;
				try {
					for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
						var c = i[s];
						o(c.value, { componentStack: c.stack });
					}
				} finally {
					V.T = n, le.p = a;
				}
			}
			if (i = x2, o = S2, S2 = null, i !== null && (x2 = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) (n = (0, i[c])(o)) !== void 0 && e.finished.finally(n);
			g2 & 3 && i3(), y3(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === w2 ? C2++ : (C2 = 0, w2 = t) : (C2 = 0, w2 = null), b3(0, !1);
		}
	}
	function r3(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache) != null && (e.pooledCache = null, Cu(t));
	}
	function i3() {
		return b2 !== null && (b2.skipTransition(), b2 = null), e3(), t3(), n3(), a3();
	}
	function a3() {
		if (p2 !== 5) return !1;
		var e = m2, t = _2;
		_2 = 0;
		var n = pn(g2), r = V.T, a = le.p;
		try {
			le.p = 32 > n ? 32 : n, V.T = null, n = v2, v2 = null;
			var o = m2, s = g2;
			if (p2 = 0, h2 = m2 = null, g2 = 0, _y & 6) throw Error(i(331));
			var c = _y;
			if (_y |= 4, fy(o.current), iy(o, o.current, s, n), _y = c, b3(0, !1), vt && typeof vt.onPostCommitFiberRoot == "function") try {
				vt.onPostCommitFiberRoot(_t, o);
			} catch {}
			return !0;
		} finally {
			le.p = a, V.T = r, r3(e, t);
		}
	}
	function o3(e, t, n) {
		t = al(n, t), t = _g(e.stateNode, t, 2), (e = sf(e, t, 2)) !== null && (sn(e, 2), y3(e));
	}
	function s3(e, t, n) {
		if (e.tag === 3) o3(e, e, n);
		else for (; t !== null;) {
			if (t.tag === 3) {
				o3(t, e, n);
				break;
			}
			if (t.tag === 1) {
				var r = t.stateNode;
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (f2 === null || !f2.has(r))) {
					e = al(n, e), n = vg(2), (r = sf(t, n, 2)) !== null && (yg(n, r, t, e), sn(r, 2), y3(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function c3(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new gy();
			var i = new Set();
			r.set(t, i);
		} else (i = r.get(t)) === void 0 && (i = new Set(), r.set(t, i));
		i.has(n) || (wy = !0, i.add(n), e = l3.bind(null, e, t, n), t.then(e, e));
	}
	function l3(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, vy === e && (by & n) === n && (Ey === 4 || Ey === 3 && (by & 62914560) === by && 300 > ct() - c2 ? _y & 2 ? n2 |= n : c4(e, 0) : n2 |= n, i2 === by && (i2 = 0)), y3(e);
	}
	function u3(e, t) {
		t === 0 && (t = an()), (e = yc(e, t)) !== null && (sn(e, t), y3(e));
	}
	function d3(e) {
		var t = e.memoizedState, n = 0;
		t !== null && (n = t.retryLane), u3(e, n);
	}
	function f3(e, t) {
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
		r !== null && r.delete(t), u3(e, n);
	}
	var p3 = null, m3 = null, h3 = !1, g3 = !1, _3 = !1, v3 = 0;
	function y3(e) {
		e !== m3 && e.next === null && (m3 === null ? p3 = m3 = e : m3 = m3.next = e), g3 = !0, h3 || (h3 = !0, pb(function() {
			_y & 6 ? it(ut, x3) : S3();
		}));
	}
	function b3(e, t) {
		if (!_3 && g3) {
			_3 = !0;
			do
				for (var n = !1, r = p3; r !== null;) {
					if (!t) {
						if (e !== 0) {
							var i = r.pendingLanes;
							if (i === 0) var a = 0;
							else {
								var o = r.suspendedLanes, s = r.pingedLanes;
								a = (1 << 31 - bt(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 0xc000095 ? a & 0xc000095 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, T3(r, a));
						} else a = by, !((a = en(r, r === vy ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1)) & 3) || tn(r, a) || (n = !0, T3(r, a));
					}
					r = r.next;
				}
			while (n);
			_3 = !1;
		}
	}
	function x3() {
		S3();
	}
	function S3() {
		g3 = h3 = !1;
		var e = 0;
		v3 !== 0 && function() {
			var e = window.event;
			return e && e.type === "popstate" ? e !== cb && (cb = e, !0) : (cb = null, !1);
		}() && (e = v3);
		for (var t = ct(), n = null, r = p3; r !== null;) {
			var i = r.next, a = C3(r, t);
			a === 0 ? (r.next = null, n === null ? p3 = i : n.next = i, i === null && (m3 = n)) : (n = r, (e !== 0 || a & 3) && (g3 = !0)), r = i;
		}
		p2 !== 0 && p2 !== 5 || b3(e, !1), v3 !== 0 && (v3 = 0);
	}
	function C3(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - bt(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = rn(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = vy, n = by, n = en(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (xy === 2 || xy === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && at(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || tn(e, n)) {
			if ((t = n & -n) === e.callbackPriority) return t;
			switch (r !== null && at(r), pn(n)) {
				case 2:
				case 8:
					n = dt;
					break;
				case 32:
					n = ft;
					break;
				case 268435456:
					n = mt;
					break;
				default: n = ft;
			}
			return r = w3.bind(null, e), n = it(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && at(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function w3(e, t) {
		if (p2 !== 0 && p2 !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (i3() && e.callbackNode !== n) return null;
		var r = by;
		return (r = en(e, e === vy ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1)) === 0 ? null : (n4(e, r, t), C3(e, ct()), e.callbackNode != null && e.callbackNode === n ? w3.bind(null, e) : null);
	}
	function T3(e, t) {
		if (i3()) return null;
		n4(e, t, !0);
	}
	function E3() {
		if (v3 === 0) {
			var e = td;
			e === 0 && (e = Ct, !((Ct <<= 1) & 261888) && (Ct = 256)), v3 = e;
		}
		return v3;
	}
	function e6(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : fi(e);
	}
	function t6(e, t, n, r, i) {
		if (t === "submit" && n && n.stateNode === i) {
			var a = e6((i[vn] || null).action), o = r.submitter;
			o && (t = (t = o[vn] || null) ? e6(t.formAction) : o.getAttribute("formAction")) !== null && (a = t, o = null);
			var s = new sa("action", "action", null, r, i);
			e.push({
				event: s,
				listeners: [{
					instance: null,
					listener: function() {
						if (r.defaultPrevented) {
							if (v3 !== 0) {
								var e = new FormData(i, o);
								yh(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), yh(n, {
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
	for (var n6 = 0; n6 < oc.length; n6++) {
		var r6 = oc[n6];
		sc(r6.toLowerCase(), "on" + (r6[0].toUpperCase() + r6.slice(1)));
	}
	sc(Ts, "onAnimationEnd"), sc(Es, "onAnimationIteration"), sc(ec, "onAnimationStart"), sc("dblclick", "onDoubleClick"), sc("focusin", "onFocus"), sc("focusout", "onBlur"), sc(tc, "onTransitionRun"), sc(nc, "onTransitionStart"), sc(rc, "onTransitionCancel"), sc(ic, "onTransitionEnd"), lr("onMouseEnter", ["mouseout", "mouseover"]), lr("onMouseLeave", ["mouseout", "mouseover"]), lr("onPointerEnter", ["pointerout", "pointerover"]), lr("onPointerLeave", ["pointerout", "pointerover"]), cr("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), cr("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), cr("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), cr("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), cr("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), cr("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var i6 = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), a6 = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(i6));
	function o6(e, t) {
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
						fc(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						fc(e);
					}
					i.currentTarget = null, a = c;
				}
			}
		}
	}
	function s6(e, t) {
		var n = t[bn];
		n === void 0 && (n = t[bn] = new Set());
		var r = e + "__bubble";
		n.has(r) || (d6(t, e, 2, !1), n.add(r));
	}
	function c6(e, t, n) {
		var r = 0;
		t && (r |= 4), d6(n, e, r, t);
	}
	var l6 = "_reactListening" + Math.random().toString(36).slice(2);
	function u6(e) {
		if (!e[l6]) {
			e[l6] = !0, or.forEach(function(t) {
				t !== "selectionchange" && (a6.has(t) || c6(t, !1, e), c6(t, !0, e));
			});
			var t = e.nodeType === 9 ? e : e.ownerDocument;
			t === null || t[l6] || (t[l6] = !0, c6("selectionchange", !1, t));
		}
	}
	function d6(e, t, n, r) {
		switch (a7(t)) {
			case 2:
				var i = E5;
				break;
			case 8:
				i = e7;
				break;
			default: i = t7;
		}
		n = i.bind(null, t, n, e), i = void 0, !Ci || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
			capture: !0,
			passive: i
		}) : i === void 0 ? e.addEventListener(t, n, !1) : e.addEventListener(t, n, { passive: i });
	}
	function f6(e, t, n, r, i) {
		var o = r;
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
					if ((s = er(c)) === null) return;
					if ((l = s.tag) === 5 || l === 6 || l === 26 || l === 27) {
						r = o = s;
						continue e;
					}
					c = c.parentNode;
				}
			}
			r = r.return;
		}
		bi(function() {
			var r = o, i = hi(n), s = [];
			e: {
				var c = ac.get(e);
				if (c !== void 0) {
					var l = sa, u = e;
					switch (e) {
						case "keypress": if (na(n) === 0) break e;
						case "keydown":
						case "keyup":
							l = Ta;
							break;
						case "focusin":
							u = "focus", l = ga;
							break;
						case "focusout":
							u = "blur", l = ga;
							break;
						case "beforeblur":
						case "afterblur":
							l = ga;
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
							l = ma;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							l = ha;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							l = to;
							break;
						case Ts:
						case Es:
						case ec:
							l = _a;
							break;
						case ic:
							l = no;
							break;
						case "scroll":
						case "scrollend":
							l = la;
							break;
						case "wheel":
							l = ro;
							break;
						case "copy":
						case "cut":
						case "paste":
							l = va;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							l = Ea;
							break;
						case "submit":
							l = eo;
							break;
						case "toggle":
						case "beforetoggle": l = io;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? c === null ? null : c + "Capture" : c;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, (g = g.tag) !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = xi(m, p)) != null && d.push(p6(m, g, h)), f) break;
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
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== mi && (u = n.relatedTarget || n.fromElement) && (er(u) || u[yn])) break e;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, (l = l ? er(l) : null) !== null && (f = a(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = ma, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = Ea, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : nr(c), h = l == null ? u : nr(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, er(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? T(c, l, h6) : null, c !== null && g6(s, u, c, d, !1), l !== null && f !== null && g6(s, f, l, d, !0)));
				}
				e: {
					if (c = r ? nr(r) : window, (l = c.nodeName && c.nodeName.toLowerCase()) === "select" || l === "input" && c.type === "file") var _ = Co;
					else if (vo(c)) {
						if (wo) _ = os;
						else {
							_ = is;
							var v = rs;
						}
					} else !(l = c.nodeName) || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && li(r.elementType) && (_ = Co) : _ = as;
					if (_ &&= _(e, r)) {
						yo(s, _, n, i);
						break e;
					}
					v && v(e, c, r);
				}
				switch (v = r ? nr(r) : window, e) {
					case "focusin":
						(vo(v) || v.contentEditable === "true") && (hs = v, gs = r, _s = null);
						break;
					case "focusout":
						_s = gs = hs = null;
						break;
					case "mousedown":
						vs = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						vs = !1, ys(s, n, i);
						break;
					case "selectionchange": if (G) break;
					case "keydown":
					case "keyup": ys(s, n, i);
				}
				var y;
				if (oo) e: {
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
				else mo ? po(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (lo && n.locale !== "ko" && (mo || b !== "onCompositionStart" ? b === "onCompositionEnd" && mo && (y = ta()) : (Ti = i, Ei = "value" in Ti ? Ti.value : Ti.textContent, mo = !0)), v = m6(r, b), 0 < v.length && (b = new ya(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), (y || (y = U(n)) !== null) && (b.data = y))), (y = co ? ho(e, n) : go(e, n)) && (b = m6(r, "onBeforeInput"), 0 < b.length && (v = new ya("onBeforeInput", "beforeinput", null, n, i), s.push({
					event: v,
					listeners: b
				}), v.data = y)), t6(s, e, r, n, i);
			}
			o6(s, t);
		});
	}
	function p6(e, t, n) {
		return {
			instance: e,
			listener: t,
			currentTarget: n
		};
	}
	function m6(e, t) {
		for (var n = t + "Capture", r = []; e !== null;) {
			var i = e, a = i.stateNode;
			if ((i = i.tag) !== 5 && i !== 26 && i !== 27 || a === null || ((i = xi(e, n)) != null && r.unshift(p6(e, i, a)), (i = xi(e, t)) != null && r.push(p6(e, i, a))), e.tag === 3) return r;
			e = e.return;
		}
		return [];
	}
	function h6(e) {
		if (e === null) return null;
		do
			e = e.return;
		while (e && e.tag !== 5 && e.tag !== 27);
		return e || null;
	}
	function g6(e, t, n, r, i) {
		for (var a = t._reactName, o = []; n !== null && n !== r;) {
			var s = n, c = s.alternate, l = s.stateNode;
			if (s = s.tag, c !== null && c === r) break;
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = xi(n, a)) != null && o.unshift(p6(n, l, c)) : i || (l = xi(n, a)) != null && o.push(p6(n, l, c))), n = n.return;
		}
		o.length !== 0 && e.push({
			event: t,
			listeners: o
		});
	}
	var _6 = /\r\n?/g, v6 = /\u0000|\uFFFD/g;
	function y6(e) {
		return (typeof e == "string" ? e : "" + e).replace(_6, "\n").replace(v6, "");
	}
	function b6(e, t) {
		return t = y6(t), y6(e) === t;
	}
	function x6(e, t, n, r, a, o) {
		switch (n) {
			case "children":
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || ai(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && ai(e, "" + r);
				else return;
				break;
			case "className":
				_r(e, "class", r);
				break;
			case "tabIndex":
				_r(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				_r(e, n, r);
				break;
			case "style":
				ci(e, r, o);
				return;
			case "data": if (t !== "object") {
				_r(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = fi(r), e.setAttribute(n, r);
				break;
			case "action":
			case "formAction":
				if (typeof r == "function") {
					e.setAttribute(n, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				}
				if (typeof o == "function" && (n === "formAction" ? (t !== "input" && x6(e, t, "name", a.name, a, null), x6(e, t, "formEncType", a.formEncType, a, null), x6(e, t, "formMethod", a.formMethod, a, null), x6(e, t, "formTarget", a.formTarget, a, null)) : (x6(e, t, "encType", a.encType, a, null), x6(e, t, "method", a.method, a, null), x6(e, t, "target", a.target, a, null))), r == null || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = fi(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = pi);
				return;
			case "onScroll":
				r != null && s6("scroll", e);
				return;
			case "onScrollEnd":
				r != null && s6("scrollend", e);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if ((n = r.__html) != null) {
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
				n = fi(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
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
				s6("beforetoggle", e), s6("toggle", e), gr(e, "popover", r);
				break;
			case "xlinkActuate":
				vr(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				vr(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				vr(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				vr(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				vr(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				vr(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				vr(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				vr(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				vr(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				gr(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = ui.get(n) || n, gr(e, n, r);
			else return;
		}
		mr = !0;
	}
	function S6(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				ci(e, r, o);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if ((n = r.__html) != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "children":
				if (typeof r == "string") ai(e, r);
				else if (typeof r == "number" || typeof r == "bigint") ai(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && s6("scroll", e);
				return;
			case "onScrollEnd":
				r != null && s6("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = pi);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref":
			case "innerText":
			case "textContent": return;
			default:
				if (!sr.hasOwnProperty(n)) e: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[vn] || null, typeof (t = t == null ? null : t[n]) == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break e;
					}
					mr = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : gr(e, n, r);
				}
				return;
		}
		mr = !0;
	}
	function C6(e, t, n) {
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
				s6("error", e), s6("load", e);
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
						default: x6(e, t, o, s, n, null);
					}
				}
				a && x6(e, t, "srcSet", n.srcSet, n, null), r && x6(e, t, "src", n.src, n, null);
				return;
			case "input":
				s6("invalid", e);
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
						default: x6(e, t, r, d, n, null);
					}
				}
				ei(e, o, c, l, u, s, a, !1);
				return;
			case "select":
				for (a in s6("invalid", e), r = s = o = null, n) if (n.hasOwnProperty(a) && (c = n[a]) != null) switch (a) {
					case "value":
						o = c;
						break;
					case "defaultValue":
						s = c;
						break;
					case "multiple": r = c;
					default: x6(e, t, a, c, n, null);
				}
				t = o, n = s, e.multiple = !!r, t == null ? n != null && ni(e, !!r, n, !0) : ni(e, !!r, t, !1);
				return;
			case "textarea":
				for (s in s6("invalid", e), o = a = r = null, n) if (n.hasOwnProperty(s) && (c = n[s]) != null) switch (s) {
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
					default: x6(e, t, s, c, n, null);
				}
				ii(e, r, a, o);
				return;
			case "option":
				for (l in n) n.hasOwnProperty(l) && (r = n[l]) != null && (l === "selected" ? e.selected = r && typeof r != "function" && typeof r != "symbol" : x6(e, t, l, r, n, null));
				return;
			case "dialog":
				s6("beforetoggle", e), s6("toggle", e), s6("cancel", e), s6("close", e);
				break;
			case "iframe":
			case "object":
				s6("load", e);
				break;
			case "video":
			case "audio":
				for (r = 0; r < i6.length; r++) s6(i6[r], e);
				break;
			case "image":
				s6("error", e), s6("load", e);
				break;
			case "details":
				s6("toggle", e);
				break;
			case "embed":
			case "source":
			case "link": s6("error", e), s6("load", e);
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
				for (u in n) if (n.hasOwnProperty(u) && (r = n[u]) != null) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(i(137, t));
					default: x6(e, t, u, r, n, null);
				}
				return;
			default: if (li(t)) {
				for (d in n) n.hasOwnProperty(d) && (r = n[d]) !== void 0 && S6(e, t, d, r, n, void 0);
				return;
			}
		}
		for (c in n) n.hasOwnProperty(c) && (r = n[c]) != null && x6(e, t, c, r, n, null);
	}
	var w6 = {};
	function T6(e, t, n, r) {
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
						default: r.hasOwnProperty(m) || x6(e, t, m, null, r, f);
					}
				}
				for (var p in r) {
					var m = r[p];
					if (f = n[p], r.hasOwnProperty(p) && (m != null || f != null)) switch (p) {
						case "type":
							m !== f && (mr = !0), o = m;
							break;
						case "name":
							m !== f && (mr = !0), a = m;
							break;
						case "checked":
							m !== f && (mr = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (mr = !0), d = m;
							break;
						case "value":
							m !== f && (mr = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (mr = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && x6(e, t, p, m, r, f);
					}
				}
				Er(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || x6(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (mr = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (mr = !0), c = o;
						break;
					case "multiple": o !== l && (mr = !0), s = o;
					default: o !== l && x6(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? ni(e, !!n, n ? [] : "", !1) : ni(e, !!n, t, !0)) : ni(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value":
					case "children": break;
					default: x6(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && (mr = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (mr = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && x6(e, t, s, a, r, o);
				}
				ri(e, p, m);
				return;
			case "option":
				for (var h in n) p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h) && (h === "selected" ? e.selected = !1 : x6(e, t, h, null, r, p));
				for (l in r) p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null) && (l === "selected" ? (p !== m && (mr = !0), e.selected = p && typeof p != "function" && typeof p != "symbol") : x6(e, t, l, p, r, m));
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
				for (var g in n) p = n[g], n.hasOwnProperty(g) && p != null && !r.hasOwnProperty(g) && x6(e, t, g, null, r, p);
				for (u in r) if (p = r[u], m = n[u], r.hasOwnProperty(u) && p !== m && (p != null || m != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (p != null) throw Error(i(137, t));
						break;
					default: x6(e, t, u, p, r, m);
				}
				return;
			default: if (li(t)) {
				for (var _ in n) p = n[_], n.hasOwnProperty(_) && p !== void 0 && !r.hasOwnProperty(_) && S6(e, t, _, void 0, r, p);
				for (d in r) p = r[d], m = n[d], !r.hasOwnProperty(d) || p === m || p === void 0 && m === void 0 || S6(e, t, d, p, r, m);
				return;
			}
		}
		for (var v in n) p = n[v], n.hasOwnProperty(v) && p != null && !r.hasOwnProperty(v) && x6(e, t, v, null, r, p);
		for (f in r) p = r[f], m = n[f], !r.hasOwnProperty(f) || p === m || p == null && m == null || x6(e, t, f, p, r, m);
	}
	function E6(e) {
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
	function eb() {
		if (typeof performance.getEntriesByType == "function") {
			for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), r = 0; r < n.length; r++) {
				var i = n[r], a = i.transferSize, o = i.initiatorType, s = i.duration;
				if (a && s && E6(o)) {
					for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
						var c = n[r], l = c.startTime;
						if (l > s) break;
						var u = c.transferSize, d = c.initiatorType;
						u && E6(d) && (c = c.responseEnd, o += u * (c < s ? 1 : (s - l) / (c - l)));
					}
					if (--r, t += 8 * (a + o) / (i.duration / 1e3), e++, 10 < e) break;
				}
			}
			if (0 < e) return t / e / 1e6;
		}
		return navigator.connection && typeof (e = navigator.connection.downlink) == "number" ? e : 5;
	}
	var tb = null, nb = null;
	function rb(e) {
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	function ib(e) {
		switch (e) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function ab(e, t) {
		if (e === 0) switch (t) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return e === 1 && t === "foreignObject" ? 0 : e;
	}
	function ob(e, t, n, r) {
		return n = rb(n).createElement(e), n[_n] = r, n[vn] = t, C6(n, e, t), ir(n), n;
	}
	function sb(e, t) {
		return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
	}
	var cb = null, lb = typeof setTimeout == "function" ? setTimeout : void 0, ub = typeof clearTimeout == "function" ? clearTimeout : void 0, db = typeof Promise == "function" ? Promise : void 0, fb = typeof requestAnimationFrame == "function" ? requestAnimationFrame : lb, pb = typeof queueMicrotask == "function" ? queueMicrotask : db === void 0 ? lb : function(e) {
		return db.resolve(null).then(e).catch(mb);
	};
	function mb(e) {
		setTimeout(function() {
			throw e;
		});
	}
	function hb(e) {
		return e === "head";
	}
	function gb(e, t) {
		var n = t, r = 0;
		do {
			var i = n.nextSibling;
			if (e.removeChild(n), i && i.nodeType === 8) {
				if ((n = i.data) === "/$" || n === "/&") {
					if (r === 0) {
						e.removeChild(i), w7(t);
						return;
					}
					r--;
				} else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&") r++;
				else if (n === "html") lx(e.ownerDocument.documentElement);
				else if (n === "head") {
					n = e.ownerDocument.head, lx(n);
					for (var a = n.firstChild; a;) {
						var o = a.nextSibling, s = a.nodeName;
						a[wn] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
					}
				} else n === "body" && lx(e.ownerDocument.body);
			}
			n = i;
		} while (n);
		w7(t);
	}
	function _b(e, t) {
		var n = e;
		e = 0;
		do {
			var r = n.nextSibling;
			if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), r && r.nodeType === 8) {
				if ((n = r.data) === "/$") {
					if (e === 0) break;
					e--;
				} else n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
			}
			n = r;
		} while (n);
	}
	function vb(e, t, n) {
		if (t = CSS.escape(t) === t ? t : "r-" + btoa(t).replace(/=/g, ""), e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), (n = getComputedStyle(e)).display === "inline") {
			if ((t = e.getClientRects()).length === 1) var r = 1;
			else for (var i = r = 0; i < t.length; i++) {
				var a = t[i];
				0 < a.width && 0 < a.height && r++;
			}
			r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
		}
	}
	function yb(e, t) {
		e = e.style, t = t.style;
		var n = t == null ? null : t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null;
		e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t == null ? null : t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, (n = t.margin) == null ? (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t) : e.margin = n));
	}
	function bb(e, t, n) {
		return n = n.ownerDocument.defaultView, {
			rect: e,
			abs: t.position === "absolute" || t.position === "fixed",
			clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
			view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
		};
	}
	function xb(e) {
		return bb(e.getBoundingClientRect(), getComputedStyle(e), e);
	}
	function Sb(e) {
		var t = e.getBoundingClientRect();
		t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
		var n = getComputedStyle(e);
		return bb(t, n, e);
	}
	function Cb(e) {
		return e.documentElement.clientHeight;
	}
	function wb(e) {
		this.addEventListener("load", e), this.addEventListener("error", e);
	}
	function Tb(e, t, n, r, i, a, o, s, c) {
		var l = t.nodeType === 9 ? t : t.ownerDocument;
		try {
			var u = l.startViewTransition({
				update: function() {
					var t = l.defaultView, n = t.navigation && t.navigation.transition, o = l.fonts.status;
					r();
					var s = [];
					if (o === "loaded" && (Cb(l), l.fonts.status === "loading" && s.push(l.fonts.ready)), o = s.length, e !== null) for (var c = e.suspenseyImages, u = 0, d = 0; d < c.length; d++) {
						var f = c[d];
						if (!f.complete) {
							var p = f.getBoundingClientRect();
							if (0 < p.bottom && 0 < p.right && p.top < t.innerHeight && p.left < t.innerWidth) {
								if ((u += o5(f)) > l5) {
									s.length = o;
									break;
								}
								f = new Promise(wb.bind(f)), s.push(f);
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
						s && i !== void 0 && a !== void 0 && (r.setKeyframes(n), (s = getComputedStyle(r.target, r.pseudoElement)).width !== i || s.height !== a) && (s = n[0], s.width = i, s.height = a, s = n[n.length - 1], s.width = i, s.height = a, r.setKeyframes(n));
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
	function Eb(e, t) {
		this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
	}
	Eb.prototype.animate = function(e, t) {
		return t = typeof t == "number" ? { duration: t } : E({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
	}, Eb.prototype.getAnimations = function() {
		for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), r = [], i = 0; i < n.length; i++) {
			var a = n[i].effect;
			a !== null && a.target === e && a.pseudoElement === t && r.push(n[i]);
		}
		return r;
	}, Eb.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	};
	function e8(e) {
		return {
			name: e,
			group: new Eb("group", e),
			imagePair: new Eb("image-pair", e),
			old: new Eb("old", e),
			new: new Eb("new", e)
		};
	}
	function t8(e) {
		this._fragmentFiber = e, this._observers = this._eventListeners = null;
	}
	t8.prototype.addEventListener = function(e, t, n) {
		var r = null, i = null;
		if (!(n != null && typeof n != "boolean" && (r = n.signal || null) !== null && r.aborted)) {
			this._eventListeners === null && (this._eventListeners = []);
			var a = this._eventListeners;
			if (o8(a, e, t, n) === -1) {
				var o = this, s = t;
				n != null && typeof n != "boolean" && !0 === n.once && (s = function(r) {
					o.removeEventListener(e, t, n), typeof t == "function" ? t.call(this, r) : t.handleEvent(r);
				}), r !== null && (i = o.removeEventListener.bind(o, e, t, n), r.addEventListener("abort", i, { once: !0 }), i = r.removeEventListener.bind(r, "abort", i)), r = i8(n), a.push({
					type: e,
					listener: t,
					optionsOrUseCapture: n,
					attachedListener: s,
					cleanup: i
				}), f(this._fragmentFiber.child, !1, n8, e, s, r);
			}
			this._eventListeners = a;
		}
	};
	function n8(e, t, n, r) {
		return y(e).addEventListener(t, n, r), !1;
	}
	t8.prototype.removeEventListener = function(e, t, n) {
		var r = this._eventListeners;
		if (r !== null && (t = o8(r, e, t, n)) !== -1) {
			var i = r[t];
			n = i.attachedListener;
			var a = i.cleanup;
			i = i8(i.optionsOrUseCapture), f(this._fragmentFiber.child, !1, r8, e, n, i), r.splice(t, 1), a !== null && a();
		}
	};
	function r8(e, t, n, r) {
		return y(e).removeEventListener(t, n, r), !1;
	}
	function i8(e) {
		return e != null && typeof e != "boolean" && (!0 === e.once || e.signal instanceof AbortSignal) ? {
			capture: e.capture,
			passive: e.passive
		} : e;
	}
	function a8(e) {
		return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
	}
	function o8(e, t, n, r) {
		if (e.length === 0) return -1;
		r = a8(r);
		for (var i = 0; i < e.length; i++) {
			var a = e[i];
			if (a.type === t && a.listener === n && a8(a.optionsOrUseCapture) === r) return i;
		}
		return -1;
	}
	t8.prototype.dispatchEvent = function(e) {
		var t = m(this._fragmentFiber);
		if (t === null) return !0;
		t = y(t);
		var n = this._eventListeners;
		if (n !== null && 0 < n.length || !e.bubbles) {
			var r = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
			if (n) for (var i = 0; i < n.length; i++) {
				var a = n[i];
				r.addEventListener(a.type, a.attachedListener, i8(a.optionsOrUseCapture));
			}
			if (t.appendChild(r), e = r.dispatchEvent(e), n) for (i = 0; i < n.length; i++) a = n[i], r.removeEventListener(a.type, a.attachedListener, i8(a.optionsOrUseCapture));
			return t.removeChild(r), e;
		}
		return t.dispatchEvent(e);
	}, t8.prototype.focus = function(e) {
		f(this._fragmentFiber.child, !0, s8, e, void 0, void 0);
	};
	function s8(e, t) {
		return e.tag !== 6 && (e = y(e), ox(e, t));
	}
	t8.prototype.focusLast = function(e) {
		var t = [];
		f(this._fragmentFiber.child, !0, c8, t, void 0, void 0);
		for (var n = t.length - 1; 0 <= n && !s8(t[n], e); n--);
	};
	function c8(e, t) {
		return t.push(e), !1;
	}
	t8.prototype.blur = function() {
		var e = m(this._fragmentFiber);
		e !== null && (e = y(e), (e = rb(e).activeElement) !== null && f(this._fragmentFiber.child, !1, l8, e, void 0, void 0));
	};
	function l8(e, t) {
		return e.tag === 6 ? !1 : (e = y(e)) === t || e.contains(t) ? (t.blur(), !0) : !1;
	}
	t8.prototype.observeUsing = function(e) {
		this._observers === null && (this._observers = new Set()), this._observers.add(e), f(this._fragmentFiber.child, !1, u8, e, void 0, void 0);
	};
	function u8(e, t) {
		return e.tag === 6 || (e = y(e), t.observe(e)), !1;
	}
	t8.prototype.unobserveUsing = function(e) {
		var t = this._observers;
		if (t !== null && t.has(e)) {
			t.delete(e), f(this._fragmentFiber.child, !1, d8, e, void 0, void 0);
			for (var n = t = 0; n < f8.length; n++) {
				var r = f8[n];
				r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : f8[t++] = r;
			}
			f8.length = t;
		}
	};
	function d8(e, t) {
		return e.tag === 6 || (e = y(e), t.unobserve(e)), !1;
	}
	var f8 = [], p8 = !1;
	function m8(e, t, n) {
		f8.push({
			fragmentInstance: e,
			observer: t,
			instance: n
		}), p8 || (p8 = !0, function(e) {
			fb(function() {
				fb(function(t) {
					return e(t);
				});
			});
		}(function() {
			p8 = !1;
			var e = f8;
			f8 = [];
			for (var t = 0; t < e.length; t++) {
				var n = e[t];
				n.observer.unobserve(n.instance);
			}
		}));
	}
	t8.prototype.getClientRects = function() {
		var e = [];
		return f(this._fragmentFiber.child, !1, h8, e, void 0, void 0), e;
	};
	function h8(e, t) {
		if (e.tag === 6) {
			e = e.stateNode;
			var n = e.ownerDocument.createRange();
			n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
		} else e = y(e), t.push.apply(t, e.getClientRects());
		return !1;
	}
	t8.prototype.getRootNode = function(e) {
		var t = m(this._fragmentFiber);
		return t === null ? this : y(t).getRootNode(e);
	}, t8.prototype.compareDocumentPosition = function(e) {
		var t = m(this._fragmentFiber);
		if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var n = [];
		f(this._fragmentFiber.child, !1, c8, n, void 0, void 0);
		var r = y(t);
		if (n.length === 0) {
			if (n = r, g(this._fragmentFiber)) {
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
			return n === e ? i = Node.DOCUMENT_POSITION_CONTAINS : r & Node.DOCUMENT_POSITION_CONTAINED_BY && ((n = _(t)[1]) === null ? i = Node.DOCUMENT_POSITION_PRECEDING : (e = y(n).compareDocumentPosition(e), i = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), i |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		t = y(n[0]), i = y(n[n.length - 1]);
		var a = g(this._fragmentFiber) ? t.parentElement : r;
		if (a == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		r = a.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, a = a.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var o = t.compareDocumentPosition(e), s = i.compareDocumentPosition(e), c = o & Node.DOCUMENT_POSITION_CONTAINED_BY || s & Node.DOCUMENT_POSITION_CONTAINED_BY;
		return s = r && a && o & Node.DOCUMENT_POSITION_FOLLOWING && s & Node.DOCUMENT_POSITION_PRECEDING, (t = r && t === e || a && i === e || c || s ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !a && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : o) & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || g8(t, this._fragmentFiber, n[0], n[n.length - 1], e) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	};
	function g8(e, t, n, r, i) {
		var a = er(i);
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
				for (a = t, t = m(t); a !== null;) {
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
		return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && ((t = T(n, a, w)) === null ? t = !1 : (f(t, !0, S, a, n), a = b, b = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && ((t = T(r, a, w)) === null ? t = !1 : (f(t, !0, C, a, r), a = b, x = b = null, t = a !== null)), t) : !1;
	}
	function _8(e, t) {
		var n = e.ownerDocument.createRange();
		n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight);
	}
	t8.prototype.scrollIntoView = function(e) {
		if (typeof e == "object") throw Error(i(566));
		var t = [];
		f(this._fragmentFiber.child, !1, c8, t, void 0, void 0);
		var n = !1 !== e;
		if (t.length === 0) {
			var r = _(this._fragmentFiber);
			if ((r = n ? r[1] || r[0] || m(this._fragmentFiber) : r[0] || r[1]) === null) return;
			if (r.tag === 6) {
				e = y(r), _8(e, n);
				return;
			}
			if ((r = y(r)).nodeType !== 9) {
				if (r.nodeType === 11) {
					(n = "host" in r ? r.host : null) !== null && n.scrollIntoView(e);
					return;
				}
				r.scrollIntoView(e);
			}
		}
		for (r = n ? t.length - 1 : 0; r !== (n ? -1 : t.length);) {
			var a = t[r];
			a.tag === 6 ? (a = y(a), _8(a, n)) : y(a).scrollIntoView(e), r += n ? -1 : 1;
		}
	};
	function v8(e, t) {
		return e = y(e), y8(e, t), !1;
	}
	function y8(e, t) {
		e.reactFragments ??= new Set(), e.reactFragments.add(t);
	}
	function b8(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.addEventListener(i.type, i.attachedListener, i8(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && ((n = t._observers) !== null && n.forEach(function(n) {
			for (var r = 0, i = 0; i < f8.length; i++) {
				var a = f8[i];
				(a.fragmentInstance !== t || a.observer !== n || a.instance !== e) && (f8[r++] = a);
			}
			f8.length = r, n.observe(e);
		}), y8(e, t));
	}
	function x8(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.removeEventListener(i.type, i.attachedListener, i8(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && ((n = t._observers) !== null && n.forEach(function(n) {
			typeof n.rootMargin == "string" ? m8(t, n, e) : n.unobserve(e);
		}), e.reactFragments != null && e.reactFragments.delete(t));
	}
	function S8(e) {
		var t = e.firstChild;
		for (t && t.nodeType === 10 && (t = t.nextSibling); t;) {
			var n = t;
			switch (t = t.nextSibling, n.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					S8(n), En(n);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if (n.rel.toLowerCase() === "stylesheet") continue;
			}
			e.removeChild(n);
		}
	}
	function C8(e, t, n, r) {
		for (; e.nodeType === 1;) {
			var i = n;
			if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
				if (!r && (e.nodeName !== "INPUT" || e.type !== "hidden")) break;
			} else if (!r) {
				if (t === "input" && e.type === "hidden") {
					var a = i.name == null ? null : "" + i.name;
					if (i.type === "hidden" && e.getAttribute("name") === a) return e;
				} else return e;
			} else if (!e[wn]) switch (t) {
				case "meta":
					if (!e.hasAttribute("itemprop")) break;
					return e;
				case "link":
					if ((a = e.getAttribute("rel")) === "stylesheet" && e.hasAttribute("data-precedence") || a !== i.rel || e.getAttribute("href") !== (i.href == null || i.href === "" ? null : i.href) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin) || e.getAttribute("title") !== (i.title == null ? null : i.title)) break;
					return e;
				case "style":
					if (e.hasAttribute("data-precedence")) break;
					return e;
				case "script":
					if (((a = e.getAttribute("src")) !== (i.src == null ? null : i.src) || e.getAttribute("type") !== (i.type == null ? null : i.type) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin)) && a && e.hasAttribute("async") && !e.hasAttribute("itemprop")) break;
					return e;
				default: return e;
			}
			if ((e = nx(e.nextSibling)) === null) break;
		}
		return null;
	}
	function w8(e, t, n) {
		if (t === "") return null;
		for (; e.nodeType !== 3;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = nx(e.nextSibling)) === null) return null;
		return e;
	}
	function T8(e, t) {
		for (; e.nodeType !== 8;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = nx(e.nextSibling)) === null) return null;
		return e;
	}
	function E8(e) {
		return e.data === "$?" || e.data === "$~";
	}
	function ex(e) {
		return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
	}
	function tx(e, t) {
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
	function nx(e) {
		for (; e != null; e = e.nextSibling) {
			var t = e.nodeType;
			if (t === 1 || t === 3) break;
			if (t === 8) {
				if ((t = e.data) === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F") break;
				if (t === "/$" || t === "/&") return null;
			}
		}
		return e;
	}
	var rx = null;
	function ix(e) {
		e = e.nextSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "/$" || n === "/&") {
					if (t === 0) return nx(e.nextSibling);
					t--;
				} else n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
			}
			e = e.nextSibling;
		}
		return null;
	}
	function ax(e) {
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
	function ox(e, t) {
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
	function sx(e, t, n) {
		switch (t = rb(n), e) {
			case "html":
				if (!(e = t.documentElement)) throw Error(i(452));
				return e;
			case "head":
				if (!(e = t.head)) throw Error(i(453));
				return e;
			case "body":
				if (!(e = t.body)) throw Error(i(454));
				return e;
			default: throw Error(i(451));
		}
	}
	function cx(e, t, n) {
		for (var r in n) {
			var i = n[r];
			n.hasOwnProperty(r) && i != null && x6(e, t, r, null, w6, i);
		}
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === pi && (e.onclick = null), En(e);
	}
	function lx(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		En(e);
	}
	var ux = new Map(), dx = new Set();
	function fx(e) {
		if (typeof e.getRootNode == "function") {
			var t = e.getRootNode();
			if (t.nodeType === 9 || t.nodeType === 11) return t;
		}
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	var px = le.d;
	le.d = {
		f: function() {
			var e = px.f(), t = o4();
			return e || t;
		},
		r: function(e) {
			var t = tr(e);
			t !== null && t.tag === 5 && t.type === "form" ? bh(t) : px.r(e);
		},
		D: function(e) {
			px.D(e), hx("dns-prefetch", e, null);
		},
		C: function(e, t) {
			px.C(e, t), hx("preconnect", e, t);
		},
		L: function(e, t, n) {
			px.L(e, t, n);
			var r = mx;
			if (r && e && t) {
				var i = "link[rel=\"preload\"][as=\"" + Tr(t) + "\"]";
				t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + Tr(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + Tr(n.imageSizes) + "\"]")) : i += "[href=\"" + Tr(e) + "\"]";
				var a = i;
				switch (t) {
					case "style":
						a = _x(e);
						break;
					case "script": a = xx(e);
				}
				if (!(ux.has(a) || (e = E({
					rel: "preload",
					href: t === "image" && n && n.imageSrcSet ? void 0 : e,
					as: t
				}, n), ux.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(vx(a)) || t === "script" && r.querySelector(Sx(a))))) {
					var o = r.createElement("link");
					C6(o, "link", e), t === "style" && (o[Tn] = !0, o.onload = o.onerror = function() {
						ar(o);
					}), ir(o), r.head.appendChild(o);
				}
			}
		},
		m: function(e, t) {
			px.m(e, t);
			var n = mx;
			if (n && e) {
				var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + Tr(r) + "\"][href=\"" + Tr(e) + "\"]", a = i;
				switch (r) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": a = xx(e);
				}
				if (!ux.has(a) && (e = E({
					rel: "modulepreload",
					href: e
				}, t), ux.set(a, e), n.querySelector(i) === null)) {
					switch (r) {
						case "audioworklet":
						case "paintworklet":
						case "serviceworker":
						case "sharedworker":
						case "worker":
						case "script": if (n.querySelector(Sx(a))) return;
					}
					r = n.createElement("link"), C6(r, "link", e), ir(r), n.head.appendChild(r);
				}
			}
		},
		X: function(e, t) {
			px.X(e, t);
			var n = mx;
			if (n && e) {
				var r = rr(n).hoistableScripts, i = xx(e), a = r.get(i);
				a || ((a = n.querySelector(Sx(i))) || (e = E({
					src: e,
					async: !0
				}, t), (t = ux.get(i)) && Ex(e, t), a = n.createElement("script"), ir(a), C6(a, "link", e), n.head.appendChild(a)), a = {
					type: "script",
					instance: a,
					count: 1,
					state: null
				}, r.set(i, a));
			}
		},
		S: function(e, t, n) {
			px.S(e, t, n);
			var r = mx;
			if (r && e) {
				var i = rr(r).hoistableStyles, a = _x(e);
				t ||= "default";
				var o = i.get(a);
				if (!o) {
					var s = {
						loading: 0,
						preload: null
					};
					if (o = r.querySelector(vx(a))) s.loading = 5;
					else {
						e = E({
							rel: "stylesheet",
							href: e,
							"data-precedence": t
						}, n), (n = ux.get(a)) && Tx(e, n);
						var c = o = r.createElement("link");
						ir(c), C6(c, "link", e), c._p = new Promise(function(e, t) {
							c.onload = e, c.onerror = t;
						}), c.addEventListener("load", function() {
							s.loading |= 1;
						}), c.addEventListener("error", function() {
							s.loading |= 2;
						}), s.loading |= 4, wx(o, t, r);
					}
					o = {
						type: "stylesheet",
						instance: o,
						count: 1,
						state: s
					}, i.set(a, o);
				}
			}
		},
		M: function(e, t) {
			px.M(e, t);
			var n = mx;
			if (n && e) {
				var r = rr(n).hoistableScripts, i = xx(e), a = r.get(i);
				a || ((a = n.querySelector(Sx(i))) || (e = E({
					src: e,
					async: !0,
					type: "module"
				}, t), (t = ux.get(i)) && Ex(e, t), a = n.createElement("script"), ir(a), C6(a, "link", e), n.head.appendChild(a)), a = {
					type: "script",
					instance: a,
					count: 1,
					state: null
				}, r.set(i, a));
			}
		}
	};
	var mx = typeof document > "u" ? null : document;
	function hx(e, t, n) {
		var r = mx;
		if (r && typeof t == "string" && t) {
			var i = Tr(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), dx.has(i) || (dx.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), C6(t, "link", e), ir(t), r.head.appendChild(t)));
		}
	}
	function gx(e, t, n, r) {
		var a = (a = _e.current) ? fx(a) : null;
		if (!a) throw Error(i(446));
		switch (e) {
			case "meta":
			case "title": return null;
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = _x(n.href), t = rr(a).hoistableStyles, (r = t.get(n)) || (r = {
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
					e = _x(n.href);
					var o = rr(a).hoistableStyles, s = o.get(e);
					if (s || (a = a.ownerDocument || a, s = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, o.set(e, s), (o = a.querySelector(vx(e))) ? o._p || (s.instance = o, s.state.loading = 5) : ((o = ux.get(e)) || (o = {
						rel: "preload",
						as: "style",
						href: n.href,
						crossOrigin: n.crossOrigin,
						integrity: n.integrity,
						media: n.media,
						hrefLang: n.hrefLang,
						referrerPolicy: n.referrerPolicy
					}, ux.set(e, o)), bx(a, e, o, s.state))), t && r === null) throw Error(i(528, ""));
					return s;
				}
				if (t && r !== null) throw Error(i(529, ""));
				return null;
			case "script": return t = n.async, typeof (n = n.src) == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = xx(n), t = rr(a).hoistableScripts, (r = t.get(n)) || (r = {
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
	function _x(e) {
		return "href=\"" + Tr(e) + "\"";
	}
	function vx(e) {
		return "link[rel=\"stylesheet\"][" + e + "]";
	}
	function yx(e) {
		return E({}, e, {
			"data-precedence": e.precedence,
			precedence: null
		});
	}
	function bx(e, t, n, r) {
		if (t = e.querySelector("link[rel=\"preload\"][as=\"style\"][" + t + "]")) {
			if (!0 !== t[Tn]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[Tn] = !0, t.onload = t.onerror = ar.bind(null, t), C6(t, "link", n), ir(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function xx(e) {
		return "[src=\"" + Tr(e) + "\"]";
	}
	function Sx(e) {
		return "script[async]" + e;
	}
	function Cx(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + Tr(n.href) + "\"]");
				if (r) return t.instance = r, ir(r), r;
				var a = E({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), ir(r), C6(r, "style", a), wx(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = _x(n.href);
				var o = e.querySelector(vx(a));
				if (o) return t.state.loading |= 4, t.instance = o, ir(o), o;
				r = yx(n), (a = ux.get(a)) && Tx(r, a), o = (e.ownerDocument || e).createElement("link"), ir(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), C6(o, "link", r), t.state.loading |= 4, wx(o, n.precedence, e), t.instance = o;
			case "script": return o = xx(n.src), (a = e.querySelector(Sx(o))) ? (t.instance = a, ir(a), a) : (r = n, (a = ux.get(o)) && (r = E({}, n), Ex(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), ir(a), C6(a, "link", r), e.head.appendChild(a), t.instance = a);
			case "void": return null;
			default: throw Error(i(443, t.type));
		}
		else t.type === "stylesheet" && !(t.state.loading & 4) && (r = t.instance, t.state.loading |= 4, wx(r, n.precedence, e));
		return t.instance;
	}
	function wx(e, t, n) {
		for (var r = n.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), i = r.length ? r[r.length - 1] : null, a = i, o = 0; o < r.length; o++) {
			var s = r[o];
			if (s.dataset.precedence === t) a = s;
			else if (a !== i) break;
		}
		a ? a.parentNode.insertBefore(e, a.nextSibling) : (t = n.nodeType === 9 ? n.head : n).insertBefore(e, t.firstChild);
	}
	function Tx(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.title ??= t.title;
	}
	function Ex(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.integrity ??= t.integrity;
	}
	var e5 = null;
	function t5(e, t, n) {
		if (e5 === null) {
			var r = new Map(), i = e5 = new Map();
			i.set(n, r);
		} else i = e5, (r = i.get(n)) || (r = new Map(), i.set(n, r));
		if (r.has(e)) return r;
		for (r.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
			var a = n[i];
			if (!(a[wn] || a[_n] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
				var o = a.getAttribute(t) || "";
				o = e + o;
				var s = r.get(o);
				s ? s.push(a) : r.set(o, [a]);
			}
		}
		return r;
	}
	function n5(e, t, n) {
		(e = e.ownerDocument || e).head.insertBefore(n, t === "title" ? e.querySelector("head > title") : null);
	}
	function r5(e, t, n) {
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
	function i5(e, t) {
		return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
	}
	function a5(e) {
		return !(e.type === "stylesheet" && !(e.state.loading & 3));
	}
	function o5(e) {
		return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * .25;
	}
	function s5(e, t) {
		typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += o5(t), e.suspenseyImages.push(t)), e = p5.bind(e), t.decode().then(e, e));
	}
	function c5(e, t, n, r) {
		if (n.type === "stylesheet" && (typeof r.media != "string" || !1 !== matchMedia(r.media).matches) && !(n.state.loading & 4)) {
			if (n.instance === null) {
				var i = _x(r.href), a = t.querySelector(vx(i));
				if (a) {
					typeof (t = a._p) == "object" && t && typeof t.then == "function" && (e.count++, e = f5.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, ir(a);
					return;
				}
				a = t.ownerDocument || t, r = yx(r), (i = ux.get(i)) && Tx(r, i), a = a.createElement("link"), ir(a);
				var o = a;
				o._p = new Promise(function(e, t) {
					o.onload = e, o.onerror = t;
				}), C6(a, "link", r), n.instance = a;
			}
			e.stylesheets === null && (e.stylesheets = new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && !(n.state.loading & 3) && (e.count++, n = f5.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
		}
	}
	var l5 = 0;
	function u5(e, t) {
		return e.stylesheets && e.count === 0 && h5(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
			var r = setTimeout(function() {
				if (e.stylesheets && h5(e, e.stylesheets), e.unsuspend) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, 6e4 + t);
			0 < e.imgBytes && l5 === 0 && (l5 = 62500 * eb());
			var i = setTimeout(function() {
				if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && h5(e, e.stylesheets), e.unsuspend)) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, (e.imgBytes > l5 ? 50 : 800) + t);
			return e.unsuspend = n, function() {
				e.unsuspend = null, clearTimeout(r), clearTimeout(i);
			};
		} : null;
	}
	function d5(e) {
		if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
			if (e.stylesheets) h5(e, e.stylesheets);
			else if (e.unsuspend) {
				var t = e.unsuspend;
				e.unsuspend = null, t();
			}
		}
	}
	function f5() {
		this.count--, d5(this);
	}
	function p5() {
		this.imgCount--, d5(this);
	}
	var m5 = null;
	function h5(e, t) {
		e.stylesheets = null, e.unsuspend !== null && (e.count++, m5 = new Map(), t.forEach(g5, e), m5 = null, f5.call(e));
	}
	function g5(e, t) {
		if (!(t.state.loading & 4)) {
			var n = m5.get(e);
			if (n) var r = n.get(null);
			else {
				n = new Map(), m5.set(e, n);
				for (var i = e.querySelectorAll("link[data-precedence],style[data-precedence]"), a = 0; a < i.length; a++) {
					var o = i[a];
					(o.nodeName === "LINK" || o.getAttribute("media") !== "not all") && (n.set(o.dataset.precedence, o), r = o);
				}
				r && n.set(null, r);
			}
			i = t.instance, o = i.getAttribute("data-precedence"), (a = n.get(o) || r) === r && n.set(null, i), n.set(o, i), this.count++, r = f5.bind(this), i.addEventListener("load", r), i.addEventListener("error", r), a ? a.parentNode.insertBefore(i, a.nextSibling) : (e = e.nodeType === 9 ? e.head : e).insertBefore(i, e.firstChild), t.state.loading |= 4;
		}
	}
	var _5 = {
		$$typeof: P,
		Provider: null,
		Consumer: null,
		_currentValue: ue,
		_currentValue2: ue,
		_threadCount: 0
	};
	function v5(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = on(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = on(0), this.hiddenUpdates = on(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = new Map();
	}
	function y5(e, t, n, r, i, a, o, s, c, l, u, d) {
		return e = new v5(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Cc(3, null, null, t), e.current = a, a.stateNode = e, t = Su(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, rf(a), e;
	}
	function b5(e, t, n, r, i, a) {
		i = function(e) {
			return e ? e = K : K;
		}(i), r.context === null ? r.context = i : r.pendingContext = i, r = of(t), r.payload = { element: n }, (a = a === void 0 ? null : a) !== null && (r.callback = a), (n = sf(e, r, t)) !== null && (t4(n, e, t), cf(n, e, t));
	}
	function x5(e, t) {
		if ((e = e.memoizedState) !== null && e.dehydrated !== null) {
			var n = e.retryLane;
			e.retryLane = n !== 0 && n < t ? n : t;
		}
	}
	function S5(e, t) {
		x5(e, t), (e = e.alternate) && x5(e, t);
	}
	function C5(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = yc(e, 67108864);
			t !== null && t4(t, e, 67108864), S5(e, 67108864);
		}
	}
	function w5(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = T2();
			t = fn(t);
			var n = yc(e, t);
			n !== null && t4(n, e, t), S5(e, t);
		}
	}
	var T5 = !0;
	function E5(e, t, n, r) {
		var i = V.T;
		V.T = null;
		var a = le.p;
		try {
			le.p = 2, t7(e, t, n, r);
		} finally {
			le.p = a, V.T = i;
		}
	}
	function e7(e, t, n, r) {
		var i = V.T;
		V.T = null;
		var a = le.p;
		try {
			le.p = 8, t7(e, t, n, r);
		} finally {
			le.p = a, V.T = i;
		}
	}
	function t7(e, t, n, r) {
		if (T5) {
			var i = n7(r);
			if (i === null) f6(e, t, r, r7, n), m7(e, r);
			else if (g7(i, e, t, n, r)) r.stopPropagation();
			else if (m7(e, r), t & 4 && -1 < p7.indexOf(e)) {
				for (; i !== null;) {
					var a = tr(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if ((a = a.stateNode).current.memoizedState.isDehydrated) {
								var o = Et(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - bt(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									y3(a), !(_y & 6) && (u2 = ct() + 500, b3(0, !1));
								}
							}
							break;
						case 31:
						case 13: (s = yc(a, 2)) !== null && t4(s, a, 2), o4(), S5(a, 2);
					}
					if ((a = n7(r)) === null && f6(e, t, r, r7, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else f6(e, t, r, null, n);
		}
	}
	function n7(e) {
		return e = hi(e), i7(e);
	}
	var r7 = null;
	function i7(e) {
		if (r7 = null, (e = er(e)) !== null) {
			var t = a(e);
			if (t === null) e = null;
			else {
				var n = t.tag;
				if (n === 13) {
					if ((e = o(t)) !== null) return e;
					e = null;
				} else if (n === 31) {
					if ((e = s(t)) !== null) return e;
					e = null;
				} else if (n === 3) {
					if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
					e = null;
				} else t !== e && (e = null);
			}
		}
		return r7 = e, null;
	}
	function a7(e) {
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
			case "message": switch (lt()) {
				case ut: return 2;
				case dt: return 8;
				case ft:
				case pt: return 32;
				case mt: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var o7 = !1, s7 = null, c7 = null, l7 = null, u7 = new Map(), d7 = new Map(), f7 = [], p7 = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function m7(e, t) {
		switch (e) {
			case "focusin":
			case "focusout":
				s7 = null;
				break;
			case "dragenter":
			case "dragleave":
				c7 = null;
				break;
			case "mouseover":
			case "mouseout":
				l7 = null;
				break;
			case "pointerover":
			case "pointerout":
				u7.delete(t.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": d7.delete(t.pointerId);
		}
	}
	function h7(e, t, n, r, i, a) {
		return e === null || e.nativeEvent !== a ? (e = {
			blockedOn: t,
			domEventName: n,
			eventSystemFlags: r,
			nativeEvent: a,
			targetContainers: [i]
		}, t !== null && (t = tr(t)) !== null && C5(t), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
	}
	function g7(e, t, n, r, i) {
		switch (t) {
			case "focusin": return s7 = h7(s7, e, t, n, r, i), !0;
			case "dragenter": return c7 = h7(c7, e, t, n, r, i), !0;
			case "mouseover": return l7 = h7(l7, e, t, n, r, i), !0;
			case "pointerover":
				var a = i.pointerId;
				return u7.set(a, h7(u7.get(a) || null, e, t, n, r, i)), !0;
			case "gotpointercapture": return a = i.pointerId, d7.set(a, h7(d7.get(a) || null, e, t, n, r, i)), !0;
		}
		return !1;
	}
	function _7(e) {
		var t = er(e.target);
		if (t !== null) {
			var n = a(t);
			if (n !== null) {
				if ((t = n.tag) === 13) {
					if ((t = o(n)) !== null) {
						e.blockedOn = t, hn(e.priority, function() {
							w5(n);
						});
						return;
					}
				} else if (t === 31) {
					if ((t = s(n)) !== null) {
						e.blockedOn = t, hn(e.priority, function() {
							w5(n);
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
	function v7(e) {
		if (e.blockedOn !== null) return !1;
		for (var t = e.targetContainers; 0 < t.length;) {
			var n = n7(e.nativeEvent);
			if (n === null) {
				n = e.nativeEvent;
				var r = new n.constructor(n.type, n);
				mi = r, n.target.dispatchEvent(r), mi = null;
			} else return (t = tr(n)) !== null && C5(t), e.blockedOn = n, !1;
			t.shift();
		}
		return !0;
	}
	function y7(e, t, n) {
		v7(e) && n.delete(t);
	}
	function b7() {
		o7 = !1, s7 !== null && v7(s7) && (s7 = null), c7 !== null && v7(c7) && (c7 = null), l7 !== null && v7(l7) && (l7 = null), u7.forEach(y7), d7.forEach(y7);
	}
	function x7(e, n) {
		e.blockedOn === n && (e.blockedOn = null, o7 || (o7 = !0, t.unstable_scheduleCallback(t.unstable_NormalPriority, b7)));
	}
	var S7 = null;
	function C7(e) {
		S7 !== e && (S7 = e, t.unstable_scheduleCallback(t.unstable_NormalPriority, function() {
			S7 === e && (S7 = null);
			for (var t = 0; t < e.length; t += 3) {
				var n = e[t], r = e[t + 1], i = e[t + 2];
				if (typeof r != "function") {
					if (i7(r || n) === null) continue;
					break;
				}
				var a = tr(n);
				a !== null && (e.splice(t, 3), t -= 3, yh(a, {
					pending: !0,
					data: i,
					method: n.method,
					action: r
				}, r, i));
			}
		}));
	}
	function w7(e) {
		function t(t) {
			return x7(t, e);
		}
		s7 !== null && x7(s7, e), c7 !== null && x7(c7, e), l7 !== null && x7(l7, e), u7.forEach(t), d7.forEach(t);
		for (var n = 0; n < f7.length; n++) {
			var r = f7[n];
			r.blockedOn === e && (r.blockedOn = null);
		}
		for (; 0 < f7.length && (n = f7[0]).blockedOn === null;) _7(n), n.blockedOn === null && f7.shift();
		if ((n = (e.ownerDocument || e).$$reactFormReplay) != null) for (r = 0; r < n.length; r += 3) {
			var i = n[r], a = n[r + 1], o = i[vn] || null;
			if (typeof a == "function") o || C7(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[vn] || null) s = o.formAction;
					else if (i7(i) !== null) continue;
				} else s = o.action;
				typeof s == "function" ? n[r + 1] = s : (n.splice(r, 3), r -= 3), C7(n);
			}
		}
	}
	function T7() {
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
	function E7(e) {
		this._internalRoot = e;
	}
	e9.prototype.render = E7.prototype.render = function(e) {
		var t = this._internalRoot;
		if (t === null) throw Error(i(409));
		b5(t.current, T2(), e, t, null, null);
	}, e9.prototype.unmount = E7.prototype.unmount = function() {
		var e = this._internalRoot;
		if (e !== null) {
			this._internalRoot = null;
			var t = e.containerInfo;
			b5(e.current, 2, null, e, null, null), o4(), t[yn] = null;
		}
	};
	function e9(e) {
		this._internalRoot = e;
	}
	e9.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = mn();
			e = {
				blockedOn: null,
				target: e,
				priority: t
			};
			for (var n = 0; n < f7.length && t !== 0 && t < f7[n].priority; n++);
			f7.splice(n, 0, e), n === 0 && _7(e);
		}
	};
	var t9 = n.version;
	if (t9 !== "19.3.1") throw Error(i(527, t9, "19.3.1"));
	le.findDOMNode = function(e) {
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(i(188)) : (e = Object.keys(e).join(","), Error(i(268, e)));
		return e = l(t), e = e === null ? null : u(e), e = e === null ? null : e.stateNode;
	};
	var n9 = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: V,
		reconcilerVersion: "19.3.1"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var r9 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!r9.isDisabled && r9.supportsFiber) try {
			_t = r9.inject(n9), vt = r9;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11) throw Error(i(299));
		var n = !1, r = "", a = fg, o = pg, s = mg;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (a = t.onUncaughtError), t.onCaughtError !== void 0 && (o = t.onCaughtError), t.onRecoverableError !== void 0 && (s = t.onRecoverableError)), t = y5(e, 1, !1, null, null, n, r, null, a, o, s, T7), e[yn] = t.current, u6(e), new E7(t);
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
})), v = l(d(), 1), y = l(d()), b = v.createContext(void 0), x = { disableStyleElements: !1 }, S = o(((e) => {
	var t = Symbol.for("react.transitional.element");
	function n(e, n, r) {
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
	e.Fragment = Symbol.for("react.fragment"), e.jsx = n, e.jsxs = n;
})), C = o(((e, t) => {
	t.exports = S();
}))(), w = _(), T = "skill-hall/ui-bundle@0", E = "skill-hall/catalog@0", D = class extends Error {
	status;
	job;
	constructor(e, t, n = null) {
		super(t), this.status = e, this.job = n, this.name = "Refused";
	}
}, O = {
	cache: "no-store",
	credentials: "same-origin",
	redirect: "error"
};
async function k(e, t) {
	let n = null;
	try {
		n = await e.json();
	} catch {
		n = null;
	}
	if (!e.ok) {
		let r = n && typeof n == "object" ? n : {}, i = typeof r.error == "string" ? r.error : `${t}: HTTP ${e.status}`;
		throw new D(e.status, i, r.job ?? null);
	}
	return n;
}
async function A(e) {
	return k(await fetch(e, O), e);
}
async function j(e, t) {
	return k(await fetch(e, {
		...O,
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(t)
	}), e);
}
async function M() {
	let e = await A("catalog.json");
	if (!e || e.schema !== "skill-hall/catalog@0") throw Error(`catalog.json is not ${E}`);
	return e;
}
async function N() {
	let e = await A("bundle.json");
	if (!e || e.schema !== "skill-hall/ui-bundle@0") throw Error(`bundle.json is not ${T}`);
	return e;
}
var P = () => A("api/signin"), F = () => j("api/signout", {}), I = (e) => j("api/evals", e).then((e) => e.job), L = (e) => A(`api/jobs/${Math.trunc(e)}`), R = () => A("api/machines").then((e) => e.machines), z = (e) => j("api/machines/revoke", { name: e }), ee = (e) => j("api/improve/apply", { proposal: e }), te = (e) => e.state === "done" || e.state === "failed", B = (e) => j("api/sources/check", { path: e }), ne = (e, t) => j("api/sources/add", t ? {
	path: e,
	layout: t
} : { path: e }), re = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function ie(e, t, n = []) {
	if (t == null) throw Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: re(e),
		size: 24,
		node: t,
		...n.length > 0 ? { aliases: n } : {}
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var ae = (e) => {
	let t = "", n = !1;
	for (let r of e) r === "-" || r === "_" || r <= " " ? n = t.length > 0 : (t.length === 0 ? t += r.toLowerCase() : t += n ? r.toUpperCase() : r, n = !1);
	return t;
}, oe = (e) => {
	let t = ae(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, se = (...e) => {
	let t = new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
}, ce = {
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
function V(e) {
	return e != null;
}
function le(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? ce.width, a = e.size ?? e.height ?? ce.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? se(...c) : se("lucide", ...s, ...c), u = t.strokeWidth ?? ce["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? ce.width) / Number(t.size ?? t.width ?? ce.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(ce).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && V(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && V(t.width) && { [r("width")]: t.width },
			..."height" in t && V(t.height) && { [r("height")]: t.height },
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
function ue(e, t = {}) {
	return le(e, {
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
var de = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, fe = v.createContext({}), pe = () => v.useContext(fe), me = v.forwardRef(({ color: e, size: t, width: n, height: r, strokeWidth: i, absoluteStrokeWidth: a, nonScalingStroke: o, className: s = "", children: c, iconNode: l = [], icon: u = {
	node: l,
	aliases: [],
	size: 24
}, ...d }, f) => {
	let { size: p = 24, strokeWidth: m = 2, absoluteStrokeWidth: h = !1, nonScalingStroke: g = !1, color: _ = "currentColor", className: y = "" } = pe() ?? {}, b = de(d), [x, S, C = []] = ue(u, {
		color: e ?? _,
		width: n ?? t ?? p,
		height: r ?? t ?? p,
		strokeWidth: i ?? m,
		absoluteStrokeWidth: a ?? h,
		nonScalingStroke: o ?? g,
		className: se(y, s),
		hasA11yProp: b,
		attributes: d
	});
	return v.createElement(x, {
		ref: f,
		...S
	}, [...C.map(([e, t]) => v.createElement(e, t)), ...Array.isArray(c) ? c : [c]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function H(e, t = [], n = []) {
	let r = typeof e == "string" ? ie(e, t, n) : e, i = v.forwardRef(({ className: e, ...t }, n) => v.createElement(me, {
		ref: n,
		icon: r,
		className: e,
		...t
	}));
	return r.name && (i.displayName = oe(r.name)), i;
}
// node_modules/lucide-react/dist/esm/icons/arrow-down-right.mjs
var he = {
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
he.node;
var ge = H(he), _e = {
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
_e.node;
var ve = H(_e), ye = {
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
ye.node;
var be = H(ye), xe = {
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
xe.node;
var Se = H(xe), Ce = {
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
Ce.node;
var we = H(Ce), Te = {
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
Te.node;
var Ee = H(Te), et = {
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
et.node;
var tt = H(et), nt = {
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
nt.node;
var rt = H(nt), it = {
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
it.node;
var at = H(it), ot = {
	name: "check",
	size: 24,
	node: [["path", {
		d: "M20 6 9 17l-5-5",
		key: "1gmf2c"
	}]]
};
ot.node;
var st = H(ot), ct = {
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
};
ct.node;
var lt = H(ct), ut = {
	name: "chevron-left",
	size: 24,
	node: [["path", {
		d: "m15 18-6-6 6-6",
		key: "1wnfg3"
	}]]
};
ut.node;
var dt = H(ut), ft = {
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
};
ft.node;
var pt = H(ft), mt = {
	name: "chevron-up",
	size: 24,
	node: [["path", {
		d: "m18 15-6-6-6 6",
		key: "153udz"
	}]]
};
mt.node;
var ht = H(mt), gt = {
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
gt.node;
var _t = H(gt), vt = {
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
vt.node;
var yt = H(vt), bt = {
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
bt.node;
var xt = H(bt), St = {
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
St.node;
var Ct = H(St), wt = {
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
wt.node;
var Tt = H(wt), Et = {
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
Et.node;
var en = H(Et), tn = {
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
tn.node;
var nn = H(tn), rn = {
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
rn.node;
var an = H(rn), on = {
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
on.node;
var sn = H(on), cn = {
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
cn.node;
var ln = H(cn), un = {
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
un.node;
var dn = H(un), fn = {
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
fn.node;
var pn = H(fn), mn = {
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
mn.node;
var hn = H(mn), gn = {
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
gn.node;
var _n = H(gn), vn = {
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
vn.node;
var yn = H(vn), bn = {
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
bn.node;
var xn = H(bn), Sn = {
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
};
Sn.node;
var Cn = H(Sn), wn = {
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
wn.node;
var Tn = H(wn), En = {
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
En.node;
var er = H(En), tr = {
	name: "minus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}]]
};
tr.node;
var nr = H(tr), rr = {
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
};
rr.node;
var ir = H(rr), ar = {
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
ar.node;
var or = H(ar), sr = {
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
};
sr.node;
var cr = H(sr), lr = {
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
lr.node;
var ur = H(lr), dr = {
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
dr.node;
var fr = H(dr), pr = {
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
pr.node;
var mr = H(pr), hr = {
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
hr.node;
var gr = H(hr), _r = {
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
_r.node;
var vr = H(_r), yr = {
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
yr.node;
var br = H(yr), xr = {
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
xr.node;
var Sr = H(xr), Cr = {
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
Cr.node;
var wr = H(Cr), Tr = {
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
Tr.node;
var Er = H(Tr), ei = {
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
ei.node;
var ti = H(ei), ni = {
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
ni.node;
var ri = H(ni), ii = {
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
ii.node;
var ai = H(ii);
// src/components/workbench/copy.ts
async function oi(e) {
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
// node_modules/clsx/dist/clsx.mjs
function si(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = si(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function ci() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = si(e)) && (r && (r += " "), r += t);
	return r;
}
// node_modules/tailwind-merge/dist/bundle-mjs.mjs
var li = (e, t) => {
	let n = Array(e.length + t.length);
	for (let t = 0; t < e.length; t++) n[t] = e[t];
	for (let r = 0; r < t.length; r++) n[e.length + r] = t[r];
	return n;
}, ui = (e, t) => ({
	classGroupId: e,
	validator: t
}), di = (e = new Map(), t = null, n) => ({
	nextPart: e,
	validators: t,
	classGroupId: n
}), fi = "-", pi = [], mi = "arbitrary..", hi = (e) => {
	let t = vi(e), { conflictingClassGroups: n, conflictingClassGroupModifiers: r } = e;
	return {
		getClassGroupId: (e) => {
			if (e.startsWith("[") && e.endsWith("]")) return _i(e);
			let n = e.split(fi);
			return gi(n, +(n[0] === "" && n.length > 1), t);
		},
		getConflictingClassGroupIds: (e, t) => {
			if (t) {
				let t = r[e], i = n[e];
				return t ? i ? li(i, t) : t : i || pi;
			}
			return n[e] || pi;
		}
	};
}, gi = (e, t, n) => {
	if (e.length - t === 0) return n.classGroupId;
	let r = e[t], i = n.nextPart.get(r);
	if (i) {
		let n = gi(e, t + 1, i);
		if (n) return n;
	}
	let a = n.validators;
	if (a === null) return;
	let o = t === 0 ? e.join(fi) : e.slice(t).join(fi), s = a.length;
	for (let e = 0; e < s; e++) {
		let t = a[e];
		if (t.validator(o)) return t.classGroupId;
	}
}, _i = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
	let t = e.slice(1, -1), n = t.indexOf(":"), r = t.slice(0, n);
	return r ? mi + r : void 0;
})(), vi = (e) => {
	let { theme: t, classGroups: n } = e;
	return yi(n, t);
}, yi = (e, t) => {
	let n = di();
	for (let r in e) bi(e[r], n, r, t);
	return n;
}, bi = (e, t, n, r) => {
	let i = e.length;
	for (let a = 0; a < i; a++) xi(e[a], t, n, r);
}, xi = (e, t, n, r) => {
	typeof e == "string" ? Si(e, t, n) : typeof e == "function" ? Ci(e, t, n, r) : wi(e, t, n, r);
}, Si = (e, t, n) => {
	let r = e === "" ? t : Ti(t, e);
	r.classGroupId = n;
}, Ci = (e, t, n, r) => {
	Ei(e) ? bi(e(r), t, n, r) : (t.validators === null && (t.validators = []), t.validators.push(ui(n, e)));
}, wi = (e, t, n, r) => {
	let i = Object.entries(e), a = i.length;
	for (let e = 0; e < a; e++) {
		let [a, o] = i[e];
		bi(o, Ti(t, a), n, r);
	}
}, Ti = (e, t) => {
	let n = e, r = t.split(fi), i = r.length;
	for (let e = 0; e < i; e++) {
		let t = r[e], i = n.nextPart.get(t);
		i || (i = di(), n.nextPart.set(t, i)), n = i;
	}
	return n;
}, Ei = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, ea = (e) => {
	if (e < 1) return {
		get: () => void 0,
		set: () => {}
	};
	let t = 0, n = Object.create(null), r = Object.create(null), i = (i, a) => {
		n[i] = a, ++t > e && (t = 0, r = n, n = Object.create(null));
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
}, ta = "!", na = ":", ra = [], ia = (e, t, n, r, i) => ({
	modifiers: e,
	hasImportantModifier: t,
	baseClassName: n,
	maybePostfixModifierPosition: r,
	isExternal: i
}), aa = (e) => {
	let { prefix: t, experimentalParseClassName: n } = e, r = (e) => {
		let t = [], n = 0, r = 0, i = 0, a, o = e.length;
		for (let s = 0; s < o; s++) {
			let c = e[s];
			if (n === 0 && r === 0) {
				if (c === na) {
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
		s.endsWith(ta) ? (c = s.slice(0, -1), l = !0) : s.startsWith(ta) && (c = s.slice(1), l = !0);
		let u = l && s.startsWith(ta) ? 1 : 0, d = a && a > i ? a - i - u : void 0;
		return ia(t, l, c, d);
	};
	if (t) {
		let e = t + na, n = r;
		r = (t) => t.startsWith(e) ? n(t.slice(e.length)) : ia(ra, !1, t, void 0, !0);
	}
	if (n) {
		let e = r;
		r = (t) => n({
			className: t,
			parseClassName: e
		});
	}
	return r;
}, oa = (e) => {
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
}, sa = (e) => ({
	cache: ea(e.cacheSize),
	parseClassName: aa(e),
	sortModifiers: oa(e),
	postfixLookupClassGroupIds: ca(e),
	...hi(e)
}), ca = (e) => {
	let t = Object.create(null), n = e.postfixLookupClassGroups;
	if (n) for (let e = 0; e < n.length; e++) t[n[e]] = !0;
	return t;
}, la = /\s+/, ua = (e, t) => {
	let { parseClassName: n, getClassGroupId: r, getConflictingClassGroupIds: i, sortModifiers: a, postfixLookupClassGroupIds: o } = t, s = [], c = e.trim().split(la), l = "";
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
			if (!h || !(g = r(p))) {
				l = t + (l.length > 0 ? " " + l : l);
				continue;
			}
			h = !1;
		}
		let _ = d.length === 0 ? "" : d.length === 1 ? d[0] : a(d).join(":"), v = f ? _ + ta : _, y = v + g;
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
}, da = (...e) => {
	let t = 0, n, r, i = "";
	for (; t < e.length;) (n = e[t++]) && (r = fa(n)) && (i && (i += " "), i += r);
	return i;
}, fa = (e) => {
	if (typeof e == "string") return e;
	let t, n = "";
	for (let r = 0; r < e.length; r++) e[r] && (t = fa(e[r])) && (n && (n += " "), n += t);
	return n;
}, pa = (e, ...t) => {
	let n, r, i, a, o = (o) => (n = sa(t.reduce((e, t) => t(e), e())), r = n.cache.get, i = n.cache.set, a = s, s(o)), s = (e) => {
		let t = r(e);
		if (t) return t;
		let a = ua(e, n);
		return i(e, a), a;
	};
	return a = o, (...e) => a(da(...e));
}, ma = [], ha = (e) => {
	let t = (t) => t[e] || ma;
	return t.isThemeGetter = !0, t.themeKey = e, t;
}, ga = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, _a = /^\((?:(\w[\w-]*):)?(.+)\)$/i, va = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, ya = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, ba = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, xa = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, Sa = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, Ca = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, wa = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, Ta = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, Ea = (e) => va.test(e), eo = (e) => !!e && !Number.isNaN(Number(e)), to = (e) => !!e && Number.isInteger(Number(e)), no = (e) => e.endsWith("%") && eo(e.slice(0, -1)), ro = (e) => ya.test(e), io = () => !0, ao = (e) => (ba.test(e) || xa.test(e)) && !Sa.test(e), oo = (e) => Ca.test(e) && !Sa.test(e), so = () => !1, co = (e) => wa.test(e), lo = (e) => Ta.test(e), uo = (e) => !U(e) && !W(e), fo = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), po = (e) => rs(e, ss, so), U = (e) => ga.test(e), mo = (e) => rs(e, cs, ao), ho = (e) => rs(e, ls, oo), go = (e) => rs(e, us, eo), _o = (e) => rs(e, fs, io), vo = (e) => rs(e, ds, so), yo = (e) => rs(e, as, so), bo = (e) => rs(e, os, lo), xo = (e) => rs(e, ps, co), W = (e) => _a.test(e), So = (e) => is(e, cs), Co = (e) => is(e, ls, !0), wo = (e) => is(e, ds), To = (e) => is(e, as), Eo = (e) => is(e, ss), es = (e) => is(e, os), ts = (e) => is(e, ps, !0), ns = (e) => is(e, fs, !0), rs = (e, t, n) => {
	let r = ga.exec(e);
	return r ? r[1] ? t(r[1]) : n(r[2]) : !1;
}, is = (e, t, n = !1) => {
	let r = _a.exec(e);
	return r ? r[1] ? t(r[1]) : n : !1;
}, as = (e) => e === "position" || e === "percentage", os = (e) => e === "image" || e === "url", ss = (e) => e === "length" || e === "size" || e === "bg-size", cs = (e) => e === "length", ls = (e) => e !== "color", us = (e) => e === "number", ds = (e) => e === "family-name", fs = (e) => e === "number" || e === "weight", ps = (e) => e === "shadow", ms = pa(() => {
	let e = ha("color"), t = ha("font"), n = ha("text"), r = ha("font-weight"), i = ha("tracking"), a = ha("leading"), o = ha("breakpoint"), s = ha("container"), c = ha("spacing"), l = ha("radius"), u = ha("shadow"), d = ha("inset-shadow"), f = ha("text-shadow"), p = ha("drop-shadow"), m = ha("blur"), h = ha("perspective"), g = ha("aspect"), _ = ha("ease"), v = ha("animate"), y = () => [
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
		W,
		U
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
		W,
		U,
		c
	], T = () => [
		Ea,
		"full",
		"auto",
		...w()
	], E = () => [
		to,
		"none",
		"subgrid",
		W,
		U
	], D = () => [
		"auto",
		{ span: [
			"full",
			to,
			W,
			U
		] },
		to,
		W,
		U
	], O = () => [
		to,
		"auto",
		W,
		U
	], k = () => [
		"auto",
		"min",
		"max",
		"fr",
		eo,
		W,
		U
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
		Ea,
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
	], P = () => [
		s,
		Ea,
		"screen",
		"full",
		"dvw",
		"lvw",
		"svw",
		"min",
		"max",
		"fit",
		...w()
	], F = () => [
		Ea,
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
	], I = () => [
		e,
		W,
		U
	], L = () => [
		...b(),
		To,
		yo,
		{ position: [W, U] }
	], R = () => ["no-repeat", { repeat: [
		"",
		"x",
		"y",
		"space",
		"round"
	] }], z = () => [
		"auto",
		"cover",
		"contain",
		Eo,
		po,
		{ size: [W, U] }
	], ee = () => [
		no,
		So,
		mo
	], te = () => [
		"",
		"none",
		"full",
		l,
		W,
		U
	], B = () => [
		"",
		eo,
		So,
		mo
	], ne = () => [
		"solid",
		"dashed",
		"dotted",
		"double"
	], re = () => [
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
	], ie = () => [
		eo,
		no,
		Co,
		ho
	], ae = () => [
		"",
		"none",
		m,
		W,
		U
	], oe = () => [
		"none",
		eo,
		W,
		U
	], se = () => [
		"none",
		eo,
		W,
		U
	], ce = () => [
		eo,
		W,
		U
	], V = () => [
		Ea,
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
			blur: [ro],
			breakpoint: [ro],
			color: [io],
			container: [ro],
			"drop-shadow": [ro],
			ease: [
				"in",
				"out",
				"in-out"
			],
			font: [uo],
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
			"inset-shadow": [ro],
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
			radius: [ro],
			shadow: [ro],
			spacing: ["px", eo],
			text: [ro],
			"text-shadow": [ro],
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
				Ea,
				U,
				W,
				g
			] }],
			container: ["container"],
			"container-type": [{ "@container": [
				"",
				"normal",
				"size",
				W,
				U
			] }],
			"container-named": [fo],
			columns: [{ columns: [
				eo,
				"auto",
				U,
				W,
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
				W,
				U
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
				to,
				"auto",
				W,
				U
			] }],
			basis: [{ basis: [
				Ea,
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
				eo,
				Ea,
				"auto",
				"initial",
				"none",
				W,
				U
			] }],
			grow: [{ grow: [
				"",
				eo,
				W,
				U
			] }],
			shrink: [{ shrink: [
				"",
				eo,
				W,
				U
			] }],
			order: [{ order: [
				to,
				"first",
				"last",
				"none",
				W,
				U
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
			"inline-size": [{ inline: ["auto", ...P()] }],
			"min-inline-size": [{ "min-inline": ["auto", ...P()] }],
			"max-inline-size": [{ "max-inline": ["none", ...P()] }],
			"block-size": [{ block: ["auto", ...F()] }],
			"min-block-size": [{ "min-block": ["auto", ...F()] }],
			"max-block-size": [{ "max-block": ["none", ...F()] }],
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
				So,
				mo
			] }],
			"font-smoothing": ["antialiased", "subpixel-antialiased"],
			"font-style": ["italic", "not-italic"],
			"font-weight": [{ font: [
				r,
				ns,
				_o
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
				no,
				W,
				U
			] }],
			"font-family": [{ font: [
				wo,
				vo,
				t
			] }],
			"font-features": [{ "font-features": [W, U] }],
			"fvn-normal": ["normal-nums"],
			"fvn-ordinal": ["ordinal"],
			"fvn-slashed-zero": ["slashed-zero"],
			"fvn-figure": ["lining-nums", "oldstyle-nums"],
			"fvn-spacing": ["proportional-nums", "tabular-nums"],
			"fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
			tracking: [{ tracking: [
				i,
				W,
				U
			] }],
			"line-clamp": [{ "line-clamp": [
				eo,
				"none",
				W,
				U
			] }],
			leading: [{ leading: [
				"none",
				a,
				...w()
			] }],
			"list-image": [{ "list-image": [
				"none",
				W,
				U
			] }],
			"list-style-position": [{ list: ["inside", "outside"] }],
			"list-style-type": [{ list: [
				"disc",
				"decimal",
				"none",
				W,
				U
			] }],
			"text-alignment": [{ text: [
				"left",
				"center",
				"right",
				"justify",
				"start",
				"end"
			] }],
			"placeholder-color": [{ placeholder: I() }],
			"text-color": [{ text: I() }],
			"text-decoration": [
				"underline",
				"overline",
				"line-through",
				"no-underline"
			],
			"text-decoration-style": [{ decoration: [...ne(), "wavy"] }],
			"text-decoration-thickness": [{ decoration: [
				eo,
				"from-font",
				"auto",
				So,
				To,
				mo
			] }],
			"text-decoration-color": [{ decoration: I() }],
			"underline-offset": [{ "underline-offset": [
				eo,
				"auto",
				W,
				U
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
				to,
				W,
				U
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
				W,
				U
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
				W,
				U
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
			"bg-position": [{ bg: L() }],
			"bg-repeat": [{ bg: R() }],
			"bg-size": [{ bg: z() }],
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
						to,
						W,
						U
					],
					radial: [
						"",
						W,
						U
					],
					conic: [
						"",
						to,
						W,
						U
					]
				},
				es,
				bo
			] }],
			"bg-color": [{ bg: I() }],
			"gradient-from-pos": [{ from: ee() }],
			"gradient-via-pos": [{ via: ee() }],
			"gradient-to-pos": [{ to: ee() }],
			"gradient-from": [{ from: I() }],
			"gradient-via": [{ via: I() }],
			"gradient-to": [{ to: I() }],
			rounded: [{ rounded: te() }],
			"rounded-s": [{ "rounded-s": te() }],
			"rounded-e": [{ "rounded-e": te() }],
			"rounded-t": [{ "rounded-t": te() }],
			"rounded-r": [{ "rounded-r": te() }],
			"rounded-b": [{ "rounded-b": te() }],
			"rounded-l": [{ "rounded-l": te() }],
			"rounded-ss": [{ "rounded-ss": te() }],
			"rounded-se": [{ "rounded-se": te() }],
			"rounded-ee": [{ "rounded-ee": te() }],
			"rounded-es": [{ "rounded-es": te() }],
			"rounded-tl": [{ "rounded-tl": te() }],
			"rounded-tr": [{ "rounded-tr": te() }],
			"rounded-br": [{ "rounded-br": te() }],
			"rounded-bl": [{ "rounded-bl": te() }],
			"border-w": [{ border: B() }],
			"border-w-x": [{ "border-x": B() }],
			"border-w-y": [{ "border-y": B() }],
			"border-w-s": [{ "border-s": B() }],
			"border-w-e": [{ "border-e": B() }],
			"border-w-bs": [{ "border-bs": B() }],
			"border-w-be": [{ "border-be": B() }],
			"border-w-t": [{ "border-t": B() }],
			"border-w-r": [{ "border-r": B() }],
			"border-w-b": [{ "border-b": B() }],
			"border-w-l": [{ "border-l": B() }],
			"divide-x": [{ "divide-x": B() }],
			"divide-x-reverse": ["divide-x-reverse"],
			"divide-y": [{ "divide-y": B() }],
			"divide-y-reverse": ["divide-y-reverse"],
			"border-style": [{ border: [
				...ne(),
				"hidden",
				"none"
			] }],
			"divide-style": [{ divide: [
				...ne(),
				"hidden",
				"none"
			] }],
			"border-color": [{ border: I() }],
			"border-color-x": [{ "border-x": I() }],
			"border-color-y": [{ "border-y": I() }],
			"border-color-s": [{ "border-s": I() }],
			"border-color-e": [{ "border-e": I() }],
			"border-color-bs": [{ "border-bs": I() }],
			"border-color-be": [{ "border-be": I() }],
			"border-color-t": [{ "border-t": I() }],
			"border-color-r": [{ "border-r": I() }],
			"border-color-b": [{ "border-b": I() }],
			"border-color-l": [{ "border-l": I() }],
			"divide-color": [{ divide: I() }],
			"outline-style": [{ outline: [
				...ne(),
				"none",
				"hidden"
			] }],
			"outline-offset": [{ "outline-offset": [
				eo,
				W,
				U
			] }],
			"outline-w": [{ outline: [
				"",
				eo,
				So,
				mo
			] }],
			"outline-color": [{ outline: I() }],
			shadow: [{ shadow: [
				"",
				"inner",
				"none",
				u,
				ts,
				xo
			] }],
			"shadow-color": [{ shadow: I() }],
			"inset-shadow": [{ "inset-shadow": [
				"none",
				d,
				ts,
				xo
			] }],
			"inset-shadow-color": [{ "inset-shadow": I() }],
			"ring-w": [{ ring: B() }],
			"ring-w-inset": ["ring-inset"],
			"ring-color": [{ ring: I() }],
			"ring-offset-w": [{ "ring-offset": [eo, mo] }],
			"ring-offset-color": [{ "ring-offset": I() }],
			"inset-ring-w": [{ "inset-ring": B() }],
			"inset-ring-color": [{ "inset-ring": I() }],
			"text-shadow": [{ "text-shadow": [
				"none",
				f,
				ts,
				xo
			] }],
			"text-shadow-color": [{ "text-shadow": I() }],
			opacity: [{ opacity: [
				eo,
				W,
				U
			] }],
			"mix-blend": [{ "mix-blend": [
				...re(),
				"plus-darker",
				"plus-lighter"
			] }],
			"bg-blend": [{ "bg-blend": re() }],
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
				eo,
				W,
				U
			] }],
			"mask-image-linear-from-pos": [{ "mask-linear-from": ie() }],
			"mask-image-linear-to-pos": [{ "mask-linear-to": ie() }],
			"mask-image-linear-from-color": [{ "mask-linear-from": I() }],
			"mask-image-linear-to-color": [{ "mask-linear-to": I() }],
			"mask-image-t-from-pos": [{ "mask-t-from": ie() }],
			"mask-image-t-to-pos": [{ "mask-t-to": ie() }],
			"mask-image-t-from-color": [{ "mask-t-from": I() }],
			"mask-image-t-to-color": [{ "mask-t-to": I() }],
			"mask-image-r-from-pos": [{ "mask-r-from": ie() }],
			"mask-image-r-to-pos": [{ "mask-r-to": ie() }],
			"mask-image-r-from-color": [{ "mask-r-from": I() }],
			"mask-image-r-to-color": [{ "mask-r-to": I() }],
			"mask-image-b-from-pos": [{ "mask-b-from": ie() }],
			"mask-image-b-to-pos": [{ "mask-b-to": ie() }],
			"mask-image-b-from-color": [{ "mask-b-from": I() }],
			"mask-image-b-to-color": [{ "mask-b-to": I() }],
			"mask-image-l-from-pos": [{ "mask-l-from": ie() }],
			"mask-image-l-to-pos": [{ "mask-l-to": ie() }],
			"mask-image-l-from-color": [{ "mask-l-from": I() }],
			"mask-image-l-to-color": [{ "mask-l-to": I() }],
			"mask-image-x-from-pos": [{ "mask-x-from": ie() }],
			"mask-image-x-to-pos": [{ "mask-x-to": ie() }],
			"mask-image-x-from-color": [{ "mask-x-from": I() }],
			"mask-image-x-to-color": [{ "mask-x-to": I() }],
			"mask-image-y-from-pos": [{ "mask-y-from": ie() }],
			"mask-image-y-to-pos": [{ "mask-y-to": ie() }],
			"mask-image-y-from-color": [{ "mask-y-from": I() }],
			"mask-image-y-to-color": [{ "mask-y-to": I() }],
			"mask-image-radial": [{ "mask-radial": [W, U] }],
			"mask-image-radial-from-pos": [{ "mask-radial-from": ie() }],
			"mask-image-radial-to-pos": [{ "mask-radial-to": ie() }],
			"mask-image-radial-from-color": [{ "mask-radial-from": I() }],
			"mask-image-radial-to-color": [{ "mask-radial-to": I() }],
			"mask-image-radial-shape": [{ mask: ["circle", "ellipse"] }],
			"mask-image-radial-size": [{ "mask-radial": [{
				closest: ["side", "corner"],
				farthest: ["side", "corner"]
			}] }],
			"mask-image-radial-pos": [{ "mask-radial-at": x() }],
			"mask-image-conic-pos": [{ "mask-conic": [
				eo,
				W,
				U
			] }],
			"mask-image-conic-from-pos": [{ "mask-conic-from": ie() }],
			"mask-image-conic-to-pos": [{ "mask-conic-to": ie() }],
			"mask-image-conic-from-color": [{ "mask-conic-from": I() }],
			"mask-image-conic-to-color": [{ "mask-conic-to": I() }],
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
			"mask-position": [{ mask: L() }],
			"mask-repeat": [{ mask: R() }],
			"mask-size": [{ mask: z() }],
			"mask-type": [{ "mask-type": ["alpha", "luminance"] }],
			"mask-image": [{ mask: [
				"none",
				W,
				U
			] }],
			filter: [{ filter: [
				"",
				"none",
				W,
				U
			] }],
			blur: [{ blur: ae() }],
			brightness: [{ brightness: [
				eo,
				W,
				U
			] }],
			contrast: [{ contrast: [
				eo,
				W,
				U
			] }],
			"drop-shadow": [{ "drop-shadow": [
				"",
				"none",
				p,
				ts,
				xo
			] }],
			"drop-shadow-color": [{ "drop-shadow": I() }],
			grayscale: [{ grayscale: [
				"",
				eo,
				W,
				U
			] }],
			"hue-rotate": [{ "hue-rotate": [
				eo,
				W,
				U
			] }],
			invert: [{ invert: [
				"",
				eo,
				W,
				U
			] }],
			saturate: [{ saturate: [
				eo,
				W,
				U
			] }],
			sepia: [{ sepia: [
				"",
				eo,
				W,
				U
			] }],
			"backdrop-filter": [{ "backdrop-filter": [
				"",
				"none",
				W,
				U
			] }],
			"backdrop-blur": [{ "backdrop-blur": ae() }],
			"backdrop-brightness": [{ "backdrop-brightness": [
				eo,
				W,
				U
			] }],
			"backdrop-contrast": [{ "backdrop-contrast": [
				eo,
				W,
				U
			] }],
			"backdrop-grayscale": [{ "backdrop-grayscale": [
				"",
				eo,
				W,
				U
			] }],
			"backdrop-hue-rotate": [{ "backdrop-hue-rotate": [
				eo,
				W,
				U
			] }],
			"backdrop-invert": [{ "backdrop-invert": [
				"",
				eo,
				W,
				U
			] }],
			"backdrop-opacity": [{ "backdrop-opacity": [
				eo,
				W,
				U
			] }],
			"backdrop-saturate": [{ "backdrop-saturate": [
				eo,
				W,
				U
			] }],
			"backdrop-sepia": [{ "backdrop-sepia": [
				"",
				eo,
				W,
				U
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
				W,
				U
			] }],
			"transition-behavior": [{ transition: ["normal", "discrete"] }],
			duration: [{ duration: [
				eo,
				"initial",
				W,
				U
			] }],
			ease: [{ ease: [
				"linear",
				"initial",
				_,
				W,
				U
			] }],
			delay: [{ delay: [
				eo,
				W,
				U
			] }],
			animate: [{ animate: [
				"none",
				v,
				W,
				U
			] }],
			backface: [{ backface: ["hidden", "visible"] }],
			perspective: [{ perspective: [
				h,
				W,
				U
			] }],
			"perspective-origin": [{ "perspective-origin": x() }],
			rotate: [{ rotate: oe() }],
			"rotate-x": [{ "rotate-x": oe() }],
			"rotate-y": [{ "rotate-y": oe() }],
			"rotate-z": [{ "rotate-z": oe() }],
			scale: [{ scale: se() }],
			"scale-x": [{ "scale-x": se() }],
			"scale-y": [{ "scale-y": se() }],
			"scale-z": [{ "scale-z": se() }],
			"scale-3d": ["scale-3d"],
			skew: [{ skew: ce() }],
			"skew-x": [{ "skew-x": ce() }],
			"skew-y": [{ "skew-y": ce() }],
			transform: [{ transform: [
				W,
				U,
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
			translate: [{ translate: V() }],
			"translate-x": [{ "translate-x": V() }],
			"translate-y": [{ "translate-y": V() }],
			"translate-z": [{ "translate-z": V() }],
			"translate-none": ["translate-none"],
			"translate-3d": ["translate-3d"],
			zoom: [{ zoom: [
				to,
				W,
				U
			] }],
			accent: [{ accent: I() }],
			appearance: [{ appearance: ["none", "auto"] }],
			"caret-color": [{ caret: I() }],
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
				W,
				U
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
			"scrollbar-thumb-color": [{ "scrollbar-thumb": I() }],
			"scrollbar-track-color": [{ "scrollbar-track": I() }],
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
				W,
				U
			] }],
			fill: [{ fill: ["none", ...I()] }],
			"stroke-w": [{ stroke: [
				eo,
				So,
				mo,
				go
			] }],
			stroke: [{ stroke: ["none", ...I()] }],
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
function G(...e) {
	return ms(ci(e));
}
// src/components/workbench/empty-state.tsx
function hs({ icon: e, title: t, body: n, action: r }) {
	return C.jsxs("div", {
		className: "flex flex-col items-center gap-3 px-6 py-12 text-center",
		children: [
			C.jsx("span", {
				className: "grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary",
				children: e ?? C.jsx(br, { className: "size-5" })
			}),
			C.jsx("div", {
				className: "text-balance font-display text-lg font-semibold tracking-tight",
				children: t
			}),
			n && C.jsx("p", {
				className: "max-w-sm text-sm text-muted-foreground",
				children: n
			}),
			r
		]
	});
}
// src/components/workbench/state-badge.tsx
var gs = {
	running: "Running",
	review: "Needs you",
	done: "Done",
	queued: "Queued",
	paused: "Paused",
	failed: "Failed"
}, _s = {
	positive: {
		look: "bg-[var(--wb-s-green-bg,color-mix(in_oklab,var(--primary),transparent_88%))] text-[var(--wb-s-green,var(--primary))]",
		icon: Er
	},
	negative: {
		look: "bg-[var(--wb-s-red-bg,color-mix(in_oklab,var(--destructive),transparent_88%))] text-[var(--wb-s-red,var(--destructive))] ring-1 ring-[color-mix(in_oklab,var(--wb-s-red,var(--destructive)),transparent_70%)]",
		icon: wr
	},
	neutral: {
		look: "bg-muted text-muted-foreground",
		icon: nr
	},
	caution: {
		look: "bg-[var(--wb-s-amber-bg,var(--muted))] text-[var(--wb-s-amber,var(--foreground))]",
		icon: en
	},
	pending: {
		look: "border border-dashed border-border text-muted-foreground",
		icon: xt
	},
	info: {
		look: "bg-[var(--wb-s-blue-bg,var(--muted))] text-[var(--wb-s-blue,var(--foreground))]",
		icon: yn
	}
};
function vs(e) {
	if ("tone" in e) {
		let { tone: t, label: n, icon: r, size: i = "sm", className: a } = e, o = _s[t] ?? _s.neutral, s = r ?? o.icon;
		return C.jsxs("span", {
			"data-tone": t,
			className: G("inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full font-semibold", i === "lg" ? "px-3 py-1.5 text-sm" : "px-2 py-0.5 text-xs", o.look, a),
			children: [
				C.jsx(s, {
					className: i === "lg" ? "size-4" : "size-3.5",
					"aria-hidden": !0
				}),
				" ",
				n
			]
		});
	}
	let { state: t, className: n } = e, r = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap";
	if (t === "running") return C.jsxs("span", {
		className: G(r, "bg-primary/10 text-[color-mix(in_oklab,var(--primary),var(--foreground)_25%)]", n),
		children: [
			C.jsx("span", { className: "wb-live size-2 rounded-full bg-primary" }),
			" ",
			gs[t]
		]
	});
	if (t === "review") return C.jsxs("span", {
		className: G(r, "border border-primary/40 text-foreground", n),
		children: [
			C.jsx(sn, { className: "size-3.5 text-primary" }),
			" ",
			gs[t]
		]
	});
	if (t === "failed") return C.jsxs("span", {
		className: G(r, "bg-destructive/10 text-destructive", n),
		children: [
			C.jsx(ti, { className: "size-3.5" }),
			" ",
			gs[t]
		]
	});
	if (t === "done") return C.jsxs("span", {
		className: G(r, "bg-muted font-medium text-muted-foreground", n),
		children: [
			C.jsx(st, { className: "size-3.5" }),
			" ",
			gs[t]
		]
	});
	let i = t === "paused" ? Tt : xt;
	return C.jsxs("span", {
		className: G(r, "font-medium text-muted-foreground", n),
		children: [
			C.jsx(i, { className: "size-3.5" }),
			" ",
			gs[t]
		]
	});
}
// node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function ys() {
	return typeof window < "u";
}
function bs(e) {
	return Cs(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function xs(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function Ss(e) {
	return ((Cs(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function Cs(e) {
	return ys() ? e instanceof Node || e instanceof xs(e).Node : !1;
}
function ws(e) {
	return ys() ? e instanceof Element || e instanceof xs(e).Element : !1;
}
function Ts(e) {
	return ys() ? e instanceof HTMLElement || e instanceof xs(e).HTMLElement : !1;
}
function Es(e) {
	return !ys() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof xs(e).ShadowRoot;
}
function ec(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = dc(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function tc(e) {
	return /^(table|td|th)$/.test(bs(e));
}
function nc(e) {
	try {
		if (e.matches(":popover-open")) return !0;
	} catch {}
	try {
		return e.matches(":modal");
	} catch {
		return !1;
	}
}
var rc = /transform|translate|scale|rotate|perspective|filter/, ic = /paint|layout|strict|content/, ac = (e) => !!e && e !== "none", oc;
function sc(e) {
	let t = ws(e) ? dc(e) : e;
	return ac(t.transform) || ac(t.translate) || ac(t.scale) || ac(t.rotate) || ac(t.perspective) || !lc() && (ac(t.backdropFilter) || ac(t.filter)) || rc.test(t.willChange || "") || ic.test(t.contain || "");
}
function cc(e) {
	let t = pc(e);
	for (; Ts(t) && !uc(t);) {
		if (sc(t)) return t;
		if (nc(t)) return null;
		t = pc(t);
	}
	return null;
}
function lc() {
	return oc ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none");
}
function uc(e) {
	return /^(html|body|#document)$/.test(bs(e));
}
function dc(e) {
	return xs(e).getComputedStyle(e);
}
function fc(e) {
	return ws(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function pc(e) {
	if (bs(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || Es(e) && e.host || Ss(e);
	return Es(t) ? t.host : t;
}
function mc(e) {
	let t = pc(e);
	return uc(t) ? (e.ownerDocument || e).body : Ts(t) && ec(t) ? t : mc(t);
}
function hc(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = mc(e), i = r === e.ownerDocument?.body, a = xs(r);
	if (i) {
		let e = gc(a);
		return t.concat(a, a.visualViewport || [], ec(r) ? r : [], e && n ? hc(e) : []);
	}
	return t.concat(r, hc(r, [], n));
}
function gc(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
// node_modules/@base-ui/utils/safeReact.mjs
var _c = { ...v }, vc = {};
function yc(e, t) {
	let n = v.useRef(vc);
	return n.current === vc && (n.current = e(t)), n;
}
// node_modules/@base-ui/utils/useStableCallback.mjs
var bc = _c.useInsertionEffect, xc = bc && bc !== _c.useLayoutEffect ? bc : (e) => e();
function K(e) {
	let t = yc(Sc).current;
	return t.next = e, xc(t.effect), t.trampoline;
}
function Sc() {
	let e = {
		next: void 0,
		callback: Cc,
		trampoline: (...t) => e.callback?.(...t),
		effect: () => {
			e.callback = e.next;
		}
	};
	return e;
}
function Cc() {}
var q = typeof document < "u" ? v.useLayoutEffect : () => {};
// node_modules/@base-ui/utils/mergeObjects.mjs
function wc(e, t) {
	if (e && !t) return e;
	if (!e && t) return t;
	if (e || t) return {
		...e,
		...t
	};
}
// node_modules/@base-ui/react/merge-props/mergeProps.mjs
var Tc = {};
function Ec(e, t, n, r, i) {
	if (!n && !r && !i && !e) return tl(t);
	let a = tl(e);
	return t && (a = nl(a, t)), n && (a = nl(a, n)), r && (a = nl(a, r)), i && (a = nl(a, i)), a;
}
function el(e) {
	if (e.length === 0) return Tc;
	if (e.length === 1) return tl(e[0]);
	let t = tl(e[0]);
	for (let n = 1; n < e.length; n += 1) t = nl(t, e[n]);
	return t;
}
function tl(e) {
	return ol(e) ? { ...e(Tc) } : rl(e);
}
function nl(e, t) {
	return ol(t) ? t(e) : il(e, t);
}
function rl(e) {
	let t = { ...e };
	for (let e in t) {
		let n = t[e];
		al(e, n) && (t[e] = cl(n));
	}
	return t;
}
function il(e, t) {
	if (!t) return e;
	for (let n in t) {
		let r = t[n];
		switch (n) {
			case "style":
				e[n] = wc(e.style, r);
				break;
			case "className":
				e[n] = ul(e.className, r);
				break;
			default: e[n] = al(n, r) ? sl(e[n], r) : r;
		}
	}
	return e;
}
function al(e, t) {
	let n = e.charCodeAt(0), r = e.charCodeAt(1), i = e.charCodeAt(2);
	return n === 111 && r === 110 && i >= 65 && i <= 90 && (typeof t == "function" || t === void 0);
}
function ol(e) {
	return typeof e == "function";
}
function sl(e, t) {
	return t ? e ? (...n) => {
		let r = n[0];
		if (dl(r)) {
			let i = r;
			ll(i);
			let a = t(...n);
			return i.baseUIHandlerPrevented || e?.(...n), a;
		}
		let i = t(...n);
		return e?.(...n), i;
	} : cl(t) : e;
}
function cl(e) {
	return e && ((...t) => {
		let n = t[0];
		return dl(n) && ll(n), e(...t);
	});
}
function ll(e) {
	return e.preventBaseUIHandler = () => {
		e.baseUIHandlerPrevented = !0;
	}, e;
}
function ul(e, t) {
	return t ? e ? t + " " + e : t : e;
}
function dl(e) {
	return typeof e == "object" && !!e && "nativeEvent" in e;
}
var fl = function(e, t) {
	return function(n, ...r) {
		let i = new URL(e);
		return i.searchParams.set("code", n.toString()), r.forEach((e) => i.searchParams.append("args[]", e)), `${t} error #${n}; visit ${i} for the full message.`;
	};
}("https://base-ui.com/production-error", "Base UI"), pl = v.createContext(void 0);
function ml(e = !1) {
	let t = v.useContext(pl);
	if (t === void 0 && !e) throw Error(fl(16));
	return t;
}
// node_modules/@base-ui/react/utils/useFocusableWhenDisabled.mjs
function hl(e) {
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
function gl(e) {
	return e?.ownerDocument || document;
}
// node_modules/@base-ui/react/utils/dispatchClickWithModifiers.mjs
function _l(e, t, { detail: n = 0, pointerType: r = "" } = {}) {
	e.dispatchEvent(new (xs(e)).PointerEvent("click", {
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
function vl(e = {}) {
	let { disabled: t = !1, focusableWhenDisabled: n, tabIndex: r = 0, native: i = !0, composite: a } = e, o = v.useRef(null), s = ml(!0), c = a ?? s !== void 0, { props: l } = hl({
		focusableWhenDisabled: n,
		disabled: t,
		composite: c,
		tabIndex: r,
		isNativeButton: i
	}), u = v.useCallback(() => {
		let e = o.current;
		yl(e) && c && t && l.disabled === void 0 && e.disabled && (e.disabled = !1);
	}, [
		t,
		l.disabled,
		c
	]);
	return q(u, [u]), {
		getButtonProps: v.useCallback((e = {}) => {
			let { onClick: n, onMouseDown: r, onKeyUp: a, onKeyDown: o, onPointerDown: s, ...u } = e;
			return Ec({
				onClick(e) {
					t ? e.preventDefault() : n?.(e);
				},
				onMouseDown(e) {
					t || r?.(e);
				},
				onKeyDown(e) {
					if (t || (ll(e), o?.(e), e.baseUIHandlerPrevented)) return;
					let n = e.target === e.currentTarget, r = e.currentTarget, a = yl(r), s = !i && Ts(r) && r.tagName === "A" && !!r.href, l = n && (i ? a : !s), u = e.key === "Enter", d = e.key === " ", f = r.getAttribute("role"), p = f?.startsWith("menuitem") || f === "option" || f === "gridcell";
					if (n && c && d) {
						if (e.defaultPrevented && p) return;
						e.preventDefault(), (!i || a) && (e.preventBaseUIHandler(), _l(r, e));
					} else !l || i || !d && !u ? n && s && d && e.preventDefault() : e.defaultPrevented || (e.preventDefault(), u && (e.preventBaseUIHandler(), _l(r, e)));
				},
				onKeyUp(e) {
					t || (ll(e), a?.(e), e.target === e.currentTarget && i && c && yl(e.currentTarget) && e.key === " " ? e.preventDefault() : e.baseUIHandlerPrevented || e.target !== e.currentTarget || i || c || e.defaultPrevented || e.key !== " " || (e.preventBaseUIHandler(), _l(e.currentTarget, e)));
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
		buttonRef: K((e) => {
			o.current = e, u();
		})
	};
}
function yl(e) {
	return Ts(e) && e.tagName === "BUTTON";
}
// node_modules/@base-ui/utils/useMergedRefs.mjs
function bl(e, t, n, r) {
	let i = yc(xl).current;
	return function(e, t, n, r, i) {
		return e.refs[0] !== t || e.refs[1] !== n || e.refs[2] !== r || e.refs[3] !== i;
	}(i, e, t, n, r) && Sl(i, [
		e,
		t,
		n,
		r
	]), i.callback;
}
function xl() {
	return {
		callback: null,
		cleanup: null,
		refs: []
	};
}
function Sl(e, t) {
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
var Cl = 19;
function wl(e) {
	return Cl >= e;
}
// node_modules/@base-ui/utils/getReactElementRef.mjs
function Tl(e) {
	if (!v.isValidElement(e)) return null;
	let t = e, n = t.props;
	return (wl(19) ? n?.ref : t.ref) ?? null;
}
// node_modules/@base-ui/utils/empty.mjs
function El() {}
var eu = Object.freeze([]), tu = Object.freeze({});
// node_modules/@base-ui/react/internals/getStateAttributesProps.mjs
function nu(e, t) {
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
// node_modules/@base-ui/react/internals/useRenderElement.mjs
function ru(e, t, n = {}) {
	let r = t.render;
	n.enabled !== !1 && (r = ou(r));
	let i = iu(t, n, r);
	if (n.enabled === !1) return null;
	let a = n.state ?? tu;
	return su(e, r, i, a);
}
function iu(e, t, n) {
	var r;
	let { className: i, style: a } = e, { state: o = tu, ref: s, props: c, stateAttributesMapping: l, enabled: u = !0 } = t, d = u ? function(e, t) {
		return typeof e == "function" ? e(t) : e;
	}(i, o) : void 0, f = u ? function(e, t) {
		return typeof e == "function" ? e(t) : e;
	}(a, o) : void 0, p = u ? nu(o, l) : tu, m = u && c ? (r = c, Array.isArray(r) ? el(r) : Ec(void 0, r)) : void 0, h = u ? wc(p, m) ?? {} : tu;
	return typeof document < "u" && (u ? h.ref = Array.isArray(s) ? function(e) {
		let t = yc(xl).current;
		return function(e, t) {
			return e.refs.length !== t.length || e.refs.some((e, n) => e !== t[n]);
		}(t, e) && Sl(t, e), t.callback;
	}([
		h.ref,
		Tl(n),
		...s
	]) : bl(h.ref, Tl(n), s) : bl(null, null)), u ? (d !== void 0 && (h.className = ul(h.className, d)), f !== void 0 && (h.style = wc(h.style, f)), h) : tu;
}
var au = Symbol.for("react.lazy");
function ou(e) {
	if (e?.$$typeof !== au) return e;
	let t = v.Children.toArray(e)[0];
	return v.isValidElement(t) ? t : e;
}
function su(e, t, n, r) {
	if (t) {
		if (typeof t == "function") return t(n, r);
		let e = Ec(n, t.props);
		return e.ref = n.ref, v.cloneElement(t, e);
	}
	return function(e, t) {
		return e === "button" ? v.createElement("button", {
			type: "button",
			...t,
			key: t.key
		}) : e === "img" ? v.createElement("img", {
			alt: "",
			...t,
			key: t.key
		}) : v.createElement(e, t);
	}(e, n);
}
// node_modules/@base-ui/react/button/Button.mjs
var cu = v.forwardRef(function(e, t) {
	let { render: n, className: r, disabled: i = !1, focusableWhenDisabled: a = !1, nativeButton: o = !0, style: s, ...c } = e, { getButtonProps: l, buttonRef: u } = vl({
		disabled: i,
		focusableWhenDisabled: a,
		native: o
	});
	return ru("button", e, {
		state: { disabled: i },
		ref: [t, u],
		props: [c, l]
	});
}), lu = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, uu = ci, du = (e, t) => (n) => {
	if (t?.variants == null) return uu(e, n?.class, n?.className);
	let { variants: r, defaultVariants: i } = t, a = Object.keys(r).map((e) => {
		let t = n?.[e], a = i?.[e];
		if (t === null) return null;
		let o = lu(t) || lu(a);
		return r[e][o];
	}), o = n && Object.entries(n).reduce((e, t) => {
		let [n, r] = t;
		return r === void 0 || (e[n] = r), e;
	}, {});
	return uu(e, a, t?.compoundVariants?.reduce((e, t) => {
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
}, fu = du("focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 rounded-lg border border-transparent bg-clip-padding text-sm font-medium focus-visible:ring-3 aria-invalid:ring-3 active:not-aria-[haspopup]:translate-y-px [&_svg:not([class*='size-'])]:size-4 group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", {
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
function pu({ className: e, variant: t = "default", size: n = "default", ...r }) {
	return C.jsx(cu, {
		"data-slot": "button",
		className: G(fu({
			variant: t,
			size: n,
			className: e
		})),
		...r
	});
}
// src/components/workbench/log.ts
function J(e, t = {}) {
	let n = new Date().toISOString();
	console.info(`[wb] ${e}`, t), typeof window < "u" && window.dispatchEvent(new CustomEvent("wb:action", { detail: {
		name: e,
		at: n,
		...t
	} }));
}
// src/components/workbench/load-state.tsx
function mu({ rows: e = 4, label: t = "Loading", className: n }) {
	return C.jsxs("div", {
		role: "status",
		"aria-busy": "true",
		"aria-live": "polite",
		className: G("divide-y", n),
		children: [C.jsxs("span", {
			className: "sr-only",
			children: [t, "…"]
		}), Array.from({ length: e }, (e, t) => C.jsxs("div", {
			className: "flex items-center gap-3 px-5 py-3.5",
			"aria-hidden": !0,
			children: [
				C.jsx("span", { className: "size-8 shrink-0 animate-pulse rounded-full bg-muted" }),
				C.jsxs("span", {
					className: "flex-1 space-y-2",
					children: [C.jsx("span", {
						className: "block h-3 animate-pulse rounded bg-muted",
						style: { width: `${70 - t * 9}%` }
					}), C.jsx("span", { className: "block h-2.5 w-1/3 animate-pulse rounded bg-muted/70" })]
				}),
				C.jsx("span", { className: "hidden h-1.5 w-40 animate-pulse rounded-full bg-muted md:block" })
			]
		}, t))]
	});
}
function hu({ label: e = "Loading" }) {
	return C.jsx("span", {
		role: "status",
		"aria-busy": "true",
		className: "inline-block h-12 w-28 animate-pulse rounded-lg bg-muted",
		children: C.jsxs("span", {
			className: "sr-only",
			children: [e, "…"]
		})
	});
}
function gu({ name: e = "view", title: t = "This didn’t load", body: n, onRetry: r, action: i }) {
	return C.jsxs("div", {
		role: "alert",
		className: "flex flex-col items-center gap-3 px-6 py-12 text-center",
		children: [
			C.jsx("span", {
				className: "grid size-12 place-items-center rounded-2xl bg-destructive/10 text-destructive",
				children: C.jsx(ti, { className: "size-5" })
			}),
			C.jsx("div", {
				className: "font-display text-lg font-bold tracking-tight",
				children: t
			}),
			n && C.jsx("p", {
				className: "max-w-sm text-sm text-muted-foreground",
				children: n
			}),
			r && C.jsxs(pu, {
				variant: "outline",
				className: "wb-press h-9 rounded-full",
				onClick: () => {
					J(`${e}.retry`), r();
				},
				children: [C.jsx(fr, { className: "size-4" }), " Try again"]
			}),
			i
		]
	});
}
// src/components/workbench/interval.tsx
function _u(e, t, n) {
	return e > n ? "better" : t < n ? "worse" : "unclear";
}
var vu = (e) => `${Math.round(e * 100)}%`, yu = {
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
}, bu = {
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
function xu({ value: e, low: t, high: n, min: r = 0, max: i = 1, reference: a = .5, verdict: o, tone: s, band: c, format: l = vu, label: u, decorative: d, className: f }) {
	let p = typeof t == "number" && typeof n == "number", m = o ?? (p ? _u(t, n, a) : "unclear"), h = (e) => `${(Math.min(i, Math.max(r, e)) - r) / (i - r || 1) * 100}%`, g = yu[m], _ = bu[s ?? g.tone], v = m === "better" ? `above ${l(a)}` : m === "worse" ? `below ${l(a)}` : `across ${l(a)}`;
	return C.jsxs("div", {
		...d ? { "aria-hidden": !0 } : {
			role: "img",
			"aria-label": p && typeof e == "number" ? `${u ? `${u}: ` : ""}${l(e)}, 95% interval ${l(t)} to ${l(n)}, ${v}: ${g.text}` : `${u ? `${u}: ` : ""}no result`
		},
		"data-track": "interval",
		className: G("relative h-4 min-w-24", f),
		children: [
			C.jsx("div", { className: "absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-muted" }),
			c && C.jsx("div", {
				className: "absolute top-1/2 h-3 -translate-y-1/2 rounded-full bg-[color-mix(in_oklab,var(--wb-s-blue,var(--primary)),transparent_85%)]",
				style: {
					left: h(c[0]),
					width: `calc(${h(c[1])} - ${h(c[0])})`
				}
			}),
			C.jsx("div", {
				className: "absolute top-0 h-full border-l border-dashed border-muted-foreground",
				style: { left: h(a) }
			}),
			p && C.jsx("div", {
				className: G("absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full", _.fill),
				style: {
					left: h(t),
					width: `calc(${h(n)} - ${h(t)})`
				}
			}),
			typeof e == "number" && C.jsx("div", {
				className: G("absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card", _.dot),
				style: { left: h(e) }
			})
		]
	});
}
function Su({ verdict: e, words: t, className: n }) {
	let r = yu[e];
	return C.jsx(vs, {
		tone: r.tone,
		label: t?.[e] ?? r.text,
		className: n
	});
}
function Cu({ rows: e, min: t = 0, max: n = 1, reference: r = .5, format: i = vu, words: a, note: o, className: s, loading: c, error: l, onRetry: u, empty: d }) {
	return l ? C.jsx(gu, {
		name: "interval",
		title: "These results didn’t load",
		body: l,
		onRetry: u
	}) : c ? C.jsx(mu, {
		rows: 3,
		label: "Loading results"
	}) : e.length ? C.jsxs("div", {
		className: G("min-w-0", s),
		children: [C.jsx("ul", {
			className: "divide-y",
			children: e.map((e) => {
				let o = typeof e.low == "number" && typeof e.high == "number", s = e.verdict ?? (o ? _u(e.low, e.high, r) : "unclear");
				return C.jsxs("li", {
					"data-row": e.id,
					"data-verdict": s,
					className: G("flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 py-3 sm:grid sm:grid-cols-[minmax(0,10rem)_minmax(8rem,1fr)_9.5rem_minmax(0,16rem)]", s === "worse" && "-mx-3 rounded-lg bg-destructive/[0.04] px-3"),
					children: [
						C.jsx("span", {
							className: "min-w-0 flex-[1_1_8rem] truncate font-medium",
							title: typeof e.label == "string" ? e.label : void 0,
							children: e.label
						}),
						C.jsx(xu, {
							value: e.value,
							low: e.low,
							high: e.high,
							min: t,
							max: n,
							reference: r,
							verdict: s,
							tone: e.tone,
							format: i,
							label: typeof e.label == "string" ? e.label : void 0,
							className: "order-last w-full sm:order-none sm:w-auto"
						}),
						C.jsxs("span", {
							className: "wb-num shrink-0 font-mono text-xs tabular-nums text-muted-foreground",
							children: [
								typeof e.value == "number" ? i(e.value) : "-",
								" · ",
								o ? `${i(e.low)} to ${i(e.high)}` : "-"
							]
						}),
						C.jsxs("span", {
							className: "flex min-w-0 flex-wrap items-center justify-end gap-x-3 gap-y-1",
							children: [e.badge ?? C.jsx(Su, {
								verdict: s,
								words: a
							}), e.meta && C.jsx("span", {
								className: "font-mono text-[11px] text-muted-foreground",
								children: e.meta
							})]
						})
					]
				}, e.id);
			})
		}), C.jsx("p", {
			className: "mt-3 text-pretty text-xs text-muted-foreground",
			children: o ?? C.jsxs(C.Fragment, { children: [
				"Each track runs from ",
				i(t),
				" to ",
				i(n),
				": the bar is the 95% interval, the dot the estimate, the dashed line ",
				i(r),
				"."
			] })
		})]
	}) : C.jsx(C.Fragment, { children: d ?? C.jsx(hs, {
		title: "No results yet",
		body: "Each finished comparison adds a row here."
	}) });
}
// ../src/skill_hall/web/model.js
var wu = s({
	CONFIG_CLI_KEYS: () => hm,
	DEFAULT_JUDGE_MODEL: () => _p,
	EVAL_FILTERS: () => wf,
	HEAT_STEPS: () => sh,
	HELP_WORDS: () => Cp,
	JUDGE_CHOICES: () => vp,
	JUDGE_PLACEHOLDER: () => yp,
	KIND_ORDER: () => Tu,
	MAX_INFRA_SHARE: () => yf,
	MIN_K: () => 3,
	MIN_PROMPTS: () => 20,
	MODEL_NAME: () => wm,
	PAGE_SIZE: () => 200,
	SCORE_FILTERS: () => Ep,
	SETTINGS_SECTIONS: () => om,
	SKILL_TABS: () => rd,
	SKILL_TAB_LABELS: () => id,
	SNAG_UNKNOWN_AGENT: () => mh,
	SORTS: () => Eu,
	SOURCE_SNIPPET: () => im,
	TREND_DEFAULT: () => 12,
	TREND_KINDS: () => eh,
	TREND_RANGES: () => Cm,
	USAGE_WINDOWS: () => gm,
	agentYaml: () => pm,
	bundlePath: () => ff,
	changePct: () => uh,
	checkWord: () => rm,
	columnUnits: () => oh,
	configCommand: () => _m,
	countOf: () => xd,
	counts: () => yd,
	decisionKind: () => xf,
	diffRows: () => uf,
	diffStats: () => df,
	durationText: () => fh,
	emptyQuery: () => ad,
	estimateTokens: () => cf,
	evalCommand: () => pp,
	evalRecords: () => Sf,
	exposedOverHttp: () => gf,
	filesReadText: () => hp,
	filterRecords: () => Ef,
	filterRows: () => nf,
	filterSnags: () => _h,
	findRecord: () => Cf,
	findingAdvice: () => Sd,
	findingsFor: () => gd,
	fixCommand: () => wd,
	forksYaml: () => fm,
	formatRoute: () => ld,
	formatTime: () => pf,
	formatValue: () => lf,
	gateChecks: () => up,
	groupSnags: () => yh,
	heatLevel: () => ch,
	helpNumbers: () => Tp,
	helpState: () => wp,
	hurtSentence: () => bm,
	hurtingSkills: () => tm,
	ignoreYaml: () => dm,
	indexCatalog: () => ud,
	intervalRows: () => ap,
	isLoopbackHost: () => hf,
	judgeOf: () => bp,
	knownForkSnippet: () => Sm,
	labelsText: () => rp,
	latestHelpRecord: () => nm,
	lintText: () => mp,
	loadedBy: () => md,
	modelGaps: () => Em,
	moneyText: () => ym,
	nextStep: () => Td,
	offered: () => bd,
	own: () => td,
	paginate: () => af,
	parseRoute: () => cd,
	pctText: () => sp,
	promptRows: () => lp,
	queryString: () => sd,
	rangeText: () => cp,
	rankFindings: () => vd,
	reachedBy: () => pd,
	recordState: () => ep,
	relativeTime: () => mf,
	risingFading: () => dh,
	runsBefore: () => ah,
	runsByVerdict: () => ih,
	scanText: () => gp,
	scorecardRows: () => em,
	searchedFolders: () => am,
	setupWarnings: () => xp,
	sharedBy: () => Ed,
	shellPath: () => Cd,
	shellWord: () => fp,
	skillActions: () => xm,
	skillRows: () => ef,
	skillTiles: () => vm,
	skillTrendRows: () => lh,
	snagFacets: () => vh,
	snagList: () => hh,
	sortRows: () => rf,
	sourceItem: () => lm,
	sourcesYaml: () => um,
	splitFrontmatter: () => sf,
	splitLines: () => of,
	tierCounts: () => Sp,
	tiersOf: () => tf,
	toolLoadsSkill: () => fd,
	toolName: () => dd,
	toolSubline: () => _f,
	toolsReaching: () => hd,
	trackCells: () => op,
	trendNames: () => rh,
	trendsForModel: () => Tm,
	trustChecks: () => ip,
	tryText: () => dp,
	uiYaml: () => mm,
	verdictCounts: () => tp,
	verdictKind: () => bf,
	weekLabel: () => nh,
	whenText: () => vf,
	yamlScalar: () => sm
}), Tu = [
	"DUPLICATE",
	"FORK",
	"PARSE",
	"UNREADABLE"
], Eu = {
	name: "Name",
	findings: "Findings first",
	copies: "Most copies",
	size: "Largest body",
	tools: "Most agent tools"
}, ed = new Set([...Tu, "none"]);
function td(e, t) {
	return typeof e == "object" && e && Object.hasOwn(e, t) ? e[t] : void 0;
}
function nd(e, t) {
	return e < t ? -1 : +(e > t);
}
var rd = [
	"overview",
	"copies",
	"text",
	"evals",
	"files"
], id = {
	overview: "Overview",
	copies: "Copies",
	text: "SKILL.md",
	evals: "Evals",
	files: "Files"
};
function ad() {
	return {
		q: "",
		source: "",
		finding: "",
		tier: "",
		sort: "name",
		page: 1
	};
}
function od(e) {
	let t = ad();
	t.q = e.get("q") || "";
	let n = e.get("source") || "";
	t.source = /^[1-9][0-9]{0,5}$/.test(n) ? n : "";
	let r = e.get("finding") || "";
	t.finding = ed.has(r) ? r : "", t.tier = e.get("tier") || "";
	let i = e.get("sort") || "name";
	t.sort = Object.hasOwn(Eu, i) ? i : "name";
	let a = Number.parseInt(e.get("page") || "1", 10);
	return t.page = Number.isFinite(a) && a >= 1 ? a : 1, t;
}
function sd(e) {
	let t = {
		...ad(),
		...e || {}
	}, n = new URLSearchParams();
	return t.q && n.set("q", t.q), t.source && n.set("source", String(t.source)), t.finding && n.set("finding", t.finding), t.tier && n.set("tier", t.tier), t.sort && t.sort !== "name" && n.set("sort", t.sort), t.page && Number(t.page) > 1 && n.set("page", String(t.page)), n.toString();
}
function cd(e) {
	let t = String(e || "");
	t.startsWith("#") && (t = t.slice(1));
	let n = "", r = t.indexOf("?"), i;
	r >= 0 && (n = t.slice(r + 1), t = t.slice(0, r)), t.startsWith("/") && (t = t.slice(1)), t.endsWith("/") && (t = t.slice(0, -1));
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
		query: od(new URLSearchParams(n))
	};
	if (a === "skill" && o.length === 1 && o[0] !== "") return {
		view: "skill",
		name: o[0]
	};
	if (a === "skill" && o.length === 2 && o[0] !== "" && rd.includes(o[1])) return o[1] === "overview" ? {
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
			weeks: Cm.some(([e]) => e === t) ? t : 12
		};
		return r !== null && wm.test(r) && (i.model = r), i;
	}
	if (a === "improve" && o.length === 0) return { view: "improve" };
	if (a === "snags" && o.length === 0) {
		let e = new URLSearchParams(n), t = { view: "snags" }, r = e.get("skill"), i = e.get("agent");
		return r && (t.skill = r), i && ph.test(i) && (t.agent = i), t;
	}
	if (a === "evals" && o.length === 0) {
		let e = new URLSearchParams(n).get("show") || "all";
		return {
			view: "evals",
			show: Tf.has(e) ? e : "all"
		};
	}
	if (a === "settings" && o.length === 0) return {
		view: "settings",
		section: om[0][0]
	};
	if (a === "settings" && o.length === 1 && om.some(([e]) => e === o[0])) return {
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
function ld(e) {
	let t = encodeURIComponent;
	switch (e && e.view) {
		case "skills": {
			let t = sd(e.query);
			return t ? `#/skills?${t}` : "#/skills";
		}
		case "skill": return e.tab && e.tab !== "overview" && rd.includes(e.tab) ? `#/skill/${t(e.name)}/${e.tab}` : `#/skill/${t(e.name)}`;
		case "diff": return `#/skill/${t(e.name)}/diff/${t(String(e.variant).replace(/^sha256:/, ""))}`;
		case "improve": return "#/improve";
		case "snags": {
			let t = new URLSearchParams();
			typeof e.skill == "string" && e.skill && t.set("skill", e.skill), typeof e.agent == "string" && ph.test(e.agent) && t.set("agent", e.agent);
			let n = t.toString();
			return n ? `#/snags?${n}` : "#/snags";
		}
		case "tools": return "#/tools";
		case "sources": return "#/sources";
		case "scorecard": return "#/scorecard";
		case "trends": {
			let t = new URLSearchParams();
			e.weeks && e.weeks !== 12 && Cm.some(([t]) => t === e.weeks) && t.set("weeks", String(e.weeks)), typeof e.model == "string" && wm.test(e.model) && t.set("model", e.model);
			let n = t.toString();
			return n ? `#/trends?${n}` : "#/trends";
		}
		case "evals": return e.show && e.show !== "all" && Tf.has(e.show) ? `#/evals?show=${e.show}` : "#/evals";
		case "settings": return e.section && e.section !== om[0][0] ? `#/settings/${t(e.section)}` : "#/settings";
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
function ud(e) {
	return {
		catalog: e,
		instances: new Map(e.instances.map((e) => [e.id, e])),
		skills: new Map(e.skills.map((e) => [e.name, e])),
		tools: new Map(e.agent_tools.map((e) => [e.id, e])),
		sources: new Map(e.sources.map((e) => [e.index, e]))
	};
}
function dd(e, t) {
	let n = e.tools.get(t);
	return n ? n.name : t;
}
function fd(e, t) {
	return !t || e.agent_tools.includes(t);
}
function pd(e, t) {
	return (e.reached_by || []).some((e) => e.agent_tool === t);
}
function md(e, t) {
	return (e.reached_by || []).some((e) => e.agent_tool === t && e.loaded);
}
function hd(e) {
	return [...new Set((e.reached_by || []).map((e) => e.agent_tool))];
}
function gd(e, t) {
	let n = e.catalog.findings;
	return t ? n.filter((n) => {
		if (n.kind === "DUPLICATE") return n.agent_tool === t;
		if (n.kind === "FORK") {
			let r = e.skills.get(n.name);
			return !!r && r.agent_tools.includes(t);
		}
		return n.kind !== "PARSE" || (n.instances || []).some((n) => {
			let r = e.instances.get(n);
			return !!r && pd(r, t);
		});
	}) : n.slice();
}
function _d(e) {
	let t = Tu.indexOf(e);
	return t < 0 ? Tu.length : t;
}
function vd(e) {
	return e.slice().sort((e, t) => _d(e.kind) - _d(t.kind));
}
function yd(e, t) {
	let n = e.catalog.skills.filter((e) => fd(e, t)), r = new Map(Tu.map((e) => [e, 0]));
	for (let n of gd(e, t)) r.has(n.kind) && r.set(n.kind, r.get(n.kind) + 1);
	let i = t ? e.catalog.instances.filter((e) => md(e, t)).length : e.catalog.summary.instances;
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
function bd(e, t, n) {
	return !t || e.some(([e]) => e === t) ? e : [...e, [t, `${t} (${n})`]];
}
function xd(e, t, n = `${t}s`) {
	return `${e} ${e === 1 ? t : n}`;
}
function Sd(e, t) {
	let n = (t.paths || []).slice();
	if (t.kind === "HURTS") {
		let r = t.agent_tools.map((t) => dd(e, t)).join(", ");
		return {
			finding: t,
			title: `${t.name} makes answers worse`,
			action: `${t.message}. Take it out of the folders ${r} ${t.agent_tools.length === 1 ? "loads" : "load"}, or improve it and test the new version.`,
			where: n
		};
	}
	if (t.kind === "DUPLICATE") {
		let r = dd(e, t.agent_tool);
		return {
			finding: t,
			title: `${r} reads ${xd(n.length, "copy", "copies")} of ${t.name}`,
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
function Cd(e) {
	if (typeof e != "string") return null;
	let t = (e) => `'${e.replace(/'/g, "'\\''")}'`;
	return e === "~" ? "~" : e.startsWith("~/") ? `~/${t(e.slice(2))}` : e.startsWith("/") ? t(e) : null;
}
function wd(e) {
	let t = (e.paths || []).map(Cd);
	if (!t.length || t.some((e) => e === null)) return null;
	if (e.kind === "HURTS") {
		let n = ["mkdir -p ~/skills-set-aside"];
		return t.forEach((r, i) => n.push(`mv ${r} ~/skills-set-aside/${Cd(`~/${e.name}${t.length > 1 ? `-${i + 1}` : ""}`).slice(2)}`)), {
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
function Td(e, t, n = null) {
	let r = tm(e, t, n)[0] || vd(gd(e, t))[0];
	return r ? Sd(e, r) : null;
}
function Ed(e, t) {
	let n = 0;
	for (let r of t.instances) {
		let t = e.instances.get(r);
		t && (n = Math.max(n, hd(t).length));
	}
	return n >= 2 ? n : 0;
}
function ef(e, t) {
	let n = new Map();
	for (let r of gd(e, t)) {
		if (!r.name) continue;
		let e = n.get(r.name) || [];
		e.includes(r.kind) || e.push(r.kind), n.set(r.name, e);
	}
	return e.catalog.skills.filter((e) => fd(e, t)).map((t) => {
		let r = t.instances.map((t) => e.instances.get(t)).filter(Boolean), i = function(e, t) {
			let n = t.instances.map((t) => e.instances.get(t)).filter(Boolean);
			return n.find((e) => e.variant === t.reference_variant) || n[0] || null;
		}(e, t), a = r.flatMap((e) => (e.sources || []).filter((e) => e.in_layout));
		return {
			name: t.name,
			description: i ? i.description : "",
			findings: (n.get(t.name) || []).sort((e, t) => _d(e) - _d(t)),
			shared: Ed(e, t),
			tools: t.agent_tools.slice(),
			copies: t.instances.length,
			variants: t.variants.length,
			sources: [...new Set(a.map((e) => e.source))].sort((e, t) => e - t),
			tiers: [...new Set(a.map((e) => e.tier).filter((e) => typeof e == "string" && e))].sort(),
			bodyTokens: i ? i.body_tokens_estimate : 0
		};
	});
}
function tf(e) {
	return [...new Set(e.flatMap((e) => e.tiers))].sort();
}
function nf(e, t) {
	let n = {
		...ad(),
		...t || {}
	}, r = n.q.trim().toLowerCase(), i = n.source ? Number(n.source) : 0;
	return e.filter((e) => (!r || e.name.toLowerCase().includes(r) || (e.description || "").toLowerCase().includes(r)) && (!i || e.sources.includes(i)) && (!n.tier || e.tiers.includes(n.tier)) && (!n.finding || (n.finding === "none" ? e.findings.length === 0 : e.findings.includes(n.finding))));
}
function rf(e, t) {
	let n = (e, t) => nd(e.name, t.name), r = {
		name: n,
		findings: (e, t) => t.findings.length - e.findings.length || (e.findings.length ? _d(e.findings[0]) - _d(t.findings[0]) : 0) || n(e, t),
		copies: (e, t) => t.copies - e.copies || n(e, t),
		size: (e, t) => t.bodyTokens - e.bodyTokens || n(e, t),
		tools: (e, t) => t.tools.length - e.tools.length || n(e, t)
	};
	return e.slice().sort(r[Object.hasOwn(r, t) ? t : "name"]);
}
function af(e, t, n = 200) {
	let r = Math.max(1, Math.ceil(e.length / n)), i = Math.min(Math.max(1, Number(t) || 1), r);
	return {
		items: e.slice((i - 1) * n, i * n),
		page: i,
		pages: r,
		total: e.length
	};
}
function of(e) {
	let t = String(e).split("\n");
	return t.length > 0 && t[t.length - 1] === "" && t.pop(), t.map((e) => e.endsWith("\r") ? e.slice(0, -1) : e);
}
function sf(e) {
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
function cf(e) {
	return Math.ceil(Math.max(0, Number(e) || 0) / 4);
}
function lf(e) {
	return typeof e == "string" ? e : Array.isArray(e) && e.every((e) => typeof e == "string") ? e.join(", ") : JSON.stringify(e);
}
function uf(e) {
	return (e || []).map((e, t) => {
		let n = "ctx";
		return t < 2 && (e.startsWith("--- ") || e.startsWith("+++ ")) ? n = "meta" : e.startsWith("@@") ? n = "hunk" : e.startsWith("+") ? n = "add" : e.startsWith("-") ? n = "del" : e.startsWith("\\") && (n = "meta"), {
			kind: n,
			text: e
		};
	});
}
function df(e) {
	let t = 0, n = 0;
	for (let r of uf(e.lines)) r.kind === "add" ? t += 1 : r.kind === "del" && (n += 1);
	return {
		adds: t,
		dels: n
	};
}
function ff(e) {
	return typeof e == "string" && /^(texts\/[0-9a-f]{64}\.txt|diffs\/[0-9a-f]{32}\.json)$/.test(e) ? e : null;
}
function pf(e) {
	let t = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(String(e || ""));
	return t ? `${t[1]} ${t[2]} UTC` : String(e || "");
}
function mf(e, t = Date.now()) {
	let n = Date.parse(String(e || ""));
	if (!Number.isFinite(n)) return "";
	let r = Math.round((Number(t) - n) / 1e3);
	if (r < 0) return pf(e);
	if (r < 60) return "just now";
	if (r < 3600) return `${Math.floor(r / 60)} min ago`;
	if (r < 86400) return `${Math.floor(r / 3600)} h ago`;
	let i = Math.floor(r / 86400);
	return i === 1 ? "yesterday" : i < 7 ? `${i} days ago` : pf(e);
}
function hf(e) {
	let t = String(e || "").toLowerCase().replace(/^\[|\]$/g, "");
	return t === "localhost" || t === "::1" || /^127(\.\d{1,3}){3}$/.test(t);
}
function gf(e) {
	return !!e && e.protocol === "http:" && !hf(e.hostname);
}
function _f(e, t, n) {
	let r = e.catalog.skills.filter((e) => fd(e, t)).length, i = n && n.sources && n.sources.by_tool ? td(n.sources.by_tool, t) : void 0;
	return typeof i == "number" && i > 0 ? `${xd(r, "skill")} · usage recorded` : xd(r, "skill");
}
function vf(e, t = new Date(), { locale: n = void 0, timeZone: r = void 0 } = {}) {
	let i = pf(e), a = new Date(String(e || ""));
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
	}).format(a) : l < 60 ? "just now" : l < 3600 ? `${xd(Math.floor(l / 60), "minute")} ago` : u === 0 ? `today, ${s}` : u === 1 ? `yesterday, ${s}` : u < 7 ? `${xd(u, "day")} ago` : new Intl.DateTimeFormat(n, {
		...o,
		dateStyle: "medium"
	}).format(a), {
		text: d,
		exact: i
	};
}
var yf = .1;
function bf(e) {
	return e === "helps" || e === "better" ? "helps" : e === "hurts" || e === "worse" ? "hurts" : e === "no detectable effect" ? "none" : "noverdict";
}
function xf(e) {
	let t = String(e || "");
	return t === "accept" ? "helps" : t.startsWith("reject") ? "hurts" : "noverdict";
}
function Sf(e) {
	let t = e && e.measures;
	return t && Array.isArray(t.evals) ? t.evals : null;
}
function Cf(e, t, n) {
	return (Sf(e) || []).find((e) => e.skill === t && e.id === n) || null;
}
var wf = [
	["all", "All"],
	["helps", "Helps"],
	["hurts", "Hurts"],
	["noverdict", "No verdict"],
	["new", "New versions"]
], Tf = new Set(wf.map(([e]) => e));
function Ef(e, t) {
	let n = e || [];
	return t === "new" ? n.filter((e) => e.kind === "new-version") : t === "helps" || t === "hurts" || t === "noverdict" ? n.filter((e) => e.kind !== "new-version" && ep(e).kind === t) : n.slice();
}
function ep(e) {
	if (e.kind === "new-version") {
		let t = e.result.decision || "";
		return {
			kind: xf(t),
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
		kind: bf(t),
		word: t || "no verdict",
		why: ""
	};
}
function tp(e, t) {
	let n = new Map([
		["helps", 0],
		["hurts", 0],
		["none", 0],
		["noverdict", 0],
		["unmeasured", 0]
	]);
	for (let r of t) {
		let t = e ? td(e.skills, r) : null, i = t ? t.with_without : null, a = i ? i.verdict === "not loaded" || !i.reportable ? "noverdict" : bf(i.verdict) : "unmeasured";
		n.set(a, n.get(a) + 1);
	}
	return Object.fromEntries(n);
}
function np(e) {
	let t = null;
	for (let n of e) typeof n == "number" && (t = (t || 0) + n);
	return t;
}
function rp(e) {
	if (!e || typeof e.pairs != "number" || typeof e.agree != "number" || !e.pairs) return null;
	let t = (e) => `${Math.round(e * 100)}%`, n = `agreed with ${e.labeler === "model" ? `${e.labeler_model || "a model"} (a model, not a person)` : "a person"} on ${e.agree} of ${xd(e.pairs, "pair")}`;
	return typeof e.rate == "number" && (n += ` (${t(e.rate)}` + (Array.isArray(e.interval) ? `, 95% interval ${t(e.interval[0])} to ${t(e.interval[1])})` : ")")), typeof e.opposite == "number" && typeof e.both_picked == "number" && (n += `; picked the other answer on ${e.opposite} of ${e.both_picked} where both picked one`), e.enough || (n += "; too few pairs to lean on"), n;
}
function ip(e) {
	let t = [], n = (e, n, r) => t.push({
		state: e,
		label: n,
		detail: r
	}), r = e.kind === "new-version" ? e.comparisons.candidate_vs_current : e.comparisons.vs_without, i = e.method.k, a = r ? r.prompts : null, o = e.method.min_prompts || 20;
	typeof a == "number" && typeof i == "number" ? n(a >= o && i >= 3 ? "ok" : "fail", "Enough data", `${xd(a, "prompt")}, k = ${i} (needs ${o} and 3)`) : n("unchecked", "Enough data", "not recorded");
	let s = Object.entries(e.arms || {}), c = s.map(([e, t]) => {
		let n = typeof t.attempts == "number";
		return typeof t.activated_attempts == "number" && n ? `${e} ${t.activated_attempts} of ${xd(t.attempts, "attempt")}` : n ? `${e}: ${xd(t.attempts, "attempt")}, loads not recorded` : `${e} not recorded`;
	}).join(" · ");
	if (e.kind === "new-version") n(s.length > 0 && s.every(([, e]) => (e.activated_attempts || 0) > 0) ? "ok" : "fail", "Both versions loaded the skill", c || "not recorded");
	else {
		let t = (e.arms || {}).with;
		n(t && (t.activated_attempts || 0) > 0 ? "ok" : "fail", "Skill loaded", c || "not recorded");
	}
	let l = e.judge_check;
	l && l.passed !== null && l.passed !== void 0 ? n(l.passed ? "ok" : "fail", "Judge canaries", typeof l.canary_wins == "number" && typeof l.pairs == "number" ? `preferred ${l.canary_wins} of ${xd(l.pairs, "canary pair")}` : "passed or failed, counts not recorded") : n("unchecked", "Judge canaries", "not recorded"), r && typeof r.swap_agreement == "number" ? n("info", "Swap agreement", `${Math.round(r.swap_agreement * 100)}% of pairs judged the same in both orders`) : n("unchecked", "Swap agreement", "not recorded");
	let u = np(s.map(([, e]) => e.spec_leaks));
	n(u === null ? "unchecked" : u === 0 ? "ok" : "fail", "Spec leaks", u === null ? "not recorded" : xd(u, "attempt"));
	let d = np(s.map(([, e]) => e.infra_errors)), f = np(s.map(([, e]) => e.attempts)), p = Math.max(0, ...s.map(([, e]) => function(e, t) {
		return typeof e == "number" && typeof t == "number" && t > 0 ? e / t : null;
	}(e.infra_errors, e.attempts) || 0));
	if (n(d === null ? "unchecked" : p <= .1 ? "ok" : "fail", "Infrastructure errors", d === null ? "not recorded" : `${d} of ${xd(f, "attempt")} (limit ${Math.round(yf * 100)}% of an arm)`), r && r.sign_flip_p) {
		let e = Math.min(r.sign_flip_p[0], r.sign_flip_p[1]);
		n("info", "Sign-flip test", `one-sided p = ${e < .001 ? "below 0.001" : e.toFixed(3)}`);
	} else n("unchecked", "Sign-flip test", "not recorded");
	r && typeof r.length_controlled == "number" ? n("info", "Length-controlled win rate", `${Math.round(r.length_controlled * 100)}%`) : n("unchecked", "Length-controlled win rate", "not recorded");
	let m = np(s.map(([, e]) => e.no_answer));
	n("info", "No answer, counted as lost", m === null ? "not recorded" : xd(m, "attempt")), n(e.method.sandbox ? "info" : "unchecked", "Sandbox", e.method.sandbox === "container" ? "container: the agent saw a staged copy of the task files" : e.method.sandbox === "host" ? "host: the user's whole file system, with caliper's cheat check alone" : "not recorded"), n(e.method.home ? e.method.home === "scratch" ? "ok" : "fail" : "unchecked", "Home", e.method.home === "scratch" ? "scratch: none of the user's settings, memory or history reached the run" : e.method.home === "user" ? "the user's own: their settings and history could reach the agent and grader" : "not recorded");
	let h = rp(e.judge_labels);
	return n(e.judge_labels ? e.judge_labels.enough ? "info" : "fail" : "unchecked", "Judge against labels", h || "this judge (model and prompt) has not been checked: skill-hall judge-check"), r && r.verdict_note && n("info", "Verdict withdrawn", r.verdict_note), t;
}
function ap(e) {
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
function op(e, t, n = 50) {
	let r = (e) => Math.min(n - 1, Math.max(0, Math.floor(e * n))), i = Array.isArray(e) && e.length === 2 && e.every((e) => typeof e == "number");
	return {
		lo: i ? r(e[0]) : -1,
		hi: i ? r(e[1]) : -1,
		at: typeof t == "number" ? r(t) : -1
	};
}
function sp(e) {
	return typeof e == "number" ? `${Math.round(e * 100)}%` : "-";
}
function cp(e) {
	return e ? `${Math.round(e[0] * 100)} to ${Math.round(e[1] * 100)}%` : "-";
}
function lp(e) {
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
function up(e) {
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
	a && n("info", "Judge gain", Tp(a) + (a.verdict ? `: ${a.verdict}` : ": no verdict recorded"));
	let o = e.cost || {}, s = (e) => typeof e == "number" ? `${e.toFixed(2)}x` : "-";
	n(o.flag ? "fail" : "info", "Cost against the version in use", `tokens ${s(o.tokens_ratio)}, time ${s(o.wall_ratio)} (flagged above 2x)`);
	let c = e.held_out || {};
	return n(c.ran ? c.passed ? "ok" : "fail" : "info", "Held-out spec", c.ran ? `${c.passed ? "passed" : "failed"}, use ${c.use} of ${c.budget}` : `not run${typeof e.try == "number" ? `; ${dp(e.try, e.method.max_dev_tries ?? 3)}` : ""}`), e.candidate_folder && n("info", "Candidate folder", `sha256 ${e.candidate_folder}...`), t;
}
function dp(e, t) {
	return e > t ? `try ${e}, past the limit of ${t}: confirm on held-out prompts` : `try ${e} of ${t} on this spec`;
}
function fp(e) {
	let t = String(e);
	return /^[A-Za-z0-9_./:=@%+,-]+$/.test(t) ? t : `'${t.replace(/'/g, "'\\''")}'`;
}
function pp(e, t) {
	let n = e || {}, r = Array.isArray(t) && t.length ? t : ["skill-hall", "COMMAND"], i = [...r, n.spec || "SPEC"];
	n.skill && i.push("--skill", n.skill);
	let a = Number.parseInt(n.k, 10);
	Number.isFinite(a) && a !== 3 && i.push("--k", String(a));
	let o = bp(n);
	return o && i.push("--judge-model", o), n.candidate ? (i.push("--candidate", n.candidateMd || "SKILL.md"), n.heldOut && i.push("--held-out", n.heldOut)) : n.noPlacebo && i.push("--no-placebo"), n.container && i.push("--container", n.container), i.map((e, t) => t < r.length ? e : fp(e)).join(" ");
}
function mp(e, t) {
	let n = `skill-hall lint ${t || "SKILL"}`;
	if (!e) return `not run yet: ${n}`;
	let r = e.passed ? `passes ${e.validator}` : `${xd(e.problems, "problem")} (${e.validator})${e.first ? `: ${e.first}` : ""}`;
	return e.current ? r : `${r}, for an earlier version: ${n} again`;
}
function hp(e, t = (e) => e) {
	if (!e) return null;
	let n = Object.entries(e.not_recorded || {}).filter(([, e]) => e > 0).map(([e, n]) => `${t(e)} ${n}`).join(", "), r = n ? `not recorded for ${n}` : "";
	if (!e.runs) return r ? `${r[0].toUpperCase()}${r.slice(1)}: skill-hall records reads from Claude Code only` : null;
	let i = (e.files || []).map(([e, t]) => `${e} in ${t}`), a = e.files_total > i.length ? `, and ${xd(e.files_total - i.length, "more file")}` : "", o = i.length ? `: ${i.join(", ")}${a}` : ": no file in the skill's folder";
	return `${xd(e.runs, "run")} listed ${e.runs === 1 ? "its" : "their"} reads${o}${r ? `; ${r}` : ""}`;
}
function gp(e, t) {
	let n = `skill-hall scan ${t || "SKILL"}`;
	if (!e) return `not run yet: ${n}`;
	let r = (e.ran || []).join(", ") || "no scanner", i = e.findings ? `${xd(e.findings, "finding")} (${r})${e.first ? `: ${e.first}` : ""}` : `nothing found by ${r}`, a = (e.not_run || []).length ? `; not run: ${e.not_run.join(", ")}` : "";
	return e.current ? `${i}${a}` : `${i}${a}, for an earlier version: ${n} again`;
}
var _p = "claude-opus-5-5", vp = [
	["calibrated", `${_p} (calibrated, recommended)`],
	["other", "Another model (name it)"],
	["sonnet", "sonnet (Claude Code alias)"],
	["opus", "opus (Claude Code alias)"],
	["haiku", "haiku (Claude Code alias)"],
	["default", "Claude Code's default model"]
], yp = "MODEL";
function bp(e) {
	let t = e || {};
	return t.judgePick === void 0 ? t.judge || "" : t.judgePick === "calibrated" ? "" : t.judgePick === "other" ? t.judge || "MODEL" : vp.some(([e]) => e === t.judgePick) ? t.judgePick : "";
}
function xp(e, t = null) {
	let n = [], r = Number.parseInt(e.k, 10);
	return (!Number.isFinite(r) || r < 3) && n.push("k under 3: the result will not be reportable."), e.judgePick === "other" && !e.judge ? n.push(`Name the judge model: ${yp} in the command is a placeholder for a model other than the agent's.`) : bp(e) === "default" && n.push("Claude Code's default model may be the agent's own, and the judge was calibrated on another: pick the calibrated judge unless you mean to test this one."), e.skill && Array.isArray(t) && !t.includes(e.skill) && n.push(`No skill named ${e.skill} in this catalog: check the name, or the spec's own skill list.`), e.container || n.push("No container: the agent can reach your whole home folder, and only caliper's cheat check guards the spec."), e.spec || n.push("No spec named: write the path of the caliper spec file."), n;
}
function Sp(e) {
	let t = new Map();
	for (let n of e.catalog.skills) {
		let r = new Set();
		for (let t of n.instances) {
			let n = e.instances.get(t);
			for (let e of n && n.sources || []) e.in_layout && typeof e.tier == "string" && e.tier && r.add(e.tier);
		}
		for (let e of r) t.set(e, (t.get(e) || 0) + 1);
	}
	return [...t.entries()].sort((e, t) => nd(e[0], t[0]));
}
var Cp = {
	helps: "helps",
	hurts: "hurts",
	none: "no effect",
	noverdict: "no verdict",
	untested: "no test"
};
function wp(e) {
	if (!e) return {
		kind: "untested",
		word: Cp.untested
	};
	if (e.verdict === "not loaded" || e.reportable !== !0) return {
		kind: "noverdict",
		word: Cp.noverdict
	};
	let t = bf(e.verdict);
	return {
		kind: t,
		word: Cp[t]
	};
}
function Tp(e) {
	if (!e) return "";
	let t = typeof e.win_rate == "number", n = Array.isArray(e.interval) && e.interval.length === 2, r = typeof e.prompts == "number";
	return !t && !n && !r ? "no numbers recorded" : [
		t ? `${sp(e.win_rate)} win` : "no win rate",
		n ? cp(e.interval) : null,
		r ? xd(e.prompts, "prompt") : "prompts not recorded"
	].filter(Boolean).join(" · ");
}
var Ep = [
	["all", "All"],
	["hurts", "Hurts"],
	["untested", "No test"]
];
function em(e, t = "all") {
	let n = (e) => +(e.help.kind === "hurts"), r = (e) => e.with_without && typeof e.with_without.win_rate == "number" ? e.with_without.win_rate : 1;
	return e.map((e) => ({
		...e,
		help: wp(e.with_without)
	})).filter((e) => t === "hurts" ? e.help.kind === "hurts" : t !== "untested" || e.help.kind === "untested").sort((e, t) => n(t) - n(e) || (n(e) ? r(e) - r(t) : 0) || (t.runs || 0) - (e.runs || 0) || (t.cost_usd || 0) - (e.cost_usd || 0) || nd(e.name, t.name));
}
function tm(e, t, n) {
	if (!n) return [];
	let r = [];
	for (let i of e.catalog.skills) {
		let a = t ? i.agent_tools.filter((e) => e === t) : i.agent_tools.slice();
		if (a.length === 0) continue;
		let o = (td(n.skills, i.name) || {}).with_without;
		if (wp(o).kind !== "hurts") continue;
		let s = i.instances.map((t) => e.instances.get(t)).filter((e) => e && a.some((t) => md(e, t))).map((e) => e.path), c = bf(o.vs_placebo) === "hurts" ? ", and against the placebo too" : "";
		r.push({
			kind: "HURTS",
			name: i.name,
			agent_tools: a,
			paths: s,
			cell: o,
			message: `Answers were worse with ${i.name} in its with/without test (${Tp(o)})${c}`
		});
	}
	let i = (e) => typeof e.cell.win_rate == "number" ? e.cell.win_rate : 1;
	return r.sort((e, t) => i(e) - i(t) || nd(e.name, t.name));
}
function nm(e, t) {
	return (Sf(e) || []).find((e) => e.skill === t && e.kind !== "new-version") || null;
}
function rm(e) {
	return e && e.skills === 0 ? "nothing to check" : e.check === "pass" ? "all clear" : e.check === "fail" ? "needs attention" : e.check;
}
var im = "sources:\n  - ~/team-skills/skills";
function am(e) {
	let t = new Set(), n = [], r = (e, r) => {
		t.has(e) || (t.add(e), n.push({
			path: e,
			what: r
		}));
	};
	for (let t of e.sources) r(t.path, t.exists === !1 ? "not on this machine" : t.skills ? xd(t.skills, "skill") : "empty");
	for (let t of e.agent_tools) for (let e of t.folders || []) r(e.path, e.exists ? "empty" : "not on this machine");
	let i = e.config || {};
	return {
		folders: n,
		config: {
			path: i.path,
			what: i.found ? e.sources.length === 0 ? "no sources listed" : `${xd(e.sources.length, "source")} listed` : "no configuration file yet"
		}
	};
}
var om = [
	["sources", "Sources"],
	["ignore", "Ignore list"],
	["forks", "Known forks"],
	["agents", "Agent tool folders"],
	["access", "Page access"],
	["other", "Usage and checks"]
];
function sm(e) {
	let t = String(e);
	return /^[A-Za-z0-9_~./@+-][A-Za-z0-9_~./@+ -]*$/.test(t) && !/ $/.test(t) && !/^(true|false|yes|no|y|n|on|off|null|~)$/i.test(t) && !/^[-+]?(\d[\d_]*\.?[\d_]*|\.\d+)(e[-+]?\d+)?$/i.test(t) && !/^(0[xob]|[-+]?\.(inf|nan)$|\d{4}-\d\d-\d\d)/i.test(t) ? t : JSON.stringify(t);
}
function cm(e, t) {
	return t.length === 0 ? `${e}: []` : [`${e}:`, ...t].join("\n");
}
function lm(e) {
	return e.layout && e.layout !== "flat" ? `  - path: ${sm(e.path)}
    layout: ${sm(e.layout)}` : `  - ${sm(e.path)}`;
}
function um(e, t = -1) {
	return cm("sources", (e || []).filter((e, n) => n !== t).map(lm));
}
function dm(e, t = -1) {
	return cm("ignore", (e || []).filter((e, n) => n !== t).map((e) => `  - ${sm(e)}`));
}
function fm(e, t = -1) {
	return cm("known_forks", (e || []).filter((e, n) => n !== t).map((e) => `  - path: ${sm(e.path)}
    reason: ${sm(e.reason)}`));
}
function pm(e, t) {
	let n = ["agents:", `  ${e}:`];
	return t.enabled === !1 && n.push("    enabled: false"), Array.isArray(t.folders) && n.push(t.folders.length ? "    folders:" : "    folders: []", ...t.folders.map((e) => `      - ${sm(e)}`)), n.length === 2 ? `agents:
  ${e}: {}` : n.join("\n");
}
function mm(e) {
	let t = e && e.host ? `
  host: ${sm(e.host)}` : "", n = e && e.port !== null && e.port !== void 0 ? `
  port: ${String(e.port)}` : "";
	return t || n ? `ui:${t}${n}` : "ui: {}";
}
var hm = new Set([
	"ui.host",
	"ui.port",
	"usage.window_days"
]), gm = [
	30,
	60,
	90,
	180
];
function _m(e, t) {
	return hm.has(e) ? t == null || t === "" ? `skill-hall config unset ${e}` : `skill-hall config set ${e} ${fp(t)}` : null;
}
function vm(e, t, n) {
	let r = n ? {
		key: "size",
		label: "Size",
		value: n.not_counted ? "-" : `~${n.body_tokens_estimate} tokens`,
		sub: n.not_counted ? "not counted: a link out of the skill's folder" : `body, an estimate; ${xd(n.files, "file")}`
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
	let i = td(e.skills, t) || null, a = wp(i ? i.with_without : null), o = i ? i.with_without : null, s = e.sources && typeof e.sources.usage_events == "number" ? e.sources.usage_events : null, c = i && typeof i.runs == "number" && s !== 0 ? i.runs : null, l = i && typeof i.cost_usd == "number" ? i.cost_usd : null;
	return {
		measured: !0,
		tiles: [
			{
				key: "help",
				label: "Does it help?",
				kind: a.kind,
				word: a.word,
				value: o ? sp(o.win_rate) : "-",
				sub: o ? `${cp(o.interval)} · ${typeof o.prompts == "number" ? xd(o.prompts, "prompt") : "- prompts"}` : "no with/without test yet"
			},
			{
				key: "runs",
				label: `Runs, ${e.days} days`,
				value: c === null ? "-" : String(c),
				sub: c === null ? "no usage recorded" : i.last_used ? `last ${pf(i.last_used)}` : "not used"
			},
			{
				key: "cost",
				label: "Cost",
				value: ym(l),
				sub: l === null ? "not measured" : `${ym(i.cost_per_run_usd)} a run, ${e.days} days`
			},
			r
		]
	};
}
function ym(e) {
	return typeof e == "number" ? "$" + (e >= .01 || e === 0 ? e.toFixed(2) : e.toFixed(4)) : "-";
}
function bm(e, t) {
	let n = t ? lp(t.comparisons && t.comparisons.vs_without) : null;
	return n && n.rows.length ? `Answers were worse with this skill in ${n.tally.lost} of ${xd(n.rows.length, "prompt")}: the blind judge preferred the answer without it (${Tp(e)}).` : `Answers were worse with this skill: the blind judge preferred the answer without it (${Tp(e)}).`;
}
function xm(e, t, n, r) {
	return [...tm(e, t, n).filter((e) => e.name === r), ...vd(gd(e, t).filter((e) => e.name === r))];
}
function Sm(e) {
	return `known_forks:
  - path: ${/^[~/A-Za-z0-9._@+-][A-Za-z0-9._@+/~-]*$/.test(String(e)) ? String(e) : JSON.stringify(String(e))}
    reason: why this copy is meant to differ`;
}
var Cm = [
	[4, "4 weeks"],
	[12, "12 weeks"],
	[26, "26 weeks"]
], wm = /^[A-Za-z0-9.\-_:@/[\]]{1,100}$/;
function Tm(e, t) {
	let n = ((e || {}).models || {}).by_model || {}, r = t ? td(n, t) : null;
	return r ? {
		...e,
		runs: r.runs || {},
		other_runs: r.other_runs || []
	} : null;
}
function Em(e) {
	let t = (e || {}).models || {}, n = Object.values(t.by_model || {}).reduce((e, t) => e + (t.total || 0), 0), r = Object.entries(t.no_model || {}).filter(([, e]) => e > 0).sort((e, t) => t[1] - e[1] || nd(e[0], t[0]));
	return {
		known: n,
		unknown: r.reduce((e, [, t]) => e + t, 0),
		tools: r
	};
}
var eh = [
	["helps", "helps"],
	["none", "no detectable effect"],
	["hurts", "hurts"],
	["noverdict", "no verdict"],
	["untested", "not tested"]
];
function th(e, t) {
	return Array.isArray(e) ? e.slice(-t) : [];
}
function nh(e, t) {
	let n = String(e || "").replace(/^\d{4}-/, "");
	return e === t ? `${n} so far` : n;
}
function rh(e, t) {
	return new Set([...e.skills.values()].filter((e) => fd(e, t)).map((e) => e.name));
}
function ih(e, t, n, r) {
	let i = [
		"helps",
		"none",
		"hurts",
		"noverdict",
		"untested",
		"total"
	], a = th(e.weeks, r).map((e) => ({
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
		let e = t ? td(t.skills, i) : null, s = wp(e ? e.with_without : null).kind, c = th(o, r);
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
function ah(e, t, n) {
	let r = (e.weeks || []).length;
	if (r < 2 * n) return null;
	let i = 0;
	for (let [a, o] of Object.entries(e.runs || {})) if (t.has(a)) for (let e of o.slice(r - 2 * n, r - n)) i += typeof e == "number" ? e : 0;
	return i;
}
function oh(e, t, n = 40) {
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
var sh = [
	[0, "none"],
	[1, "1"],
	[2, "2 to 4"],
	[5, "5 to 9"],
	[10, "10 to 19"],
	[20, "20 or more"]
];
function ch(e) {
	let t = 0;
	return sh.forEach(([n], r) => {
		e >= n && (t = r);
	}), e > 0 ? t : 0;
}
function lh(e, t, n) {
	let r = [];
	for (let [i, a] of Object.entries(e.runs || {})) {
		if (!t.has(i)) continue;
		let e = th(a, n), o = e.reduce((e, t) => e + t, 0), s = th(a, 4).reduce((e, t) => e + t, 0), c = a.length >= 8 ? a.slice(-8, -4).reduce((e, t) => e + t, 0) : null, l = 0;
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
	return r.filter((e) => e.total > 0 || e.recent > 0 || e.before > 0).sort((e, t) => t.total - e.total || nd(e.name, t.name));
}
function uh(e) {
	return e.before === null || e.before === 0 ? null : Math.round((e.recent - e.before) / e.before * 100);
}
function dh(e, t = 4) {
	return {
		rising: e.filter((e) => e.recent > 0 && (e.before === 0 || (uh(e) ?? 0) > 0)).sort((e, t) => (t.before === 0 ? 1e400 : uh(t)) - (e.before === 0 ? 1e400 : uh(e)) || t.recent - e.recent).slice(0, t),
		fading: e.filter((e) => e.before > 0 && e.recent < e.before).sort((e, t) => uh(e) - uh(t) || t.before - e.before).slice(0, t)
	};
}
function fh(e) {
	return typeof e == "number" ? e < 1e4 ? `${(e / 1e3).toFixed(1)} s` : e < 12e4 ? `${Math.round(e / 1e3)} s` : `${Math.round(e / 6e4)} min` : "-";
}
var ph = /^[a-z0-9][a-z0-9-]{0,40}$/, mh = "unknown";
function hh(e) {
	return e && Array.isArray(e.snags) ? e.snags.filter((e) => e && typeof e.skill == "string") : [];
}
function gh(e) {
	return typeof e.tool == "string" && e.tool ? e.tool : mh;
}
function _h(e, { skill: t = "", agent: n = "" } = {}) {
	return e.filter((e) => (!t || e.skill === t) && (!n || gh(e) === n));
}
function vh(e) {
	let t = (t) => {
		let n = new Map();
		for (let r of e) n.set(t(r), (n.get(t(r)) || 0) + 1);
		return [...n.entries()].sort((e, t) => t[1] - e[1] || nd(e[0], t[0]));
	};
	return {
		skills: t((e) => e.skill),
		agents: t(gh)
	};
}
function yh(e) {
	let t = new Map();
	for (let n of e) t.has(n.skill) || t.set(n.skill, []), t.get(n.skill).push(n);
	let n = (e) => e.reduce((e, t) => String(t.ts) > e ? String(t.ts) : e, "");
	return [...t.entries()].map(([e, t]) => ({
		skill: e,
		snags: [...t].sort((e, t) => nd(String(t.ts), String(e.ts)))
	})).sort((e, t) => nd(n(t.snags), n(e.snags)) || nd(e.skill, t.skill));
}
// src/app/core.tsx
var Y = wu, bh = v.createContext(null);
function xh() {
	let e = v.useContext(bh);
	if (!e) throw Error("outside the app");
	return e;
}
function Sh(e) {
	let t = Y.formatRoute(e);
	if (typeof t != "string" || !t.startsWith("#/")) throw Error("not a route of this page");
	return t;
}
function X({ to: e, className: t, children: n, label: r, log: i, current: a }) {
	return C.jsx("a", {
		href: Sh(e),
		className: t ?? "sh-link",
		"aria-label": r,
		"aria-current": a ? "page" : void 0,
		onClick: () => J(i ?? "link.open", { to: Sh(e) }),
		children: n
	});
}
var Ch = {
	hurts: "negative",
	helps: "positive",
	none: "neutral",
	noverdict: "caution",
	untested: "pending",
	ok: "positive"
}, wh = (e) => Ch[e] || "neutral", Th = (e) => e === "helps" ? "better" : e === "hurts" ? "worse" : "unclear";
function Eh({ kind: e, word: t, size: n = "sm", className: r }) {
	return C.jsx("span", {
		"data-verdict": e,
		className: "inline-flex shrink-0",
		children: C.jsx(vs, {
			tone: wh(e),
			label: t,
			size: n,
			icon: e === "ok" ? st : void 0,
			className: r
		})
	});
}
var eg = {
	DUPLICATE: "Duplicate",
	FORK: "Fork",
	PARSE: "Parse error",
	UNREADABLE: "Unreadable",
	HURTS: "Hurts"
}, tg = {
	HURTS: "bg-hurts-bg text-hurts",
	DUPLICATE: "bg-dup-bg text-dup",
	FORK: "bg-fork-bg text-fork",
	PARSE: "bg-caution-bg text-caution",
	UNREADABLE: "bg-hurts-bg text-hurts"
};
function ng({ kind: e }) {
	return C.jsxs("span", {
		"data-finding": e,
		className: G("inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide", tg[e] || "bg-muted text-muted-foreground"),
		children: [e === "HURTS" && C.jsx(ti, {
			className: "size-3",
			"aria-hidden": !0
		}), eg[e] || e]
	});
}
function rg({ children: e, className: t }) {
	return C.jsx("span", {
		className: G("inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground", t),
		children: e
	});
}
function ig({ iso: e }) {
	let { text: t, exact: n } = Y.whenText(e, new Date());
	return C.jsx("time", {
		dateTime: e || void 0,
		title: n || void 0,
		children: t
	});
}
function ag({ interval: e, rate: t, kind: n, noise: r, className: i }) {
	return C.jsx(xu, {
		value: t,
		low: e ? e[0] : null,
		high: e ? e[1] : null,
		band: r,
		tone: wh(n),
		decorative: !0,
		className: G("w-full", i)
	});
}
function og({ text: e, label: t, name: n = "command" }) {
	let [r, i] = v.useState("Copy"), [a, o] = v.useState("");
	v.useEffect(() => {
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
	return C.jsxs("div", {
		className: "group relative min-w-0",
		children: [
			C.jsx("pre", {
				ref: (e) => {
					s = e;
				},
				tabIndex: 0,
				"aria-label": t,
				"data-snippet": n,
				className: "sh-pre pr-20",
				children: e
			}),
			C.jsxs("button", {
				type: "button",
				onClick: async () => {
					let t = await oi(e);
					J("copy", {
						what: n,
						copied: t
					}), t ? (o(""), i("Copied")) : (c(), o("Selected. Press Ctrl+C (Cmd+C on a Mac)."));
				},
				"data-copy": "button",
				className: "absolute right-2 top-2 inline-flex h-7 items-center gap-1 rounded-full bg-card px-2.5 text-xs font-medium shadow-sm ring-1 ring-border hover:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				children: [r === "Copied" ? C.jsx(st, {
					className: "size-3.5 text-helps",
					"aria-hidden": !0
				}) : C.jsx(an, {
					className: "size-3.5",
					"aria-hidden": !0
				}), r]
			}),
			C.jsx("span", {
				className: "sr-only",
				role: "status",
				"aria-live": "polite",
				children: r === "Copied" ? "Copied." : ""
			}),
			a && C.jsx("p", {
				className: "mt-1 text-xs text-muted-foreground",
				"data-copy": "hint",
				children: a
			})
		]
	});
}
function sg({ title: e, eyebrow: t, actions: n, children: r, className: i, id: a, tone: o }) {
	return C.jsxs("section", {
		"aria-labelledby": a,
		className: G("sh-card wb-enter min-w-0 p-5", o === "hurts" && "ring-1 ring-hurts/40", i),
		children: [(e || t || n) && C.jsxs("header", {
			className: "mb-4 flex flex-wrap items-start gap-3",
			children: [C.jsxs("div", {
				className: "min-w-0 flex-1",
				children: [t && C.jsx("p", {
					className: "sh-mono-label mb-1",
					children: t
				}), e && C.jsx("h2", {
					id: a,
					tabIndex: -1,
					className: "font-display text-lg font-bold tracking-tight",
					children: e
				})]
			}), n]
		}), r]
	});
}
function cg({ rows: e }) {
	return C.jsx("dl", {
		className: "grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-[minmax(9rem,max-content)_1fr]",
		children: e.filter(Boolean).map((e, t) => {
			let [n, r] = e;
			return C.jsxs("div", {
				className: "contents",
				children: [C.jsx("dt", {
					className: "font-mono text-xs text-muted-foreground sm:pt-0.5",
					children: n
				}), C.jsx("dd", {
					className: "min-w-0 break-words",
					children: r
				})]
			}, t);
		})
	});
}
function Z({ children: e, className: t }) {
	return C.jsx("p", {
		className: G("text-sm text-muted-foreground", t),
		children: e
	});
}
function lg({ paths: e }) {
	let [t, n] = v.useState(!1);
	if (!e || e.length === 0) return null;
	let r = t || e.length <= 4 ? e : e.slice(0, 3);
	return C.jsxs("ul", {
		className: "mt-2 space-y-1",
		children: [r.map((e) => C.jsx("li", { children: C.jsx("code", {
			className: "sh-code",
			children: e
		}) }, e)), r.length < e.length && C.jsx("li", { children: C.jsxs("button", {
			type: "button",
			className: "text-xs font-medium text-primary hover:underline",
			onClick: () => {
				J("paths.more", { n: e.length }), n(!0);
			},
			children: [e.length - 3, " more"]
		}) })]
	});
}
var ug = "This page was made without the local measures (a published site leaves them out). Run skill-hall ui on this machine to see them.";
function dg({ name: e, value: t, options: n, onChange: r, label: i }) {
	return C.jsx("div", {
		role: "group",
		"aria-label": i,
		className: "inline-flex max-w-full flex-wrap gap-1 rounded-full bg-muted p-1",
		children: n.map(([n, i]) => C.jsx("button", {
			type: "button",
			"aria-pressed": n === t,
			"data-filter": String(n),
			onClick: () => {
				J(`${e}.choose`, { value: n }), r(n);
			},
			className: G("inline-flex h-8 items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", n === t && "bg-card text-foreground shadow-sm"),
			children: i
		}, String(n)))
	});
}
function fg({ value: e, options: t, label: n }) {
	return C.jsx("nav", {
		"aria-label": n,
		className: "inline-flex max-w-full flex-wrap gap-1 rounded-full bg-muted p-1",
		children: t.map(([t, n, r]) => C.jsx("a", {
			href: Sh(r),
			"aria-current": t === e ? "page" : void 0,
			"data-filter": t,
			onClick: () => J("tab.open", { to: Sh(r) }),
			className: G("inline-flex h-8 items-center rounded-full px-3 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", t === e && "bg-card text-foreground shadow-sm"),
			children: n
		}, t))
	});
}
// node_modules/@base-ui/react/use-render/useRender.mjs
function pg(e) {
	return ru(e.defaultTagName ?? "div", e, e);
}
// src/hooks/use-mobile.ts
var mg = 768;
function hg() {
	let [e, t] = v.useState(void 0);
	return v.useEffect(() => {
		let e = window.matchMedia("(max-width: 767px)"), n = () => {
			t(window.innerWidth < mg);
		};
		return e.addEventListener("change", n), t(window.innerWidth < mg), () => e.removeEventListener("change", n);
	}, []), !!e;
}
// node_modules/@base-ui/react/field/control/FieldControlDataAttributes.mjs
var gg = "data-valid", _g = "data-invalid", vg = {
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
}, yg = {
	disabled: !1,
	valid: null,
	touched: !1,
	dirty: !1,
	filled: !1,
	focused: !1
}, bg = { valid(e) {
	return e === null ? null : e ? { [gg]: "" } : { [_g]: "" };
} }, xg = {
	invalid: void 0,
	name: void 0,
	validityData: {
		state: vg,
		errors: [],
		error: "",
		value: "",
		initialValue: null
	},
	setValidityData: El,
	disabled: void 0,
	setTouched: El,
	setDirty: El,
	setFilled: El,
	setFocused: El,
	focusOwnerRef: { current: void 0 },
	validationMode: "onSubmit",
	shouldValidateOnChange: () => !1,
	state: yg,
	registerFieldControl: El,
	validation: {
		getValidationProps: (e, t = tu) => t,
		inputRef: { current: null },
		registeredInputs: new Map(),
		registerInput: El,
		getInputControl: () => null,
		commit: async () => {},
		change: El
	}
}, Sg = v.createContext(xg);
function Cg(e = !0) {
	let t = v.useContext(Sg);
	if (t.setValidityData === El && !e) throw Error(fl(28));
	return t;
}
// node_modules/@base-ui/react/internals/form-context/FormContext.mjs
var wg = v.createContext({
	elementRef: { current: null },
	formRef: { current: { fields: new Map() } },
	errors: {},
	clearErrors: El,
	validationMode: "onSubmit",
	submitCountRef: { current: 0 }
});
function Tg() {
	return v.useContext(wg);
}
// node_modules/@base-ui/utils/useForcedRerendering.mjs
function Eg() {
	let [, e] = v.useState({});
	return v.useCallback(() => {
		e({});
	}, []);
}
// node_modules/@base-ui/utils/useId.mjs
var e_ = 0;
function t_(e, t = "mui") {
	let n = v.useRef(void 0), r = Eg(), i = e ?? n.current;
	return v.useEffect(() => {
		n.current ?? (e_ += 1, n.current = `${t}-${e_}`, e ?? r());
	}, [
		e,
		t,
		r
	]), i;
}
var n_ = _c.useId;
function r_(e, t) {
	if (n_ !== void 0) {
		let n = n_();
		return e ?? (t ? `${t}-${n}` : n);
	}
	return t_(e, t);
}
// node_modules/@base-ui/react/internals/useBaseUiId.mjs
function i_(e) {
	return r_(e, "base-ui");
}
// node_modules/@base-ui/react/internals/labelable-provider/LabelableContext.mjs
var a_ = v.createContext({
	controlId: void 0,
	registerControlId: El,
	resetControlId: El,
	labelId: void 0,
	setLabelId: El,
	messageIds: [],
	setMessageIds: El,
	getDescriptionProps: (e) => e
});
function o_() {
	return v.useContext(a_);
}
// node_modules/@base-ui/react/internals/labelable-provider/useAriaLabelledBy.mjs
function s_(e, t, n, r = !0, i, a) {
	let [o, s] = v.useState(), c = i_(i ? `${i}-label` : void 0), l = !!a?.trim(), u = e ?? (l ? void 0 : t) ?? o;
	return q(() => {
		let i = e || t || l || !r ? void 0 : function(e, t) {
			let n = c_(e);
			if (n) return !n.id && t && (n.id = t), n.id || void 0;
		}(n.current, c);
		o !== i && s(i);
	}), u;
}
function c_(e) {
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
function l_(e = {}) {
	let { id: t, enabled: n = !0 } = e, { controlId: r, registerControlId: i, resetControlId: a } = o_(), o = i_(), s = yc(() => Symbol()), c = v.useRef(!1), l = v.useRef(!1), u = K(() => {
		c.current && i !== El && (c.current = !1, i(s.current, void 0));
	});
	return q(() => {
		if (!n || i === El) {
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
	]), q(() => u, [u]), (n ? r : void 0) ?? t ?? o;
}
var { userAgent: u_, platform: d_, maxTouchPoints: f_ } = typeof navigator > "u" ? {
	userAgent: "",
	platform: "",
	maxTouchPoints: 0
} : {
	userAgent: navigator.userAgent,
	platform: navigator.platform ?? "",
	maxTouchPoints: navigator.maxTouchPoints ?? 0
}, p_ = u_.toLowerCase(), m_ = d_.toLowerCase(), h_ = /^i(os$|p)/.test(m_) || m_ === "macintel" && f_ > 1, g_ = "android", __ = m_ === g_ || p_.includes(g_), v_ = !h_ && m_.startsWith("mac");
m_.startsWith("win"), !__ && /^(linux|chrome os)/.test(m_);
var y_ = v_ || h_, b_ = typeof CSS < "u" && !!CSS.supports?.("-webkit-backdrop-filter:none");
!b_ && p_.includes("firefox"), !b_ && p_.includes("chrom");
// node_modules/@base-ui/utils/platform/screen-reader.mjs
var x_ = y_, S_ = /jsdom|happydom/.test(p_);
// node_modules/@base-ui/utils/shadowDom.mjs
function C_(e) {
	let t = e.activeElement;
	for (; t?.shadowRoot?.activeElement != null;) t = t.shadowRoot.activeElement;
	return t;
}
function Q(e, t) {
	if (!e || !t) return !1;
	let n = t.getRootNode?.();
	if (e.contains(t)) return !0;
	if (n && Es(n)) {
		let n = t;
		for (; n;) {
			if (e === n) return !0;
			n = n.parentNode || n.host;
		}
	}
	return !1;
}
function w_(e, t) {
	let n = e;
	for (; n;) {
		if (ws(n) && n.matches(t)) return n;
		n = n.assignedSlot ?? n.parentNode ?? (Es(n) ? n.host : null);
	}
	return null;
}
function T_(e) {
	return "composedPath" in e ? e.composedPath()[0] ?? e.target : e.target;
}
var E_ = "input:not([type='hidden']):not([disabled]),[contenteditable]:not([contenteditable='false']),textarea:not([disabled])", e1 = "ArrowLeft", t1 = "ArrowRight", n1 = "ArrowUp", r1 = "ArrowDown", i1 = "data-starting-style", a1 = { [i1]: "" }, o1 = { "data-ending-style": "" }, s1 = { transitionStatus(e) {
	return e === "starting" ? a1 : e === "ending" ? o1 : null;
} }, c1 = "data-popup-open", l1 = { [c1]: "" }, u1 = {
	[c1]: "",
	"data-pressed": ""
}, d1 = { "data-open": "" }, f1 = { "data-closed": "" }, p1 = { "data-anchor-hidden": "" }, m1 = { open(e) {
	return e ? l1 : null;
} }, h1 = { open(e) {
	return e ? u1 : null;
} }, g1 = {
	open(e) {
		return e ? d1 : f1;
	},
	anchorHidden(e) {
		return e ? p1 : null;
	}
}, _1 = {
	...g1,
	...s1
}, v1 = "data-trigger-disabled";
// node_modules/@base-ui/react/floating-ui-react/utils/element.mjs
function y1(e, t) {
	if (!ws(e)) return !1;
	let n = e;
	if (t.hasElement(n)) return !n.hasAttribute(v1);
	for (let [, e] of t.entries()) if (Q(e, n)) return !e.hasAttribute(v1);
	return !1;
}
function b1(e, t) {
	if (t == null) return !1;
	if ("composedPath" in e) return e.composedPath().includes(t);
	let n = e;
	return n.target != null && t.contains(n.target);
}
function x1(e) {
	return Ts(e) && e.matches("input:not([type='hidden']):not([disabled]),[contenteditable]:not([contenteditable='false']),textarea:not([disabled])");
}
function S1(e) {
	return e ? e.getAttribute("role") === "combobox" && x1(e) : !1;
}
function C1(e) {
	if (!e || S_) return !0;
	try {
		return e.matches(":focus-visible");
	} catch {
		return !0;
	}
}
function w1(e) {
	return e ? e.hasAttribute("data-base-ui-focusable") ? e : e.querySelector("[data-base-ui-focusable]") || e : null;
}
// node_modules/@base-ui/react/floating-ui-react/utils/nodes.mjs
function T1(e, t, n = !0) {
	return e.filter((e) => e.parentId === t).flatMap((t) => [...!n || t.context?.open ? [t] : [], ...T1(e, t.id, n)]);
}
function E1(e, t) {
	let n = [], r = e.find((e) => e.id === t)?.parentId;
	for (; r;) {
		let t = e.find((e) => e.id === r);
		r = t?.parentId, t && (n = n.concat(t));
	}
	return n;
}
// node_modules/@base-ui/react/floating-ui-react/utils/event.mjs
function e0(e) {
	e.preventDefault(), e.stopPropagation();
}
function t0(e) {
	return e.pointerType === "" && e.isTrusted ? !0 : __ && e.pointerType ? e.type === "click" && e.buttons === 1 : e.detail === 0 && !e.pointerType;
}
function n0(e) {
	return S_ ? !1 : !__ && e.width === 0 && e.height === 0 || e.type === "pointerdown" && e.width === 1 && e.height === 1 && e.pressure === 0 && e.detail === 0 && e.pointerType === "mouse" && (__ || e.buttons === 0) || e.width < 1 && e.height < 1 && e.pressure === 0 && e.detail === 0 && e.pointerType === "touch";
}
function r0(e, t) {
	let n = ["mouse", "pen"];
	return t || n.push("", void 0), n.includes(e);
}
function i0(e) {
	let t = e.type;
	return t === "click" || t === "mousedown" || t === "keydown" || t === "keyup";
}
// node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
var a0 = Math.min, o0 = Math.max, s0 = Math.round, c0 = Math.floor, l0 = (e) => ({
	x: e,
	y: e
}), u0 = {
	left: "right",
	right: "left",
	bottom: "top",
	top: "bottom"
};
function d0(e, t, n) {
	return o0(e, a0(t, n));
}
function f0(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function p0(e) {
	return e.split("-")[0];
}
function m0(e) {
	return e.split("-")[1];
}
function h0(e) {
	return e === "x" ? "y" : "x";
}
function g0(e) {
	return e === "y" ? "height" : "width";
}
function _0(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function v0(e) {
	return h0(_0(e));
}
function y0(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
var b0 = ["left", "right"], x0 = ["right", "left"], S0 = ["top", "bottom"], C0 = ["bottom", "top"];
function w0(e, t, n) {
	switch (e) {
		case "top":
		case "bottom": return n ? t ? x0 : b0 : t ? b0 : x0;
		case "left":
		case "right": return t ? S0 : C0;
		default: return [];
	}
}
function T0(e) {
	let t = p0(e);
	return u0[t] + e.slice(t.length);
}
function E0(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function ev(e) {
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
function tv(e, t) {
	return t < 0 || t >= e.length;
}
function nv(e, t) {
	return av(e.current, { disabledIndices: t });
}
function rv(e, t) {
	return av(e.current, {
		decrement: !0,
		startingIndex: e.current.length,
		disabledIndices: t
	});
}
function iv(e, t, n) {
	let { decrement: r, loopFocus: i, allowEscape: a, disabledIndices: o, minIndex: s, maxIndex: c } = n, l = () => av(e, {
		startingIndex: t,
		decrement: r,
		disabledIndices: o
	}), u, d = !1;
	if (!i) u = r ? Math.max(s, l()) : Math.min(c, l());
	else if (r ? t <= s : t >= c) {
		let n = r ? -1 : e.length;
		a && t !== n ? u = -1 : (u = r ? c : s, d = !0);
	} else u = l();
	return {
		index: tv(e, u) ? -1 : u,
		wrapped: d
	};
}
function av(e, { startingIndex: t = -1, decrement: n = !1, disabledIndices: r, amount: i = 1 } = {}) {
	let a = t;
	do
		a += n ? -i : i;
	while (a >= 0 && a <= e.length - 1 && ov(e, a, r));
	return a;
}
function ov(e, t, n) {
	if (typeof n == "function" ? n(t) : n?.includes(t) ?? !1) return !0;
	let r = e[t];
	return r ? !sv(r) || r.matches(":disabled") ? !0 : !n && (r.hasAttribute("disabled") || r.getAttribute("aria-disabled") === "true") : !1;
}
function sv(e, t = e ? dc(e) : null) {
	return !e || !e.isConnected || !t || t.visibility === "hidden" || t.visibility === "collapse" ? !1 : typeof e.checkVisibility == "function" ? e.checkVisibility() : t.display !== "none" && t.display !== "contents";
}
// node_modules/@base-ui/react/floating-ui-react/utils/tabbable.mjs
var cv = "a[href],button,input,select,textarea,summary,details,iframe,object,embed,[tabindex],[contenteditable]:not([contenteditable=\"false\"]),audio[controls],video[controls]";
function lv(e) {
	let t = e.assignedSlot;
	if (t) return t;
	if (e.parentElement) return e.parentElement;
	let n = e.getRootNode();
	return Es(n) ? n.host : null;
}
function uv(e) {
	for (let t of Array.from(e.children)) if (bs(t) === "summary") return t;
	return null;
}
function dv(e, t) {
	let n = uv(t);
	return !!n && (e === n || Q(n, e));
}
function fv(e) {
	let t = e ? bs(e) : "";
	return e != null && e.matches(cv) && (t !== "summary" || e.parentElement != null && bs(e.parentElement) === "details" && uv(e.parentElement) === e) && (t !== "details" || uv(e) == null) && (t !== "input" || e.type !== "hidden");
}
function pv(e) {
	if (!fv(e) || !e.isConnected || e.matches(":disabled")) return !1;
	for (let t = e; t; t = lv(t)) {
		let n = t !== e, r = bs(t) === "slot";
		if (t.hasAttribute("inert") || n && bs(t) === "details" && !t.open && !dv(e, t) || t.hasAttribute("hidden") || !r && !mv(t, n)) return !1;
	}
	return !0;
}
function mv(e, t) {
	let n = dc(e);
	return t ? n.display !== "none" : sv(e, n);
}
function hv(e) {
	let t = e.tabIndex;
	if (t < 0) {
		let t = bs(e);
		if (t === "details" || t === "audio" || t === "video" || Ts(e) && e.isContentEditable) return 0;
	}
	return t;
}
function gv(e) {
	if (bs(e) !== "input") return null;
	let t = e;
	return t.type === "radio" && t.name !== "" ? t : null;
}
function _v(e, t) {
	let n = gv(e);
	if (!n) return !0;
	let r = t.find((e) => {
		let t = gv(e);
		return t?.name === n.name && t.form === n.form && t.checked;
	});
	return r ? r === n : t.find((e) => {
		let t = gv(e);
		return t?.name === n.name && t.form === n.form;
	}) === n;
}
function vv(e) {
	if (Ts(e) && bs(e) === "slot") {
		let t = e.assignedElements({ flatten: !0 });
		if (t.length > 0) return t;
	}
	return Ts(e) && e.shadowRoot ? Array.from(e.shadowRoot.children) : Array.from(e.children);
}
function yv(e, t) {
	vv(e).forEach((e) => {
		fv(e) && t.push(e), yv(e, t);
	});
}
function bv(e, t, n) {
	vv(e).forEach((e) => {
		Ts(e) && e.matches(t) && n.push(e), bv(e, t, n);
	});
}
function xv(e) {
	return pv(e) && hv(e) >= 0;
}
function Sv(e) {
	let t = [];
	return yv(e, t), t.filter(pv);
}
function Cv(e) {
	let t = Sv(e);
	return t.filter((e) => hv(e) >= 0 && _v(e, t));
}
function wv(e, t) {
	let n = Cv(e), r = n.length;
	if (r === 0) return;
	let i = C_(gl(e)), a = n.indexOf(i);
	return n[a === -1 ? t === 1 ? 0 : r - 1 : a + t];
}
function Tv(e) {
	return wv(gl(e).body, 1) || e;
}
function Ev(e) {
	return wv(gl(e).body, -1) || e;
}
function ey(e, t, n) {
	if (!e) return null;
	let r = [];
	yv(gl(e).body, r);
	let i = r.indexOf(e);
	if (i === -1) return null;
	let a = r.filter(pv);
	for (let e = 1; e < r.length; e += 1) {
		let o = r[(i + t * e + r.length) % r.length];
		if (!Q(n, o) && xv(o) && _v(o, a)) return o;
	}
	return r[i];
}
function ty(e, t) {
	let n = t || e.currentTarget, r = e.relatedTarget;
	return !r || !Q(n, r);
}
function ny(e) {
	let t = [];
	bv(e, "[data-tabindex]", t), t.forEach((e) => {
		let t = e.dataset.tabindex;
		delete e.dataset.tabindex, t ? e.setAttribute("tabindex", t) : e.removeAttribute("tabindex");
	});
}
// node_modules/@base-ui/utils/useOnMount.mjs
function ry(e) {
	v.useEffect(e, eu);
}
// node_modules/@base-ui/utils/useTimeout.mjs
var iy = 0, ay = class e {
	static create() {
		return new e();
	}
	currentId = iy;
	start(e, t) {
		this.clear(), this.currentId = setTimeout(() => {
			this.currentId = iy, t();
		}, e);
	}
	isStarted() {
		return this.currentId !== iy;
	}
	clear = () => {
		this.currentId !== iy && (clearTimeout(this.currentId), this.currentId = iy);
	};
	disposeEffect = () => this.clear;
};
function oy() {
	let e = yc(ay.create).current;
	return ry(e.disposeEffect), e;
}
// node_modules/@base-ui/utils/useAnimationFrame.mjs
var sy = null;
globalThis.requestAnimationFrame;
var cy = new class {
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
}(), ly = class e {
	static create() {
		return new e();
	}
	static request(e) {
		return cy.request(e);
	}
	static cancel(e) {
		return cy.cancel(e);
	}
	currentId = sy;
	request(e) {
		this.cancel(), this.currentId = cy.request(() => {
			this.currentId = sy, e();
		});
	}
	cancel = () => {
		this.currentId !== sy && (cy.cancel(this.currentId), this.currentId = sy);
	};
	disposeEffect = () => this.cancel;
};
function uy() {
	let e = yc(ly.create).current;
	return ry(e.disposeEffect), e;
}
// node_modules/@base-ui/react/utils/resolveRef.mjs
function dy(e) {
	return e == null ? e : "current" in e ? e.current : e;
}
// node_modules/@base-ui/react/utils/getFiniteAnimations.mjs
function fy(e, t) {
	return e.getAnimations(t).filter((e) => {
		let t = e.effect?.getTiming();
		return t?.duration !== 1e400 && t?.iterations !== 1e400;
	});
}
// node_modules/@base-ui/react/internals/useAnimationsFinished.mjs
var py = l(h(), 1), my = null;
function hy(e) {
	if (!my) {
		let e = [];
		my = e, queueMicrotask(() => {
			my = null, py.flushSync(() => {
				for (let t of e) t();
			});
		});
	}
	my.push(e);
}
function gy(e, t = !1, n = !1) {
	let r = uy();
	return K((i, a = null) => {
		r.cancel();
		let o = dy(e);
		if (o == null) return;
		let s = o, c = () => {
			n ? hy(() => {
				a?.aborted || i();
			}) : py.flushSync(i);
		};
		if (typeof s.getAnimations != "function" || globalThis.BASE_UI_ANIMATIONS_DISABLED) {
			i();
			return;
		}
		function l() {
			Promise.all(fy(s).map((e) => e.finished.then(El))).then(() => {
				a?.aborted || c();
			}, () => {
				a?.aborted || (fy(s).some((e) => e.pending || e.playState !== "finished") ? l() : c());
			});
		}
		if (t) {
			let e = i1;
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
function _y(e) {
	let { enabled: t = !0, open: n, ref: r, batch: i = !1, onComplete: a } = e, o = K(a), s = gy(r, n, i);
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
function vy(e, t = !1, n = !1, r = !1) {
	let [i, a] = v.useState(e && t ? "idle" : void 0), [o, s] = v.useState(e && !r);
	return e && !o && (s(!0), a("starting")), !e && o && i !== "ending" && !n && a("ending"), !e && !o && i === "ending" && a(void 0), q(() => {
		if (!e && o && i !== "ending" && n) {
			let e = ly.request(() => {
				a("ending");
			});
			return () => {
				ly.cancel(e);
			};
		}
	}, [
		e,
		o,
		i,
		n
	]), q(() => {
		if (!e || t || i === void 0) return;
		let n = ly.request(() => {
			a(void 0);
		});
		return () => {
			ly.cancel(n);
		};
	}, [
		t,
		e,
		i
	]), q(() => {
		if (!e || !t) return;
		e && o && i !== "idle" && a("starting");
		let n = ly.request(() => {
			a("idle");
		});
		return () => {
			ly.cancel(n);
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
function yy(e, t, n) {
	let { setFocused: r, focusOwnerRef: i } = Cg(), a = K((t) => {
		(t ? !e : i.current === a) && (i.current = t && a, n?.(t), r(t));
	});
	return q(() => {
		let e = t.current;
		return e?.getRootNode()?.activeElement === e && a(!0), () => a(!1);
	}, [
		e,
		t,
		a
	]), a;
}
// node_modules/@base-ui/react/internals/field-register-control/useRegisterFieldControl.mjs
function by(e, t, n, r, i = !0, a) {
	let { registerFieldControl: o } = Cg(), s = yc(() => Symbol());
	q(() => {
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
	]), q(() => {
		let e = s.current;
		return () => {
			o(e, void 0);
		};
	}, [o, s]);
}
// node_modules/@base-ui/react/internals/useValueChanged.mjs
function xy(e, t) {
	let n = v.useRef(e), r = K(t);
	q(() => {
		n.current !== e && r(n.current), n.current = e;
	}, [e, r]);
}
// node_modules/@base-ui/react/internals/createBaseUIEventDetails.mjs
function $(e, t, n, r) {
	let i = !1, a = !1, o = r ?? tu;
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
var Sy = "none", Cy = "trigger-press", wy = "trigger-hover", Ty = "trigger-focus", Ey = "outside-press", e2 = "item-press", t2 = "close-press", n2 = "focus-out", r2 = "escape-key", i2 = "list-navigation", a2 = "cancel-open", o2 = "disabled", s2 = "imperative-action", c2 = "window-resize", l2 = v.forwardRef(function(e, t) {
	let { render: n, className: r, id: i, name: a, value: o, disabled: s = !1, onValueChange: c, defaultValue: l, autoFocus: u = !1, style: d, ...f } = e, { state: p, name: m, disabled: h, setTouched: g, setDirty: _, validityData: y, setFilled: b, validationMode: x, validation: S } = Cg(), { clearErrors: C, elementRef: w, submitCountRef: T } = Tg(), E = h || s, D = m ?? a, O = {
		...p,
		disabled: E
	}, { labelId: k } = o_(), A = l_({ id: i }), j = o !== void 0, M = o == null ? void 0 : String(o), N = K(() => S.inputRef.current?.value);
	by(S.inputRef, A, M, N, !E, a), q(() => {
		let e = M ?? S.inputRef.current?.value;
		e !== void 0 && b(e !== "");
	}, [
		M,
		l,
		S.inputRef,
		b
	]), xy(M, () => {
		M !== void 0 && (C(D), _(M !== (y.initialValue ?? "")), S.change(M));
	});
	let P = v.useRef(null), F = yy(E, P), I = oy();
	return ru("input", e, {
		ref: [t, P],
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
					let t = e.currentTarget.value, n = $(Sy, e.nativeEvent);
					c?.(t, n), j || (_(t !== (y.initialValue ?? "")), b(t !== ""), !e.nativeEvent.defaultPrevented && !n.isCanceled && (C(D), S.change(t)));
				},
				onFocus() {
					F(!0);
				},
				onBlur(e) {
					if (g(!0), F(!1), x === "onBlur") {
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
							I.start(0, () => {
								T.current === n && S.commit(t.value);
							});
						} else S.commit(t);
					}
				}
			},
			f,
			(e) => S.getValidationProps(E, e)
		],
		stateAttributesMapping: bg
	});
}), u2 = v.forwardRef(function(e, t) {
	return C.jsx(l2, {
		ref: t,
		...e
	});
});
// src/components/ui/input.tsx
function d2({ className: e, type: t, ...n }) {
	return C.jsx(u2, {
		type: t,
		"data-slot": "input",
		className: G("dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 h-8 rounded-lg border bg-transparent px-2.5 py-1 text-base transition-colors file:h-6 file:text-sm file:font-medium focus-visible:ring-3 aria-invalid:ring-3 md:text-sm w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50", e),
		...n
	});
}
// node_modules/@base-ui/react/dialog/root/DialogRootContext.mjs
var f2 = v.createContext(void 0);
function p2(e) {
	let t = v.useContext(f2);
	if (!e && t === void 0) throw Error(fl(27));
	return t;
}
// node_modules/@base-ui/react/dialog/backdrop/DialogBackdrop.mjs
var m2 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, forceRender: a = !1, ...o } = e, s = p2(), c = s.useState("open"), l = s.useState("nested"), u = s.useState("mounted");
	return ru("div", e, {
		state: {
			open: c,
			transitionStatus: s.useState("transitionStatus")
		},
		ref: [s.context.backdropRef, t],
		stateAttributesMapping: _1,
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
}), h2 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, disabled: a = !1, nativeButton: o = !0, ...s } = e, c = p2(), l = c.useState("open"), { getButtonProps: u, buttonRef: d } = vl({
		disabled: a,
		native: o
	});
	return ru("button", e, {
		state: { disabled: a },
		ref: [t, d],
		props: [
			{ onClick: function(e) {
				l && c.setOpen(!1, $(t2, e.nativeEvent));
			} },
			s,
			u
		]
	});
}), g2 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, id: a, ...o } = e, s = p2(), c = i_(a);
	return s.useSyncedValueWithCleanup("descriptionElementId", c), ru("p", e, {
		ref: t,
		props: [{ id: c }, o]
	});
});
function _2(e, t, n) {
	let r = function(e, t) {
		return t != null && !r0(t) ? 0 : typeof e == "function" ? e() : e;
	}(e, n);
	return typeof r == "number" ? r : r?.[t];
}
function v2(e) {
	return typeof e == "function" ? e() : e;
}
function y2(e, t) {
	return t || e === "click" || e === "mousedown";
}
// node_modules/@base-ui/react/floating-ui-react/components/FloatingDelayGroup.mjs
var b2 = v.createContext({
	hasProvider: !1,
	timeoutMs: 0,
	delayRef: { current: 0 },
	initialDelayRef: { current: 0 },
	timeout: new ay(),
	currentIdRef: { current: null },
	currentContextRef: { current: null }
});
function x2(e, t = { open: !1 }) {
	let { open: n } = t, r = e.useState("floatingId"), { currentIdRef: i, delayRef: a, timeoutMs: o, initialDelayRef: s, currentContextRef: c, hasProvider: l, timeout: u } = v.useContext(b2), [d, f] = v.useState(!1), p = v.useRef(n);
	return q(() => {
		p.current = n;
	}, [n]), q(() => {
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
	]), q(() => {
		if (!n) return;
		let t = c.current, o = i.current;
		u.clear(), c.current = {
			onOpenChange: e.setOpen,
			setIsInstantPhase: f
		}, i.current = r, a.current = {
			open: 0,
			close: _2(s.current, "close")
		}, o !== null && o !== r ? (f(!0), t?.setIsInstantPhase(!0), t?.onOpenChange(!1, $(Sy))) : (f(!1), t?.setIsInstantPhase(!1));
	}, [
		n,
		r,
		e,
		i,
		a,
		s,
		c,
		u
	]), q(() => () => {
		if (i.current === r) {
			if (c.current = null, !p.current) return;
			i.current = null, function(e, t) {
				e.current = t.current;
			}(a, s), u.clear();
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
function S2(e, t, n, r) {
	return e.addEventListener(t, n, r), () => {
		e.removeEventListener(t, n, r);
	};
}
// node_modules/@base-ui/utils/mergeCleanups.mjs
function C2(...e) {
	return () => {
		for (let t = 0; t < e.length; t += 1) {
			let n = e[t];
			n && n();
		}
	};
}
// node_modules/@base-ui/utils/useValueAsRef.mjs
function w2(e) {
	let t = yc(T2, e).current;
	return t.next = e, q(t.effect), t;
}
function T2(e) {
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
var E2 = {
	clipPath: "inset(50%)",
	overflow: "hidden",
	whiteSpace: "nowrap",
	border: 0,
	padding: 0,
	width: 1,
	height: 1,
	margin: -1
}, e4 = {
	...E2,
	position: "fixed",
	margin: 0,
	top: 0,
	left: 0
}, t4 = {
	...E2,
	position: "absolute"
}, n4 = v.forwardRef(function(e, t) {
	let [n, r] = v.useState();
	q(() => {
		x_ && b_ && r("button");
	}, []);
	let i = {
		tabIndex: 0,
		role: n
	};
	return C.jsx("span", {
		...e,
		ref: t,
		style: e4,
		"aria-hidden": !n || void 0,
		...i,
		"data-base-ui-focus-guard": ""
	});
});
// node_modules/@base-ui/react/floating-ui-react/utils/createAttribute.mjs
function r4(e) {
	return `data-base-ui-${e}`;
}
// node_modules/@base-ui/react/floating-ui-react/utils/enqueueFocus.mjs
var i4 = 0;
function a4(e, t = {}) {
	let { preventScroll: n = !1, sync: r = !1, shouldFocus: i } = t;
	cancelAnimationFrame(i4);
	function a() {
		(!i || i()) && e?.focus({ preventScroll: n });
	}
	if (r) return a(), El;
	let o = requestAnimationFrame(a);
	return i4 = o, () => {
		i4 === o && (cancelAnimationFrame(o), i4 = 0);
	};
}
// node_modules/@base-ui/react/floating-ui-react/utils/markOthers.mjs
var o4 = "data-base-ui-inert", s4 = new WeakMap(), c4 = new WeakSet(), l4 = new WeakMap(), u4 = 0;
function d4(e) {
	return e ? Es(e) ? e.host : d4(e.parentNode) : null;
}
var f4 = (e, t) => t.map((t) => {
	if (e.contains(t)) return t;
	let n = d4(t);
	return e.contains(n) ? n : null;
}).filter((e) => e != null), p4 = (e) => {
	let t = new Set();
	return e.forEach((e) => {
		let n = e;
		for (; n && !t.has(n);) t.add(n), n = n.parentNode;
	}), t;
}, m4 = (e, t, n) => {
	let r = [], i = (e) => {
		e && !n.has(e) && Array.from(e.children).forEach((e) => {
			bs(e) !== "script" && (t.has(e) ? i(e) : r.push(e));
		});
	};
	return i(e), r;
};
function h4(e, t, n, { mark: r = !0 }) {
	let i = f4(t, e), a = r ? m4(t, p4(i), new Set(i)) : [], o = [], s = [];
	if (n) {
		let e = f4(t, Array.from(t.querySelectorAll("[aria-live]"))), n = i.concat(e);
		m4(t, p4(n), new Set(n)).forEach((e) => {
			let t = e.getAttribute("aria-hidden"), n = t !== null && t !== "false", r = (s4.get(e) || 0) + 1;
			s4.set(e, r), o.push(e), r === 1 && n && c4.add(e), n || e.setAttribute("aria-hidden", "true");
		});
	}
	return r && a.forEach((e) => {
		let t = (l4.get(e) || 0) + 1;
		l4.set(e, t), s.push(e), t === 1 && e.setAttribute(o4, "");
	}), u4 += 1, () => {
		o.forEach((e) => {
			let t = (s4.get(e) || 0) - 1;
			s4.set(e, t), t || (c4.has(e) || e.removeAttribute("aria-hidden"), c4.delete(e));
		}), r && s.forEach((e) => {
			let t = (l4.get(e) || 0) - 1;
			l4.set(e, t), t || e.removeAttribute(o4);
		}), --u4 || (s4 = new WeakMap(), c4 = new WeakSet(), l4 = new WeakMap());
	};
}
function g4(e, t = {}) {
	let { ariaHidden: n = !1, mark: r = !0 } = t;
	return h4(e, gl(e[0]).body, n, { mark: r });
}
// node_modules/@base-ui/react/internals/constants.mjs
var _4 = { style: { transition: "none" } }, v4 = "data-base-ui-click-trigger", y4 = { fallbackAxisSide: "none" }, b4 = { fallbackAxisSide: "end" }, x4 = {
	clipPath: "inset(50%)",
	position: "fixed",
	top: 0,
	left: 0
}, S4 = v.createContext(null), C4 = () => v.useContext(S4), w4 = r4("portal");
function T4(e = {}) {
	let { ref: t, container: n, componentProps: r = tu, elementProps: i } = e, a = r_(), o = C4()?.portalNode, [s, c] = v.useState(null), [l, u] = v.useState(null), d = K((e) => {
		e !== null && u(e);
	}), f = v.useRef(null);
	q(() => {
		if (n === null) {
			f.current && (f.current = null, u(null), c(null));
			return;
		}
		let e = (n && (Cs(n) ? n : n.current)) ?? o ?? document.body;
		e == null ? f.current && (f.current = null, u(null), c(null)) : f.current !== e && (f.current = e, u(null), c(e));
	}, [n, o]);
	let p = ru("div", r, {
		ref: [t, d],
		props: [{
			id: a,
			[w4]: ""
		}, i]
	}), m = s && p ? py.createPortal(p, s) : null;
	return {
		node: l,
		nodeId: v.isValidElement(p) ? p.props.id : void 0,
		subtree: m
	};
}
var E4 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, children: a, container: o, portalOwnerRole: s, ...c } = e, { node: l, nodeId: u, subtree: d } = T4({
		container: o,
		ref: t,
		componentProps: e,
		elementProps: c
	}), f = v.useRef(null), p = v.useRef(null), m = v.useRef(null), h = v.useRef(null), [g, _] = v.useState(null), y = v.useRef(!1), b = g?.modal, x = g?.open, S = !!g && !g.modal && g.open && !!l;
	v.useEffect(() => {
		if (!l || b) return;
		function e(e) {
			l && e.relatedTarget && ty(e) && (e.type === "focusin" ? y.current &&= (ny(l), !1) : (function(e) {
				Cv(e).forEach((e) => {
					e.dataset.tabindex = e.getAttribute("tabindex") || "", e.setAttribute("tabindex", "-1");
				});
			}(l), y.current = !0));
		}
		return C2(S2(l, "focusin", e, !0), S2(l, "focusout", e, !0));
	}, [l, b]), q(() => {
		l && x === !0 && y.current && (ny(l), y.current = !1);
	}, [x, l]);
	let w = v.useMemo(() => ({
		beforeOutsideRef: f,
		afterOutsideRef: p,
		beforeInsideRef: m,
		afterInsideRef: h,
		portalNode: l,
		setFocusManagerState: _
	}), [l]);
	return C.jsxs(v.Fragment, { children: [d, C.jsxs(S4.Provider, {
		value: w,
		children: [
			S && l && C.jsx(n4, {
				"data-type": "outside",
				ref: f,
				onFocus: (e) => {
					ty(e, l) ? m.current?.focus() : Ev(g ? g.domReference : null)?.focus();
				}
			}),
			S && l && C.jsx("span", {
				role: s,
				"aria-owns": u,
				style: x4
			}),
			l && py.createPortal(a, l),
			S && l && C.jsx(n4, {
				"data-type": "outside",
				ref: p,
				onFocus: (e) => {
					ty(e, l) ? h.current?.focus() : (Tv(g ? g.domReference : null)?.focus(), g?.closeOnFocusOut && g?.onOpenChange(!1, $("focus-out", e.nativeEvent)));
				}
			})
		]
	})] });
});
// node_modules/@base-ui/react/floating-ui-react/utils/createEventEmitter.mjs
function e3() {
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
var t3 = class {
	nodesRef = { current: [] };
	events = e3();
	addNode(e) {
		this.nodesRef.current.push(e);
	}
	removeNode(e) {
		let t = this.nodesRef.current.findIndex((t) => t === e);
		t !== -1 && this.nodesRef.current.splice(t, 1);
	}
}, n3 = v.createContext(null), r3 = v.createContext(null), i3 = () => v.useContext(n3)?.id || null, a3 = (e) => {
	let t = v.useContext(r3);
	return e ?? t;
};
function o3(e) {
	let t = r_(), n = a3(e), r = i3();
	return q(() => {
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
function s3(e) {
	let { children: t, id: n } = e, r = i3();
	return C.jsx(n3.Provider, {
		value: v.useMemo(() => ({
			id: n,
			parentId: r
		}), [n, r]),
		children: t
	});
}
function c3(e) {
	let { children: t, externalTree: n } = e, r = yc(() => n ?? new t3()).current;
	return C.jsx(r3.Provider, {
		value: r,
		children: t
	});
}
// node_modules/@base-ui/react/floating-ui-react/components/FloatingFocusManager.mjs
function l3(e, t) {
	let n = xs(T_(e));
	return e instanceof n.KeyboardEvent ? "keyboard" : e instanceof n.FocusEvent ? t || "keyboard" : "pointerType" in e ? e.pointerType || (t0(e) ? "keyboard" : t || "mouse") : "touches" in e ? "touch" : e instanceof n.MouseEvent ? t || (e.detail === 0 ? "keyboard" : "mouse") : "";
}
var u3 = 20, d3 = [];
function f3() {
	d3 = d3.filter((e) => e.deref()?.isConnected);
}
function p3(e) {
	f3(), e && bs(e) !== "body" && (d3.push(new WeakRef(e)), d3.length > u3 && (d3 = d3.slice(-20)));
}
function m3() {
	return f3(), d3[d3.length - 1]?.deref();
}
function h3(e) {
	if (e.hasAttribute("tabindex") && !e.hasAttribute("data-tabindex") || !e.getAttribute("role")?.includes("dialog")) return;
	let t = Sv(e).filter((e) => {
		let t = e.getAttribute("data-tabindex") || "";
		return xv(e) || e.hasAttribute("data-tabindex") && !t.startsWith("-");
	}), n = e.getAttribute("tabindex");
	t.length === 0 ? n !== "0" && (e.setAttribute("tabindex", "0"), e.setAttribute("data-tabindex", "0")) : (n !== "-1" || e.hasAttribute("data-tabindex") && e.getAttribute("data-tabindex") !== "-1") && (e.setAttribute("tabindex", "-1"), e.setAttribute("data-tabindex", "-1"));
}
function g3(e) {
	let { context: t, children: n, disabled: r = !1, initialFocus: i = !0, returnFocus: a = !0, explicitReturnFocus: o, restoreFocus: s = !1, modal: c = !0, closeOnFocusOut: l = !0, openInteractionType: u = "", nextFocusableElement: d, previousFocusableElement: f, beforeContentFocusGuardRef: p, externalTree: m, getInsideElements: h } = e, g = t.useState("open"), _ = t.useState("domReferenceElement"), y = t.useState("floatingElement"), { events: b, dataRef: x } = t.context, S = K(() => x.current.floatingContext?.nodeId), w = i === !1, T = S1(_) && w, E = w2(i), D = w2(a), O = w2(o), k = w2(u), A = w2(g), j = a3(m), M = C4(), N = v.useRef(!1), P = v.useRef(!1), F = v.useRef(!1), I = v.useRef(null), L = v.useRef(""), R = v.useRef(""), z = v.useRef(null), ee = v.useRef(null), te = bl(z, p, M?.beforeInsideRef), B = bl(ee, M?.afterInsideRef), ne = oy(), re = oy(), ie = uy(), ae = M != null, oe = w1(y), se = K((e = oe) => e ? Cv(e) : []), ce = K(() => h?.().filter((e) => e != null) ?? []);
	v.useEffect(() => r || !c ? void 0 : S2(gl(oe), "keydown", function(e) {
		e.key === "Tab" && Q(oe, C_(gl(oe))) && se().length === 0 && !T && e0(e);
	}), [
		r,
		oe,
		c,
		T,
		se
	]), v.useEffect(() => {
		if (r || !g) return;
		let e = gl(oe);
		function t() {
			F.current = !1;
		}
		return C2(S2(e, "pointerdown", function(e) {
			let t = T_(e), n = ce(), r = Q(y, t) || Q(_, t) || Q(M?.portalNode, t) || n.some((e) => e === t || Q(e, t));
			F.current = !r, R.current = e.pointerType || "keyboard", w_(t, "[data-base-ui-click-trigger]") && (P.current = !0, re.start(0, () => {
				P.current = !1;
			}));
		}, !0), S2(e, "pointerup", t, !0), S2(e, "pointercancel", t, !0), S2(e, "keydown", function() {
			R.current = "keyboard";
		}, !0), t);
	}, [
		r,
		y,
		_,
		oe,
		g,
		M,
		re,
		ce
	]), v.useEffect(() => {
		if (r || !l) return;
		let e = gl(oe);
		function n(n) {
			let r = n.relatedTarget, i = n.currentTarget, a = T_(n);
			c && r == null && a != null && Q(y, a) && p3(a), queueMicrotask(() => {
				let o = S(), l = t.context.triggerElements, u = ce(), p = r?.hasAttribute(r4("focus-guard")) && [
					z.current,
					ee.current,
					M?.beforeInsideRef.current,
					M?.afterInsideRef.current,
					M?.beforeOutsideRef.current,
					M?.afterOutsideRef.current,
					dy(f),
					dy(d)
				].includes(r), m = !(Q(_, r) || Q(y, r) || Q(r, y) || Q(M?.portalNode, r) || u.some((e) => e === r || Q(e, r)) || l.hasMatchingElement((e) => Q(e, r)) || p || j && (T1(j.nodesRef.current, o).find((e) => Q(e.context?.elements.floating, r) || Q(e.context?.elements.domReference, r)) || E1(j.nodesRef.current, o).find((e) => [e.context?.elements.floating, w1(e.context?.elements.floating)].includes(r) || e.context?.elements.domReference === r)));
				if (i === _ && oe && h3(oe), s && i !== _ && !sv(a) && C_(e) === e.body) {
					if (Ts(oe) && (oe.focus(), s === "popup")) {
						ie.request(() => {
							oe.focus();
						});
						return;
					}
					let e = se(), t = I.current, n = (t && e.includes(t) ? t : null) || e[e.length - 1] || oe;
					Ts(n) && n.focus();
				}
				x.current.insideReactTree ? x.current.insideReactTree = !1 : (T || !c) && r && m && !P.current && (T || r !== m3()) && (N.current = !0, t.setOpen(!1, $(n2, n)));
			});
		}
		let i = Ts(_) ? _ : null;
		if (y || i) return C2(i && S2(i, "focusout", n), i && S2(i, "pointerdown", function() {
			P.current = !0, re.start(0, () => {
				P.current = !1;
			});
		}), y && S2(y, "focusin", function(e) {
			let t = T_(e);
			xv(t) && (I.current = t);
		}), y && S2(y, "focusout", n), y && M && S2(y, "focusout", function() {
			F.current || (x.current.insideReactTree = !0, ne.start(0, () => {
				x.current.insideReactTree = !1;
			}));
		}, !0));
	}, [
		r,
		_,
		y,
		oe,
		c,
		j,
		M,
		t,
		l,
		s,
		se,
		T,
		S,
		x,
		ne,
		re,
		ie,
		d,
		f,
		ce
	]), v.useEffect(() => {
		if (r || !y || !g) return;
		let e = Array.from(M?.portalNode?.querySelectorAll(`[${r4("portal")}]`) || []), t = (j ? E1(j.nodesRef.current, S()) : []).find((e) => S1(e.context?.elements.domReference || null))?.context?.elements.domReference, n = g4([
			y,
			...e,
			z.current,
			ee.current,
			M?.beforeOutsideRef.current,
			M?.afterOutsideRef.current,
			...ce(),
			t,
			dy(f),
			dy(d),
			T ? _ : null
		].filter((e) => e != null), {
			ariaHidden: c || T,
			mark: !1
		}), i = g4([y, ...e].filter((e) => e != null));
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
		S,
		d,
		f,
		ce
	]), q(() => {
		if (!g || r || !Ts(oe)) return;
		L.current = "", R.current = "";
		let e = gl(oe), t = C_(e);
		queueMicrotask(() => {
			let n = E.current, r = typeof n == "function" ? n(k.current || "") : n;
			if (r === void 0 || r === !1 || Q(oe, t)) return;
			let i = null, a = () => (i ??= se(oe))[0] || oe, o;
			o = r === !0 || r === null ? a() : dy(r), o ||= a();
			let s = Q(oe, C_(e)), c = x.current.openEvent, l = c?.type === "mousedown" && t0(c);
			a4(o, {
				sync: l,
				preventScroll: o === oe,
				shouldFocus() {
					if (!A.current) return !1;
					if (s) return !0;
					let t = C_(e);
					return !(t !== o && Q(oe, t));
				}
			});
		});
	}, [
		r,
		g,
		oe,
		se,
		E,
		k,
		A,
		x
	]);
	let V = v.useRef(null);
	q(() => {
		if (r || !oe) {
			V.current = null;
			return;
		}
		V.current &&= (V.current.cancelled = !0, null);
		let e = gl(oe), t = C_(e), n = k.current == null;
		p3(t);
		function i(e) {
			if (e.open || (L.current = l3(e.nativeEvent, R.current)), (e.reason === "focus-out" && e.triggerElement?.hasAttribute(r4("focus-guard")) || e.reason === "trigger-hover" && e.nativeEvent.type === "mouseleave") && (N.current = !0), e.reason === "outside-press") {
				if (e.nested) N.current = !1;
				else if (t0(e.nativeEvent) || n0(e.nativeEvent)) N.current = !1;
				else {
					let e = !1;
					gl(oe).createElement("div").focus({ get preventScroll() {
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
			let a = _?.isConnected ? _ : null, o = t?.isConnected && bs(t) !== "body" ? t : null, s = n ? o || a : a || o;
			return s ||= m3() || null, typeof i == "boolean" ? s : dy(i) || s || null;
		}
		return () => {
			b.off("openchange", i);
			let t = C_(e), n = ce(), r = Q(y, t) || n.some((e) => e === t || Q(e, t)) || j && T1(j.nodesRef.current, S(), !1).some((e) => Q(e.context?.elements.floating, t)), o = D.current, s = L.current, c = a(s), l = { cancelled: !1 };
			V.current = l, queueMicrotask(() => {
				var n;
				V.current === l && (V.current = null);
				let i = (n = c) ? xv(n) ? n : Cv(n)[0] || n : null, a = O.current ?? typeof o != "boolean";
				if (!l.cancelled && o && !N.current && Ts(i) && (a || i === t || t === e.body || r)) {
					let e = { preventScroll: !0 };
					s === "keyboard" && (e.focusVisible = !0), i.focus(e);
				}
				N.current = !1;
			});
		};
	}, [
		r,
		y,
		oe,
		D,
		O,
		k,
		b,
		j,
		_,
		S,
		ce
	]), q(() => {
		if (!b_ || g || !y) return;
		let e = C_(gl(y));
		Ts(e) && x1(e) && Q(y, e) && e.blur();
	}, [g, y]), q(() => {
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
	]), q(() => {
		if (!r && oe) return h3(oe), () => {
			queueMicrotask(f3);
		};
	}, [r, oe]);
	let le = !r && (!c || !T) && (ae || c);
	return C.jsxs(v.Fragment, { children: [
		le && C.jsx(n4, {
			"data-type": "inside",
			ref: te,
			onFocus: (e) => {
				if (c) {
					let e = se();
					a4(e[e.length - 1]);
				} else M?.portalNode && (N.current = !1, ty(e, M.portalNode) ? Tv(_)?.focus() : dy(f ?? M.beforeOutsideRef)?.focus());
			}
		}),
		n,
		le && C.jsx(n4, {
			"data-type": "inside",
			ref: B,
			onFocus: (e) => {
				c ? a4(se()[0]) : M?.portalNode && (l && (N.current = !0), ty(e, M.portalNode) ? Ev(_)?.focus() : dy(d ?? M.afterOutsideRef)?.focus());
			}
		})
	] });
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useClick.mjs
function _3(e, t = {}) {
	let { enabled: n = !0, event: r = "click", toggle: i = !0, ignoreMouse: a = !1, stickIfOpen: o = !0, touchOpenDelay: s = 0, reason: c = Cy } = t, l = e.context.dataRef, u = v.useRef(void 0), d = uy(), f = oy(), p = v.useMemo(() => {
		function t(t, n, r, i) {
			let a = $(c, n, r);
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
				u.current = r0(e.pointerType, !0) && n0(e.nativeEvent) ? "virtual" : e.pointerType;
			},
			onMouseDown(i) {
				let o = u.current, s = i.nativeEvent, c = e.select("open");
				if (i.button !== 0 || r === "click" || r0(o, !0) && a) return;
				let l = n(c, i.currentTarget, (e) => e === "click" || e === "mousedown"), f = T_(s), p = x1(f);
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
				r === "mousedown" && o ? u.current = void 0 : r0(o, !0) && a || t(n(e.select("open"), i.currentTarget, (e) => e === "click" || e === "mousedown" || e === "keydown" || e === "keyup"), i.nativeEvent, i.currentTarget, o);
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
	return v.useMemo(() => n ? { reference: p } : tu, [n, p]);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useClientPoint.mjs
function v3(e, t) {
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
function y3(e) {
	return e != null && e.clientX != null;
}
function b3(e, t = {}) {
	let { enabled: n = !0, axis: r = "both" } = t, i = e.useState("open"), a = e.useState("floatingElement"), o = e.useState("domReferenceElement"), s = e.context.dataRef, c = v.useRef(!1), l = v.useRef(null), [u, d] = v.useState(), [f, p] = v.useState([]), m = K((t) => {
		e.set("positionReference", t);
	}), h = K((t, n, i) => {
		c.current || (!s.current.openEvent || y3(s.current.openEvent)) && e.set("positionReference", v3(i ?? o, {
			x: t,
			y: n,
			axis: r,
			dataRef: s,
			pointerType: u
		}));
	}), g = K((e) => {
		i ? l.current || (h(e.clientX, e.clientY, e.currentTarget), p([])) : h(e.clientX, e.clientY, e.currentTarget);
	}), _ = r0(u) ? a : i;
	v.useEffect(() => {
		if (!n) {
			m(o);
			return;
		}
		if (!_) return;
		function e() {
			l.current?.(), l.current = null;
		}
		let t = xs(a);
		return !s.current.openEvent || y3(s.current.openEvent) ? l.current = S2(t, "mousemove", function(t) {
			let n = T_(t);
			Q(a, n) ? e() : h(t.clientX, t.clientY);
		}) : m(o), e;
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
function x3() {
	return !1;
}
function S3(e, t = {}) {
	var n;
	let { enabled: r = !0, escapeKey: i = !0, outsidePress: a = !0, outsidePressEvent: o = "sloppy", referencePress: s = x3, bubbles: c, externalTree: l } = t, u = e.useState("open"), d = e.useState("floatingElement"), { dataRef: f, events: p } = e.context, m = a3(l), h = K(typeof a == "function" ? a : () => !1), g = typeof a == "function" ? h : a, _ = g !== !1, y = K(() => o), { escapeKey: b, outsidePress: x } = (n = c, {
		escapeKey: typeof n == "boolean" ? n : n?.escapeKey ?? !1,
		outsidePress: typeof n == "boolean" ? n : n?.outsidePress ?? !0
	}), S = v.useRef(!1), C = v.useRef(!1), w = v.useRef(!1), T = v.useRef(!1), E = v.useRef(!1), D = v.useRef(""), O = v.useRef(null), k = oy(), A = oy(), j = oy(), M = K(() => {
		A.clear(), f.current.insideReactTree = !1;
	}), N = K((e) => {
		let t = f.current.floatingContext?.nodeId;
		return (m ? T1(m.nodesRef.current, t) : []).some((t) => t.context?.open && !t.context.dataRef.current[e]);
	}), P = K((t) => b1(t, e.select("floatingElement")) || b1(t, e.select("domReferenceElement"))), F = K((t) => {
		s() && e.setOpen(!1, $(Cy, t.nativeEvent));
	}), I = K((t) => {
		if (!u || !r || !i || t.key !== "Escape") return;
		let n = function(e) {
			return "nativeEvent" in e;
		}(t) ? t.nativeEvent : t;
		if (E.current || n.isComposing || !b && N("__escapeKeyBubbles")) return;
		let a = $(r2, n);
		e.setOpen(!1, a), a.isCanceled || t.preventDefault(), !b && !a.isPropagationAllowed && t.stopPropagation();
	}), L = K(() => {
		f.current.insideReactTree = !0, A.start(0, M);
	}), R = K((t) => {
		if (!u || !r || t.button !== 0) return;
		let n = T_(t.nativeEvent);
		Q(e.select("floatingElement"), n) && (S.current || (S.current = !0, C.current = !1));
	}), z = K((e) => {
		u && r && (e.defaultPrevented || e.nativeEvent.defaultPrevented) && S.current && (C.current = !0);
	});
	v.useEffect(() => {
		function e(e) {
			e.open || (T.current = !1);
		}
		return p.on("openchange", e), () => {
			p.off("openchange", e);
		};
	}, [p]), v.useEffect(() => M, [M]), v.useEffect(() => {
		if (!u || !r) return u || (T.current = !1, E.current = !1, D.current = "", O.current = null), M;
		f.current.__escapeKeyBubbles = b, f.current.__outsidePressBubbles = x;
		let t = new ay(), n = gl(d);
		function a() {
			w.current = !0, t.start(0, () => {
				w.current = !1;
			});
		}
		function o() {
			S.current = !1, C.current = !1;
		}
		function s() {
			let e = D.current, t = e === "pen" || !e ? "mouse" : e, n = y(), r = typeof n == "function" ? n() : n;
			return typeof r == "string" ? r : r[t];
		}
		function c(e) {
			let t = f.current.floatingContext?.nodeId, n = m && T1(m.nodesRef.current, t).some((t) => b1(e, t.context?.elements.floating));
			return P(e) || n;
		}
		function l(n) {
			if (function(e) {
				let t = s();
				return t === "intentional" && e.type !== "click" || t === "sloppy" && e.type === "click";
			}(n)) {
				n.type !== "click" && !P(n) && (t.clear(), w.current = !1), M();
				return;
			}
			if (f.current.insideReactTree) {
				M();
				return;
			}
			let r = T_(n), i = `[${r4("inert")}]`, a = ws(r) ? r.getRootNode() : null, o = Array.from((Es(a) ? a : gl(e.select("floatingElement"))).querySelectorAll(i)), l = e.context.triggerElements;
			if (r && (l.hasElement(r) || l.hasMatchingElement((e) => Q(e, r)))) return;
			let u = ws(r) ? r : null;
			for (; u && !uc(u);) {
				let e = pc(u);
				if (uc(e) || !ws(e)) break;
				u = e;
			}
			if (!(o.length && ws(r) && !r.matches("html,body") && !Q(r, e.select("floatingElement")) && o.every((e) => !Q(u, e)))) {
				if (Ts(r) && !("touches" in n)) {
					let e = uc(r), t = dc(r), i = /auto|scroll/, a = e || i.test(t.overflowX), o = e || i.test(t.overflowY), s = a && r.clientWidth > 0 && r.scrollWidth > r.clientWidth, c = o && r.clientHeight > 0 && r.scrollHeight > r.clientHeight, l = t.direction === "rtl", u = c && (l ? n.offsetX <= r.offsetWidth - r.clientWidth : n.offsetX > r.clientWidth), d = s && n.offsetY > r.clientHeight;
					if (u || d) return;
				}
				if (!c(n)) {
					if (s() === "intentional") {
						if (n.detail !== 0 && !t0(n) && !T.current) return;
						if (w.current) {
							t.clear(), w.current = !1;
							return;
						}
					}
					typeof g == "function" && !g(n) || N("__outsidePressBubbles") || (e.setOpen(!1, $(Ey, n)), M());
				}
			}
		}
		function p(t) {
			if (s() !== "sloppy" || !e.select("open") || !r || P(t)) return;
			let n = t.touches[0];
			n && (O.current = {
				startTime: Date.now(),
				startX: n.clientX,
				startY: n.clientY,
				dismissOnTouchEnd: !1,
				dismissOnMouseDown: !0
			}, k.start(1e3, () => {
				O.current && (O.current.dismissOnTouchEnd = !1, O.current.dismissOnMouseDown = !1);
			}));
		}
		function h(e, t) {
			let n = T_(e);
			if (!n) return;
			let r = S2(n, e.type, () => {
				t(e), r();
			});
		}
		function v(t) {
			k.clear(), t.type === "pointerdown" && (t.button === 0 && (T.current = !0), D.current = t.pointerType), (t.type !== "mousedown" || !O.current || O.current.dismissOnMouseDown) && h(t, (t) => {
				t.type === "pointerdown" ? function(t) {
					s() === "sloppy" && t.pointerType !== "touch" && e.select("open") && r && !P(t) && l(t);
				}(t) : l(t);
			});
		}
		function A(e) {
			if (e.type === "pointercancel" && (T.current = !1), !S.current) return;
			let n = C.current;
			o(), s() === "intentional" && (e.type === "pointercancel" ? n && a() : c(e) || (n ? a() : (typeof g != "function" || g(e)) && (t.clear(), w.current = !0, M())));
		}
		function F(e) {
			if (s() !== "sloppy" || !O.current || P(e)) return;
			let t = e.touches[0];
			if (!t) return;
			let n = Math.abs(t.clientX - O.current.startX), r = Math.abs(t.clientY - O.current.startY), i = Math.sqrt(n * n + r * r);
			i > 5 && (O.current.dismissOnTouchEnd = !0), i > 10 && (l(e), k.clear(), O.current = null);
		}
		function L(e) {
			s() === "sloppy" && O.current && !P(e) && (O.current.dismissOnTouchEnd && l(e), k.clear(), O.current = null);
		}
		let R = C2(i && C2(S2(n, "keydown", I), S2(n, "compositionstart", function() {
			j.clear(), E.current = !0;
		}), S2(n, "compositionend", function() {
			E.current = !0, j.start(b_ ? 5 : 0, () => {
				E.current = !1;
			});
		})), _ && C2(S2(n, "click", v, !0), S2(n, "pointerdown", v, !0), S2(n, "pointerup", A, !0), S2(n, "pointercancel", A, !0), S2(n, "mousedown", v, !0), S2(n, "mouseup", A, !0), S2(n, "touchstart", function(e) {
			D.current = "touch", h(e, p);
		}, {
			capture: !0,
			passive: !0
		}), S2(n, "touchmove", function(e) {
			h(e, F);
		}, {
			capture: !0,
			passive: !0
		}), S2(n, "touchend", function(e) {
			h(e, L);
		}, {
			capture: !0,
			passive: !0
		})));
		return () => {
			R(), t.clear(), o(), w.current = !1;
		};
	}, [
		f,
		d,
		i,
		_,
		g,
		u,
		r,
		b,
		x,
		I,
		M,
		y,
		N,
		P,
		m,
		e,
		k,
		j
	]);
	let ee = v.useMemo(() => ({
		onKeyDown: I,
		onPointerDown: F,
		onClick: F
	}), [I, F]), te = v.useMemo(() => ({
		onKeyDown: I,
		onPointerDown: z,
		onMouseDown: z,
		onClickCapture: L,
		onMouseDownCapture(e) {
			L(), R(e);
		},
		onPointerDownCapture(e) {
			L(), R(e);
		},
		onMouseUpCapture: L,
		onTouchEndCapture: L,
		onTouchMoveCapture: L
	}), [
		I,
		L,
		R,
		z
	]);
	return v.useMemo(() => r ? {
		reference: ee,
		floating: te,
		trigger: ee
	} : {}, [
		r,
		ee,
		te
	]);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useSyncedFloatingRootContext.mjs
function C3(e) {
	let { popupStore: t, treatPopupAsFloatingElement: n = !1, floatingRootContext: r, floatingId: i, nested: a, onOpenChange: o } = e, s = t.useState("open"), c = t.useState("activeTriggerElement"), l = t.useState(n ? "popupElement" : "positionerElement"), u = o;
	return t.useSyncedValue("floatingId", i), q(() => {
		let e = {
			open: s,
			floatingId: i,
			referenceElement: c,
			floatingElement: l
		};
		ws(c) && (e.domReferenceElement = c), r.state.positionReference === r.state.referenceElement && (e.positionReference = c), r.update(e);
	}, [
		s,
		i,
		c,
		l,
		r
	]), r.context.onOpenChange = u, r.context.nested = a, r;
}
// node_modules/@base-ui/react/internals/useUnmountAfterClose.mjs
function w3(e) {
	let { open: t, ref: n, preventUnmountOnClose: r, setPreventUnmountOnClose: i, onUnmount: a, animateInitialOpen: o } = e, s = K(i), { mounted: c, setMounted: l, transitionStatus: u } = vy(t, !1, !1, o), d = !t && r;
	q(() => {
		t && s(!1);
	}, [t, s]);
	let f = v.useRef(c), p = v.useRef(!1), m = Eg(), h = () => {
		f.current = !1, l(!1), a();
	};
	q(() => {
		f.current = c, p.current && (p.current = !1, !t && c && h());
	});
	let g = K(() => {
		f.current && (t ? (p.current = !0, m()) : h());
	});
	return _y({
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
var T3 = {
	tabIndex: -1,
	"data-base-ui-focusable": ""
};
function E3(e) {
	return (t) => t !== "touch" || e.current;
}
function e6(e, t = !1) {
	let n = r_(), r = i3() != null, i = yc(() => e(n, r)).current;
	return C3({
		popupStore: i,
		treatPopupAsFloatingElement: t,
		floatingRootContext: i.state.floatingRootContext,
		floatingId: n,
		nested: r,
		onOpenChange: i.setOpen
	}), i;
}
function t6({ handle: e, store: t }) {
	return q(() => e.attachStore(t), [e, t]), null;
}
function n6(e) {
	let t = e.context.triggerElements.size;
	e.select("open") && e.state.triggerCount !== t && e.set("triggerCount", t);
}
function r6(e, t) {
	let n = v.useRef(null);
	return K((r) => {
		let i = n.current;
		if (i !== null) {
			if (i.element === r && i.store === t && i.id === e) return;
			n.current = null;
			let a = i.store;
			a.context.triggerElements.getById(i.id) === i.element && (a.context.triggerElements.delete(i.id), n6(a));
		}
		r !== null && e !== void 0 && (n.current = {
			store: t,
			id: e,
			element: r
		}, t.context.triggerElements.add(e, r), n6(t));
	});
}
function i6(e, t, n, r = !1) {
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
function a6(e) {
	let t = !1;
	return e.preventUnmountOnClose = () => {
		t = !0;
	}, () => t;
}
function o6(e, t, n, r = {}) {
	let i = n.reason, a = i === wy, o = t && i === "trigger-focus", s = !t && (i === "trigger-press" || i === "escape-key"), c = a6(n);
	if (e.context.onOpenChange?.(t, n), n.isCanceled) return;
	r.onBeforeDispatch?.(), e.state.floatingRootContext.dispatchOpenChange(t, n);
	let l = () => {
		let i = i6(e.state, t, n.trigger, c()), l = {
			...r.extraState,
			...i
		};
		o ? l.instantType = "focus" : s ? l.instantType = "dismiss" : a && (l.instantType = void 0), e.update(l);
	};
	a ? py.flushSync(l) : l();
}
function s6(e, t, n, r) {
	let i = n.useState("isMountedByTrigger", e), a = r6(e, n), o = K((t) => {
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
	}), s = K((e) => {
		a(e), e && o(e);
	});
	return q(() => (s(t.current), () => s(null)), [
		s,
		t,
		n,
		e
	]), q(() => {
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
function c6(e, t = {}) {
	let { closeOnActiveTriggerUnmount: n = !1 } = t, r = v.useRef(null), i = e.useState("open");
	q(() => {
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
				let t = $(Sy);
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
function l6(e, t, n, r) {
	let { mounted: i, transitionStatus: a, forceUnmount: o } = w3({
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
	return yc(() => (t.set("mounted", i), null)), t.useSyncedValues({
		mounted: i,
		transitionStatus: a
	}), {
		forceUnmount: o,
		transitionStatus: a
	};
}
function u6(e, t) {
	e.useSyncedValues(t), q(() => () => {
		e.update({
			activeTriggerProps: tu,
			inactiveTriggerProps: tu,
			popupProps: tu
		});
	}, [e]);
}
function d6(e, t) {
	q(() => {
		!t && e.state.openMethod !== null && e.set("openMethod", null);
	}, [t, e]), q(() => () => {
		e.state.openMethod !== null && e.set("openMethod", null);
	}, [e]);
}
// node_modules/@base-ui/react/utils/popups/popupTriggerMap.mjs
var f6 = class {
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
}, p6 = o(((e) => {
	var t = d(), n = typeof Object.is == "function" ? Object.is : function(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}, r = t.useState, i = t.useEffect, a = t.useLayoutEffect, o = t.useDebugValue;
	function s(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var r = t();
			return !n(e, r);
		} catch {
			return !0;
		}
	}
	var c = typeof window > "u" || window.document === void 0 || window.document.createElement === void 0 ? function(e, t) {
		return t();
	} : function(e, t) {
		var n = t(), c = r({ inst: {
			value: n,
			getSnapshot: t
		} }), l = c[0].inst, u = c[1];
		return a(function() {
			l.value = n, l.getSnapshot = t, s(l) && u({ inst: l });
		}, [
			e,
			n,
			t
		]), i(function() {
			return s(l) && u({ inst: l }), e(function() {
				s(l) && u({ inst: l });
			});
		}, [e]), o(n), n;
	};
	e.useSyncExternalStore = t.useSyncExternalStore === void 0 ? c : t.useSyncExternalStore;
})), m6 = o(((e, t) => {
	t.exports = p6();
})), h6 = o(((e) => {
	var t = d(), n = m6(), r = typeof Object.is == "function" ? Object.is : function(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}, i = n.useSyncExternalStore, a = t.useRef, o = t.useEffect, s = t.useMemo, c = t.useDebugValue;
	e.useSyncExternalStoreWithSelector = function(e, t, n, l, u) {
		var d = a(null);
		if (d.current === null) {
			var f = {
				hasValue: !1,
				value: null
			};
			d.current = f;
		} else f = d.current;
		d = s(function() {
			function e(e) {
				if (!i) {
					if (i = !0, a = e, e = l(e), u !== void 0 && f.hasValue) {
						var t = f.value;
						if (u(t, e)) return o = t;
					}
					return o = e;
				}
				if (t = o, r(a, e)) return t;
				var n = l(e);
				return u !== void 0 && u(t, n) ? (a = e, t) : (a = e, o = n);
			}
			var i = !1, a, o, s = n === void 0 ? null : n;
			return [function() {
				return e(t());
			}, s === null ? void 0 : function() {
				return e(s());
			}];
		}, [
			t,
			n,
			l,
			u
		]);
		var p = i(e, d[0], d[1]);
		return o(function() {
			f.hasValue = !0, f.value = p;
		}, [p]), c(p), p;
	};
})), g6 = o(((e, t) => {
	t.exports = h6();
})), _6 = [], v6 = void 0;
function y6(e) {
	let t = (t, n) => {
		let r = yc(x6).current, i;
		try {
			v6 = r;
			for (let e of _6) e.before(r);
			i = e(t, n);
			for (let e of _6) e.after(r);
			r.didInitialize = !0;
		} finally {
			v6 = void 0;
		}
		return i;
	};
	return t.displayName = e.displayName || e.name, t;
}
function b6(e) {
	return v.forwardRef(y6(e));
}
function x6() {
	return { didInitialize: !1 };
}
// node_modules/@base-ui/utils/store/useStore.mjs
var S6 = m6(), C6 = g6(), w6 = wl(19) ? function(e, t, n, r, i) {
	let a = v6;
	if (!a) return function(e, t, n, r, i) {
		let a = v.useCallback(() => t(e.getSnapshot(), n, r, i), [
			e,
			t,
			n,
			r,
			i
		]);
		return (0, S6.useSyncExternalStore)(e.subscribe, a, a);
	}(e, t, n, r, i);
	let o = a.syncIndex, s;
	return a.syncIndex += 1, a.didInitialize ? (s = a.syncHooks[o]).store === e && s.selector === t && Object.is(s.a1, n) && Object.is(s.a2, r) && Object.is(s.a3, i) || (s.store !== e && (a.didChangeStore = !0), s.store = e, s.selector = t, s.a1 = n, s.a2 = r, s.a3 = i, s.value = t(e.getSnapshot(), n, r, i)) : (s = {
		store: e,
		selector: t,
		a1: n,
		a2: r,
		a3: i,
		value: t(e.getSnapshot(), n, r, i)
	}, a.syncHooks.push(s)), s.value;
} : function(e, t, n, r, i) {
	return C6.useSyncExternalStoreWithSelector(e.subscribe, e.getSnapshot, e.getSnapshot, (e) => t(e, n, r, i));
};
function T6(e, t, n, r, i) {
	return w6(e, t, n, r, i);
}
_6.push({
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
		}), (0, S6.useSyncExternalStore)(e.subscribe, e.getSnapshot, e.getSnapshot));
	}
});
// node_modules/@base-ui/utils/store/Store.mjs
var E6 = class {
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
		return T6(this, e, t, n, r);
	}
}, eb = class extends E6 {
	constructor(e, t = {}, n) {
		super(e), this.context = t, this.selectors = n;
	}
	useSyncedValue(e, t) {
		v.useDebugValue(e);
		let n = this;
		q(() => {
			n.state[e] !== t && n.set(e, t);
		}, [
			n,
			e,
			t
		]);
	}
	useSyncedValueWithCleanup(e, t) {
		let n = this;
		q(() => (n.state[e] !== t && n.set(e, t), () => {
			n.set(e, void 0);
		}), [
			n,
			e,
			t
		]);
	}
	useSyncedValues(e) {
		let t = this;
		q(() => {
			t.update(e);
		}, [t, ...Object.values(e)]);
	}
	useControlledProp(e, t) {
		v.useDebugValue(e);
		let n = this, r = t !== void 0;
		q(() => {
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
		return v.useDebugValue(e), T6(this, this.selectors[e], t, n, r);
	}
	useContextCallback(e, t) {
		v.useDebugValue(e);
		let n = K(t ?? El);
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
}, tb = {
	open: (e) => e.open,
	transitionStatus: (e) => e.transitionStatus,
	domReferenceElement: (e) => e.domReferenceElement,
	referenceElement: (e) => e.positionReference ?? e.referenceElement,
	floatingElement: (e) => e.floatingElement,
	floatingId: (e) => e.floatingId
}, nb = class extends eb {
	constructor(e) {
		let { syncOnly: t, nested: n, onOpenChange: r, triggerElements: i, ...a } = e;
		super({
			...a,
			positionReference: a.referenceElement,
			domReferenceElement: a.referenceElement
		}, {
			onOpenChange: r,
			dataRef: { current: {} },
			events: e3(),
			nested: n,
			triggerElements: i
		}, tb), this.syncOnly = t;
	}
	syncOpenEvent = (e, t) => {
		(!e || !this.state.open || t != null && i0(t)) && (this.context.dataRef.current.openEvent = e ? t : void 0);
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
function rb(e, t, n = !1) {
	return {
		open: !1,
		openProp: void 0,
		mounted: !1,
		transitionStatus: void 0,
		floatingRootContext: new nb({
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
		activeTriggerProps: tu,
		inactiveTriggerProps: tu,
		popupProps: tu
	};
}
var ib = (e) => e.triggerIdProp ?? e.activeTriggerId, ab = (e) => e.openProp ?? e.open, ob = (e) => (e.popupElement?.id ?? e.floatingId) || void 0;
function sb(e, t) {
	return t !== void 0 && ab(e) && ib(e) === t;
}
var cb = {
	open: ab,
	mounted: (e) => e.mounted,
	transitionStatus: (e) => ab(e) && !e.mounted ? "starting" : e.transitionStatus,
	floatingRootContext: (e) => e.floatingRootContext,
	triggerCount: (e) => e.triggerCount,
	preventUnmountingOnClose: (e) => e.preventUnmountingOnClose,
	payload: (e) => e.payload,
	activeTriggerId: ib,
	activeTriggerElement: (e) => e.mounted ? e.activeTriggerElement : null,
	popupId: ob,
	isTriggerActive: (e, t) => t !== void 0 && ib(e) === t,
	isOpenedByTrigger: (e, t) => sb(e, t),
	isMountedByTrigger: (e, t) => t !== void 0 && ib(e) === t && e.mounted,
	triggerProps: (e, t) => t ? e.activeTriggerProps : e.inactiveTriggerProps,
	triggerPopupId: (e, t) => function(e, t) {
		return sb(e, t) ? !0 : t !== void 0 && ab(e) && ib(e) == null && !e.openedWithoutTrigger && e.triggerCount === 1;
	}(e, t) ? ob(e) : void 0,
	popupProps: (e) => e.popupProps,
	popupElement: (e) => e.popupElement,
	positionerElement: (e) => e.positionerElement
};
// node_modules/@base-ui/react/utils/popups/usePopupHandleStore.mjs
function lb(e) {
	let t = v.useCallback((t) => e === void 0 ? El : e.subscribeStore(t), [e]), n = v.useCallback(() => e === void 0 ? void 0 : e.store, [e]);
	return (0, S6.useSyncExternalStore)(t, n, () => e?.serverStore);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useFloatingRootContext.mjs
function ub(e) {
	let { open: t = !1, onOpenChange: n, elements: r = {} } = e, i = r_(), a = i3() != null, o = yc(() => new nb({
		open: t,
		transitionStatus: void 0,
		onOpenChange: n,
		referenceElement: r.reference ?? null,
		floatingElement: r.floating ?? null,
		triggerElements: new f6(),
		floatingId: i,
		syncOnly: !1,
		nested: a
	})).current;
	return q(() => {
		let e = {
			open: t,
			floatingId: i
		};
		r.reference !== void 0 && (e.referenceElement = r.reference, e.domReferenceElement = ws(r.reference) ? r.reference : null), r.floating !== void 0 && (e.floatingElement = r.floating), o.update(e);
	}, [
		t,
		i,
		r.reference,
		r.floating,
		o
	]), o.context.onOpenChange = n, o.context.nested = a, o;
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useFocus.mjs
var db = v_ && b_;
function fb(e, t = {}) {
	let { enabled: n = !0, delay: r } = t, { events: i, dataRef: a } = e.context, o = v.useRef(!1), s = v.useRef(null), c = v.useRef(!0), l = oy();
	v.useEffect(() => {
		let t = e.select("domReferenceElement");
		if (!n) return;
		let r = xs(t);
		return C2(S2(r, "blur", function() {
			let t = e.select("domReferenceElement");
			!e.select("open") && Ts(t) && t === C_(gl(t)) && (o.current = !0, s.current = t);
		}), db && S2(r, "keydown", function() {
			c.current = !0;
		}, !0), db && S2(r, "pointerdown", function() {
			c.current = !1;
		}, !0));
	}, [e, n]), v.useEffect(() => {
		if (!n) return;
		function t(t) {
			if (t.reason === "trigger-press" || t.reason === "escape-key") {
				let t = e.select("domReferenceElement");
				ws(t) && (s.current = t, o.current = !0);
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
				let a = T_(n.nativeEvent);
				if (ws(a)) {
					if (db && !n.relatedTarget) {
						if (!c.current && !x1(a)) return;
					} else if (!C1(a)) return;
				}
				let u = y1(n.relatedTarget, e.context.triggerElements), { nativeEvent: d, currentTarget: f } = n;
				e.select("open") && u || !r ? e.setOpen(!0, $(Ty, d, f)) : l.start(r, () => {
					o.current || e.setOpen(!0, $(Ty, d, f));
				});
			},
			onBlur(n) {
				t();
				let r = n.relatedTarget, i = n.nativeEvent, o = ws(r) && r.hasAttribute(r4("focus-guard")) && r.getAttribute("data-type") === "outside";
				l.start(0, () => {
					let t = e.select("domReferenceElement"), n = C_(gl(t));
					!r && n === t || Q(a.current.floatingContext?.refs.floating.current, n) || Q(t, n) || o || y1(r ?? n, e.context.triggerElements) || e.setOpen(!1, $(Ty, i));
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
var pb = class e {
	pointerType = void 0;
	interactedInside = !1;
	handler = void 0;
	blockMouseMove = !0;
	performedPointerEventsMutation = !1;
	pointerEventsScopeElement = null;
	pointerEventsReferenceElement = null;
	pointerEventsFloatingElement = null;
	restTimeoutPending = !1;
	openChangeTimeout = new ay();
	restTimeout = new ay();
	handleCloseOptions = void 0;
	static create() {
		return new e();
	}
	dispose = () => {
		this.openChangeTimeout.clear(), this.restTimeout.clear();
	};
	disposeEffect = () => this.dispose;
}, mb = new WeakMap();
function hb(e) {
	if (!e.performedPointerEventsMutation) return;
	let t = e.pointerEventsScopeElement;
	t && mb.get(t) === e && (e.pointerEventsScopeElement?.style.removeProperty("pointer-events"), e.pointerEventsReferenceElement?.style.removeProperty("pointer-events"), e.pointerEventsFloatingElement?.style.removeProperty("pointer-events"), mb.delete(t)), e.performedPointerEventsMutation = !1, e.pointerEventsScopeElement = null, e.pointerEventsReferenceElement = null, e.pointerEventsFloatingElement = null;
}
function gb(e, t) {
	let { scopeElement: n, referenceElement: r, floatingElement: i } = t, a = mb.get(n);
	a && a !== e && hb(a), hb(e), e.performedPointerEventsMutation = !0, e.pointerEventsScopeElement = n, e.pointerEventsReferenceElement = r, e.pointerEventsFloatingElement = i, mb.set(n, e), n.style.pointerEvents = "none", r.style.pointerEvents = "auto", i.style.pointerEvents = "auto";
}
function _b(e) {
	let t = e.context.dataRef.current, n = yc(() => t.hoverInteractionState ?? pb.create()).current;
	return t.hoverInteractionState ||= n, ry(t.hoverInteractionState.disposeEffect), t.hoverInteractionState;
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useHoverFloatingInteraction.mjs
function vb(e, t = {}) {
	let { enabled: n = !0, closeDelay: r = 0, nodeId: i } = t, a = e.useState("open"), o = e.useState("floatingElement"), s = e.useState("domReferenceElement"), { dataRef: c } = e.context, l = a3(), u = i3(), d = _b(e), f = oy(), p = K(() => y2(c.current.openEvent?.type, d.interactedInside)), m = K(() => {
		var e = c.current.openEvent?.type;
		return e?.includes("mouse") && e !== "mousedown";
	}), h = K(() => {
		hb(d);
	});
	q(() => {
		a || (d.pointerType = void 0, d.restTimeoutPending = !1, d.interactedInside = !1, h());
	}, [
		a,
		d,
		h
	]), v.useEffect(() => h, [h]), q(() => {
		if (n && a && d.handleCloseOptions?.blockPointerEvents && m() && ws(s) && o) {
			let e = s, t = o, n = gl(o), r = l?.nodesRef.current.find((e) => e.id === u)?.context?.elements.floating;
			r && (r.style.pointerEvents = "");
			let i = d.pointerEventsScopeElement === t ? null : d.pointerEventsScopeElement, a = r === t ? null : r, c = d.handleCloseOptions?.getScope?.() ?? i ?? a ?? w_(e, "[data-rootownerid]") ?? n.body;
			return gb(d, {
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
			return !!(l && u && T1(l.nodesRef.current, u).length > 0);
		}
		function a(n) {
			l && u && !t() && f.start(0, () => {
				l.events.off("floating.closed", a), e.setOpen(!1, $(wy, n)), l.events.emit("floating.closed", n);
			});
		}
		let s = o;
		return C2(s && S2(s, "mouseenter", function() {
			d.openChangeTimeout.clear(), f.clear(), l?.events.off("floating.closed", a), h();
		}), s && S2(s, "mouseleave", function(n) {
			if (t() && l) {
				l.events.on("floating.closed", a);
				return;
			}
			if (y1(n.relatedTarget, e.context.triggerElements)) return;
			let o = c.current.floatingContext?.nodeId ?? i, s = n.relatedTarget;
			l && o && ws(s) && T1(l.nodesRef.current, o, !1).some((e) => Q(e.context?.elements.floating, s)) || (d.handler ? d.handler(n) : (h(), m() && !p() && function(t) {
				let n = _2(r, "close", d.pointerType), i = () => {
					e.setOpen(!1, $(wy, t)), l?.events.emit("floating.closed", t);
				};
				n ? d.openChangeTimeout.start(n, i) : (d.openChangeTimeout.clear(), i());
			}(n)));
		}), s && S2(s, "pointerdown", function(e) {
			let t = T_(e);
			(function(e) {
				return w_(e, `button,a[href],[role="button"],select,[tabindex]:not([tabindex="-1"]),${E_}`) != null;
			})(t) ? d.interactedInside = w_(t, "[aria-haspopup]") != null : d.interactedInside = !1;
		}, !0), () => {
			l?.events.off("floating.closed", a);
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
var yb = { current: null };
function bb(e, t = {}) {
	let { enabled: n = !0, delay: r = 0, handleClose: i = null, mouseOnly: a = !1, restMs: o = 0, move: s = !0, triggerElementRef: c = yb, externalTree: l, isActiveTrigger: u = !0, getHandleCloseContext: d, isClosing: f, shouldOpen: p, guardStaleOpen: m = !1 } = t, { dataRef: h, events: g } = e.context, _ = a3(l), y = _b(e), b = v.useRef(!1), x = w2(i), S = w2(r), C = w2(o), w = w2(n), T = w2(p), E = w2(f), D = K(() => y2(h.current.openEvent?.type, y.interactedInside)), O = K(() => T.current?.() !== !1), k = K((t, n, r) => {
		let i = e.context.triggerElements;
		if (i.hasElement(n)) return !t || !Q(t, n);
		if (!ws(r)) return !1;
		let a = r;
		return i.hasMatchingElement((e) => Q(e, a)) && (!t || !Q(t, a));
	}), A = K(() => {
		y.handler &&= (gl(e.select("domReferenceElement")).removeEventListener("mousemove", y.handler), void 0);
	}), j = K(() => {
		hb(y);
	});
	return u && (y.handleCloseOptions = i?.__options), v.useEffect(() => A, [A]), v.useEffect(() => {
		if (!n) return;
		function e(e) {
			e.open ? b.current = !1 : (b.current = e.reason === wy, A(), y.openChangeTimeout.clear(), y.restTimeout.clear(), y.blockMouseMove = !0, y.restTimeoutPending = !1);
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
			let r = _2(S.current, "close", y.pointerType);
			r ? y.openChangeTimeout.start(r, () => {
				e.setOpen(!1, $(wy, t)), _?.events.emit("floating.closed", t);
			}) : n && (y.openChangeTimeout.clear(), e.setOpen(!1, $(wy, t)), _?.events.emit("floating.closed", t));
		}
		let r = c.current ?? (u ? e.select("domReferenceElement") : null);
		if (!ws(r)) return;
		function i(t) {
			if (y.openChangeTimeout.clear(), y.blockMouseMove = !1, a && !r0(y.pointerType)) return;
			let n = v2(C.current), r = _2(S.current, "open", y.pointerType), i = T_(t), o = t.currentTarget ?? null, s = e.select("domReferenceElement"), c = o;
			if (ws(i) && !e.context.triggerElements.hasElement(i)) {
				for (let t of e.context.triggerElements.elements()) if (Q(t, i)) {
					c = t;
					break;
				}
			}
			ws(o) && ws(s) && !e.context.triggerElements.hasElement(o) && Q(o, s) && (c = s);
			let l = c != null && k(s, c, i), u = e.select("open"), d = E.current?.() ?? e.select("transitionStatus") === "ending", f = !u && d && b.current, p = !l && ws(c) && ws(s) && Q(s, c) && f, m = n > 0 && !r, h = l && (u || f) || p, g = !u || l;
			h ? O() && e.setOpen(!0, $(wy, t, c)) : m || (r ? y.openChangeTimeout.start(r, () => {
				g && O() && e.setOpen(!0, $(wy, t, c));
			}) : g && O() && e.setOpen(!0, $(wy, t, c)));
		}
		function o(n) {
			if (D()) {
				j();
				return;
			}
			A();
			let r = gl(e.select("domReferenceElement"));
			y.restTimeout.clear(), y.restTimeoutPending = !1;
			let i = h.current.floatingContext ?? d?.();
			if (!y1(n.relatedTarget, e.context.triggerElements)) {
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
				} else y.pointerType === "touch" && Q(e.select("floatingElement"), n.relatedTarget) || t(n);
			}
		}
		let l = m ? S2(r, "mouseout", function(e) {
			Q(r, e.relatedTarget) || (y.openChangeTimeout.clear(), y.restTimeout.clear(), y.restTimeoutPending = !1);
		}) : void 0;
		return s ? C2(S2(r, "mousemove", i, { once: !0 }), S2(r, "mouseenter", i), S2(r, "mouseleave", o), l) : C2(S2(r, "mouseenter", i), S2(r, "mouseleave", o), l);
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
				if (a && !r0(y.pointerType)) return;
				if (o && s && y.handleCloseOptions?.blockPointerEvents) {
					let t = e.select("floatingElement");
					if (t) {
						let e = y.handleCloseOptions?.getScope?.() ?? r.ownerDocument.body;
						gb(y, {
							scopeElement: e,
							referenceElement: r,
							floatingElement: t
						});
					}
				}
				let c = v2(C.current);
				if (o && !s || c === 0 || !s && y.restTimeoutPending && t.movementX ** 2 + t.movementY ** 2 < 2) return;
				y.restTimeout.clear();
				function l() {
					if (y.restTimeoutPending = !1, D()) return;
					let t = e.select("open");
					!y.blockMouseMove && (!t || s) && O() && e.setOpen(!0, $(wy, n, r));
				}
				y.pointerType === "touch" ? py.flushSync(() => {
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
// node_modules/@base-ui/react/floating-ui-react/hooks/useListNavigation.mjs
function xb(e) {
	return b_ && e.movementX === 0 && e.movementY === 0;
}
function Sb(e, t, n) {
	switch (e) {
		case "vertical": return t;
		case "horizontal": return n;
		default: return t || n;
	}
}
function Cb(e, t) {
	return Sb(t, e === "ArrowUp" || e === "ArrowDown", e === "ArrowLeft" || e === "ArrowRight");
}
function wb(e, t, n) {
	return Sb(t, e === "ArrowDown", n ? e === "ArrowLeft" : e === "ArrowRight") || e === "Enter" || e === " " || e === "";
}
function Tb(e, t) {
	let { listRef: n, activeIndex: r, onNavigate: i = () => {}, enabled: a = !0, selectedIndex: o = null, allowEscape: s = !1, loopFocus: c = !1, nested: l = !1, rtl: u = !1, virtual: d = !1, focusItemOnOpen: f = "auto", focusItemOnHover: p = !0, openOnArrowKeyDown: m = !0, disabledIndices: h = void 0, orientation: g = "vertical", triggerOrientation: _ = g, parentOrientation: y, id: b, resetOnPointerLeave: x = !0, externalTree: S, nestedReturnFocusRef: C, grid: w } = t, T = w != null, E = e.useState("open"), D = e.useState("floatingElement"), O = e.useState("domReferenceElement"), k = e.context.dataRef, A = w1(D), j = S1(O), M = w2(A), N = i3(), P = a3(S), F = v.useRef(f), I = v.useRef(o ?? -1), L = v.useRef(null), R = v.useRef(!0), z = K((e) => {
		i(I.current === -1 ? null : I.current, e);
	}), ee = v.useRef(!!D), te = v.useRef(E), B = v.useRef(!1), ne = v.useRef(!1), re = v.useRef(null), ie = w2(h), ae = w2(E), oe = w2(o), se = w2(x), ce = uy(), V = uy(), le = K(() => {
		ce.cancel();
		function e(e) {
			d || (re.current = a4(e, {
				sync: B.current,
				preventScroll: !0
			}));
		}
		let t = n.current[I.current], r = ne.current;
		t && e(t), (B.current ? (e) => e() : (e) => ce.request(e))(() => {
			let i = n.current[I.current] || t;
			i && (t || e(i), H && (r || !R.current) && i.scrollIntoView?.({
				block: "nearest",
				inline: "nearest"
			}));
		});
	});
	q(() => {
		k.current.orientation = g;
	}, [k, g]), q(() => {
		E || (L.current = null), E && f === "auto" || (F.current = f);
	}, [E, f]), q(() => {
		a && (E && D ? (I.current = o ?? -1, F.current && o != null && (ne.current = !0, z())) : ee.current && (I.current = -1, z()));
	}, [
		a,
		E,
		D,
		o,
		z
	]), q(() => {
		if (a) {
			if (!E) B.current = !1;
			else if (D) {
				if (r == null) {
					if (B.current = !1, oe.current != null) return;
					if (ee.current && (I.current = -1, le()), (!te.current || !ee.current) && F.current && (L.current != null || F.current === !0 && L.current == null)) {
						let e = 0, t = () => {
							n.current[0] == null ? (e < 2 && (e ? (e) => V.request(e) : queueMicrotask)(t), e += 1) : (I.current = L.current == null || wb(L.current, _, u) || l ? nv(n) : rv(n), L.current = null, z());
						};
						t();
					}
				} else tv(n.current, r) || (I.current = r, le(), ne.current = !1);
			}
		}
	}, [
		a,
		E,
		D,
		r,
		oe,
		l,
		n,
		_,
		u,
		z,
		le,
		V
	]), q(() => {
		if (!a || D || !P || d || !ee.current) return;
		let e = P.nodesRef.current, t = e.find((e) => e.id === N)?.context?.elements.floating, n = C_(gl(O ?? t ?? null)), r = e.some((e) => e.context && Q(e.context.elements.floating, n));
		t && !r && R.current && t.focus({ preventScroll: !0 });
	}, [
		a,
		D,
		O,
		P,
		N,
		d
	]), q(() => {
		te.current = E, ee.current = !!D;
	});
	let ue = r != null, de = K((e) => {
		if (!ae.current) return;
		let t = n.current.indexOf(e.currentTarget);
		t !== -1 && (I.current !== t || r !== t) && (I.current = t, z(e));
	}), fe = K(() => y ?? P?.nodesRef.current.find((e) => e.id === N)?.context?.dataRef?.current.orientation), pe = K(() => nv(n, ie.current)), me = K((t) => {
		if (R.current = !1, B.current = !0, t.which === 229 || !ae.current && t.currentTarget === M.current) return;
		if (l && function(e, t, n, r) {
			return t === "both" || t === "horizontal" && r ? e === "Escape" : Sb(t, n ? e === t1 : e === e1, e === n1);
		}(t.key, g, u, T)) {
			Cb(t.key, fe()) || e0(t), e.setOpen(!1, $(i2, t.nativeEvent));
			let n = C?.current ?? O;
			Ts(n) && n.focus();
			return;
		}
		r != null && r !== I.current && !tv(n.current, r) && (I.current = r);
		let i = I.current, a = nv(n, h), o = rv(n, h);
		if (j || (t.key === "Home" && (e0(t), I.current = a, z(t)), t.key === "End" && (e0(t), I.current = o, z(t))), w != null) {
			let e = w(t, I.current, n, g, c, u, h, a, o);
			if (e != null && e !== I.current && (I.current = e, z(t)), g === "both") return;
		}
		if (Cb(t.key, g)) {
			e0(t);
			let e = C_(t.currentTarget.ownerDocument);
			if (E && !d && Q(t.currentTarget, e) && !n.current.some((t) => t != null && Q(t, e))) {
				I.current = wb(t.key, g, u) ? a : o, z(t), r === I.current && le();
				return;
			}
			let { index: l, wrapped: f } = iv(n.current, i, {
				decrement: !wb(t.key, g, u),
				loopFocus: c,
				allowEscape: s,
				disabledIndices: h,
				minIndex: a,
				maxIndex: o
			});
			f && (B.current = !1), I.current = l, z(t);
		}
	}), H = v.useMemo(() => ({
		onFocus(e) {
			B.current = !0, de(e);
		},
		onClick({ currentTarget: e }) {
			d || e.focus({ preventScroll: !0 });
		},
		onMouseMove(e) {
			xb(e) || (B.current = !0, ne.current = !1, p && de(e));
		},
		onPointerLeave(e) {
			if (!ae.current || !R.current || e.pointerType === "touch") return;
			B.current = !0;
			let t = e.relatedTarget;
			if (p && !n.current.includes(t) && se.current && (re.current?.(), re.current = null, I.current = -1, z(e), !d)) {
				let e = M.current, t = C_(gl(e));
				e && Q(e, t) && e.focus({ preventScroll: !0 });
			}
		}
	}), [
		de,
		ae,
		M,
		p,
		n,
		z,
		se,
		d
	]), he = v.useMemo(() => d && E && ue && { "aria-activedescendant": `${b}-${r}` }, [
		d,
		E,
		ue,
		b,
		r
	]), ge = v.useMemo(() => ({
		...j ? {} : he,
		onKeyDown(t) {
			if (t.key === "Tab" && t.shiftKey && E && !d) {
				let n = T_(t.nativeEvent);
				if (n && !Q(M.current, n)) return;
				e0(t);
				let r = $(n2, t.nativeEvent);
				e.setOpen(!1, r);
				let i = C?.current ?? O;
				!r.isCanceled && Ts(i) && i.focus();
			} else me(t);
		},
		onPointerMove(e) {
			xb(e) || (R.current = !0);
		}
	}), [
		he,
		me,
		M,
		j,
		e,
		E,
		d,
		O,
		C
	]), _e = v.useMemo(() => {
		function t(t) {
			e.setOpen(!0, $(i2, t.nativeEvent, t.currentTarget));
		}
		function n(e) {
			f === "auto" && t0(e.nativeEvent) && (F.current = !d);
		}
		function r(e) {
			F.current = f, f === "auto" && n0(e.nativeEvent) && (F.current = !0);
		}
		return {
			onKeyDown(n) {
				let r = e.select("open");
				R.current = !1;
				let i = n.key.startsWith("Arrow"), a = function(e, t, n) {
					return Sb(t, n ? e === e1 : e === t1, e === r1);
				}(n.key, fe(), u), o = Cb(n.key, r ? g : _), s = (l ? a : o) || n.key === "Enter" || n.key.trim() === "";
				if (d && r && (!l || x1(n.currentTarget))) return me(n);
				if (r || m || !i) {
					if (s) {
						let e = Cb(n.key, fe());
						L.current = l && e ? null : n.key;
					}
					l ? a && (e0(n), r ? (I.current = pe(), z(n), d && M.current?.focus()) : t(n)) : o && (oe.current != null && (I.current = oe.current), e0(n), !r && m ? t(n) : me(n), r && z(n));
				}
			},
			onFocus(t) {
				t.target === t.currentTarget && e.select("open") && !d && (I.current = -1, z(t));
			},
			onPointerDown: r,
			onPointerEnter: r,
			onMouseDown: n,
			onClick: n
		};
	}, [
		me,
		f,
		pe,
		l,
		z,
		e,
		m,
		g,
		_,
		fe,
		u,
		oe,
		d,
		M
	]), ve = v.useMemo(() => ({
		...he,
		..._e
	}), [he, _e]);
	return v.useMemo(() => a ? {
		reference: ve,
		floating: ge,
		item: H,
		trigger: _e
	} : {}, [
		a,
		ve,
		ge,
		_e,
		H
	]);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useTypeahead.mjs
function Eb(e, t) {
	let { listRef: n, elementsRef: r, activeIndex: i, onMatch: a, disabledIndices: o, onTyping: s, enabled: c = !0, resetMs: l = 750, selectedIndex: u = null } = t, d = K(s), f = e.useState("open"), p = oy(), m = v.useRef(""), h = v.useRef(u ?? i ?? -1), g = v.useRef(null), _ = K((e) => {
		function t(e) {
			let t = function(e) {
				return r?.current[e];
			}(e);
			return t && !sv(t) || t?.matches(":disabled") ? !1 : o == null || !ov(eu, e, o);
		}
		function s(e, n, r = 0) {
			if (e.length === 0) return -1;
			let i = (r % e.length + e.length) % e.length, a = n.toLowerCase();
			for (let n = 0; n < e.length; n += 1) {
				let r = (i + n) % e.length;
				if (e[r]?.toLowerCase().startsWith(a) && t(r)) return r;
			}
			return -1;
		}
		let c = n.current;
		if (m.current.length > 0 && e.key === " " && (e0(e), d?.(!0)), m.current.length > 0 && m.current[0] !== " " && s(c, m.current) === -1 && e.key !== " " && d?.(!1), c == null || e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
		f && e.key !== " " && (e0(e), d?.(!0));
		let _ = m.current === "";
		_ && (h.current = u ?? i ?? -1), c.every((e, n) => e && t(n) ? e[0]?.toLowerCase() !== e[1]?.toLowerCase() : !0) && m.current === e.key && (m.current = "", h.current = g.current), m.current += e.key, p.start(l, () => {
			m.current = "", h.current = g.current, d?.(!1);
		});
		let v = ((_ ? u ?? i ?? -1 : h.current) ?? 0) + 1, y = s(c, m.current, v);
		y === -1 ? e.key !== " " && (m.current = "", d?.(!1)) : (a?.(y, e), g.current = y);
	}), y = K((t) => {
		let n = t.relatedTarget, r = e.select("domReferenceElement"), i = e.select("floatingElement");
		Q(r, n) || Q(i, n) || (p.clear(), m.current = "", h.current = g.current, d?.(!1));
	});
	q(() => {
		(f || u === null) && (p.clear(), g.current = null, m.current !== "" && (m.current = "", d?.(!1)));
	}, [
		f,
		u,
		p,
		d
	]);
	let b = v.useMemo(() => ({
		onKeyDown: _,
		onBlur: y
	}), [_, y]);
	return v.useMemo(() => c ? {
		reference: b,
		floating: b
	} : {}, [c, b]);
}
// node_modules/@base-ui/react/floating-ui-react/safePolygon.mjs
var e8 = .1, t8 = e8 * e8, n8 = .5;
function r8(e, t, n, r, i, a) {
	return r >= t != a >= t && e <= (i - n) * (t - r) / (a - r) + n;
}
function i8(e, t, n, r, i, a, o, s, c, l) {
	let u = !1;
	return r8(e, t, n, r, i, a) && (u = !u), r8(e, t, i, a, o, s) && (u = !u), r8(e, t, o, s, c, l) && (u = !u), r8(e, t, c, l, n, r) && (u = !u), u;
}
function a8(e, t, n, r, i, a) {
	return e >= Math.min(n, i) && e <= Math.max(n, i) && t >= Math.min(r, a) && t <= Math.max(r, a);
}
function o8(e = {}) {
	let { blockPointerEvents: t = !1 } = e, n = new ay(), r = ({ x: e, y: t, placement: r, elements: i, onClose: a, nodeId: o, tree: s }) => {
		let c = r?.split("-")[0], l = !1, u = null, d = null, f = typeof performance < "u" ? performance.now() : 0;
		function p(e, t) {
			let n = performance.now(), r = n - f;
			if (u === null || d === null || r === 0) return u = e, d = t, f = n, !1;
			let i = e - u, a = t - d, o = i * i + a * a, s = r * r * t8;
			return u = e, d = t, f = n, o < s;
		}
		return function(r) {
			n.clear();
			let u = i.domReference, d = i.floating;
			if (!u || !d || c == null || e == null || t == null) return;
			let { clientX: f, clientY: m } = r, h = T_(r), g = r.type === "mouseleave", _ = Q(d, h), v = Q(u, h);
			if (_ && (l = !0, !g)) return;
			if (v && (l = !1, !g)) {
				l = !0;
				return;
			}
			if (g && ws(r.relatedTarget) && Q(d, r.relatedTarget)) return;
			function y() {
				return !!(s && T1(s.nodesRef.current, o).length > 0);
			}
			function b() {
				y() || (n.clear(), a());
			}
			if (y()) return;
			let x = u.getBoundingClientRect(), S = d.getBoundingClientRect(), C = e > S.right - S.width / 2, w = t > S.bottom - S.height / 2, T = S.width > x.width, E = S.height > x.height, D = (T ? x : S).left, O = (T ? x : S).right, k = (E ? x : S).top, A = (E ? x : S).bottom;
			if (c === "top" && t >= x.bottom - 1 || c === "bottom" && t <= x.top + 1 || c === "left" && e >= x.right - 1 || c === "right" && e <= x.left + 1) {
				b();
				return;
			}
			let j = !1;
			switch (c) {
				case "top":
					j = a8(f, m, D, x.top + 1, O, S.bottom - 1);
					break;
				case "bottom":
					j = a8(f, m, D, S.top + 1, O, x.bottom - 1);
					break;
				case "left":
					j = a8(f, m, S.right - 1, A, x.left + 1, k);
					break;
				case "right": j = a8(f, m, x.right - 1, A, S.left + 1, k);
			}
			if (j) return;
			if (l && !function(e, t, n) {
				return e >= n.x && e <= n.x + n.width && t >= n.y && t <= n.y + n.height;
			}(f, m, x) || !g && p(f, m)) {
				b();
				return;
			}
			let M = !1;
			switch (c) {
				case "top": {
					let n = T ? n8 / 2 : n8 * 4, r = T || C ? e + n : e - n, i = T ? e - n : C ? e + n : e - n, a = t + n8 + 1, o = C || T ? S.bottom - n8 : S.top, s = C ? T ? S.bottom - n8 : S.top : S.bottom - n8;
					M = i8(f, m, r, a, i, a, S.left, o, S.right, s);
					break;
				}
				case "bottom": {
					let n = T ? n8 / 2 : n8 * 4, r = T || C ? e + n : e - n, i = T ? e - n : C ? e + n : e - n, a = t - n8, o = C || T ? S.top + n8 : S.bottom, s = C ? T ? S.top + n8 : S.bottom : S.top + n8;
					M = i8(f, m, r, a, i, a, S.left, o, S.right, s);
					break;
				}
				case "left": {
					let n = E ? n8 / 2 : n8 * 4, r = E || w ? t + n : t - n, i = E ? t - n : w ? t + n : t - n, a = e + n8 + 1, o = w || E ? S.right - n8 : S.left, s = w ? E ? S.right - n8 : S.left : S.right - n8;
					M = i8(f, m, o, S.top, s, S.bottom, a, r, a, i);
					break;
				}
				case "right": {
					let n = E ? n8 / 2 : n8 * 4, r = E || w ? t + n : t - n, i = E ? t - n : w ? t + n : t - n, a = e - n8, o = w || E ? S.left + n8 : S.right, s = w ? E ? S.left + n8 : S.right : S.left + n8;
					M = i8(f, m, a, r, a, i, o, S.top, s, S.bottom);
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
function s8(e, t, n) {
	let { reference: r, floating: i } = e, a = _0(t), o = v0(t), s = g0(o), c = p0(t), l = a === "y", u = r.x + r.width / 2 - i.width / 2, d = r.y + r.height / 2 - i.height / 2, f = r[s] / 2 - i[s] / 2, p;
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
	let m = m0(t);
	return m && (p[o] += f * (m === "end" ? 1 : -1) * (n && l ? -1 : 1)), p;
}
async function c8(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = f0(t, e), p = E0(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = ev(await i.getClippingRect({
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
	}, y = ev(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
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
var l8 = 50, u8 = async (e, t, n) => {
	let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
		...o,
		detectOverflow: c8
	}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
		reference: e,
		floating: t,
		strategy: i
	}), { x: u, y: d } = s8(l, r, c), f = r, p = 0, m = {};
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
		}, x && p < l8 && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}) : x.rects), {x: u, y: d} = s8(l, f, c)), n = -1);
	}
	return {
		x: u,
		y: d,
		placement: f,
		strategy: i,
		middlewareData: m
	};
}, d8 = function(e) {
	return e === void 0 && (e = {}), {
		name: "flip",
		options: e,
		async fn(t) {
			var n, r, i;
			let { placement: a, middlewareData: o, rects: s, initialPlacement: c, platform: l, elements: u } = t, { mainAxis: d = !0, crossAxis: f = !0, fallbackPlacements: p, fallbackStrategy: m = "bestFit", fallbackAxisSideDirection: h = "none", flipAlignment: g = !0, ..._ } = f0(e, t);
			if ((i = o.arrow) != null && i.alignmentOffset) return {};
			let v = p0(a), y = _0(c), b = p0(c) === c, x = await (l.isRTL == null ? void 0 : l.isRTL(u.floating)), S = p || (b || !g ? [T0(c)] : (n = c, r = T0(n), [
				y0(n),
				r,
				y0(r)
			])), C = h !== "none";
			!p && C && S.push(...function(e, t, n, r) {
				let i = m0(e), a = w0(p0(e), n === "start", r);
				return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(y0)))), a;
			}(c, g, h, x));
			let w = [c, ...S], T = await l.detectOverflow(t, _), E = [], D = o.flip?.overflows || [];
			if (d && E.push(T[v]), f) {
				let e = function(e, t, n) {
					n === void 0 && (n = !1);
					let r = m0(e), i = v0(e), a = g0(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
					return t.reference[a] > t.floating[a] && (o = T0(o)), [o, T0(o)];
				}(a, s, x);
				E.push(T[e[0]], T[e[1]]);
			}
			if (D = [...D, {
				placement: a,
				overflows: E
			}], !E.every((e) => e <= 0)) {
				let e = (o.flip?.index || 0) + 1, t = w[e];
				if (t && (f !== "alignment" || y === _0(t) || D.every((e) => _0(e.placement) !== y || e.overflows[0] > 0))) return {
					data: {
						index: e,
						overflows: D
					},
					reset: { placement: t }
				};
				let n = D.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
				if (!n) switch (m) {
					case "bestFit": {
						let e = D.filter((e) => {
							if (C) {
								let t = _0(e.placement);
								return t === y || t === "y";
							}
							return !0;
						}).map((e) => [e.placement, e.overflows.filter((e) => e > 0).reduce((e, t) => e + t, 0)]).sort((e, t) => e[1] - t[1])[0]?.[0];
						e && (n = e);
						break;
					}
					case "initialPlacement": n = c;
				}
				if (a !== n) return { reset: { placement: n } };
			}
			return {};
		}
	};
}, f8 = new Set(["left", "top"]);
async function p8(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = p0(n), s = m0(n), c = _0(n) === "y", l = f8.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = f0(t, e), { mainAxis: f, crossAxis: p, alignmentAxis: m } = typeof d == "number" ? {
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
var m8 = function(e) {
	return e === void 0 && (e = 0), {
		name: "offset",
		options: e,
		async fn(t) {
			var n;
			let { x: r, y: i, placement: a, middlewareData: o } = t, s = await p8(t, e);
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
}, h8 = function(e) {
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
			} }, ...l } = f0(e, t), u = {
				x: n,
				y: r
			}, d = await a.detectOverflow(t, l), f = _0(i), p = h0(f), m = u[p], h = u[f], g = (e, t) => d0(t + d[e === "y" ? "top" : "left"], t, t - d[e === "y" ? "bottom" : "right"]);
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
}, g8 = function(e) {
	return e === void 0 && (e = {}), {
		options: e,
		fn(t) {
			let { x: n, y: r, placement: i, rects: a, middlewareData: o } = t, { offset: s = 0, mainAxis: c = !0, crossAxis: l = !0 } = f0(e, t), u = {
				x: n,
				y: r
			}, d = _0(i), f = h0(d), p = u[f], m = u[d], h = f0(s, t), g = typeof h == "number" ? {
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
				let e = f === "y" ? "width" : "height", t = f8.has(p0(i)), n = a.reference[d] - a.floating[e] + (t && o.offset?.[d] || 0) + (t ? 0 : g.crossAxis), r = a.reference[d] + a.reference[e] + (t ? 0 : o.offset?.[d] || 0) - (t ? g.crossAxis : 0);
				m < n ? m = n : m > r && (m = r);
			}
			return {
				[f]: p,
				[d]: m
			};
		}
	};
}, _8 = function(e) {
	return e === void 0 && (e = {}), {
		name: "size",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = f0(e, t), c = await i.detectOverflow(t, s), l = p0(n), u = m0(n), d = _0(n) === "y", { width: f, height: p } = r.floating, m, h;
			l === "top" || l === "bottom" ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
			let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = a0(p - c[m], g), y = a0(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
			b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * o0(c.left, c.right) : S = p - 2 * o0(c.top, c.bottom)), await o({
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
function v8(e) {
	let t = dc(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = Ts(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = s0(n) !== a || s0(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function y8(e) {
	return ws(e) ? e : e.contextElement;
}
function b8(e) {
	let t = y8(e);
	if (!Ts(t)) return l0(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = v8(t), o = (a ? s0(n.width) : n.width) / r, s = (a ? s0(n.height) : n.height) / i;
	return o && Number.isFinite(o) || (o = 1), s && Number.isFinite(s) || (s = 1), {
		x: o,
		y: s
	};
}
var x8 = l0(0);
function S8(e) {
	let t = xs(e);
	return !lc() || !t.visualViewport ? x8 : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function C8(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = y8(e), o = l0(1);
	t && (r ? ws(r) && (o = b8(r)) : o = b8(e));
	let s = function(e, t, n) {
		return t === void 0 && (t = !1), !!n && t && n === xs(e);
	}(a, n, r) ? S8(a) : l0(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = xs(a), t = ws(r) ? xs(r) : r, n = e, i = gc(n);
		for (; i && t !== n;) {
			let e = b8(i), t = i.getBoundingClientRect(), r = dc(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = xs(i), i = gc(n);
		}
	}
	return ev({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function w8(e, t) {
	let n = fc(e).scrollLeft;
	return t ? t.left + n : C8(Ss(e)).left + n;
}
function T8(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - w8(e, n),
		y: n.top + t.scrollTop
	};
}
function E8(e) {
	let t = fc(e), n = e.ownerDocument.body, r = o0(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = o0(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + w8(e), o = -t.scrollTop;
	return dc(n).direction === "rtl" && (a += o0(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
var ex = 25;
function tx(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = xs(e), a = Ss(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !lc() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	if (w8(a) <= 0) {
		let e = a.ownerDocument, t = e.body, n = getComputedStyle(t), r = e.compatMode === "CSS1Compat" && parseFloat(n.marginLeft) + parseFloat(n.marginRight) || 0, i = Math.abs(a.clientWidth - t.clientWidth - r), o = getComputedStyle(a).scrollbarGutter === "stable both-edges" ? i / 2 : i;
		o <= ex && (s -= o);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function nx(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = tx(e, n, t);
	else if (t === "document") r = E8(Ss(e));
	else if (ws(t)) r = function(e, t) {
		let n = C8(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = b8(e);
		return {
			width: e.clientWidth * a.x,
			height: e.clientHeight * a.y,
			x: i * a.x,
			y: r * a.y
		};
	}(t, n);
	else {
		let n = S8(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return ev(r);
}
function rx(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = hc(e, [], !1).filter((e) => ws(e) && bs(e) !== "body"), i = null, a = dc(e).position === "fixed", o = a ? pc(e) : e;
	for (; ws(o) && !uc(o);) {
		let e = dc(o), t = sc(o), n = i ? i.position : a ? "fixed" : "";
		!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, o = pc(o);
	}
	return t.set(e, r), r;
}
function ix(e, t, n) {
	let r = Ts(t), i = Ss(t), a = n === "fixed", o = C8(e, !0, a, t), s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = l0(0);
	if ((r || !a) && ((bs(t) !== "body" || ec(i)) && (s = fc(t)), r)) {
		let e = C8(t, !0, a, t);
		c.x = e.x + t.clientLeft, c.y = e.y + t.clientTop;
	}
	!r && i && (c.x = w8(i));
	let l = i && !r && !a ? T8(i, s) : l0(0);
	return {
		x: o.left + s.scrollLeft - c.x - l.x,
		y: o.top + s.scrollTop - c.y - l.y,
		width: o.width,
		height: o.height
	};
}
function ax(e) {
	return dc(e).position === "static";
}
function ox(e, t) {
	if (!Ts(e) || dc(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return Ss(e) === n && (n = n.ownerDocument.body), n;
}
function sx(e, t) {
	let n = xs(e);
	if (nc(e)) return n;
	if (!Ts(e)) {
		let t = pc(e);
		for (; t && !uc(t);) {
			if (ws(t) && !ax(t)) return t;
			t = pc(t);
		}
		return n;
	}
	let r = ox(e, t);
	for (; r && tc(r) && ax(r);) r = ox(r, t);
	return r && uc(r) && ax(r) && !sc(r) ? n : r || cc(e) || n;
}
var cx = {
	convertOffsetParentRelativeRectToViewportRelativeRect: function(e) {
		let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = Ss(r), s = t ? nc(t.floating) : !1;
		if (r === o || s && a) return n;
		let c = {
			scrollLeft: 0,
			scrollTop: 0
		}, l = l0(1), u = l0(0), d = Ts(r);
		if ((d || !a) && ((bs(r) !== "body" || ec(o)) && (c = fc(r)), d)) {
			let e = C8(r);
			l = b8(r), u.x = e.x + r.clientLeft, u.y = e.y + r.clientTop;
		}
		let f = o && !d && !a ? T8(o, c) : l0(0);
		return {
			width: n.width * l.x,
			height: n.height * l.y,
			x: n.x * l.x - c.scrollLeft * l.x + u.x + f.x,
			y: n.y * l.y - c.scrollTop * l.y + u.y + f.y
		};
	},
	getDocumentElement: Ss,
	getClippingRect: function(e) {
		let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? nc(t) ? [] : rx(t, this._c) : [].concat(n), r], o = nx(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
		for (let e = 1; e < a.length; e++) {
			let n = nx(t, a[e], i);
			s = o0(n.top, s), c = a0(n.right, c), l = a0(n.bottom, l), u = o0(n.left, u);
		}
		return {
			width: c - u,
			height: l - s,
			x: u,
			y: s
		};
	},
	getOffsetParent: sx,
	getElementRects: async function(e) {
		let t = this.getOffsetParent || sx, n = await (0, this.getDimensions)(e.floating);
		return {
			reference: ix(e.reference, await t(e.floating), e.strategy),
			floating: {
				x: 0,
				y: 0,
				width: n.width,
				height: n.height
			}
		};
	},
	getClientRects: function(e) {
		return e.getClientRects ? Array.from(e.getClientRects()) : [];
	},
	getDimensions: function(e) {
		let { width: t, height: n } = v8(e);
		return {
			width: t,
			height: n
		};
	},
	getScale: b8,
	isElement: ws,
	isRTL: function(e) {
		return dc(e).direction === "rtl";
	}
};
function lx(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function ux(e, t, n) {
	let r = null, i, a = Ss(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = c0(d), h = c0(a.clientWidth - (u + f)), g = c0(a.clientHeight - (d + p)), _ = c0(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: o0(0, a0(1, c)) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!lx(l, e.getBoundingClientRect())) return s();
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
	let c = xs(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function dx(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = y8(e), u = i || a ? [...l ? hc(l) : [], ...t ? hc(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? ux(l, n, a) : null, f = -1, p = null;
	o && (p = new ResizeObserver((e) => {
		let [r] = e;
		r && r.target === l && p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		})), n();
	}), l && !c && p.observe(l), t && p.observe(t));
	let m, h = c ? C8(e) : null;
	c && g();
	function g() {
		let t = C8(e);
		h && !lx(h, t) && n(), h = t, m = requestAnimationFrame(g);
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && cancelAnimationFrame(m);
	};
}
var fx = m8, px = h8, mx = d8, hx = _8, gx = g8, _x = (e, t, n) => {
	let r = new Map(), i = n ?? {}, a = {
		...cx,
		...i.platform,
		_c: r
	};
	return u8(e, t, {
		...i,
		platform: a
	});
}, vx = typeof document < "u" ? v.useLayoutEffect : function() {};
function yx(e, t) {
	if (e === t) return !0;
	if (typeof e != typeof t) return !1;
	if (typeof e == "function" && e.toString() === t.toString()) return !0;
	let n, r, i;
	if (e && t && typeof e == "object") {
		if (Array.isArray(e)) {
			if ((n = e.length) !== t.length) return !1;
			for (r = n; r-- !== 0;) if (!yx(e[r], t[r])) return !1;
			return !0;
		}
		if (i = Object.keys(e), (n = i.length) !== Object.keys(t).length) return !1;
		for (r = n; r-- !== 0;) if (!{}.hasOwnProperty.call(t, i[r])) return !1;
		for (r = n; r-- !== 0;) {
			let n = i[r];
			if (!(n === "_owner" && e.$$typeof) && !yx(e[n], t[n])) return !1;
		}
		return !0;
	}
	return e !== e && t !== t;
}
function bx(e) {
	return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function xx(e, t) {
	let n = bx(e);
	return Math.round(t * n) / n;
}
function Sx(e) {
	let t = v.useRef(e);
	return vx(() => {
		t.current = e;
	}), t;
}
function Cx(e) {
	e === void 0 && (e = {});
	let { placement: t = "bottom", strategy: n = "absolute", middleware: r = [], platform: i, elements: { reference: a, floating: o } = {}, transform: s = !0, whileElementsMounted: c, open: l } = e, [u, d] = v.useState({
		x: 0,
		y: 0,
		strategy: n,
		placement: t,
		middlewareData: {},
		isPositioned: !1
	}), [f, p] = v.useState(r);
	yx(f, r) || p(r);
	let [m, h] = v.useState(null), [g, _] = v.useState(null), y = v.useCallback((e) => {
		e !== C.current && (C.current = e, h(e));
	}, []), b = v.useCallback((e) => {
		e !== w.current && (w.current = e, _(e));
	}, []), x = a || m, S = o || g, C = v.useRef(null), w = v.useRef(null), T = v.useRef(u), E = c != null, D = Sx(c), O = Sx(i), k = Sx(l), A = v.useCallback(() => {
		if (!C.current || !w.current) return;
		let e = {
			placement: t,
			strategy: n,
			middleware: f
		};
		O.current && (e.platform = O.current), _x(C.current, w.current, e).then((e) => {
			let t = {
				...e,
				isPositioned: k.current !== !1
			};
			j.current && !yx(T.current, t) && (T.current = t, py.flushSync(() => {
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
	vx(() => {
		l === !1 && T.current.isPositioned && (T.current.isPositioned = !1, d((e) => ({
			...e,
			isPositioned: !1
		})));
	}, [l]);
	let j = v.useRef(!1);
	vx(() => (j.current = !0, () => {
		j.current = !1;
	}), []), vx(() => {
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
	}), [x, S]), P = v.useMemo(() => {
		let e = {
			position: n,
			left: 0,
			top: 0
		};
		if (!N.floating) return e;
		let t = xx(N.floating, u.x), r = xx(N.floating, u.y);
		return s ? {
			...e,
			transform: "translate(" + t + "px, " + r + "px)",
			...bx(N.floating) >= 1.5 && { willChange: "transform" }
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
		floatingStyles: P
	}), [
		u,
		A,
		M,
		N,
		P
	]);
}
var wx = (e, t) => {
	let n = fx(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, Tx = (e, t) => {
	let n = px(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, Ex = (e, t) => ({
	fn: gx(e).fn,
	options: [e, t]
}), e5 = (e, t) => {
	let n = mx(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, t5 = (e, t) => {
	let n = hx(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, n5 = v.createContext(void 0);
function r5() {
	let e = v.useContext(n5);
	if (e === void 0) throw Error(fl(26));
	return e;
}
var i5 = new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End"
]), a5 = "--nested-dialogs", o5 = "data-nested-dialog-open", s5 = {
	...g1,
	...s1,
	nestedDialogOpen(e) {
		return e ? { [o5]: "" } : null;
	}
}, c5 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, finalFocus: a, initialFocus: o, ...s } = e, c = p2(), l = c.useState("descriptionElementId"), u = c.useState("disablePointerDismissal"), d = c.useState("floatingRootContext"), f = c.useState("popupProps"), p = c.useState("modal"), m = c.useState("mounted"), h = c.useState("nested"), g = c.useState("nestedOpenDialogCount"), _ = c.useState("open"), v = c.useState("openMethod"), y = c.useState("titleElementId"), b = c.useState("transitionStatus"), x = c.useState("role"), S = d.useState("floatingId");
	r5(), _y({
		open: _,
		ref: c.context.popupRef,
		onComplete() {
			_ && c.context.onOpenChangeComplete?.(!0);
		}
	});
	let w = o === void 0 ? E3(c.context.popupRef) : o, T = g > 0, E = c.useStateSetter("popupElement"), D = ru("div", e, {
		state: {
			open: _,
			nested: h,
			transitionStatus: b,
			nestedDialogOpen: T
		},
		props: [
			f,
			{
				id: S,
				"aria-labelledby": y,
				"aria-describedby": l,
				role: x,
				...T3,
				hidden: !m,
				onKeyDown(e) {
					i5.has(e.key) && e.stopPropagation();
				},
				style: { [a5]: g }
			},
			s
		],
		ref: [
			t,
			c.context.popupRef,
			E
		],
		stateAttributesMapping: s5
	});
	return C.jsx(g3, {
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
function l5(e) {
	return wl(19) ? e : e ? "true" : void 0;
}
// node_modules/@base-ui/react/utils/InternalBackdrop.mjs
var u5 = v.forwardRef(function(e, t) {
	let { cutout: n, ...r } = e, i;
	if (n) {
		let e = n.getBoundingClientRect();
		i = `polygon(0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,${e.left}px ${e.top}px,${e.left}px ${e.bottom}px,${e.right}px ${e.bottom}px,${e.right}px ${e.top}px,${e.left}px ${e.top}px)`;
	}
	return C.jsx("div", {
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
}), d5 = v.forwardRef(function(e, t) {
	let { keepMounted: n = !1, ...r } = e, i = p2(), a = i.useState("mounted"), o = i.useState("modal"), s = i.useState("open");
	return a || n ? C.jsx(n5.Provider, {
		value: n,
		children: C.jsxs(E4, {
			ref: t,
			...r,
			children: [a && o === !0 && C.jsx(u5, {
				ref: i.context.internalBackdropRef,
				inert: l5(!s)
			}), e.children]
		})
	}) : null;
}), f5 = {}, p5 = {}, m5 = "";
function h5(e, t) {
	return ec(e) ? e : t;
}
function g5(e, t, n) {
	return /hidden|clip/.test(e.getComputedStyle(h5(t, n)).overflowY);
}
function _5(e) {
	if (typeof document > "u") return !1;
	let t = gl(e);
	return xs(t).innerWidth - t.documentElement.clientWidth > 0;
}
function v5(e) {
	if (!(typeof CSS < "u" && CSS.supports && CSS.supports("scrollbar-gutter", "stable")) || typeof document > "u") return !1;
	let t = gl(e), n = t.documentElement, r = h5(n, t.body), i = r.style.overflowY, a = n.style.scrollbarGutter;
	n.style.scrollbarGutter = "stable", r.style.overflowY = "scroll";
	let o = r.offsetWidth;
	r.style.overflowY = "hidden";
	let s = r.offsetWidth;
	return r.style.overflowY = i, n.style.scrollbarGutter = a, o === s;
}
function y5(e) {
	let t = gl(e), n = h5(t.documentElement, t.body), r = {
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
function b5(e) {
	let t = gl(e), n = t.documentElement, r = t.body, i = xs(n), a = 0, o = 0, s = !1, c = ly.create();
	if (b_ && (i.visualViewport?.scale ?? 1) !== 1) return () => {};
	function l() {
		let t = i.getComputedStyle(n), c = i.getComputedStyle(r), l = (t.scrollbarGutter || "").includes("both-edges") ? "stable both-edges" : "stable";
		a = n.scrollTop, o = n.scrollLeft, f5 = {
			scrollbarGutter: n.style.scrollbarGutter,
			overflowY: n.style.overflowY,
			overflowX: n.style.overflowX
		}, m5 = n.style.scrollBehavior, p5 = {
			position: r.style.position,
			height: r.style.height,
			width: r.style.width,
			boxSizing: r.style.boxSizing,
			overflowY: r.style.overflowY,
			overflowX: r.style.overflowX,
			scrollBehavior: r.style.scrollBehavior
		};
		let u = n.scrollHeight > n.clientHeight, d = n.scrollWidth > n.clientWidth, f = t.overflowY === "scroll" || c.overflowY === "scroll", p = t.overflowX === "scroll" || c.overflowX === "scroll", m = Math.max(0, i.innerWidth - r.clientWidth), h = Math.max(0, i.innerHeight - r.clientHeight), g = parseFloat(c.marginTop) + parseFloat(c.marginBottom), _ = parseFloat(c.marginLeft) + parseFloat(c.marginRight), v = h5(n, r);
		(s = v5(e)) ? (n.style.scrollbarGutter = l, v.style.overflowY = "hidden", v.style.overflowX = "hidden") : (Object.assign(n.style, {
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
		Object.assign(n.style, f5), Object.assign(r.style, p5), s || (n.scrollTop = a, n.scrollLeft = o, n.removeAttribute("data-base-ui-scroll-locked"), n.style.scrollBehavior = m5);
	}
	l();
	let d = S2(i, "resize", function() {
		u(), c.request(l);
	});
	return () => {
		c.cancel(), u(), typeof i.removeEventListener == "function" && d();
	};
}
var x5 = new class {
	lockCount = 0;
	restore = null;
	timeoutLock = ay.create();
	timeoutUnlock = ay.create();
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
		let t = gl(e), n = t.documentElement, r = t.body, i = xs(n);
		if (g5(i, n, r)) {
			let t = new i.MutationObserver(() => {
				g5(i, n, r) || (t.disconnect(), this.restore = null, this.lock(e));
			}), a = { attributes: !0 };
			t.observe(n, a), t.observe(r, a), this.restore = () => t.disconnect();
			return;
		}
		let a = h_ || !_5(e);
		this.restore = a ? y5(e) : b5(e);
	}
}();
function S5(e = !0, t = null) {
	q(() => {
		if (e) return x5.acquire(t);
	}, [e, t]);
}
// node_modules/@base-ui/react/dialog/root/useDialogRoot.mjs
function C5({ store: e, parentContext: t, isDrawer: n }) {
	let r = e.useState("open"), i = e.useState("mounted"), a = e.useState("disablePointerDismissal"), o = e.useState("modal"), s = e.useState("popupElement"), c = e.useState("floatingRootContext"), [l, u] = v.useState(0), [d, f] = v.useState(0), p = l === 0, m = S3(c, {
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
			let n = T_(t);
			if (p && !a) {
				if (o) {
					let t = e.context.internalBackdropRef.current, r = e.context.backdropRef.current;
					return t || r ? t === n || r === n || Q(n, s) && !n?.hasAttribute("data-base-ui-portal") : !0;
				}
				return !0;
			}
			return !1;
		},
		escapeKey: p
	});
	return S5(r && o === !0, s), e.useContextCallback("onNestedDialogOpen", (t, n) => {
		(e.select("open") || e.select("mounted")) && (u(t), f(n));
	}), q(() => {
		!r && !i && (u(0), f(0));
	}, [r, i]), q(() => (t?.onNestedDialogOpen && r && t.onNestedDialogOpen(l + 1, d + +!!n), () => {
		t?.onNestedDialogOpen && r && t.onNestedDialogOpen(0, 0);
	}), [
		n,
		r,
		l,
		d,
		t
	]), u6(e, {
		activeTriggerProps: m.reference,
		inactiveTriggerProps: m.trigger,
		popupProps: m.floating,
		nestedOpenDialogCount: l,
		nestedOpenDrawerCount: d
	}), null;
}
// node_modules/@base-ui/react/dialog/store/DialogStore.mjs
var w5 = {
	...cb,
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
}, T5 = class extends eb {
	constructor(e, t, n) {
		let r = new f6(), i = E5(e, r, t, n);
		super(i, e7(r), w5);
	}
	setOpen = (e, t) => {
		t.preventUnmountOnClose = () => {
			this.set("preventUnmountingOnClose", !0);
		}, !e && t.trigger == null && this.state.activeTriggerId != null && (t.trigger = this.state.activeTriggerElement ?? void 0), this.context.onOpenChange?.(e, t), t.isCanceled || (this.state.floatingRootContext.dispatchOpenChange(e, t), this.update(i6(this.state, e, t.trigger)));
	};
};
function E5(e, t, n, r = !1) {
	return {
		...rb(t, n, r),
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
function e7(e) {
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
function t7(e, t) {
	let { children: n, open: r, defaultOpen: i = !1, onOpenChange: a, onOpenChangeComplete: o, disablePointerDismissal: s = !1, modal: c = !0, actionsRef: l, handle: u, triggerId: d, defaultTriggerId: f = null } = t, p = e === "drawer", m = e === "alert-dialog", h = m ? !0 : c, g = m || s, _ = m ? "alertdialog" : "dialog", y = p2(!0), b = {
		modal: h,
		disablePointerDismissal: g,
		nested: y != null,
		role: _
	}, x = e6((e, t) => new T5({
		open: i,
		openProp: r,
		activeTriggerId: f,
		triggerIdProp: d,
		...b
	}, e, t), !0);
	x.useControlledProp("openProp", r), x.useControlledProp("triggerIdProp", d), x.useSyncedValues(b), x.useContextCallback("onOpenChange", a), x.useContextCallback("onOpenChangeComplete", o);
	let S = x.useState("open"), w = x.useState("mounted"), T = x.useState("payload");
	d6(x, S), c6(x);
	let { forceUnmount: E } = l6(S, x);
	v.useImperativeHandle(l, () => ({
		unmount: E,
		close: () => x.setOpen(!1, $(s2))
	}), [E, x]);
	let D = S || w || u != null;
	return C.jsxs(f2.Provider, {
		value: x,
		children: [
			u && C.jsx(t6, {
				handle: u,
				store: x
			}),
			D && C.jsx(C5, {
				store: x,
				parentContext: y?.context,
				isDrawer: p
			}),
			typeof n == "function" ? n({ payload: T }) : n
		]
	});
}
// node_modules/@base-ui/react/dialog/root/DialogRoot.mjs
var n7 = y6(function(e) {
	return t7("dialog", e);
}), r7 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, id: a, ...o } = e, s = p2(), c = i_(a);
	return s.useSyncedValueWithCleanup("titleElementId", c), ru("h2", e, {
		ref: t,
		props: [{ id: c }, o]
	});
});
// node_modules/@base-ui/utils/useEnhancedClickHandler.mjs
function i7(e) {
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
function a7(e, t) {
	let { onClick: n, onPointerDown: r } = i7(K((n, r) => {
		(typeof e == "function" ? e() : e) || t(r || (h_ ? "touch" : ""));
	}));
	return v.useMemo(() => ({
		onClick: n,
		onPointerDown: r
	}), [n, r]);
}
// src/components/ui/sheet.tsx
function o7({ ...e }) {
	return C.jsx(n7, {
		"data-slot": "sheet",
		...e
	});
}
function s7({ ...e }) {
	return C.jsx(d5, {
		"data-slot": "sheet-portal",
		...e
	});
}
function c7({ className: e, ...t }) {
	return C.jsx(m2, {
		"data-slot": "sheet-overlay",
		className: G("bg-black/10 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 z-50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0", e),
		...t
	});
}
function l7({ className: e, children: t, side: n = "right", showCloseButton: r = !0, ...i }) {
	return C.jsxs(s7, { children: [C.jsx(c7, {}), C.jsxs(c5, {
		"data-slot": "sheet-content",
		"data-side": n,
		className: G("bg-popover text-popover-foreground fixed z-50 flex flex-col gap-4 bg-clip-padding text-sm shadow-lg transition duration-200 ease-in-out data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem]", e),
		...i,
		children: [t, r && C.jsxs(h2, {
			"data-slot": "sheet-close",
			render: C.jsx(pu, {
				variant: "ghost",
				className: "absolute top-3 right-3",
				size: "icon-sm"
			}),
			children: [C.jsx(ai, {}), C.jsx("span", {
				className: "sr-only",
				children: "Close"
			})]
		})]
	})] });
}
function u7({ className: e, ...t }) {
	return C.jsx("div", {
		"data-slot": "sheet-header",
		className: G("gap-0.5 p-4 flex flex-col", e),
		...t
	});
}
function d7({ className: e, ...t }) {
	return C.jsx(r7, {
		"data-slot": "sheet-title",
		className: G("text-foreground text-base font-medium ", e),
		...t
	});
}
function f7({ className: e, ...t }) {
	return C.jsx(g2, {
		"data-slot": "sheet-description",
		className: G("text-muted-foreground text-sm", e),
		...t
	});
}
// node_modules/@base-ui/react/tooltip/root/TooltipRootContext.mjs
var p7 = v.createContext(void 0);
function m7(e) {
	let t = v.useContext(p7);
	if (t === void 0 && !e) throw Error(fl(72));
	return t;
}
// node_modules/@base-ui/react/tooltip/store/TooltipStore.mjs
var h7 = {
	...cb,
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
}, g7 = class extends eb {
	constructor(e, t, n) {
		let r = new f6();
		super(_7(e, r, t, n), v7(r), h7);
	}
	setOpen = (e, t) => {
		o6(this, e, t, { extraState: { openChangeReason: t.reason } });
	};
	cancelPendingOpen(e) {
		this.state.floatingRootContext.dispatchOpenChange(!1, $(Cy, e));
	}
};
function _7(e, t, n, r = !1) {
	return {
		...rb(t, n, r),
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
function v7(e) {
	return {
		popupRef: v.createRef(),
		onOpenChange: void 0,
		onOpenChangeComplete: void 0,
		triggerElements: e
	};
}
// node_modules/@base-ui/react/tooltip/root/TooltipRoot.mjs
var y7 = y6(function(e) {
	let { disabled: t = !1, defaultOpen: n = !1, open: r, disableHoverablePopup: i = !1, trackCursorAxis: a = "none", actionsRef: o, onOpenChange: s, onOpenChangeComplete: c, handle: l, triggerId: u, defaultTriggerId: d = null, children: f } = e, p = e6((e, t) => new g7({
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
	}), c6(p, { closeOnActiveTriggerUnmount: !0 });
	let { forceUnmount: b, transitionStatus: x } = l6(h, p), S = p.useState("isInstantPhase"), w = p.useState("instantType"), T = p.useState("lastOpenChangeReason"), E = v.useRef(null);
	q(() => {
		m && t && p.setOpen(!1, $(o2));
	}, [
		m,
		t,
		p
	]), q(() => {
		x === "ending" && T === "none" || x !== "ending" && S ? (w !== "delay" && (E.current = w), p.set("instantType", "delay")) : E.current !== null && (p.set("instantType", E.current), E.current = null);
	}, [
		x,
		S,
		T,
		w,
		p
	]), q(() => {
		h && (g ?? p.set("payload", void 0));
	}, [
		p,
		g,
		h
	]), v.useImperativeHandle(o, () => ({
		unmount: b,
		close: () => p.setOpen(!1, $(s2))
	}), [b, p]);
	let D = h || _ || !t && a !== "none";
	return C.jsxs(p7.Provider, {
		value: p,
		children: [
			l && C.jsx(t6, {
				handle: l,
				store: p
			}),
			D && C.jsx(b7, {
				store: p,
				disabled: t,
				trackCursorAxis: a
			}),
			typeof f == "function" ? f({ payload: y }) : f
		]
	});
});
function b7({ store: e, disabled: t, trackCursorAxis: n }) {
	let r = e.useState("floatingRootContext"), i = S3(r, {
		enabled: !t,
		referencePress: () => e.select("closeOnClick")
	}), a = b3(r, {
		enabled: !t && n !== "none",
		axis: n === "none" ? void 0 : n
	}), o = v.useMemo(() => Ec(a.reference, i.reference), [a.reference, i.reference]);
	return u6(e, {
		activeTriggerProps: o,
		inactiveTriggerProps: o,
		popupProps: i.floating ?? tu
	}), null;
}
// node_modules/@base-ui/react/tooltip/provider/TooltipProviderContext.mjs
var x7 = v.createContext(void 0), S7 = "data-base-ui-tooltip-trigger";
function C7(e) {
	let t = T_(e);
	return ws(t) ? t : null;
}
var w7 = b6(function(e, t) {
	let { render: n, className: r, style: i, handle: a, payload: o, disabled: s, delay: c, closeOnClick: l = !0, closeDelay: u, id: d, ...f } = e, p = m7(!0), m = lb(a) ?? p;
	if (!m) throw Error(fl(82));
	let h = i_(d), g = m.useState("isTriggerActive", h), _ = m.useState("isOpenedByTrigger", h), y = m.useState("floatingRootContext"), b = v.useRef(null), x = u ?? 0, { registerTrigger: S, isMountedByThisTrigger: C } = s6(h, b, m, {
		payload: o,
		closeOnClick: l,
		closeDelay: x
	}), w = v.useContext(x7), { activeIdRef: T, delayRef: E, isInstantPhase: D, hasProvider: O } = x2(y, { open: _ }), k = _b(y);
	m.useSyncedValue("isInstantPhase", D);
	let A = m.useState("disabled"), j = s ?? A, M = w2(j), N = m.useState("trackCursorAxis"), P = m.useState("disableHoverablePopup"), F = v.useRef(!1), I = oy(), L = v.useRef(void 0);
	function R() {
		return O && T.current != null ? 0 : c ?? w ?? 600;
	}
	function z(e) {
		let t = b.current;
		if (!t || !e) return !1;
		let n = w_(e, `[${S7}]`);
		return n !== null && n !== t && Q(t, n);
	}
	let ee = bb(y, {
		enabled: !j,
		mouseOnly: !0,
		move: !1,
		handleClose: !P && N !== "both" ? o8() : null,
		restMs: R,
		delay() {
			return u == null && O ? { close: _2(E.current, "close") } : { close: x };
		},
		triggerElementRef: b,
		isActiveTrigger: g,
		isClosing: () => m.select("transitionStatus") === "ending",
		shouldOpen() {
			return !F.current;
		}
	}), te = fb(y, { enabled: !j }).reference, B = (e) => {
		let t = F.current, n = C7(e), r = function(e) {
			let t = z(e);
			return F.current = t, t && (k.openChangeTimeout.clear(), k.restTimeout.clear(), k.restTimeoutPending = !1, I.clear()), t;
		}(n), i = b.current, a = i && n && Q(i, n);
		if (r && m.select("open") && m.select("lastOpenChangeReason") === "trigger-hover") m.setOpen(!1, $(wy, e));
		else if (t && !r && a && !M.current && !m.select("open") && i && r0(L.current)) {
			let t = () => {
				F.current || M.current || m.select("open") || m.setOpen(!0, $(wy, e, i));
			}, n = R();
			n === 0 ? (I.clear(), t()) : I.start(n, t);
		}
	}, ne = m.useState("appliedTriggerProps", C || N !== "none");
	return ru("button", e, {
		state: { open: _ },
		ref: [
			t,
			S,
			b
		],
		props: [
			ee,
			te,
			ne,
			{
				onMouseOver(e) {
					B(e.nativeEvent);
				},
				onFocus(e) {
					z(C7(e.nativeEvent)) && e.preventBaseUIHandler();
				},
				onMouseLeave() {
					F.current = !1, I.clear(), L.current = void 0;
				},
				onPointerEnter(e) {
					L.current = e.pointerType;
				},
				onPointerDown(e) {
					L.current = e.pointerType, m.set("closeOnClick", l), l && !m.select("open") && m.cancelPendingOpen(e.nativeEvent);
				},
				onClick(e) {
					l && !m.select("open") && m.cancelPendingOpen(e.nativeEvent);
				},
				id: h,
				[v1]: j ? "" : void 0,
				[S7]: j ? void 0 : ""
			},
			f
		],
		stateAttributesMapping: m1
	});
}), T7 = v.createContext(void 0);
function E7() {
	let e = v.useContext(T7);
	if (e === void 0) throw Error(fl(70));
	return e;
}
// node_modules/@base-ui/react/utils/FloatingPortalLite.mjs
var e9 = v.forwardRef(function(e, t) {
	let { children: n, container: r, className: i, render: a, style: o, ...s } = e, { node: c, subtree: l } = T4({
		container: r,
		ref: t,
		componentProps: e,
		elementProps: s
	});
	return !l && !c ? null : C.jsxs(v.Fragment, { children: [l, c && py.createPortal(n, c)] });
}), t9 = v.forwardRef(function(e, t) {
	let { keepMounted: n = !1, ...r } = e;
	return m7().useState("mounted") || n ? C.jsx(T7.Provider, {
		value: n,
		children: C.jsx(e9, {
			ref: t,
			...r
		})
	}) : null;
}), n9 = v.createContext(void 0);
function r9() {
	let e = v.useContext(n9);
	if (e === void 0) throw Error(fl(71));
	return e;
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useFloating.mjs
function i9(e) {
	let { nodeId: t, externalTree: n, rootContext: r } = e, i = r.useState("referenceElement"), a = r.useState("floatingElement"), o = r.useState("domReferenceElement"), s = r.useState("open"), c = r.useState("floatingId"), [l, u] = v.useState(null), d = v.useRef(null), f = a3(n), p = v.useMemo(() => ({
		reference: i,
		floating: a,
		domReference: o
	}), [
		i,
		a,
		o
	]), m = Cx({
		...e,
		elements: {
			...p,
			...l && { reference: l }
		}
	}), h = v.useCallback((e) => {
		let t = ws(e) ? {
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
	return q(() => {
		o && (d.current = o);
	}, [o]), q(() => {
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
var a9 = v.createContext(void 0);
function o9() {
	return v.useContext(a9)?.direction ?? "ltr";
}
// node_modules/@base-ui/react/floating-ui-react/middleware/arrow.mjs
var s9 = (e) => ({
	name: "arrow",
	options: e,
	async fn(t) {
		let { x: n, y: r, placement: i, rects: a, platform: o, elements: s, middlewareData: c } = t, { element: l, padding: u = 0 } = f0(e, t) || {};
		if (l == null) return {};
		let d = E0(u), f = {
			x: n,
			y: r
		}, p = v0(i), m = g0(p), h = await o.getDimensions(l), g = p === "y", _ = g ? "top" : "left", v = g ? "bottom" : "right", y = g ? "clientHeight" : "clientWidth", b = a.reference[m] + a.reference[p] - f[p] - a.floating[m], x = f[p] - a.reference[p], S = s.floating[y] || a.floating[m], C = b / 2 - x / 2, w = S / 2 - h[m] / 2 - 1, T = Math.min(d[_], w), E = Math.min(d[v], w), D = T, O = S - h[m] - E, k = S / 2 - h[m] / 2 + C, A = d0(D, k, O), j = !c.arrow && m0(i) != null && k !== A && a.reference[m] / 2 - (k < D ? T : E) - h[m] / 2 < 0, M = j ? k < D ? k - D : k - O : 0;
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
}), c9 = (e, t) => {
	let { name: n, fn: r } = s9(e);
	return {
		name: n,
		fn: r,
		options: [e, t]
	};
}, l9 = {
	name: "hide",
	async fn(e) {
		let { width: t, height: n, x: r, y: i } = e.rects.reference, a = t === 0 && n === 0 && r === 0 && i === 0, o = await e.platform.detectOverflow(e, { elementContext: "reference" });
		return { data: { referenceHidden: o.top - n >= 0 || o.right - t >= 0 || o.bottom - n >= 0 || o.left - t >= 0 || a } };
	}
}, u9 = {
	sideX: "left",
	sideY: "top"
}, d9 = "--anchor-width", f9 = "--anchor-height", p9 = "--transform-origin", m9 = "--available-width", h9 = "--available-height";
function g9(e, t, n) {
	let r = e === "inline-start" || e === "inline-end";
	return {
		top: "top",
		right: r ? n ? "inline-start" : "inline-end" : "right",
		bottom: "bottom",
		left: r ? n ? "inline-end" : "inline-start" : "left"
	}[t];
}
function _9(e, t, n) {
	let { rects: r, placement: i } = e;
	return {
		side: g9(t, p0(i), n),
		align: m0(i) || "center",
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
function v9(e) {
	return y9(e, i9);
}
function y9(e, t) {
	let { anchor: n, positionMethod: r = "absolute", side: i = "bottom", sideOffset: a = 0, align: o = "center", alignOffset: s = 0, collisionBoundary: c, collisionPadding: l = 5, sticky: u = !1, arrowPadding: d = 5, disableAnchorTracking: f = !1, inline: p, keepMounted: m = !1, floatingRootContext: h, mounted: g, collisionAvoidance: _, shift: y, nodeId: b, adaptiveOrigin: x, lazyFlip: S = !1, externalTree: C } = e, w = _.side || "flip", T = _.align || "flip", E = _.fallbackAxisSide || "end", D = y?.crossAxis ?? !1, O = y?.rootBoundary, k = typeof n == "function" ? n : void 0, A = K(k), j = k ? A : n, M = w2(n), N = w2(g), P = o9() === "rtl", [F, I] = v.useState(null);
	!g && F !== null && I(null);
	let L = S === "placement", R = F ? p0(F) : null, z = F && L ? m0(F) || "center" : null, ee = R || {
		top: "top",
		right: "right",
		bottom: "bottom",
		left: "left",
		"inline-end": P ? "left" : "right",
		"inline-start": P ? "right" : "left"
	}[i], te = z || o, B = te === "center" ? ee : `${ee}-${te}`, ne = l;
	typeof ne == "number" ? ne = {
		top: ne,
		right: ne,
		bottom: ne,
		left: ne
	} : ne &&= {
		top: ne.top || 0,
		right: ne.right || 0,
		bottom: ne.bottom || 0,
		left: ne.left || 0
	};
	let re = +(i === "bottom"), ie = +(i === "top"), ae = +(i === "right"), oe = +(i === "left"), se = {
		boundary: c === "clipping-ancestors" ? "clippingAncestors" : c,
		padding: ne
	}, ce = v.useRef(null), V = w2(a), le = w2(s), ue = typeof a == "function" ? 0 : a, de = typeof s == "function" ? 0 : s, fe = [];
	p && fe.push(p), fe.push(wx((e) => {
		let t = _9(e, i, P), n = typeof V.current == "function" ? V.current(t) : V.current, r = typeof le.current == "function" ? le.current(t) : le.current;
		return {
			mainAxis: n,
			crossAxis: r,
			alignmentAxis: r
		};
	}, [
		ue,
		de,
		P,
		i
	]));
	let pe = T === "none" && w !== "shift", me = !pe && (u || D || w === "shift"), H = w === "none" ? null : e5({
		...se,
		padding: {
			top: ne.top + 1 + re,
			right: ne.right + 1 + oe,
			bottom: ne.bottom + 1 + ie,
			left: ne.left + 1 + ae
		},
		mainAxis: !D && w === "flip",
		crossAxis: T === "flip" && "alignment",
		fallbackAxisSideDirection: E
	}), he = pe ? null : Tx({
		...se,
		rootBoundary: O,
		mainAxis: T !== "none",
		crossAxis: me,
		limiter: u || D ? void 0 : Ex((e) => {
			if (!ce.current) return {};
			let { width: t, height: n } = ce.current.getBoundingClientRect(), r = _0(p0(e.placement)), i = r === "y" ? t : n, a = r === "y" ? ne.left + ne.right : ne.top + ne.bottom;
			return { offset: i / 2 + a / 2 };
		})
	}, [
		se,
		u,
		D,
		O,
		ne,
		T
	]);
	w === "shift" || T === "shift" || te === "center" ? fe.push(he, H) : fe.push(H, he), fe.push(t5({
		...se,
		apply({ elements: { floating: e }, availableWidth: t, availableHeight: n, rects: r }) {
			if (!N.current) return;
			let i = e.style;
			i.setProperty(m9, `${t}px`), i.setProperty(h9, `${n}px`);
			let a = xs(e).devicePixelRatio || 1, { x: o, y: s, width: c, height: l } = r.reference, u = (Math.round((o + c) * a) - Math.round(o * a)) / a, d = (Math.round((s + l) * a) - Math.round(s * a)) / a;
			i.setProperty(d9, `${u}px`), i.setProperty(f9, `${d}px`);
		}
	}), c9((e) => ({
		element: ce.current || gl(e.elements.floating).createElement("div"),
		padding: ce.current ? d : 0
	}), [d]), {
		name: "transformOrigin",
		fn(e) {
			let { elements: { floating: t }, middlewareData: n, placement: r, platform: o, rects: s, y: c } = e, l = p0(r), u = m0(r), d = _0(l) === "y", f = ce.current, p = typeof a == "function" ? a(_9(e, i, P)) : a, m;
			m = !f && u && Math.abs(d ? n.shift?.x || 0 : n.shift?.y || 0) <= 1 ? u === "start" === (d && o.isRTL?.(t) === !0) ? "100%" : "0%" : `${(d ? n.arrow?.x || 0 : n.arrow?.y || 0) + (d ? f?.clientWidth || 0 : f?.clientHeight || 0) / 2}px`;
			let h = l === "top" || l === "left" ? `calc(100% + ${p}px)` : `${-p}px`;
			return me && d && Math.abs(n.shift?.y || 0) > p && (h = `${s.reference.y + s.reference.height / 2 - c}px`), t.style.setProperty(p9, d ? `${m} ${h}` : `${h} ${m}`), {};
		}
	}, l9, x), q(() => {
		!g && h && h.update({
			referenceElement: null,
			floatingElement: null,
			domReferenceElement: null,
			positionReference: null
		});
	}, [g, h]);
	let ge = v.useMemo(() => ({
		ancestorScroll: !f,
		elementResize: !f && typeof ResizeObserver < "u",
		layoutShift: !f && typeof IntersectionObserver < "u"
	}), [f]), { refs: _e, elements: ve, x: ye, y: be, middlewareData: xe, update: Se, placement: Ce, context: we, isPositioned: Te, floatingStyles: Ee } = t({
		rootContext: h,
		open: m ? g : void 0,
		placement: B,
		middleware: fe,
		strategy: r,
		whileElementsMounted: m ? void 0 : (...e) => dx(...e, ge),
		nodeId: b,
		externalTree: C
	}), { sideX: et, sideY: tt } = xe.adaptiveOrigin || u9, nt = Te ? r : "fixed", rt = v.useMemo(() => {
		let e;
		return e = Te ? x ? {
			position: nt,
			[et]: ye,
			[tt]: be
		} : {
			...Ee,
			position: nt
		} : {
			position: nt,
			top: 0,
			left: 0
		}, e[m9] = "100vw", e[h9] = "100vh", Te || (e.opacity = 0), e;
	}, [
		x,
		nt,
		et,
		ye,
		tt,
		be,
		Ee,
		Te
	]), it = v.useRef(null);
	q(() => {
		if (!g) return;
		let e = M.current, t = typeof e == "function" ? e() : e, n = (b9(t) ? t.current : t) || null;
		n !== it.current && (_e.setPositionReference(n), it.current = n);
	}, [
		g,
		_e,
		j,
		M
	]), v.useEffect(() => {
		if (!g) return;
		let e = M.current;
		typeof e != "function" && b9(e) && e.current !== it.current && (_e.setPositionReference(e.current), it.current = e.current);
	}, [
		g,
		_e,
		j,
		M
	]), v.useEffect(() => {
		if (m && g && ve.reference && ve.floating) return dx(ve.reference, ve.floating, Se, ge);
	}, [
		m,
		g,
		ve,
		Se,
		ge
	]);
	let at = p0(Ce), ot = g9(i, at, P), st = m0(Ce) || "center", ct = !!xe.hide?.referenceHidden;
	q(() => {
		S && g && Te && (at !== ee || L && st !== te) && I(Ce);
	}, [
		S,
		L,
		g,
		Te,
		Ce,
		at,
		st,
		ee,
		te
	]);
	let lt = v.useMemo(() => ({
		position: "absolute",
		top: xe.arrow?.y,
		left: xe.arrow?.x
	}), [xe.arrow]), ut = xe.arrow?.centerOffset !== 0;
	return v.useMemo(() => ({
		positionerStyles: rt,
		arrowStyles: lt,
		arrowRef: ce,
		arrowUncentered: ut,
		side: ot,
		align: st,
		physicalSide: at,
		anchorHidden: ct,
		refs: _e,
		context: we,
		isPositioned: Te,
		update: Se
	}), [
		rt,
		lt,
		ce,
		ut,
		ot,
		st,
		at,
		ct,
		_e,
		we,
		Te,
		Se
	]);
}
function b9(e) {
	return e != null && "current" in e;
}
// node_modules/@base-ui/react/internals/getDisabledMountTransitionStyles.mjs
function x9(e) {
	return e === "starting" ? _4 : tu;
}
// node_modules/@base-ui/react/utils/usePositioner.mjs
function S9(e, t, { styles: n, transitionStatus: r, props: i, refs: a, hidden: o, inert: s = !1 }) {
	let c = { ...n };
	return s && (c.pointerEvents = "none"), ru("div", e, {
		state: t,
		ref: a,
		props: [
			{
				role: "presentation",
				hidden: o,
				style: c
			},
			x9(r),
			i
		],
		stateAttributesMapping: g1
	});
}
// node_modules/@base-ui/react/tooltip/positioner/TooltipPositioner.mjs
var C9 = v.forwardRef(function(e, t) {
	let { render: n, className: r, anchor: i, positionMethod: a = "absolute", side: o = "top", align: s = "center", sideOffset: c = 0, alignOffset: l = 0, collisionBoundary: u = "clipping-ancestors", collisionPadding: d = 5, arrowPadding: f = 5, sticky: p = !1, disableAnchorTracking: m = !1, collisionAvoidance: h = b4, style: g, ..._ } = e, y = m7(), b = E7(), x = y.useState("open"), S = y.useState("mounted"), w = y.useState("trackCursorAxis"), T = y.useState("disableHoverablePopup"), E = y.useState("floatingRootContext"), D = y.useState("instantType"), O = y.useState("transitionStatus"), k = v9({
		anchor: i,
		positionMethod: a,
		floatingRootContext: E,
		mounted: S,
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
	}), A = S9(e, v.useMemo(() => ({
		open: x,
		side: k.side,
		align: k.align,
		anchorHidden: k.anchorHidden,
		instant: w === "none" ? D : "tracking-cursor"
	}), [
		x,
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
		hidden: !S,
		inert: !x || w === "both" || T
	});
	return C.jsx(n9.Provider, {
		value: k,
		children: A
	});
}), w9 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e, o = m7(), { side: s, align: c } = r9(), l = o.useState("open"), u = o.useState("instantType"), d = o.useState("transitionStatus"), f = o.useState("popupProps"), p = o.useState("floatingRootContext"), m = o.useState("disabled"), h = o.useState("closeDelay");
	_y({
		open: l,
		ref: o.context.popupRef,
		onComplete() {
			l && o.context.onOpenChangeComplete?.(!0);
		}
	}), vb(p, {
		enabled: !m,
		closeDelay: h
	});
	let g = o.useStateSetter("popupElement");
	return ru("div", e, {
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
			T3,
			f,
			x9(d),
			a
		],
		stateAttributesMapping: _1
	});
}), T9 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e, o = m7(), { arrowRef: s, side: c, align: l, arrowUncentered: u, arrowStyles: d } = r9();
	return ru("div", e, {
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
		stateAttributesMapping: g1
	});
});
// src/components/ui/tooltip.tsx
function E9({ ...e }) {
	return C.jsx(y7, {
		"data-slot": "tooltip",
		...e
	});
}
function eS({ ...e }) {
	return C.jsx(w7, {
		"data-slot": "tooltip-trigger",
		...e
	});
}
function tS({ className: e, side: t = "top", sideOffset: n = 4, align: r = "center", alignOffset: i = 0, children: a, ...o }) {
	return C.jsx(t9, { children: C.jsx(C9, {
		align: r,
		alignOffset: i,
		side: t,
		sideOffset: n,
		className: "isolate z-50",
		children: C.jsxs(w9, {
			"data-slot": "tooltip-content",
			className: G("data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 w-fit max-w-xs origin-(--transform-origin) bg-foreground text-background", e),
			...o,
			children: [a, C.jsx(T9, { className: "size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 z-50 bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5" })]
		})
	}) });
}
// src/components/ui/sidebar.tsx
var nS = "sidebar_state", rS = 604800, iS = "16rem", aS = "18rem", oS = "3rem", sS = "b", cS = v.createContext(null);
function lS() {
	let e = v.useContext(cS);
	if (!e) throw Error("useSidebar must be used within a SidebarProvider.");
	return e;
}
function uS({ defaultOpen: e = !0, open: t, onOpenChange: n, className: r, style: i, children: a, ...o }) {
	let s = hg(), [c, l] = v.useState(!1), [u, d] = v.useState(e), f = t ?? u, p = v.useCallback((e) => {
		let t = typeof e == "function" ? e(f) : e;
		n ? n(t) : d(t), document.cookie = `${nS}=${t}; path=/; max-age=${rS}`;
	}, [n, f]), m = v.useCallback(() => s ? l((e) => !e) : p((e) => !e), [
		s,
		p,
		l
	]);
	v.useEffect(() => {
		let e = (e) => {
			e.key === sS && (e.metaKey || e.ctrlKey) && (e.preventDefault(), m());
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
	return C.jsx(cS.Provider, {
		value: g,
		children: C.jsx("div", {
			"data-slot": "sidebar-wrapper",
			style: {
				"--sidebar-width": iS,
				"--sidebar-width-icon": oS,
				...i
			},
			className: G("group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar", r),
			...o,
			children: a
		})
	});
}
function dS({ side: e = "left", variant: t = "sidebar", collapsible: n = "offcanvas", className: r, children: i, dir: a, ...o }) {
	let { isMobile: s, state: c, openMobile: l, setOpenMobile: u } = lS();
	return n === "none" ? C.jsx("div", {
		"data-slot": "sidebar",
		className: G("flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground", r),
		...o,
		children: i
	}) : s ? C.jsx(o7, {
		open: l,
		onOpenChange: u,
		...o,
		children: C.jsxs(l7, {
			dir: a,
			"data-sidebar": "sidebar",
			"data-slot": "sidebar",
			"data-mobile": "true",
			className: "w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden",
			style: { "--sidebar-width": aS },
			side: e,
			children: [C.jsxs(u7, {
				className: "sr-only",
				children: [C.jsx(d7, { children: "Sidebar" }), C.jsx(f7, { children: "Displays the mobile sidebar." })]
			}), C.jsx("div", {
				className: "flex h-full w-full flex-col",
				children: i
			})]
		})
	}) : C.jsxs("div", {
		className: "group peer hidden text-sidebar-foreground md:block",
		"data-state": c,
		"data-collapsible": c === "collapsed" ? n : "",
		"data-variant": t,
		"data-side": e,
		"data-slot": "sidebar",
		children: [C.jsx("div", {
			"data-slot": "sidebar-gap",
			className: G("transition-[width] duration-200 ease-linear relative w-(--sidebar-width) bg-transparent", "group-data-[collapsible=offcanvas]:w-0", "group-data-[side=right]:rotate-180", t === "floating" || t === "inset" ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)")
		}), C.jsx("div", {
			"data-slot": "sidebar-container",
			"data-side": e,
			className: G("fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)] md:flex", t === "floating" || t === "inset" ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l", r),
			...o,
			children: C.jsx("div", {
				"data-sidebar": "sidebar",
				"data-slot": "sidebar-inner",
				className: "bg-sidebar group-data-[variant=floating]:ring-sidebar-border group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:shadow-sm group-data-[variant=floating]:ring-1 flex size-full flex-col",
				children: i
			})
		})]
	});
}
function fS({ className: e, onClick: t, ...n }) {
	let { toggleSidebar: r } = lS();
	return C.jsxs(pu, {
		"data-sidebar": "trigger",
		"data-slot": "sidebar-trigger",
		variant: "ghost",
		size: "icon-sm",
		className: G("", e),
		onClick: (e) => {
			t?.(e), r();
		},
		...n,
		children: [C.jsx(or, { className: "" }), C.jsx("span", {
			className: "sr-only",
			children: "Toggle Sidebar"
		})]
	});
}
function pS({ className: e, ...t }) {
	return C.jsx("main", {
		"data-slot": "sidebar-inset",
		className: G("bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2 relative flex w-full flex-1 flex-col", e),
		...t
	});
}
function mS({ className: e, ...t }) {
	return C.jsx("div", {
		"data-slot": "sidebar-header",
		"data-sidebar": "header",
		className: G("gap-2 p-2 flex flex-col", e),
		...t
	});
}
function hS({ className: e, ...t }) {
	return C.jsx("div", {
		"data-slot": "sidebar-footer",
		"data-sidebar": "footer",
		className: G("gap-2 p-2 flex flex-col", e),
		...t
	});
}
function gS({ className: e, ...t }) {
	return C.jsx("div", {
		"data-slot": "sidebar-content",
		"data-sidebar": "content",
		className: G("no-scrollbar gap-0 flex min-h-0 flex-1 flex-col overflow-auto group-data-[collapsible=icon]:overflow-hidden", e),
		...t
	});
}
function _S({ className: e, ...t }) {
	return C.jsx("div", {
		"data-slot": "sidebar-group",
		"data-sidebar": "group",
		className: G("p-2 relative flex w-full min-w-0 flex-col", e),
		...t
	});
}
function vS({ className: e, render: t, ...n }) {
	return pg({
		defaultTagName: "div",
		props: Ec({ className: G("text-sidebar-foreground/70 ring-sidebar-ring h-8 rounded-md px-2 text-xs font-medium transition-[margin,opacity] duration-200 ease-linear group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0 focus-visible:ring-2 [&>svg]:size-4 flex shrink-0 items-center outline-hidden [&>svg]:shrink-0", e) }, n),
		render: t,
		state: {
			slot: "sidebar-group-label",
			sidebar: "group-label"
		}
	});
}
function yS({ className: e, ...t }) {
	return C.jsx("ul", {
		"data-slot": "sidebar-menu",
		"data-sidebar": "menu",
		className: G("gap-0 flex w-full min-w-0 flex-col", e),
		...t
	});
}
function bS({ className: e, ...t }) {
	return C.jsx("li", {
		"data-slot": "sidebar-menu-item",
		"data-sidebar": "menu-item",
		className: G("group/menu-item relative", e),
		...t
	});
}
var xS = du("ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground gap-2 rounded-md p-2 text-left text-sm transition-[width,height,padding] group-has-data-[sidebar=menu-action]/menu-item:pr-8 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! focus-visible:ring-2 data-active:font-medium peer/menu-button group/menu-button flex w-full items-center overflow-hidden outline-hidden disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate", {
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
function SS({ render: e, isActive: t = !1, variant: n = "default", size: r = "default", tooltip: i, className: a, ...o }) {
	let { isMobile: s, state: c } = lS(), l = pg({
		defaultTagName: "button",
		props: Ec({ className: G(xS({
			variant: n,
			size: r
		}), a) }, o),
		render: i ? C.jsx(eS, { render: e }) : e,
		state: {
			slot: "sidebar-menu-button",
			sidebar: "menu-button",
			size: r,
			active: t
		}
	});
	return i ? (typeof i == "string" && (i = { children: i }), C.jsxs(E9, { children: [l, C.jsx(tS, {
		side: "right",
		align: "center",
		hidden: c !== "collapsed" || s,
		...i
	})] })) : l;
}
function CS({ className: e, ...t }) {
	return C.jsx("div", {
		"data-slot": "sidebar-menu-badge",
		"data-sidebar": "menu-badge",
		className: G("text-sidebar-foreground peer-hover/menu-button:text-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent-foreground pointer-events-none absolute right-1 flex h-5 min-w-5 rounded-md px-1 text-xs font-medium peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 flex items-center justify-center tabular-nums select-none group-data-[collapsible=icon]:hidden", e),
		...t
	});
}
// node_modules/@base-ui/utils/useControlled.mjs
function wS({ controlled: e, default: t, name: n, state: r = "value" }) {
	let { current: i } = v.useRef(e !== void 0), [a, o] = v.useState(() => t);
	return [i && e !== void 0 ? e : a, v.useCallback((e) => {
		i || o(e);
	}, [])];
}
// node_modules/@base-ui/react/switch/root/SwitchRootContext.mjs
var TS = v.createContext(void 0);
function ES() {
	let e = v.useContext(TS);
	if (e === void 0) throw Error(fl(63));
	return e;
}
// node_modules/@base-ui/react/switch/root/SwitchRootDataAttributes.mjs
var eC = "data-checked", tC = "data-unchecked", nC = {
	...bg,
	checked(e) {
		return e ? { [eC]: "" } : { [tC]: "" };
	}
}, rC = v.forwardRef(function(e, t) {
	let { checked: n, className: r, defaultChecked: i, "aria-labelledby": a, form: o, id: s, inputRef: c, name: l, nativeButton: u = !1, onCheckedChange: d, readOnly: f = !1, required: p = !1, disabled: m = !1, render: h, uncheckedValue: g, value: _, style: y, ...b } = e, { clearErrors: x } = Tg(), { state: S, setTouched: w, setDirty: T, validityData: E, setFilled: D, validationMode: O, disabled: k, name: A, validation: j } = Cg(), { labelId: M } = o_(), N = k || m, P = A ?? l, F = v.useRef(null), I = bl(F, c, j.inputRef), L = v.useRef(null), R = yy(N, L), z = i_(), ee = l_({ id: s }), te = u ? void 0 : ee, [B, ne] = wS({
		controlled: n,
		default: !!i,
		name: "Switch",
		state: "checked"
	});
	by(L, z, B, void 0, !N, l), q(() => {
		D(B);
	}, [B, D]), xy(B, () => {
		x(P), T(B !== E.initialValue), j.change(B);
	});
	let { getButtonProps: re, buttonRef: ie } = vl({
		disabled: N,
		native: u
	}), ae = s_(a, M, F, !u, te, b["aria-label"]), oe = {
		id: u ? ee : z,
		role: "switch",
		"aria-checked": B,
		"aria-readonly": f || void 0,
		"aria-required": p || void 0,
		"aria-labelledby": ae,
		onFocus() {
			R(!0);
		},
		onBlur() {
			let e = F.current;
			e && !N && (w(!0), R(!1), O === "onBlur" && j.commit(e.checked));
		},
		onClick(e) {
			if (f || N) return;
			e.preventDefault();
			let t = F.current;
			t && _l(t, e);
		}
	}, se = {
		...j.getValidationProps(N),
		checked: B,
		disabled: N,
		form: o,
		id: te,
		name: P,
		required: p,
		style: P ? t4 : e4,
		tabIndex: -1,
		type: "checkbox",
		"aria-hidden": !0,
		ref: I,
		onChange(e) {
			if (e.nativeEvent.defaultPrevented) return;
			if (f) {
				e.preventDefault();
				return;
			}
			let t = e.currentTarget.checked, n = $(Sy, e.nativeEvent);
			d?.(t, n), n.isCanceled || ne(t);
		},
		onClick(e) {
			e.stopPropagation();
		},
		onFocus() {
			L.current?.focus();
		},
		..._ === void 0 ? tu : { value: _ }
	}, ce = v.useMemo(() => ({
		...S,
		checked: B,
		disabled: N,
		readOnly: f,
		required: p
	}), [
		S,
		B,
		N,
		f,
		p
	]), V = ru("span", e, {
		state: ce,
		ref: [
			t,
			L,
			ie
		],
		props: [
			oe,
			b,
			re,
			(e) => j.getValidationProps(N, e)
		],
		stateAttributesMapping: nC
	});
	return C.jsxs(TS.Provider, {
		value: ce,
		children: [
			V,
			!B && P && g !== void 0 && C.jsx("input", {
				type: "hidden",
				form: o,
				name: P,
				value: g,
				disabled: N
			}),
			C.jsx("input", {
				...se,
				suppressHydrationWarning: !0
			})
		]
	});
}), iC = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e;
	return ru("span", e, {
		state: ES(),
		ref: t,
		stateAttributesMapping: nC,
		props: a
	});
});
// src/components/ui/switch.tsx
function aC({ className: e, size: t = "default", ...n }) {
	return C.jsx(rC, {
		"data-slot": "switch",
		"data-size": t,
		className: G("data-checked:bg-primary data-unchecked:bg-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 dark:data-unchecked:bg-input/80 shrink-0 rounded-full border border-transparent focus-visible:ring-3 aria-invalid:ring-3 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:border-transparent data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] peer group/switch relative inline-flex items-center transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-disabled:cursor-not-allowed data-disabled:opacity-50", e),
		...n,
		children: C.jsx(iC, {
			"data-slot": "switch-thumb",
			className: "bg-background dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground rounded-full group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 pointer-events-none block ring-0 transition-transform"
		})
	});
}
// src/components/workbench/theme-toggle.tsx
var oC = "wb-theme", sC = "relative after:absolute after:-inset-1 after:content-['']";
function cC() {
	try {
		let e = localStorage.getItem(oC);
		if (e) return e === "dark";
	} catch {}
	return typeof window < "u" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}
function lC() {
	typeof document < "u" && document.documentElement.classList.toggle("dark", cC());
}
var uC = (e) => {
	let t = new MutationObserver(e);
	return t.observe(document.documentElement, {
		attributes: !0,
		attributeFilter: ["class"]
	}), () => t.disconnect();
};
function dC() {
	let e = v.useSyncExternalStore(uC, () => document.documentElement.classList.contains("dark"), () => !1);
	return v.useEffect(lC, []), C.jsxs("label", {
		className: "flex items-center gap-2 text-sm text-muted-foreground",
		children: [
			C.jsx(ir, {
				className: "size-4",
				"aria-hidden": !0
			}),
			C.jsx("span", {
				className: "sr-only",
				children: "Dark mode"
			}),
			C.jsx(aC, {
				className: sC,
				checked: e,
				onCheckedChange: (e) => {
					(function(e) {
						document.documentElement.classList.toggle("dark", e);
						try {
							localStorage.setItem(oC, e ? "dark" : "light");
						} catch {}
					})(e), J("theme.toggle", { dark: e });
				}
			})
		]
	});
}
// src/components/workbench/app-shell.tsx
function fC({ className: e }) {
	return C.jsx(fS, {
		className: G("-ml-1.5 size-8 shrink-0 md:hidden", e),
		"aria-label": "Open navigation",
		onClick: () => J("nav.toggle")
	});
}
function pC({ brand: e, status: t, groups: n, active: r, onNavigate: i, actions: a, nav: o, footer: s, header: c, aside: l, trigger: u = "shell", children: d }) {
	return v.useEffect(lC, []), C.jsxs(uS, { children: [C.jsxs(dS, {
		className: "border-r-0",
		children: [
			C.jsxs(mS, {
				className: "px-4 pb-2 pt-5",
				children: [C.jsxs("div", {
					className: "flex items-center gap-2.5",
					children: [C.jsx("span", {
						className: "wb-glow grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground",
						children: C.jsx(br, { className: "size-4" })
					}), C.jsxs("div", {
						className: "leading-tight",
						children: [C.jsx("div", {
							className: "font-display text-lg font-bold tracking-tight",
							children: e
						}), t && C.jsx("div", {
							className: "text-xs text-muted-foreground",
							children: t
						})]
					})]
				}), a && !o && C.jsx("div", {
					className: "flex gap-2 pt-4",
					children: a
				})]
			}),
			C.jsx(gS, {
				className: "px-1",
				children: o ?? n.map((e) => C.jsxs(_S, { children: [C.jsx(vS, {
					className: "text-xs font-medium",
					children: e.label
				}), C.jsx(yS, { children: e.items.map(({ id: e, label: t, icon: n, count: a }) => C.jsxs(bS, { children: [C.jsxs(SS, {
					isActive: e === r,
					onClick: () => {
						J("nav.open", { id: e }), i?.(e);
					},
					className: "h-9 text-muted-foreground hover:text-foreground data-[active=true]:bg-background data-[active=true]:font-medium data-[active=true]:text-foreground data-[active=true]:shadow-sm",
					children: [
						C.jsx(n, { className: G(e === r && "text-primary") }),
						" ",
						C.jsx("span", { children: t })
					]
				}), a !== void 0 && C.jsx(CS, {
					className: "text-xs font-normal tabular-nums text-muted-foreground",
					children: a
				})] }, e)) })] }, e.label))
			}),
			s && C.jsx(hS, {
				className: "p-3",
				children: s
			})
		]
	}), C.jsx(pS, {
		className: "wb-wash min-w-0",
		children: C.jsxs("div", {
			className: "flex-1 px-4 pb-[max(2rem,var(--wb-fab-clear,0px))] md:px-8",
			children: [
				u === "shell" && C.jsx("div", {
					className: "pt-3 md:hidden",
					children: C.jsx(fC, {})
				}),
				c,
				C.jsxs("div", {
					className: G("grid grid-cols-1 gap-6 pt-4", l && "xl:grid-cols-[minmax(0,1fr)_360px]"),
					children: [C.jsx("div", {
						className: "min-w-0 space-y-6",
						children: d
					}), l && C.jsx("div", {
						className: "min-w-0",
						children: l
					})]
				})
			]
		})
	})] });
}
// src/components/workbench/page-header.tsx
function mC({ crumbs: e = [], title: t, actions: n, lead: r }) {
	return C.jsxs("header", {
		className: "flex flex-wrap items-center gap-x-3 gap-y-3 pb-2 pt-4 md:pt-6",
		children: [C.jsxs("div", {
			className: "min-w-0 flex-1 md:flex-none",
			children: [(r || e.length > 0) && C.jsxs("div", {
				className: "flex min-w-0 items-center gap-1",
				children: [r, e.length > 0 && C.jsx("nav", {
					"aria-label": "Breadcrumb",
					className: "flex min-w-0 items-center gap-1 text-[13px] text-muted-foreground",
					children: e.map((e, t) => C.jsxs(v.Fragment, { children: [t > 0 && C.jsx(pt, {
						className: "size-3 shrink-0 opacity-60",
						"aria-hidden": !0
					}), C.jsx("span", {
						className: "truncate",
						children: e
					})] }, e))
				})]
			}), C.jsx("h1", {
				className: "text-balance font-display text-2xl font-semibold tracking-tight",
				children: t
			})]
		}), n && C.jsx("div", {
			className: "flex w-full items-center gap-3 md:ml-auto md:w-auto",
			children: n
		})]
	});
}
// node_modules/cmdk/dist/chunk-NZJY6EH4.mjs
var hC = 1, gC = .9, _C = .8, vC = .17, yC = .1, bC = .999, xC = .9999, SC = .99, CC = /[\\\/_+.#"@\[\(\{&]/, wC = /[\\\/_+.#"@\[\(\{&]/g, TC = /[\s-]/, EC = /[\s-]/g;
function ew(e, t, n, r, i, a, o) {
	if (a === t.length) return i === e.length ? hC : SC;
	var s = `${i},${a}`;
	if (o[s] !== void 0) return o[s];
	for (var c = r.charAt(a), l = n.indexOf(c, i), u = 0, d, f, p, m; l >= 0;) (d = ew(e, t, n, r, l + 1, a + 1, o)) > u && (l === i ? d *= hC : CC.test(e.charAt(l - 1)) ? (d *= _C, (p = e.slice(i, l - 1).match(wC)) && i > 0 && (d *= bC ** +p.length)) : TC.test(e.charAt(l - 1)) ? (d *= gC, (m = e.slice(i, l - 1).match(EC)) && i > 0 && (d *= bC ** +m.length)) : (d *= vC, i > 0 && (d *= bC ** +(l - i))), e.charAt(l) !== t.charAt(a) && (d *= xC)), (d < yC && n.charAt(l - 1) === r.charAt(a + 1) || r.charAt(a + 1) === r.charAt(a) && n.charAt(l - 1) !== r.charAt(a)) && (f = ew(e, t, n, r, l + 1, a + 2, o)) * yC > d && (d = f * yC), d > u && (u = d), l = n.indexOf(c, l + 1);
	return o[s] = u, u;
}
function tw(e) {
	return e.toLowerCase().replace(EC, " ");
}
// node_modules/@radix-ui/utils/dist/can-use-dom.mjs
var nw = !!(typeof window < "u" && window.document && window.document.createElement), rw = Object.defineProperty, iw = (e, t) => rw(e, "name", {
	value: t,
	configurable: !0
});
function aw(e, t, { checkForDefaultPrevented: n = !0 } = {}) {
	return iw(function(r) {
		if (e?.(r), n === !1 || !r || !r.defaultPrevented) return t?.(r);
	}, "handleEvent");
}
iw(aw, "composeEventHandlers"), iw(function(e) {
	if (!nw) throw Error("Cannot access window outside of the DOM");
	return e?.ownerDocument?.defaultView ?? window;
}, "getOwnerWindow");
function ow(e) {
	if (!nw) throw Error("Cannot access document outside of the DOM");
	return e?.ownerDocument ?? document;
}
iw(ow, "getOwnerDocument");
function sw(e, t = !1) {
	let { activeElement: n } = ow(e);
	if (!n?.nodeName) return null;
	if (cw(n) && n.contentDocument) return sw(n.contentDocument.body, t);
	if (t) {
		let e = n.getAttribute("aria-activedescendant");
		if (e) {
			let t = ow(n).getElementById(e);
			if (t) return t;
		}
	}
	return n;
}
iw(sw, "getActiveElement");
function cw(e) {
	return e.tagName === "IFRAME";
}
iw(cw, "isFrame");
// node_modules/@radix-ui/react-compose-refs/dist/index.mjs
var lw = Object.defineProperty, uw = (e, t) => lw(e, "name", {
	value: t,
	configurable: !0
});
function dw(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
uw(dw, "setRef");
function fw(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = dw(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : dw(e[t], null);
			}
		};
	};
}
uw(fw, "composeRefs");
function pw(...e) {
	return v.useCallback(fw(...e), e);
}
uw(pw, "useComposedRefs");
// node_modules/@radix-ui/react-context/dist/index.mjs
var mw = Object.defineProperty, hw = (e, t) => mw(e, "name", {
	value: t,
	configurable: !0
});
hw(function(e, t) {
	let n = v.createContext(t);
	n.displayName = e + "Context";
	let r = hw((e) => {
		let { children: t, ...r } = e, i = v.useMemo(() => r, Object.values(r));
		return C.jsx(n.Provider, {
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
	return hw(i, "useContext"), [r, i];
}, "createContext");
function gw(e, t = []) {
	let n = [];
	function r(t, r) {
		let i = v.createContext(r);
		i.displayName = t + "Context";
		let a = n.length;
		n = [...n, r];
		let o = hw((t) => {
			let { scope: n, children: r, ...o } = t, s = n?.[e]?.[a] || i, c = v.useMemo(() => o, Object.values(o));
			return C.jsx(s.Provider, {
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
		return hw(s, "useContext"), [o, s];
	}
	hw(r, "createContext");
	let i = hw(() => {
		let t = n.map((e) => v.createContext(e));
		return hw(function(n) {
			let r = n?.[e] || t;
			return v.useMemo(() => ({ [`__scope${e}`]: {
				...n,
				[e]: r
			} }), [n, r]);
		}, "useScope");
	}, "createScope");
	return i.scopeName = e, [r, _w(i, ...t)];
}
hw(gw, "createContextScope");
function _w(...e) {
	let t = e[0];
	if (e.length === 1) return t;
	let n = hw(() => {
		let n = e.map((e) => ({
			useScope: e(),
			scopeName: e.scopeName
		}));
		return hw(function(e) {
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
hw(_w, "composeContextScopes");
// node_modules/@radix-ui/react-use-layout-effect/dist/index.mjs
var vw = globalThis?.document ? v.useLayoutEffect : () => {}, yw = Object.defineProperty, bw = (e, t) => yw(e, "name", {
	value: t,
	configurable: !0
}), xw = v.useId || (() => void 0), Sw = 0;
function Cw(e) {
	let [t, n] = v.useState(xw());
	return vw(() => {
		e || n((e) => e ?? String(Sw++));
	}, [e]), e || (t ? `radix-${t}` : "");
}
bw(Cw, "useId");
// node_modules/@radix-ui/react-use-effect-event/dist/index.mjs
var ww = Object.defineProperty, Tw = (e, t) => ww(e, "name", {
	value: t,
	configurable: !0
}), Ew = v.useEffectEvent, eT = v.useInsertionEffect;
function tT(e) {
	if (typeof Ew == "function") return Ew(e);
	let t = v.useRef(() => {
		throw Error("Cannot call an event handler while rendering.");
	});
	return typeof eT == "function" ? eT(() => {
		t.current = e;
	}) : vw(() => {
		t.current = e;
	}), v.useMemo(() => ((...e) => t.current?.(...e)), []);
}
Tw(tT, "useEffectEvent");
// node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
var nT = Object.defineProperty, rT = (e, t) => nT(e, "name", {
	value: t,
	configurable: !0
}), iT = v.useInsertionEffect || vw;
function aT({ prop: e, defaultProp: t, onChange: n = rT(() => {}, "onChange"), caller: r }) {
	let [i, a, o] = oT({
		defaultProp: t,
		onChange: n
	}), s = e !== void 0;
	return [s ? e : i, v.useCallback((t) => {
		if (s) {
			let n = sT(t) ? t(e) : t;
			n !== e && o.current?.(n);
		} else a(t);
	}, [
		s,
		e,
		a,
		o
	])];
}
rT(aT, "useControllableState");
function oT({ defaultProp: e, onChange: t }) {
	let [n, r] = v.useState(e), i = v.useRef(n), a = v.useRef(t);
	return iT(() => {
		a.current = t;
	}, [t]), v.useEffect(() => {
		i.current !== n && (a.current?.(n), i.current = n);
	}, [n, i]), [
		n,
		r,
		a
	];
}
rT(oT, "useUncontrolledState");
function sT(e) {
	return typeof e == "function";
}
rT(sT, "isFunction");
var cT = Symbol("RADIX:SYNC_STATE");
rT(function(e, t, n, r) {
	let { prop: i, defaultProp: a, onChange: o, caller: s } = t, c = i !== void 0, l = tT(o), u = [{
		...n,
		state: a
	}];
	r && u.push(r);
	let [d, f] = v.useReducer((t, n) => {
		if (n.type === cT) return {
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
			type: cT,
			state: i
		});
	}, [
		i,
		d.state,
		c
	]), [h, f];
}, "useControllableStateReducer");
// node_modules/@radix-ui/utils/dist/type-checking.mjs
var lT = Object.defineProperty, uT = (e, t) => lT(e, "name", {
	value: t,
	configurable: !0
});
uT(function(e) {
	return !(!e || {}.toString.call(e) !== "[object Function]");
}, "isFunction");
function dT(e) {
	return typeof e == "object" && !!e && "then" in e;
}
uT(dT, "isPromiseLike");
// node_modules/@radix-ui/utils/dist/react.mjs
var fT = Object.defineProperty, pT = (e, t) => fT(e, "name", {
	value: t,
	configurable: !0
}), mT = v.use, hT = Symbol.for("react.lazy");
function gT(e) {
	return typeof e == "object" && !!e && "$$typeof" in e && e.$$typeof === hT && "_payload" in e && dT(e._payload);
}
pT(gT, "isLazyComponent");
function _T(e) {
	let t = e;
	for (; gT(t) && typeof mT == "function";) t = mT(t._payload);
	return t;
}
pT(_T, "useUnwrappedLazy");
// node_modules/@radix-ui/react-slot/dist/index.mjs
var vT = Object.defineProperty, yT = (e, t) => vT(e, "name", {
	value: t,
	configurable: !0
}), bT = v.use;
function xT(e) {
	let t = v.forwardRef((t, n) => {
		let { children: r, ...i } = t, a = null, o = !1, s = [];
		r = _T(r), v.Children.forEach(r, (e) => {
			if (ET(e)) {
				o = !0;
				let t = e, n = "child" in t.props ? t.props.child : t.props.children;
				for (; gT(n) && typeof bT == "function";) n = bT(n._payload);
				a = CT(t, n), s.push(a?.props?.children);
			} else s.push(e);
		}), a ? a = v.cloneElement(a, void 0, s) : !o && v.Children.count(r) === 1 && v.isValidElement(r) && (a = r);
		let c = a ? TT(a) : void 0, l = pw(n, c);
		if (!a) {
			if (r || r === 0) throw Error(o ? nE(e) : tE(e));
			return r;
		}
		let u = wT(i, a.props ?? {});
		return a.type !== v.Fragment && (u.ref = n ? l : c), v.cloneElement(a, u);
	});
	return t.displayName = `${e}.Slot`, t;
}
yT(xT, "createSlot");
var ST = Symbol.for("radix.slottable");
yT(function(e) {
	let t = yT((e) => "child" in e ? e.children(e.child) : e.children, "Slottable");
	return t.displayName = `${e}.Slottable`, t.__radixId = ST, t;
}, "createSlottable");
var CT = yT((e, t) => "child" in e.props ? v.isValidElement(t) ? v.cloneElement(t, void 0, e.props.children(t.props.children)) : null : v.isValidElement(t) ? t : null, "getSlottableElementFromSlottable");
function wT(e, t) {
	let n = { ...t };
	for (let r in t) {
		let i = e[r], a = t[r];
		/^on[A-Z]/.test(r) ? i && a ? n[r] = (...e) => {
			let t = a(...e);
			return i(...e), t;
		} : i && (n[r] = i) : r === "style" ? n[r] = {
			...i,
			...a
		} : r === "className" ? n[r] = [i, a].filter(Boolean).join(" ") : r === "aria-describedby" && (n[r] = eE(a, i));
	}
	return {
		...e,
		...n
	};
}
yT(wT, "mergeProps");
function TT(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
yT(TT, "getElementRef");
function ET(e) {
	return v.isValidElement(e) && typeof e.type == "function" && "__radixId" in e.type && e.type.__radixId === ST;
}
yT(ET, "isSlottable");
function eE(...e) {
	let t = new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
yT(eE, "concatAriaDescribedby");
var tE = yT((e) => `${e} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), nE = yT((e) => `${e} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), rE = Object.defineProperty, iE = (e, t) => rE(e, "name", {
	value: t,
	configurable: !0
}), aE = [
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
	let n = xT(`Primitive.${t}`), r = v.forwardRef((e, r) => {
		let { asChild: i, ...a } = e, o = i ? n : t;
		return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), C.jsx(o, {
			...a,
			ref: r
		});
	});
	return r.displayName = `Primitive.${t}`, {
		...e,
		[t]: r
	};
}, {});
function oE(e, t) {
	e && py.flushSync(() => e.dispatchEvent(t));
}
iE(oE, "dispatchDiscreteCustomEvent");
// node_modules/@radix-ui/react-use-callback-ref/dist/index.mjs
var sE = Object.defineProperty, cE = (e, t) => sE(e, "name", {
	value: t,
	configurable: !0
}), lE = v.useInsertionEffect;
function uE(e) {
	let t = v.useRef(e);
	return typeof lE == "function" ? lE(() => {
		t.current = e;
	}) : vw(() => {
		t.current = e;
	}), v.useMemo(() => ((...e) => t.current?.(...e)), []);
}
cE(uE, "useCallbackRef");
// node_modules/@radix-ui/react-dismissable-layer/dist/index.mjs
var dE = Object.defineProperty, fE = (e, t) => dE(e, "name", {
	value: t,
	configurable: !0
}), pE = "dismissableLayer.update", mE = "dismissableLayer.pointerDownOutside", hE = "dismissableLayer.focusOutside", gE, _E = v.createContext({
	layers: new Set(),
	layersWithOutsidePointerEventsDisabled: new Set(),
	branches: new Set(),
	dismissableSurfaces: new Set()
}), vE = v.forwardRef(fE(function(e, t) {
	let { disableOutsidePointerEvents: n = !1, deferPointerDownOutside: r = !1, onEscapeKeyDown: i, onPointerDownOutside: a, onFocusOutside: o, onInteractOutside: s, onDismiss: c, ...l } = e, u = v.useContext(_E), [d, f] = v.useState(null), p = d?.ownerDocument ?? globalThis?.document, [, m] = v.useState({}), h = pw(t, f), g = Array.from(u.layers), [_] = [...u.layersWithOutsidePointerEventsDisabled].slice(-1), y = _ ? g.indexOf(_) : -1, b = d ? g.indexOf(d) : -1, x = u.layersWithOutsidePointerEventsDisabled.size > 0 || n, S = b >= y, w = v.useRef(!1), T = SE((e) => {
		a?.(e), s?.(e), e.defaultPrevented || c?.();
	}, {
		ownerDocument: p,
		deferPointerDownOutside: r,
		isDeferredPointerDownOutsideRef: w,
		dismissableSurfaces: u.dismissableSurfaces,
		shouldHandlePointerDownOutside: v.useCallback((e) => {
			if (!(e instanceof Node)) return !1;
			let t = [...u.branches].some((t) => t.contains(e));
			return S && !t;
		}, [u.branches, S])
	}), E = CE((e) => {
		if (r && w.current) return;
		let t = e.target;
		[...u.branches].some((e) => e.contains(t)) || (o?.(e), s?.(e), e.defaultPrevented || c?.());
	}, p), D = d ? b === g.length - 1 : !1, O = uE((e) => {
		e.key === "Escape" && (e.isComposing || e.keyCode === 229 || (i?.(e), !e.defaultPrevented && c && (e.preventDefault(), c())));
	});
	return v.useEffect(() => {
		if (D) return p.addEventListener("keydown", O, { capture: !0 }), () => p.removeEventListener("keydown", O, { capture: !0 });
	}, [
		p,
		D,
		O
	]), v.useEffect(() => {
		if (d) return n && (u.layersWithOutsidePointerEventsDisabled.size === 0 && (gE = p.body.style.pointerEvents, p.body.style.pointerEvents = "none"), u.layersWithOutsidePointerEventsDisabled.add(d)), u.layers.add(d), wE(), () => {
			n && (u.layersWithOutsidePointerEventsDisabled.delete(d), u.layersWithOutsidePointerEventsDisabled.size === 0 && (p.body.style.pointerEvents = gE));
		};
	}, [
		d,
		p,
		n,
		u
	]), v.useEffect(() => () => {
		d && (u.layers.delete(d), u.layersWithOutsidePointerEventsDisabled.delete(d), wE());
	}, [d, u]), v.useEffect(() => {
		let e = fE(() => m({}), "handleUpdate");
		return document.addEventListener(pE, e), () => document.removeEventListener(pE, e);
	}, []), C.jsx(aE.div, {
		...l,
		ref: h,
		style: {
			pointerEvents: x ? S ? "auto" : "none" : void 0,
			...e.style
		},
		onFocusCapture: aw(e.onFocusCapture, E.onFocusCapture),
		onBlurCapture: aw(e.onBlurCapture, E.onBlurCapture),
		onPointerDownCapture: aw(e.onPointerDownCapture, T.onPointerDownCapture)
	});
}, "DismissableLayer")), yE = fE(() => {}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function bE() {
	let e = v.useContext(_E), [t, n] = v.useState(null);
	return v.useEffect(() => {
		if (t) return e.dismissableSurfaces.add(t), t.addEventListener("click", yE), () => {
			e.dismissableSurfaces.delete(t), t.removeEventListener("click", yE);
		};
	}, [t, e.dismissableSurfaces]), n;
}
fE(bE, "useDismissableLayerSurface");
var xE = fE(() => !0, "IS_TRUE");
function SE(e, t) {
	let { ownerDocument: n = globalThis?.document, deferPointerDownOutside: r = !1, isDeferredPointerDownOutsideRef: i, dismissableSurfaces: a, shouldHandlePointerDownOutside: o = xE } = t, s = uE(e), c = v.useRef(!1), l = v.useRef(!1), u = v.useRef(new Map()), d = v.useRef((e) => {});
	return v.useEffect(() => {
		let e = !0, t = new Set();
		function f() {
			l.current = !1, i.current = !1, u.current.clear();
		}
		fE(f, "resetOutsideInteraction");
		function p() {
			return Array.from(u.current.values()).some(Boolean);
		}
		fE(p, "isOutsideInteractionIntercepted");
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
		fE(m, "handleInteractionCapture");
		function h(e) {
			l.current && u.current.set(e.type, !1);
		}
		fE(h, "handleInteractionBubble");
		let g = fE((t) => {
			if (t.target && !c.current) {
				let a = function() {
					n.removeEventListener("click", d.current);
					let e = p();
					f(), e || TE(mE, s, m, { discrete: !0 });
				};
				if (fE(a, "handleAndDispatchPointerDownOutsideEvent"), !o(t.target)) {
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
	]), { onPointerDownCapture: fE(() => c.current = !0, "onPointerDownCapture") };
}
fE(SE, "usePointerDownOutside");
function CE(e, t = globalThis?.document) {
	let n = uE(e), r = v.useRef(!1);
	return v.useEffect(() => {
		let e = fE((e) => {
			e.target && !r.current && TE(hE, n, { originalEvent: e }, { discrete: !1 });
		}, "handleFocus");
		return t.addEventListener("focusin", e), () => t.removeEventListener("focusin", e);
	}, [t, n]), {
		onFocusCapture: fE(() => r.current = !0, "onFocusCapture"),
		onBlurCapture: fE(() => r.current = !1, "onBlurCapture")
	};
}
fE(CE, "useFocusOutside");
function wE() {
	let e = new CustomEvent(pE);
	document.dispatchEvent(e);
}
fE(wE, "dispatchUpdate");
function TE(e, t, n, { discrete: r }) {
	let i = n.originalEvent.target, a = new CustomEvent(e, {
		bubbles: !1,
		cancelable: !0,
		detail: n
	});
	t && i.addEventListener(e, t, { once: !0 }), r ? oE(i, a) : i.dispatchEvent(a);
}
fE(TE, "handleAndDispatchCustomEvent");
// node_modules/@radix-ui/react-focus-scope/dist/index.mjs
var EE = Object.defineProperty, eD = (e, t) => EE(e, "name", {
	value: t,
	configurable: !0
}), tD = "focusScope.autoFocusOnMount", nD = "focusScope.autoFocusOnUnmount", rD = {
	bubbles: !1,
	cancelable: !0
}, iD = v.forwardRef(eD(function(e, t) {
	let { loop: n = !1, trapped: r = !1, branches: i, onMountAutoFocus: a, onUnmountAutoFocus: o, ...s } = e, [c, l] = v.useState(null), u = uE(a), d = uE(o), f = v.useRef(null), p = pw(t, l), m = v.useRef(i);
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
			h(t) ? f.current = t : mD(f.current, { select: !0 });
		}
		eD(e, "handleFocusIn");
		function t(e) {
			if (g.paused || !c) return;
			let t = e.relatedTarget;
			t !== null && (h(t) || mD(f.current, { select: !0 }));
		}
		eD(t, "handleFocusOut");
		function n(e) {
			if (document.activeElement === document.body && !h(f.current)) {
				for (let t of e) if (t.removedNodes.length > 0) {
					mD(c);
					return;
				}
			}
		}
		eD(n, "handleMutations"), document.addEventListener("focusin", e), document.addEventListener("focusout", t);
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
			hD.add(g);
			let e = document.activeElement;
			if (!c.contains(e)) {
				let t = new CustomEvent(tD, rD);
				c.addEventListener(tD, u), c.dispatchEvent(t), t.defaultPrevented || (cD(vD(uD(c)), { select: !0 }), document.activeElement === e && mD(c));
			}
			return () => {
				c.removeEventListener(tD, u);
				let t = c.ownerDocument, n = CustomEvent;
				setTimeout(() => {
					let r = new n(nD, rD);
					c.addEventListener(nD, d), c.dispatchEvent(r), r.defaultPrevented || mD(e ?? t.body, { select: !0 }), c.removeEventListener(nD, d), hD.remove(g);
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
			let t = e.currentTarget, [r, a] = lD(t);
			r && a ? !e.shiftKey && i === a ? (e.preventDefault(), n && mD(r, { select: !0 })) : e.shiftKey && i === r && (e.preventDefault(), n && mD(a, { select: !0 })) : i === t && e.preventDefault();
		}
	}, [
		n,
		r,
		g.paused
	]);
	return C.jsx(aE.div, {
		tabIndex: -1,
		...s,
		ref: p,
		onKeyDown: _
	});
}, "FocusScope")), aD = v.createContext(null);
function oD({ registry: e, children: t }) {
	return e ? C.jsx(aD.Provider, {
		value: e,
		children: t
	}) : t;
}
eD(oD, "FocusScopeBranchProvider");
function sD() {
	let [e, t] = v.useState([]);
	return {
		nodes: e,
		registry: v.useMemo(() => ({
			add: eD((e) => t((t) => t.includes(e) ? t : [...t, e]), "add"),
			remove: eD((e) => t((t) => t.filter((t) => t !== e)), "remove")
		}), [])
	};
}
eD(sD, "useFocusScopeBranchRegistry"), eD(function(e) {
	let t = v.useContext(aD);
	v.useEffect(() => {
		if (e && t) return t.add(e), () => t.remove(e);
	}, [e, t]);
}, "useFocusScopeBranch");
function cD(e, { select: t = !1 } = {}) {
	let n = document.activeElement;
	for (let r of e) if (mD(r, { select: t }), document.activeElement !== n) return;
}
eD(cD, "focusFirst");
function lD(e) {
	let t = uD(e);
	return [dD(t, e), dD(t.reverse(), e)];
}
eD(lD, "getTabbableEdges");
function uD(e) {
	let t = [], n = e.ownerDocument.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: eD((e) => {
		let t = e.tagName === "INPUT" && e.type === "hidden";
		return e.disabled || e.hidden || t ? NodeFilter.FILTER_SKIP : e.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	}, "acceptNode") });
	for (; n.nextNode();) t.push(n.currentNode);
	return t;
}
eD(uD, "getTabbableCandidates");
function dD(e, t) {
	let n = typeof t.checkVisibility == "function" && t.checkVisibility({ checkVisibilityCSS: !0 });
	for (let r of e) if (!(n ? !r.checkVisibility({ checkVisibilityCSS: !0 }) : fD(r, { upTo: t }))) return r;
}
eD(dD, "findVisible");
function fD(e, { upTo: t }) {
	if (getComputedStyle(e).visibility === "hidden") return !0;
	for (; e;) {
		if (t !== void 0 && e === t) return !1;
		if (getComputedStyle(e).display === "none") return !0;
		e = e.parentElement;
	}
	return !1;
}
eD(fD, "isHidden");
function pD(e) {
	return e.tagName === "INPUT" && typeof e.select == "function";
}
eD(pD, "isSelectableInput");
function mD(e, { select: t = !1 } = {}) {
	if (e && e.focus) {
		let n = (e.ownerDocument ?? document).activeElement;
		e.focus({ preventScroll: !0 }), e !== n && pD(e) && t && e.select();
	}
}
eD(mD, "focus");
var hD = gD();
function gD() {
	let e = [];
	return {
		add(t) {
			let n = e[0];
			t !== n && n?.pause(), e = _D(e, t), e.unshift(t);
		},
		remove(t) {
			e = _D(e, t), e[0]?.resume();
		}
	};
}
eD(gD, "createFocusScopesStack");
function _D(e, t) {
	let n = [...e], r = n.indexOf(t);
	return r !== -1 && n.splice(r, 1), n;
}
eD(_D, "arrayRemove");
function vD(e) {
	return e.filter((e) => e.tagName !== "A");
}
eD(vD, "removeLinks");
// node_modules/@radix-ui/react-portal/dist/index.mjs
var yD = Object.defineProperty, bD = v.forwardRef(((e, t) => yD(e, "name", {
	value: t,
	configurable: !0
}))(function(e, t) {
	let { container: n, ...r } = e, [i, a] = v.useState(!1);
	vw(() => a(!0), []);
	let o = n || i && globalThis?.document?.body;
	return o ? py.createPortal(C.jsx(aE.div, {
		...r,
		ref: t
	}), o) : null;
}, "Portal")), xD = Object.defineProperty, SD = (e, t) => xD(e, "name", {
	value: t,
	configurable: !0
});
function CD(e, t) {
	return v.useReducer((e, n) => t[e][n] ?? e, e);
}
SD(CD, "useStateMachine");
var wD = SD((e) => {
	let { present: t, children: n } = e, r = TD(t), i = typeof n == "function" ? n({ present: r.isPresent }) : v.Children.only(n), a = eO(r.ref, nO(i));
	return typeof n == "function" || r.isPresent ? v.cloneElement(i, { ref: a }) : null;
}, "Presence");
function TD(e) {
	let [t, n] = v.useState(), r = v.useRef(null), i = v.useRef(e), a = v.useRef("none"), o = v.useRef(void 0), [s, c] = CD(e ? "mounted" : "unmounted", {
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
		s === "mounted" ? (a.current = o.current ?? tO(r.current), o.current = void 0) : a.current = "none";
	}, [s]), vw(() => {
		let t = r.current, n = i.current;
		if (n !== e) {
			let r = a.current, s = tO(t);
			e ? (o.current = s, c("MOUNT")) : s === "none" || t?.display === "none" ? c("UNMOUNT") : c(n && r !== s ? "ANIMATION_OUT" : "UNMOUNT"), i.current = e;
		}
	}, [e, c]), vw(() => {
		if (t) {
			let e, n = t.ownerDocument.defaultView ?? window, o = SD((a) => {
				let o = tO(r.current).includes(CSS.escape(a.animationName));
				if (a.target === t && o && (c("ANIMATION_END"), !i.current)) {
					let r = t.style.animationFillMode;
					t.style.animationFillMode = "forwards", e = n.setTimeout(() => {
						t.style.animationFillMode === "forwards" && (t.style.animationFillMode = r);
					});
				}
			}, "handleAnimationEnd"), s = SD((e) => {
				e.target === t && (a.current = tO(r.current));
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
				r.current = t, o.current = tO(t);
			} else r.current = null;
			n(e);
		}, [])
	};
}
SD(TD, "usePresence");
function ED(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
SD(ED, "setRef");
function eO(...e) {
	let t = v.useRef(e);
	return t.current = e, v.useCallback((e) => {
		let n = t.current, r = !1, i = n.map((t) => {
			let n = ED(t, e);
			return !r && typeof n == "function" && (r = !0), n;
		});
		if (r) return () => {
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				typeof t == "function" ? t() : ED(n[e], null);
			}
		};
	}, []);
}
SD(eO, "useStableComposedRefs");
function tO(e) {
	return e?.animationName || "none";
}
SD(tO, "getAnimationName");
function nO(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
SD(nO, "getElementRef");
// node_modules/@radix-ui/react-focus-guards/dist/index.mjs
var rO = Object.defineProperty, iO = (e, t) => rO(e, "name", {
	value: t,
	configurable: !0
}), aO = 0, oO = null;
iO(function(e) {
	return sO(), e.children;
}, "FocusGuards");
function sO() {
	v.useEffect(() => {
		oO ||= {
			start: cO(),
			end: cO()
		};
		let { start: e, end: t } = oO;
		return document.body.firstElementChild !== e && document.body.insertAdjacentElement("afterbegin", e), document.body.lastElementChild !== t && document.body.insertAdjacentElement("beforeend", t), aO++, () => {
			aO === 1 && (oO?.start.remove(), oO?.end.remove(), oO = null), aO = Math.max(0, aO - 1);
		};
	}, []);
}
iO(sO, "useFocusGuards");
function cO() {
	let e = document.createElement("span");
	return e.setAttribute("data-radix-focus-guard", ""), e.tabIndex = 0, e.style.outline = "none", e.style.opacity = "0", e.style.position = "fixed", e.style.pointerEvents = "none", e;
}
iO(cO, "createFocusGuard");
// node_modules/tslib/tslib.es6.mjs
var lO = function() {
	return (lO = Object.assign || function(e) {
		for (var t, n = 1, r = arguments.length; n < r; n++) for (var i in t = arguments[n]) Object.prototype.hasOwnProperty.call(t, i) && (e[i] = t[i]);
		return e;
	}).apply(this, arguments);
};
function uO(e, t) {
	var n = {};
	for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && t.indexOf(r) < 0 && (n[r] = e[r]);
	if (e != null && typeof Object.getOwnPropertySymbols == "function") for (var i = 0, r = Object.getOwnPropertySymbols(e); i < r.length; i++) t.indexOf(r[i]) < 0 && Object.prototype.propertyIsEnumerable.call(e, r[i]) && (n[r[i]] = e[r[i]]);
	return n;
}
function dO(e, t, n) {
	if (n || arguments.length === 2) for (var r = 0, i = t.length, a; r < i; r++) (a || !(r in t)) && (a ||= Array.prototype.slice.call(t, 0, r), a[r] = t[r]);
	return e.concat(a || Array.prototype.slice.call(t));
}
// node_modules/react-remove-scroll-bar/dist/es2015/constants.js
var fO = "right-scroll-bar-position", pO = "width-before-scroll-bar", mO = "with-scroll-bars-hidden", hO = "--removed-body-scroll-bar-size";
// node_modules/use-callback-ref/dist/es2015/assignRef.js
function gO(e, t) {
	return typeof e == "function" ? e(t) : e && (e.current = t), e;
}
// node_modules/use-callback-ref/dist/es2015/useRef.js
function _O(e, t) {
	var n = y.useState(function() {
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
var vO = typeof window < "u" ? y.useLayoutEffect : y.useEffect, yO = new WeakMap();
function bO(e, t) {
	var n = _O(t || null, function(t) {
		return e.forEach(function(e) {
			return gO(e, t);
		});
	});
	return vO(function() {
		var t = yO.get(n);
		if (t) {
			var r = new Set(t), i = new Set(e), a = n.current;
			r.forEach(function(e) {
				i.has(e) || gO(e, null);
			}), i.forEach(function(e) {
				r.has(e) || gO(e, a);
			});
		}
		yO.set(n, e);
	}, [e]), n;
}
// node_modules/use-sidecar/dist/es2015/medium.js
function xO(e) {
	return e;
}
function SO(e, t) {
	t === void 0 && (t = xO);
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
// node_modules/use-sidecar/dist/es2015/exports.js
var CO = function(e) {
	var t = e.sideCar, n = uO(e, ["sideCar"]);
	if (!t) throw Error("Sidecar: please provide `sideCar` property to import the right car");
	var r = t.read();
	if (!r) throw Error("Sidecar medium not found");
	return y.createElement(r, lO({}, n));
};
CO.isSideCarExport = !0;
// node_modules/react-remove-scroll/dist/es2015/medium.js
var wO = function(e) {
	e === void 0 && (e = {});
	var t = SO(null);
	return t.options = lO({
		async: !0,
		ssr: !1
	}, e), t;
}(), TO = function() {}, EO = y.forwardRef(function(e, t) {
	var n = y.useRef(null), r = y.useState({
		onScrollCapture: TO,
		onWheelCapture: TO,
		onTouchMoveCapture: TO
	}), i = r[0], a = r[1], o = e.forwardProps, s = e.children, c = e.className, l = e.removeScrollBar, u = e.enabled, d = e.shards, f = e.sideCar, p = e.noRelative, m = e.noIsolation, h = e.inert, g = e.allowPinchZoom, _ = e.as, v = _ === void 0 ? "div" : _, b = e.gapMode, x = uO(e, [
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
	]), S = f, C = bO([n, t]), w = lO(lO({}, x), i);
	return y.createElement(y.Fragment, null, u && y.createElement(S, {
		sideCar: wO,
		removeScrollBar: l,
		shards: d,
		noRelative: p,
		noIsolation: m,
		inert: h,
		setCallbacks: a,
		allowPinchZoom: !!g,
		lockRef: n,
		gapMode: b
	}), o ? y.cloneElement(y.Children.only(s), lO(lO({}, w), { ref: C })) : y.createElement(v, lO({}, w, {
		className: c,
		ref: C
	}), s));
});
EO.defaultProps = {
	enabled: !0,
	removeScrollBar: !0,
	inert: !1
}, EO.classNames = {
	fullWidth: pO,
	zeroRight: fO
};
var ek = function() {
	if (typeof __webpack_nonce__ < "u") return __webpack_nonce__;
};
// node_modules/react-style-singleton/dist/es2015/singleton.js
function tk() {
	if (!document) return null;
	var e = document.createElement("style");
	e.type = "text/css";
	var t = ek();
	return t && e.setAttribute("nonce", t), e;
}
var nk = function() {
	var e = 0, t = null;
	return {
		add: function(n) {
			e == 0 && (t = tk()) && (function(e, t) {
				e.styleSheet ? e.styleSheet.cssText = t : e.appendChild(document.createTextNode(t));
			}(t, n), function(e) {
				(document.head || document.getElementsByTagName("head")[0]).appendChild(e);
			}(t)), e++;
		},
		remove: function() {
			!--e && t && (t.parentNode && t.parentNode.removeChild(t), t = null);
		}
	};
}, rk = function() {
	var e = nk();
	return function(t, n) {
		y.useEffect(function() {
			return e.add(t), function() {
				e.remove();
			};
		}, [t && n]);
	};
}, ik = function() {
	var e = rk();
	return function(t) {
		return e(t.styles, t.dynamic), null;
	};
}, ak = {
	left: 0,
	top: 0,
	right: 0,
	gap: 0
}, ok = function(e) {
	return parseInt(e || "", 10) || 0;
}, sk = function(e) {
	var t = window.getComputedStyle(document.body), n = t[e === "padding" ? "paddingLeft" : "marginLeft"], r = t[e === "padding" ? "paddingTop" : "marginTop"], i = t[e === "padding" ? "paddingRight" : "marginRight"];
	return [
		ok(n),
		ok(r),
		ok(i)
	];
}, ck = function(e) {
	if (e === void 0 && (e = "margin"), typeof window > "u") return ak;
	var t = sk(e), n = document.documentElement.clientWidth, r = window.innerWidth;
	return {
		left: t[0],
		top: t[1],
		right: t[2],
		gap: Math.max(0, r - n + t[2] - t[0])
	};
}, lk = ik(), uk = "data-scroll-locked", dk = function(e, t, n, r) {
	var i = e.left, a = e.top, o = e.right, s = e.gap;
	return n === void 0 && (n = "margin"), `
  .${mO} {
   overflow: hidden ${r};
   padding-right: ${s}px ${r};
  }
  body[${uk}] {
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
  
  .${fO} {
    right: ${s}px ${r};
  }
  
  .${pO} {
    margin-right: ${s}px ${r};
  }
  
  .${fO} .${fO} {
    right: 0 ${r};
  }
  
  .${pO} .${pO} {
    margin-right: 0 ${r};
  }
  
  body[${uk}] {
    ${hO}: ${s}px;
  }
`;
}, fk = function() {
	var e = parseInt(document.body.getAttribute("data-scroll-locked") || "0", 10);
	return isFinite(e) ? e : 0;
}, pk = function() {
	y.useEffect(function() {
		return document.body.setAttribute(uk, (fk() + 1).toString()), function() {
			var e = fk() - 1;
			e <= 0 ? document.body.removeAttribute(uk) : document.body.setAttribute(uk, e.toString());
		};
	}, []);
}, mk = function(e) {
	var t = e.noRelative, n = e.noImportant, r = e.gapMode, i = r === void 0 ? "margin" : r;
	pk();
	var a = y.useMemo(function() {
		return ck(i);
	}, [i]);
	return y.createElement(lk, { styles: dk(a, !t, i, n ? "" : "!important") });
}, hk = !1;
if (typeof window < "u") try {
	var gk = Object.defineProperty({}, "passive", { get: function() {
		return hk = !0, !0;
	} });
	window.addEventListener("test", gk, gk), window.removeEventListener("test", gk, gk);
} catch {
	hk = !1;
}
var _k = hk ? { passive: !1 } : !1, vk = function(e) {
	return e.tagName === "TEXTAREA";
}, yk = function(e, t) {
	if (!(e instanceof Element)) return !1;
	var n = window.getComputedStyle(e);
	return n[t] !== "hidden" && !(n.overflowY === n.overflowX && !vk(e) && n[t] === "visible");
}, bk = function(e) {
	return yk(e, "overflowY");
}, xk = function(e) {
	return yk(e, "overflowX");
}, Sk = function(e, t) {
	var n = t.ownerDocument, r = t;
	do {
		if (typeof ShadowRoot < "u" && r instanceof ShadowRoot && (r = r.host), Tk(e, r)) {
			var i = Ek(e, r);
			if (i[1] > i[2]) return !0;
		}
		r = r.parentNode;
	} while (r && r !== n.body);
	return !1;
}, Ck = function(e) {
	return [
		e.scrollTop,
		e.scrollHeight,
		e.clientHeight
	];
}, wk = function(e) {
	return [
		e.scrollLeft,
		e.scrollWidth,
		e.clientWidth
	];
}, Tk = function(e, t) {
	return e === "v" ? bk(t) : xk(t);
}, Ek = function(e, t) {
	return e === "v" ? Ck(t) : wk(t);
}, eA = function(e, t) {
	return e === "h" && t === "rtl" ? -1 : 1;
}, tA = function(e, t, n, r, i) {
	var a = eA(e, window.getComputedStyle(t).direction), o = a * r, s = n.target, c = t.contains(s), l = !1, u = o > 0, d = 0, f = 0;
	do {
		if (!s) break;
		var p = Ek(e, s), m = p[0], h = p[1] - p[2] - a * m;
		(m || h) && Tk(e, s) && (d += h, f += m);
		var g = s.parentNode;
		s = g && g.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? g.host : g;
	} while (!c && s !== document.body || c && (t.contains(s) || t === s));
	return (u && (i && Math.abs(d) < 1 || !i && o > d) || !u && (i && Math.abs(f) < 1 || !i && -o > f)) && (l = !0), l;
}, nA = function(e) {
	return "changedTouches" in e ? [e.changedTouches[0].clientX, e.changedTouches[0].clientY] : [0, 0];
}, rA = function(e) {
	return [e.deltaX, e.deltaY];
}, iA = function(e) {
	return e && "current" in e ? e.current : e;
}, aA = function(e, t) {
	return e[0] === t[0] && e[1] === t[1];
}, oA = function(e) {
	return `
  .block-interactivity-${e} {pointer-events: none;}
  .allow-interactivity-${e} {pointer-events: all;}
`;
}, sA = 0, cA = [], lA = function(e, t) {
	return e.useMedium(t), CO;
}(wO, function(e) {
	var t = y.useRef([]), n = y.useRef([0, 0]), r = y.useRef(), i = y.useState(sA++)[0], a = y.useState(ik)[0], o = y.useRef(e);
	y.useEffect(function() {
		o.current = e;
	}, [e]), y.useEffect(function() {
		if (e.inert) {
			document.body.classList.add(`block-interactivity-${i}`);
			var t = dO([e.lockRef.current], (e.shards || []).map(iA), !0).filter(Boolean);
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
	var s = y.useCallback(function(e, t) {
		if ("touches" in e && e.touches.length === 2 || e.type === "wheel" && e.ctrlKey) return !o.current.allowPinchZoom;
		var i = nA(e), a = n.current, s = "deltaX" in e ? e.deltaX : a[0] - i[0], c = "deltaY" in e ? e.deltaY : a[1] - i[1], l, u = e.target, d = Math.abs(s) > Math.abs(c) ? "h" : "v";
		if ("touches" in e && d === "h" && u.type === "range") return !1;
		var f = window.getSelection(), p = f && f.anchorNode;
		if (p && (p === u || p.contains(u))) return !1;
		var m = Sk(d, u);
		if (!m) return !0;
		if (m ? l = d : (l = d === "v" ? "h" : "v", m = Sk(d, u)), !m) return !1;
		if (!r.current && "changedTouches" in e && (s || c) && (r.current = l), !l) return !0;
		var h = r.current || l;
		return tA(h, t, e, h === "h" ? s : c, !0);
	}, []), c = y.useCallback(function(e) {
		var n = e;
		if (cA.length && cA[cA.length - 1] === a) {
			var r = "deltaY" in n ? rA(n) : nA(n), i = t.current.filter(function(e) {
				return e.name === n.type && (e.target === n.target || n.target === e.shadowParent) && aA(e.delta, r);
			})[0];
			if (i && i.should) n.cancelable && n.preventDefault();
			else if (!i) {
				var c = (o.current.shards || []).map(iA).filter(Boolean).filter(function(e) {
					return e.contains(n.target);
				});
				(c.length > 0 ? s(n, c[0]) : !o.current.noIsolation) && n.cancelable && n.preventDefault();
			}
		}
	}, []), l = y.useCallback(function(e, n, r, i) {
		var a = {
			name: e,
			delta: n,
			target: r,
			should: i,
			shadowParent: function(e) {
				for (var t = null; e !== null;) e instanceof ShadowRoot && (t = e.host, e = e.host), e = e.parentNode;
				return t;
			}(r)
		};
		t.current.push(a), setTimeout(function() {
			t.current = t.current.filter(function(e) {
				return e !== a;
			});
		}, 1);
	}, []), u = y.useCallback(function(e) {
		n.current = nA(e), r.current = void 0;
	}, []), d = y.useCallback(function(t) {
		l(t.type, rA(t), t.target, s(t, e.lockRef.current));
	}, []), f = y.useCallback(function(t) {
		l(t.type, nA(t), t.target, s(t, e.lockRef.current));
	}, []);
	y.useEffect(function() {
		return cA.push(a), e.setCallbacks({
			onScrollCapture: d,
			onWheelCapture: d,
			onTouchMoveCapture: f
		}), document.addEventListener("wheel", c, _k), document.addEventListener("touchmove", c, _k), document.addEventListener("touchstart", u, _k), function() {
			cA = cA.filter(function(e) {
				return e !== a;
			}), document.removeEventListener("wheel", c, _k), document.removeEventListener("touchmove", c, _k), document.removeEventListener("touchstart", u, _k);
		};
	}, []);
	var p = e.removeScrollBar, m = e.inert;
	return y.createElement(y.Fragment, null, m ? y.createElement(a, { styles: oA(i) }) : null, p ? y.createElement(mk, {
		noRelative: e.noRelative,
		gapMode: e.gapMode
	}) : null);
}), uA = y.forwardRef(function(e, t) {
	return y.createElement(EO, lO({}, e, {
		ref: t,
		sideCar: lA
	}));
});
uA.classNames = EO.classNames;
// node_modules/@radix-ui/utils/dist/aria-hidden.mjs
var dA = Object.defineProperty, fA = (e, t) => dA(e, "name", {
	value: t,
	configurable: !0
}), pA = new WeakMap(), mA = new WeakMap(), hA = 0, gA = new Map(), _A = new Set([
	"link",
	"meta",
	"noscript",
	"script",
	"style",
	"template"
]), vA = "[aria-live], [data-radix-aria-hidden-exclude]", yA = "radix-aria-hidden-exclude-mount", bA = "radix-aria-hidden-exclude-unmount";
fA(function(e) {
	e.dispatchEvent(new Event(yA, {
		bubbles: !0,
		composed: !0
	}));
}, "notifyExcludedElementMounted"), fA(function(e) {
	e.dispatchEvent(new Event(bA, {
		bubbles: !0,
		composed: !0
	}));
}, "notifyExcludedElementUnmounting");
function xA(e) {
	return e && (e.host || xA(e.parentNode));
}
fA(xA, "unwrapHost");
function SA(e, t) {
	let n = new Set();
	for (let r of t) if (e.contains(r)) n.add(r);
	else {
		let t = xA(r);
		t && e.contains(t) && n.add(t);
	}
	return n;
}
fA(SA, "correctTargets");
function CA(e, t, n, r) {
	let i = SA(t, e), a = gA.get(n) ?? new WeakMap();
	gA.set(n, a);
	let o = new Set(), s = new WeakSet(), c = new Set(i);
	for (let e of t.querySelectorAll(vA)) c.add(e);
	let l = new Set(), u = new Set(), d = !1;
	return f(t, c), hA++, t.addEventListener(yA, _), t.addEventListener(bA, v), () => {
		d = !0, t.removeEventListener(yA, _), t.removeEventListener(bA, v);
		for (let e of o) m(e);
		--hA || (pA = new WeakMap(), mA = new WeakMap(), gA.clear());
	};
	function f(e, t) {
		l = new Set(), u = new Set(c);
		for (let e of t) y(e);
		b(e), l.clear(), u.clear();
	}
	function p(e) {
		let t = e.getAttribute(r), i = r === "inert" ? t !== null : t !== null && t !== "false", s = (pA.get(e) || 0) + 1, c = (a.get(e) || 0) + 1;
		pA.set(e, s), a.set(e, c), o.add(e), s === 1 && i && mA.set(e, !0), c === 1 && e.setAttribute(n, "true"), i || e.setAttribute(r, "true");
	}
	function m(e) {
		let t = pA.get(e) - 1, i = a.get(e) - 1;
		pA.set(e, t), a.set(e, i), o.delete(e), t || (mA.has(e) || e.removeAttribute(r), mA.delete(e)), i || e.removeAttribute(n);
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
			for (let t of e.children) if (!_A.has(t.localName)) {
				if (l.has(t)) b(t);
				else try {
					p(t);
				} catch {}
			}
		}
	}
}
fA(CA, "applyAttributeToOthers");
function wA(e, t, n = "data-aria-hidden") {
	return CA(e, t, n, "aria-hidden");
}
fA(wA, "hideOthers");
function TA(e, t, n = "data-inert-ed") {
	return CA(e, t, n, "inert");
}
fA(TA, "inertOthers");
function EA() {
	return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
fA(EA, "supportsInert"), fA(function(e, t, n = "data-suppressed") {
	return (EA() ? TA : wA)(e, t, n);
}, "suppressOthers");
// node_modules/@radix-ui/react-dialog/dist/index.mjs
var ej = Object.defineProperty, tj = (e, t) => ej(e, "name", {
	value: t,
	configurable: !0
}), nj = "Dialog", [rj, ij] = gw(nj), [aj, oj] = rj(nj), sj = tj((e) => {
	let { __scopeDialog: t, children: n, open: r, defaultOpen: i, onOpenChange: a, modal: o = !0 } = e, s = v.useRef(null), c = v.useRef(null), { nodes: l, registry: u } = sD(), [d, f] = aT({
		prop: r,
		defaultProp: i ?? !1,
		onChange: a,
		caller: nj
	}), p = Cw(), m = Cw(), [h, g] = v.useState(p), [_, y] = v.useState(m), [b, x] = v.useState(() => new Set()), [S, w] = v.useState(0);
	return C.jsx(aj, {
		scope: t,
		triggerRef: s,
		contentRef: c,
		contentId: _ || m,
		setContentId: y,
		titleId: h || p,
		setTitleId: g,
		descriptionIds: b,
		setDescriptionIds: x,
		titlePresent: S > 0,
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
}, "Dialog"), cj = "DialogPortal", [lj, uj] = rj(cj, { forceMount: void 0 }), dj = tj((e) => {
	let { __scopeDialog: t, forceMount: n, children: r, container: i } = e, a = oj(cj, t);
	return C.jsx(lj, {
		scope: t,
		forceMount: n,
		children: v.Children.map(r, (e) => C.jsx(wD, {
			present: n || a.open,
			children: C.jsx(bD, {
				asChild: !0,
				container: i,
				children: e
			})
		}))
	});
}, "DialogPortal"), fj = "DialogOverlay", pj = v.forwardRef(tj(function(e, t) {
	let n = uj(fj, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = oj(fj, e.__scopeDialog);
	return a.modal ? C.jsx(wD, {
		present: r || a.open,
		children: C.jsx(hj, {
			...i,
			ref: t
		})
	}) : null;
}, "DialogOverlay")), mj = xT("DialogOverlay.RemoveScroll"), hj = v.forwardRef(tj(function(e, t) {
	let { __scopeDialog: n, ...r } = e, i = oj(fj, n), a = pw(t, bE());
	return C.jsx(uA, {
		as: mj,
		allowPinchZoom: !0,
		shards: v.useMemo(() => [i.contentRef, ...i.branchNodes.map((e) => ({ current: e }))], [i.contentRef, i.branchNodes]),
		children: C.jsx(aE.div, {
			"data-state": Sj(i.open),
			...r,
			ref: a,
			style: {
				pointerEvents: "auto",
				...r.style
			}
		})
	});
}, "DialogOverlayImpl")), gj = "DialogContent", _j = v.forwardRef(tj(function(e, t) {
	let n = uj(gj, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = oj(gj, e.__scopeDialog);
	return C.jsx(wD, {
		present: r || a.open,
		children: a.modal ? C.jsx(vj, {
			...i,
			ref: t
		}) : C.jsx(yj, {
			...i,
			ref: t
		})
	});
}, "DialogContent")), vj = v.forwardRef(tj(function(e, t) {
	let n = oj(gj, e.__scopeDialog), r = v.useRef(null), i = pw(t, n.contentRef, r);
	return v.useEffect(() => {
		let e = r.current;
		if (e) {
			let t = e.ownerDocument;
			return wA(new Set([e]), t.body);
		}
	}, []), C.jsx(bj, {
		...e,
		ref: i,
		trapFocus: n.open,
		disableOutsidePointerEvents: n.open,
		onCloseAutoFocus: aw(e.onCloseAutoFocus, (e) => {
			e.preventDefault(), n.triggerRef.current?.focus();
		}),
		onPointerDownOutside: aw(e.onPointerDownOutside, (e) => {
			let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0;
			(t.button === 2 || n) && e.preventDefault();
		}),
		onFocusOutside: aw(e.onFocusOutside, (e) => e.preventDefault())
	});
}, "DialogContentModal")), yj = v.forwardRef(tj(function(e, t) {
	let n = oj(gj, e.__scopeDialog), r = v.useRef(!1), i = v.useRef(!1);
	return C.jsx(bj, {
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
}, "DialogContentNonModal")), bj = v.forwardRef(tj(function(e, t) {
	let { __scopeDialog: n, trapFocus: r, onOpenAutoFocus: i, onCloseAutoFocus: a, "aria-describedby": o, children: s, id: c, ...l } = e, u = oj(gj, n);
	sO();
	let { setContentId: d } = u;
	return vw(() => (d(Cj(c) || void 0), () => d(void 0)), [c, d]), C.jsx(oD, {
		registry: u.branchRegistry,
		children: C.jsx(iD, {
			asChild: !0,
			loop: !0,
			trapped: r,
			branches: u.branchNodes,
			onMountAutoFocus: i,
			onUnmountAutoFocus: a,
			children: C.jsx(vE, {
				role: "dialog",
				id: u.contentId,
				"aria-labelledby": u.titlePresent ? u.titleId : void 0,
				"aria-describedby": u.descriptionPresent ? xj(o, ...u.descriptionIds) : o,
				"data-state": Sj(u.open),
				...l,
				ref: t,
				deferPointerDownOutside: !0,
				onDismiss: () => u.onOpenChange(!1),
				children: s
			})
		})
	});
}, "DialogContentImpl"));
function xj(...e) {
	let t = new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
tj(xj, "concatAriaDescribedby");
function Sj(e) {
	return e ? "open" : "closed";
}
tj(Sj, "getState");
function Cj(e) {
	return typeof e == "number" ? String(e) : e;
}
tj(Cj, "toValidId");
// node_modules/cmdk/dist/index.mjs
var wj = "[cmdk-group=\"\"]", Tj = "[cmdk-group-items=\"\"]", Ej = "[cmdk-group-heading=\"\"]", eM = "[cmdk-item=\"\"]", tM = `${eM}:not([aria-disabled="true"])`, nM = "cmdk-item-select", rM = "data-value", iM = (e, t, n) => function(e, t, n) {
	return e = n && n.length > 0 ? `${e + " " + n.join(" ")}` : e, ew(e, t, tw(e), tw(t), 0, 0, {});
}(e, t, n), aM = v.createContext(void 0), oM = () => v.useContext(aM), sM = v.createContext(void 0), cM = () => v.useContext(sM), lM = v.createContext(void 0), uM = v.forwardRef((e, t) => {
	let n = wM(() => ({
		search: "",
		value: e.value ?? e.defaultValue ?? "",
		selectedItemId: void 0,
		filtered: {
			count: 0,
			items: new Map(),
			groups: new Set()
		}
	})), r = wM(() => new Set()), i = wM(() => new Map()), a = wM(() => new Map()), o = wM(() => new Set()), s = SM(e), { label: c, children: l, value: u, onValueChange: d, filter: f, shouldFilter: p, loop: m, disablePointerSelection: h = !1, vimBindings: g = !0, ..._ } = e, y = Cw(), b = Cw(), x = Cw(), S = v.useRef(null), C = eN();
	CM(() => {
		if (u !== void 0) {
			let e = u.trim();
			n.current.value = e, w.emit();
		}
	}, [u]), CM(() => {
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
		let r = s.current?.filter ?? iM;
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
			let t = e.closest(Tj);
			t ? t.appendChild(e.parentElement === t ? e : e.closest(`${Tj} > *`)) : r.appendChild(e.parentElement === r ? e : e.closest(`${Tj} > *`));
		}), t.sort((e, t) => t[1] - e[1]).forEach((e) => {
			let t = S.current?.querySelector(`${wj}[${rM}="${encodeURIComponent(e[0])}"]`);
			t?.parentElement.appendChild(t);
		});
	}
	function O() {
		let e = M().find((e) => e.getAttribute("aria-disabled") !== "true")?.getAttribute(rM);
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
		t && (t.parentElement?.firstChild === t && ((e = t.closest(wj)?.querySelector(Ej)) == null || e.scrollIntoView({ block: "nearest" })), t.scrollIntoView({ block: "nearest" }));
	}
	function j() {
		return S.current?.querySelector(`${eM}[aria-selected="true"]`);
	}
	function M() {
		return Array.from(S.current?.querySelectorAll(tM) || []);
	}
	function N(e) {
		let t = M()[e];
		t && w.setState("value", t.getAttribute(rM));
	}
	function P(e) {
		var t;
		let n = j(), r = M(), i = r.findIndex((e) => e === n), a = r[i + e];
		(t = s.current) != null && t.loop && (a = i + e < 0 ? r[r.length - 1] : i + e === r.length ? r[0] : r[i + e]), a && w.setState("value", a.getAttribute(rM));
	}
	function F(e) {
		let t = j()?.closest(wj), n;
		for (; t && !n;) t = e > 0 ? bM(t, wj) : xM(t, wj), n = t?.querySelector(tM);
		n ? w.setState("value", n.getAttribute(rM)) : P(e);
	}
	let I = () => N(M().length - 1), L = (e) => {
		e.preventDefault(), e.metaKey ? I() : e.altKey ? F(1) : P(1);
	}, R = (e) => {
		e.preventDefault(), e.metaKey ? N(0) : e.altKey ? F(-1) : P(-1);
	};
	return v.createElement(aE.div, {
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
					g && e.ctrlKey && L(e);
					break;
				case "ArrowDown":
					L(e);
					break;
				case "p":
				case "k":
					g && e.ctrlKey && R(e);
					break;
				case "ArrowUp":
					R(e);
					break;
				case "Home":
					e.preventDefault(), N(0);
					break;
				case "End":
					e.preventDefault(), I();
					break;
				case "Enter": {
					e.preventDefault();
					let t = j();
					if (t) {
						let e = new Event(nM);
						t.dispatchEvent(e);
					}
				}
			}
		}
	}, v.createElement("label", {
		"cmdk-label": "",
		htmlFor: T.inputId,
		id: T.labelId,
		style: nN
	}, c), tN(e, (e) => v.createElement(sM.Provider, { value: w }, v.createElement(aM.Provider, { value: T }, e))));
}), dM = v.forwardRef((e, t) => {
	let n = Cw(), r = v.useRef(null), i = v.useContext(lM), a = oM(), o = SM(e), s = o.current?.forceMount ?? i?.forceMount;
	CM(() => {
		if (!s) return a.item(n, i?.id);
	}, [s]);
	let c = EM(n, r, [
		e.value,
		e.children,
		r
	], e.keywords), l = cM(), u = TM((e) => e.value && e.value === c.current), d = TM((e) => s || a.filter() === !1 ? !0 : !e.search || e.filtered.items.get(n) > 0);
	v.useEffect(() => {
		let t = r.current;
		if (t && !e.disabled) return t.addEventListener(nM, f), () => t.removeEventListener(nM, f);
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
	return v.createElement(aE.div, {
		ref: fw(r, t),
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
}), fM = v.forwardRef((e, t) => {
	let { heading: n, children: r, forceMount: i, ...a } = e, o = Cw(), s = v.useRef(null), c = v.useRef(null), l = Cw(), u = oM(), d = TM((e) => i || u.filter() === !1 ? !0 : !e.search || e.filtered.groups.has(o));
	CM(() => u.group(o), []), EM(o, s, [
		e.value,
		e.heading,
		c
	]);
	let f = v.useMemo(() => ({
		id: o,
		forceMount: i
	}), [i]);
	return v.createElement(aE.div, {
		ref: fw(s, t),
		...a,
		"cmdk-group": "",
		role: "presentation",
		hidden: !d || void 0
	}, n && v.createElement("div", {
		ref: c,
		"cmdk-group-heading": "",
		"aria-hidden": !0,
		id: l
	}, n), tN(e, (e) => v.createElement("div", {
		"cmdk-group-items": "",
		role: "group",
		"aria-labelledby": n ? l : void 0
	}, v.createElement(lM.Provider, { value: f }, e))));
}), pM = v.forwardRef((e, t) => {
	let { alwaysRender: n, ...r } = e, i = v.useRef(null), a = TM((e) => !e.search);
	return !n && !a ? null : v.createElement(aE.div, {
		ref: fw(i, t),
		...r,
		"cmdk-separator": "",
		role: "separator"
	});
}), mM = v.forwardRef((e, t) => {
	let { onValueChange: n, ...r } = e, i = e.value != null, a = cM(), o = TM((e) => e.search), s = TM((e) => e.selectedItemId), c = oM();
	return v.useEffect(() => {
		e.value != null && a.setState("search", e.value);
	}, [e.value]), v.createElement(aE.input, {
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
}), hM = v.forwardRef((e, t) => {
	let { children: n, label: r = "Suggestions", ...i } = e, a = v.useRef(null), o = v.useRef(null), s = TM((e) => e.selectedItemId), c = oM();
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
	}, []), v.createElement(aE.div, {
		ref: fw(a, t),
		...i,
		"cmdk-list": "",
		role: "listbox",
		tabIndex: -1,
		"aria-activedescendant": s,
		"aria-label": r,
		id: c.listId
	}, tN(e, (e) => v.createElement("div", {
		ref: fw(o, c.listInnerRef),
		"cmdk-list-sizer": ""
	}, e)));
}), gM = v.forwardRef((e, t) => {
	let { open: n, onOpenChange: r, overlayClassName: i, contentClassName: a, container: o, ...s } = e;
	return v.createElement(sj, {
		open: n,
		onOpenChange: r
	}, v.createElement(dj, { container: o }, v.createElement(pj, {
		"cmdk-overlay": "",
		className: i
	}), v.createElement(_j, {
		"aria-label": e.label,
		"cmdk-dialog": "",
		className: a
	}, v.createElement(uM, {
		ref: t,
		...s
	}))));
}), _M = v.forwardRef((e, t) => TM((e) => e.filtered.count === 0) ? v.createElement(aE.div, {
	ref: t,
	...e,
	"cmdk-empty": "",
	role: "presentation"
}) : null), vM = v.forwardRef((e, t) => {
	let { progress: n, children: r, label: i = "Loading...", ...a } = e;
	return v.createElement(aE.div, {
		ref: t,
		...a,
		"cmdk-loading": "",
		role: "progressbar",
		"aria-valuenow": n,
		"aria-valuemin": 0,
		"aria-valuemax": 100,
		"aria-label": i
	}, tN(e, (e) => v.createElement("div", { "aria-hidden": !0 }, e)));
}), yM = Object.assign(uM, {
	List: hM,
	Item: dM,
	Input: mM,
	Group: fM,
	Separator: pM,
	Dialog: gM,
	Empty: _M,
	Loading: vM
});
function bM(e, t) {
	let n = e.nextElementSibling;
	for (; n;) {
		if (n.matches(t)) return n;
		n = n.nextElementSibling;
	}
}
function xM(e, t) {
	let n = e.previousElementSibling;
	for (; n;) {
		if (n.matches(t)) return n;
		n = n.previousElementSibling;
	}
}
function SM(e) {
	let t = v.useRef(e);
	return CM(() => {
		t.current = e;
	}), t;
}
var CM = typeof window > "u" ? v.useEffect : v.useLayoutEffect;
function wM(e) {
	let t = v.useRef();
	return t.current === void 0 && (t.current = e()), t;
}
function TM(e) {
	let t = cM(), n = () => e(t.snapshot());
	return v.useSyncExternalStore(t.subscribe, n, n);
}
function EM(e, t, n, r = []) {
	let i = v.useRef(), a = oM();
	return CM(() => {
		var o;
		let s = (() => {
			for (let e of n) {
				if (typeof e == "string") return e.trim();
				if (typeof e == "object" && "current" in e) return e.current ? e.current.textContent?.trim() : i.current;
			}
		})(), c = r.map((e) => e.trim());
		a.value(e, s, c), (o = t.current) == null || o.setAttribute(rM, s), i.current = s;
	}), i;
}
var eN = () => {
	let [e, t] = v.useState(), n = wM(() => new Map());
	return CM(() => {
		n.current.forEach((e) => e()), n.current = new Map();
	}, [e]), (e, r) => {
		n.current.set(e, r), t({});
	};
};
function tN({ asChild: e, children: t }, n) {
	return e && v.isValidElement(t) ? v.cloneElement(function(e) {
		let t = e.type;
		return typeof t == "function" ? t(e.props) : "render" in t ? t.render(e.props) : e;
	}(t), { ref: t.ref }, n(t.props.children)) : n(t);
}
var nN = {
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
function rN({ ...e }) {
	return C.jsx(n7, {
		"data-slot": "dialog",
		...e
	});
}
function iN({ ...e }) {
	return C.jsx(d5, {
		"data-slot": "dialog-portal",
		...e
	});
}
function aN({ className: e, ...t }) {
	return C.jsx(m2, {
		"data-slot": "dialog-overlay",
		className: G("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 isolate z-50", e),
		...t
	});
}
function oN({ className: e, children: t, showCloseButton: n = !0, ...r }) {
	return C.jsxs(iN, { children: [C.jsx(aN, {}), C.jsxs(c5, {
		"data-slot": "dialog-content",
		className: G("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 ring-foreground/10 grid max-w-[calc(100%-2rem)] gap-4 rounded-xl p-4 text-sm ring-1 duration-100 sm:max-w-sm fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 outline-none", e),
		...r,
		children: [t, n && C.jsxs(h2, {
			"data-slot": "dialog-close",
			render: C.jsx(pu, {
				variant: "ghost",
				className: "absolute top-2 right-2",
				size: "icon-sm"
			}),
			children: [C.jsx(ai, {}), C.jsx("span", {
				className: "sr-only",
				children: "Close"
			})]
		})]
	})] });
}
function sN({ className: e, ...t }) {
	return C.jsx("div", {
		"data-slot": "dialog-header",
		className: G("gap-2 flex flex-col", e),
		...t
	});
}
function cN({ className: e, showCloseButton: t = !1, children: n, ...r }) {
	return C.jsxs("div", {
		"data-slot": "dialog-footer",
		className: G("bg-muted/50 -mx-4 -mb-4 rounded-b-xl border-t p-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", e),
		...r,
		children: [n, t && C.jsx(h2, {
			render: C.jsx(pu, { variant: "outline" }),
			children: "Close"
		})]
	});
}
function lN({ className: e, ...t }) {
	return C.jsx(r7, {
		"data-slot": "dialog-title",
		className: G("text-base leading-none font-medium ", e),
		...t
	});
}
function uN({ className: e, ...t }) {
	return C.jsx(g2, {
		"data-slot": "dialog-description",
		className: G("text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3", e),
		...t
	});
}
// src/components/ui/input-group.tsx
function dN({ className: e, ...t }) {
	return C.jsx("div", {
		"data-slot": "input-group",
		role: "group",
		className: G("group/input-group border-input dark:bg-input/30 has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:border-ring has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-destructive/40 has-disabled:[&:not(:has([popover]_:disabled))]:bg-input/50 dark:has-disabled:[&:not(:has([popover]_:disabled))]:bg-input/80 h-8 rounded-lg border transition-colors in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:[&:not(:has([popover]_:disabled))]:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:ring-3 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-3 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5 relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto", e),
		...t
	});
}
var fN = du("text-muted-foreground h-auto gap-2 py-1.5 text-sm font-medium group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4 flex cursor-text items-center justify-center select-none", {
	variants: { align: {
		"inline-start": "pl-2 has-[>button]:ml-[-0.3rem] has-[>kbd]:ml-[-0.15rem] order-first",
		"inline-end": "pr-2 has-[>button]:mr-[-0.3rem] has-[>kbd]:mr-[-0.15rem] order-last",
		"block-start": "px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2 order-first w-full justify-start",
		"block-end": "px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2 order-last w-full justify-start"
	} },
	defaultVariants: { align: "inline-start" }
});
function pN({ className: e, align: t = "inline-start", ...n }) {
	return C.jsx("div", {
		role: "group",
		"data-slot": "input-group-addon",
		"data-align": t,
		className: G(fN({ align: t }), e),
		onClick: (e) => {
			e.target.closest("button") || e.currentTarget.parentElement?.querySelector("input")?.focus();
		},
		...n
	});
}
// src/components/ui/command.tsx
function mN({ className: e, ...t }) {
	return C.jsx(yM, {
		"data-slot": "command",
		className: G("bg-popover text-popover-foreground rounded-xl! p-1 flex size-full flex-col overflow-hidden", e),
		...t
	});
}
function hN({ className: e, ...t }) {
	return C.jsx("div", {
		"data-slot": "command-input-wrapper",
		className: "p-1 pb-0",
		children: C.jsxs(dN, {
			className: "bg-input/30 border-input/30 h-8! rounded-lg! shadow-none! *:data-[slot=input-group-addon]:pl-2!",
			children: [C.jsx(yM.Input, {
				"data-slot": "command-input",
				className: G("w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50", e),
				...t
			}), C.jsx(pN, { children: C.jsx(mr, { className: "size-4 shrink-0 opacity-50" }) })]
		})
	});
}
function gN({ className: e, ...t }) {
	return C.jsx(yM.List, {
		"data-slot": "command-list",
		className: G("no-scrollbar max-h-72 scroll-py-1 outline-none overflow-x-hidden overflow-y-auto", e),
		...t
	});
}
function _N({ className: e, ...t }) {
	return C.jsx(yM.Empty, {
		"data-slot": "command-empty",
		className: G("py-6 text-center text-sm", e),
		...t
	});
}
function vN({ className: e, ...t }) {
	return C.jsx(yM.Group, {
		"data-slot": "command-group",
		className: G("text-foreground **:[[cmdk-group-heading]]:text-muted-foreground overflow-hidden p-1 **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium", e),
		...t
	});
}
function yN({ className: e, children: t, ...n }) {
	return C.jsxs(yM.Item, {
		"data-slot": "command-item",
		className: G("data-selected:bg-muted data-selected:text-foreground data-selected:*:[svg]:text-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! [&_svg:not([class*='size-'])]:size-4 group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", e),
		...n,
		children: [t, C.jsx(st, { className: " ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" })]
	});
}
// node_modules/@base-ui/react/popover/root/PopoverRootContext.mjs
var bN = v.createContext(void 0);
function xN(e) {
	let t = v.useContext(bN);
	if (t === void 0 && !e) throw Error(fl(47));
	return t;
}
// node_modules/@base-ui/react/popover/store/PopoverStore.mjs
var SN = {
	...cb,
	disabled: (e) => e.disabled,
	instantType: (e) => e.instantType === "trigger-change" && !cb.open(e) ? void 0 : e.instantType,
	openMethod: (e) => e.openMethod,
	openChangeReason: (e) => e.openChangeReason,
	isPressOpenedByTrigger: (e, t) => e.openChangeReason === "trigger-press" && cb.isOpenedByTrigger(e, t),
	isTouchPressOpen: (e, t) => t && e.openMethod === "touch" && e.openChangeReason === "trigger-press",
	hasTriggerFocusGuards: (e, t) => cb.isOpenedByTrigger(e, t) && !e.focusManagerModal,
	modal: (e) => e.modal,
	titleElementId: (e) => e.titleElementId,
	descriptionElementId: (e) => e.descriptionElementId,
	openOnHover: (e) => e.openOnHover,
	closeDelay: (e) => e.closeDelay,
	adaptiveOrigin: (e) => e.adaptiveOrigin
}, CN = class extends eb {
	constructor(e, t, n) {
		let r = new f6();
		super(wN(e, r, t, n), TN(r), SN);
	}
	setOpen = (e, t) => {
		let n = t.reason === wy, r = t.reason === "trigger-press" && t.event.detail === 0, i = !e && (t.reason === "escape-key" || t.reason == null), a = a6(t), o = this.select("activeTriggerId");
		if (!e && t.reason === "close-press" && t.trigger == null && o != null && (t.trigger = this.context.triggerElements.getById(o) ?? this.select("activeTriggerElement") ?? void 0), this.context.onOpenChange?.(e, t), t.isCanceled) return;
		this.state.floatingRootContext.dispatchOpenChange(e, t);
		let s = () => {
			let n = i6(this.state, e, t.trigger, a());
			n.openChangeReason = t.reason, this.update(n);
		}, c;
		n ? (this.context.stickIfOpen = !0, this.context.stickIfOpenTimeout.start(500, () => {
			this.context.stickIfOpen = !1;
		}), py.flushSync(s)) : s(), r ? c = "click" : i ? c = "dismiss" : t.reason === "focus-out" && (c = "focus"), this.set("instantType", c);
	};
};
function wN(e, t, n, r = !1) {
	let i = {
		...rb(t, n, r),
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
function TN(e) {
	return {
		popupRef: v.createRef(),
		onOpenChange: void 0,
		onOpenChangeComplete: void 0,
		triggerFocusTargetRef: v.createRef(),
		beforeTriggerFocusGuardRef: v.createRef(),
		beforeContentFocusGuardRef: v.createRef(),
		stickIfOpenTimeout: new ay(),
		stickIfOpen: !0,
		triggerElements: e
	};
}
// node_modules/@base-ui/react/popover/root/PopoverRoot.mjs
var EN = y6(function({ props: e }) {
	let { children: t, open: n, defaultOpen: r = !1, onOpenChange: i, onOpenChangeComplete: a, modal: o = !1, handle: s, triggerId: c, defaultTriggerId: l = null } = e, u = function(e, t) {
		let n = e6((e, n) => new CN(t, e, n));
		return v.useEffect(() => n.context.stickIfOpenTimeout.disposeEffect(), [n]), n;
	}(s, {
		modal: o,
		open: r,
		openProp: n,
		activeTriggerId: l,
		triggerIdProp: c
	});
	u.useControlledProp("openProp", n), u.useControlledProp("triggerIdProp", c);
	let d = u.useState("open"), f = u.useState("mounted"), p = u.useState("payload");
	u.useContextCallback("onOpenChange", i), u.useContextCallback("onOpenChangeComplete", a), d6(u, d), c6(u);
	let { forceUnmount: m } = l6(d, u, () => {
		u.context.stickIfOpen = !0, u.set("openChangeReason", null);
	});
	u.useSyncedValues({ modal: o }), v.useEffect(() => {
		d || u.context.stickIfOpenTimeout.clear();
	}, [u, d]), v.useImperativeHandle(e.actionsRef, () => ({
		unmount: m,
		close: () => u.setOpen(!1, $(s2))
	}), [m, u]);
	let h = d || f || s != null;
	return C.jsxs(bN.Provider, {
		value: u,
		children: [
			s && C.jsx(t6, {
				handle: s,
				store: u
			}),
			h && C.jsx(tP, {
				store: u,
				modal: o
			}),
			typeof t == "function" ? t({ payload: p }) : t
		]
	});
});
function eP(e) {
	return xN(!0) ? C.jsx(EN, { props: e }) : C.jsx(c3, { children: C.jsx(EN, { props: e }) });
}
function tP({ store: e, modal: t }) {
	let n = S3(e.useState("floatingRootContext"), { outsidePressEvent: {
		mouse: t === "trap-focus" ? "sloppy" : "intentional",
		touch: "sloppy"
	} }), r = n.reference;
	return u6(e, {
		activeTriggerProps: r,
		inactiveTriggerProps: r,
		popupProps: n.floating
	}), null;
}
// node_modules/@base-ui/react/utils/popups/useTriggerFocusGuards.mjs
function nP(e, t) {
	function n(n, r, i) {
		let a = n.currentTarget;
		py.flushSync(() => {
			e.setOpen(!1, $(n2, n.nativeEvent, a));
		}), ey(a.isConnected ? a : t.current, r, i)?.focus();
	}
	return {
		handlePreFocusGuardFocus: function(t) {
			n(t, -1, e.select("positionerElement"));
		},
		handleFocusTargetFocus: function(t) {
			let r = e.select("positionerElement");
			r && ty(t, r) ? e.context.beforeContentFocusGuardRef.current?.focus() : n(t, 1, r);
		}
	};
}
// node_modules/@base-ui/react/popover/trigger/PopoverTrigger.mjs
var rP = b6(function(e, t) {
	let { render: n, className: r, style: i, disabled: a = !1, nativeButton: o = !0, handle: s, payload: c, openOnHover: l = !1, delay: u = 300, closeDelay: d = 0, id: f, ...p } = e, m = xN(!0), h = lb(s) ?? m;
	if (!h) throw Error(fl(74));
	let g = i_(f), _ = h.useState("isTriggerActive", g), y = h.useState("floatingRootContext"), b = h.useState("isOpenedByTrigger", g), x = h.useState("triggerPopupId", g), S = v.useRef(null), { registerTrigger: w, isMountedByThisTrigger: T } = s6(g, S, h, {
		payload: c,
		disabled: a,
		openOnHover: l,
		closeDelay: d
	}), E = h.useState("isPressOpenedByTrigger", g), D = h.useState("isTouchPressOpen", l), O = h.useState("hasTriggerFocusGuards", g), k = bb(y, {
		enabled: !a && l && !D,
		mouseOnly: !0,
		move: !1,
		handleClose: o8(),
		restMs: u,
		delay: { close: d },
		triggerElementRef: S,
		isActiveTrigger: _,
		isClosing: () => h.select("transitionStatus") === "ending"
	}), A = _3(y, { stickIfOpen: K(() => h.context.stickIfOpen) }), j = a7(() => h.select("open"), (e) => {
		h.set("openMethod", e);
	}), M = h.useState("triggerProps", T), { getButtonProps: N, buttonRef: P } = vl({
		disabled: a,
		native: o
	}), F = { open(e) {
		return E ? h1.open(e) : m1.open(e);
	} }, { handlePreFocusGuardFocus: I, handleFocusTargetFocus: L } = nP(h, S), R = ru("button", e, {
		state: {
			disabled: a,
			open: b
		},
		ref: [
			P,
			t,
			w,
			S
		],
		props: [
			A.reference,
			k,
			M,
			j,
			{
				[v4]: "",
				id: g,
				"aria-haspopup": "dialog",
				"aria-expanded": b,
				"aria-controls": x
			},
			p,
			N
		],
		stateAttributesMapping: F
	}), z = C.jsx(v.Fragment, { children: R }, g);
	return O ? C.jsxs(v.Fragment, { children: [
		C.jsx(n4, {
			ref: h.context.beforeTriggerFocusGuardRef,
			onFocus: I
		}),
		z,
		C.jsx(n4, {
			ref: h.context.triggerFocusTargetRef,
			onFocus: L
		})
	] }) : z;
}), iP = v.createContext(void 0);
function aP() {
	let e = v.useContext(iP);
	if (e === void 0) throw Error(fl(45));
	return e;
}
// node_modules/@base-ui/react/popover/portal/PopoverPortal.mjs
var oP = v.forwardRef(function(e, t) {
	let { keepMounted: n = !1, ...r } = e;
	return xN().useState("mounted") || n ? C.jsx(iP.Provider, {
		value: n,
		children: C.jsx(E4, {
			ref: t,
			...r
		})
	}) : null;
}), sP = v.createContext(void 0);
function cP() {
	let e = v.useContext(sP);
	if (!e) throw Error(fl(46));
	return e;
}
// node_modules/@base-ui/react/internals/useTriggerSwitchTransition.mjs
function lP(e) {
	let { store: t, domReference: n, positionerElement: r, open: i } = e, a = v.useRef(null), o = v.useRef(null), s = gy(r);
	q(() => {
		i || (o.current?.abort(), o.current = null, t.state.instantType === "trigger-change" && t.set("instantType", void 0));
	}, [i, t]), q(() => {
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
var uP = 20;
function dP(e, t, n, r) {
	let [i, a] = v.useState(!1);
	q(() => {
		if (!e || !t || n == null) {
			a(!1);
			return;
		}
		let r = gl(n).documentElement.clientWidth, i = n.offsetWidth;
		a(r > 0 && i > 0 && i >= r - uP);
	}, [
		e,
		t,
		n
	]), S5(e && (!t || i), r);
}
// node_modules/@base-ui/react/popover/positioner/PopoverPositioner.mjs
var fP = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, anchor: a, positionMethod: o, side: s, align: c, sideOffset: l, alignOffset: u, collisionBoundary: d = "clipping-ancestors", collisionPadding: f, arrowPadding: p, sticky: m, disableAnchorTracking: h = !1, collisionAvoidance: g = b4, ..._ } = e, v = xN(), y = aP(), b = o3(), x = v.useState("floatingRootContext"), S = v.useState("mounted"), w = v.useState("open"), T = v.useState("openChangeReason"), E = v.useState("activeTriggerElement"), D = v.useState("modal"), O = v.useState("openMethod"), k = v.useState("positionerElement"), A = v.useState("instantType"), j = v.useState("transitionStatus"), M = v9({
		anchor: a,
		floatingRootContext: x,
		positionMethod: o,
		mounted: S,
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
	lP({
		store: v,
		domReference: x.useState("domReferenceElement"),
		positionerElement: k,
		open: w
	});
	let N = D === !0 && T !== "trigger-hover";
	dP(w && N, O === "touch", k, E);
	let P = v.useStateSetter("positionerElement"), F = S9(e, {
		open: w,
		side: M.side,
		align: M.align,
		anchorHidden: M.anchorHidden,
		instant: A
	}, {
		styles: M.positionerStyles,
		transitionStatus: j,
		props: _,
		refs: [t, P],
		hidden: !S,
		inert: !w
	});
	return C.jsxs(sP.Provider, {
		value: M,
		children: [S && N && C.jsx(u5, {
			inert: l5(!w),
			cutout: E
		}), C.jsx(s3, {
			id: b,
			children: F
		})]
	});
}), pP = v.createContext(void 0);
function mP(e) {
	let t = v.useContext(pP);
	if (t === void 0 && !e) throw Error(fl(69));
	return t;
}
// node_modules/@base-ui/react/utils/closePart.mjs
var hP = v.createContext(void 0), gP = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, initialFocus: a, finalFocus: o, ...s } = e, c = xN(), l = cP(), u = mP(!0) != null, { context: d, hasClosePart: f } = function() {
		let [e, t] = v.useState(0), n = K(() => (t((e) => e + 1), () => {
			t((e) => Math.max(0, e - 1));
		}));
		return {
			context: v.useMemo(() => ({ register: n }), [n]),
			hasClosePart: e > 0
		};
	}(), p = c.useState("open"), m = c.useState("openMethod"), h = c.useState("instantType"), g = c.useState("transitionStatus"), _ = c.useState("popupProps"), y = c.useState("titleElementId"), b = c.useState("descriptionElementId"), x = c.useState("modal"), S = c.useState("mounted"), w = c.useState("openChangeReason"), T = c.useState("activeTriggerElement"), E = c.useState("floatingRootContext"), D = E.useState("floatingId"), O = c.useState("disabled"), k = c.useState("openOnHover"), A = c.useState("closeDelay");
	_y({
		open: p,
		ref: c.context.popupRef,
		onComplete() {
			p && c.context.onOpenChangeComplete?.(!0);
		}
	}), vb(E, {
		enabled: k && !O,
		closeDelay: A
	});
	let j = a === void 0 ? E3(c.context.popupRef) : a, M = x !== !1 && f;
	c.useSyncedValue("focusManagerModal", M);
	let N = c.useStateSetter("popupElement"), P = ru("div", e, {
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
			N
		],
		props: [
			_,
			{
				id: D,
				role: "dialog",
				...T3,
				"aria-labelledby": y,
				"aria-describedby": b,
				onKeyDown(e) {
					u && i5.has(e.key) && e.stopPropagation();
				}
			},
			x9(g),
			s
		],
		stateAttributesMapping: _1
	});
	return C.jsx(g3, {
		context: E,
		openInteractionType: m,
		modal: M,
		disabled: !S || w === "trigger-hover",
		initialFocus: j,
		returnFocus: o,
		restoreFocus: "popup",
		getInsideElements: () => [c.context.beforeTriggerFocusGuardRef.current],
		previousFocusableElement: Ts(T) ? T : void 0,
		nextFocusableElement: c.context.triggerFocusTargetRef,
		beforeContentFocusGuardRef: c.context.beforeContentFocusGuardRef,
		children: C.jsx(hP.Provider, {
			value: d,
			children: P
		})
	});
});
// src/components/ui/popover.tsx
function _P({ ...e }) {
	return C.jsx(eP, {
		"data-slot": "popover",
		...e
	});
}
function vP({ ...e }) {
	return C.jsx(rP, {
		"data-slot": "popover-trigger",
		...e
	});
}
function yP({ className: e, align: t = "center", alignOffset: n = 0, side: r = "bottom", sideOffset: i = 4, ...a }) {
	return C.jsx(oP, { children: C.jsx(fP, {
		align: t,
		alignOffset: n,
		side: r,
		sideOffset: i,
		className: "isolate z-50",
		children: C.jsx(gP, {
			"data-slot": "popover-content",
			className: G("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 flex flex-col gap-2.5 rounded-lg p-2.5 text-sm shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 w-72 origin-(--transform-origin) outline-hidden", e),
			...a
		})
	}) });
}
// src/components/workbench/picker.tsx
function bP({ name: e, options: t, value: n, onChange: r, placeholder: i = "Choose", label: a, variant: o = "field", search: s, className: c }) {
	let [l, u] = v.useState(!1), d = t.find((e) => e.value === n), f = [...new Set(t.map((e) => e.group ?? ""))], p = s ?? t.length > 7;
	return C.jsxs(_P, {
		open: l,
		onOpenChange: u,
		children: [C.jsxs(vP, {
			"aria-label": typeof a == "string" && o !== "chip" ? `${a}: ${d?.label ?? i}` : void 0,
			className: G("inline-flex min-w-0 items-center gap-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", o === "chip" ? "h-8 rounded-full bg-muted px-3 hover:bg-accent" : "h-9 w-full max-w-md justify-between rounded-md border bg-background px-3 hover:bg-accent/50", c),
			children: [
				d?.icon && C.jsx(d.icon, { className: "size-4 shrink-0 text-muted-foreground" }),
				a && o === "chip" && C.jsxs(C.Fragment, { children: [C.jsx("span", {
					className: "text-muted-foreground",
					children: a
				}), " "] }),
				C.jsx("span", {
					className: G("truncate", !d && "text-muted-foreground"),
					children: d?.label ?? i
				}),
				C.jsx(_t, { className: "ml-auto size-3.5 shrink-0 opacity-50" })
			]
		}), C.jsx(yP, {
			align: "start",
			className: "w-72 p-0",
			children: C.jsxs(mN, { children: [p && C.jsx(hN, { placeholder: "Search" }), C.jsxs(gN, { children: [C.jsx(_N, { children: "No match." }), f.map((i) => C.jsx(vN, {
				heading: i || void 0,
				children: t.filter((e) => (e.group ?? "") === i).map((t) => C.jsxs(yN, {
					value: `${t.label} ${t.description ?? ""} ${(t.keywords ?? []).join(" ")}`,
					onSelect: () => {
						J(`pick.${e}`, { value: t.value }), r(t.value), u(!1);
					},
					className: "items-start gap-2 py-2",
					children: [
						t.icon ? C.jsx(t.icon, { className: "mt-0.5 size-4 shrink-0 text-muted-foreground" }) : null,
						C.jsxs("span", {
							className: "min-w-0 flex-1",
							children: [C.jsx("span", {
								className: "block truncate",
								children: t.label
							}), t.description && C.jsx("span", {
								className: "block truncate text-xs text-muted-foreground",
								children: t.description
							})]
						}),
						C.jsx(st, { className: G("mt-0.5 size-4 shrink-0", t.value === n ? "opacity-100 text-primary" : "opacity-0") })
					]
				}, t.value))
			}, i || "all"))] })] })
		})]
	});
}
// src/components/workbench/chart.tsx
var xP = [
	"",
	"7 4",
	"2 3",
	"10 3 2 3",
	"1 4"
], SP = [
	"circle",
	"square",
	"triangle",
	"diamond",
	"cross"
], CP = [
	null,
	45,
	-45,
	0,
	90
], wP = new Intl.NumberFormat(void 0, {
	notation: "compact",
	maximumFractionDigits: 1
}), TP = (e) => wP.format(e), EP = (e) => `var(--chart-${e % 5 + 1})`, eF = (e, t) => e?.tone === "danger" ? "var(--destructive)" : e?.tone === "muted" ? "var(--muted-foreground)" : EP(t);
function tF(e, t, n = 4) {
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
function nF(e = 640) {
	let t = v.useRef(null), [n, r] = v.useState(e);
	return v.useEffect(() => {
		let e = t.current;
		if (!e || typeof ResizeObserver > "u") return;
		let n = new ResizeObserver(([e]) => r(Math.max(160, Math.round(e.contentRect.width))));
		return n.observe(e), () => n.disconnect();
	}, []), [t, n];
}
function rF(e) {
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
var iF = ([e, t, n]) => [
	e,
	t,
	n
].map((e) => (e /= 255) <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4).reduce((e, t, n) => e + t * [
	.2126,
	.7152,
	.0722
][n], 0), aF = (e, t) => {
	let [n, r] = [iF(e), iF(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
};
function oF(e, t) {
	let [n, r] = v.useState([]), i = t.join("|");
	return v.useEffect(() => {
		let t = e.current;
		if (!t || typeof MutationObserver > "u") return;
		let n = () => {
			let e = null;
			for (let n = t; n && !e; n = n.parentElement) {
				let t = rF(getComputedStyle(n).backgroundColor);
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
				let r = rF(getComputedStyle(n).color);
				return r ? aF(r, e) < 3 : !1;
			});
			n.remove(), r((e) => e.join() === a.join() ? e : a);
		};
		n();
		let a = new MutationObserver(n);
		return a.observe(document.documentElement, { attributes: !0 }), () => a.disconnect();
	}, [e, i]), n;
}
function sF({ shape: e, x: t, y: n, r = 3.5, className: i, style: a }) {
	let o = {
		className: i,
		style: a,
		vectorEffect: "non-scaling-stroke"
	};
	return e === "circle" ? C.jsx("circle", {
		cx: t,
		cy: n,
		r,
		...o
	}) : e === "square" ? C.jsx("rect", {
		x: t - r,
		y: n - r,
		width: r * 2,
		height: r * 2,
		...o
	}) : e === "triangle" ? C.jsx("path", {
		d: `M${t},${n - r * 1.2}L${t + r * 1.1},${n + r * .8}L${t - r * 1.1},${n + r * .8}Z`,
		...o
	}) : e === "diamond" ? C.jsx("path", {
		d: `M${t},${n - r * 1.3}L${t + r * 1.3},${n}L${t},${n + r * 1.3}L${t - r * 1.3},${n}Z`,
		...o
	}) : C.jsx("path", {
		d: `M${t - r},${n - r}L${t + r},${n + r}M${t + r},${n - r}L${t - r},${n + r}`,
		...o,
		strokeWidth: 2
	});
}
function cF({ i: e, kind: t, weak: n, colour: r = EP(e) }) {
	return C.jsx("svg", {
		width: "26",
		height: "12",
		viewBox: "0 0 26 12",
		"aria-hidden": !0,
		className: "shrink-0 overflow-visible",
		children: t === "bar" || t === "stacked" ? C.jsxs(C.Fragment, { children: [
			C.jsx("rect", {
				x: "6",
				y: "1",
				width: "14",
				height: "10",
				rx: "2",
				style: { fill: r },
				className: G(n && "stroke-foreground")
			}),
			CP[e % 5] !== null && C.jsx("rect", {
				x: "6",
				y: "1",
				width: "14",
				height: "10",
				rx: "2",
				fill: `url(#wb-hatch-key-${e % 5})`
			}),
			C.jsx("defs", { children: C.jsx(lF, {
				id: `wb-hatch-key-${e % 5}`,
				angle: CP[e % 5]
			}) })
		] }) : C.jsxs(C.Fragment, { children: [
			n && C.jsx("line", {
				x1: "1",
				x2: "25",
				y1: "6",
				y2: "6",
				className: "stroke-foreground",
				strokeWidth: "4.5",
				strokeDasharray: xP[e % 5]
			}),
			C.jsx("line", {
				x1: "1",
				x2: "25",
				y1: "6",
				y2: "6",
				style: { stroke: r },
				strokeWidth: "2.5",
				strokeDasharray: xP[e % 5]
			}),
			C.jsx(sF, {
				shape: SP[e % 5],
				x: 13,
				y: 6,
				style: {
					fill: r,
					stroke: r
				},
				className: G(n && "stroke-foreground")
			})
		] })
	});
}
function lF({ id: e, angle: t }) {
	return t === null ? null : C.jsx("pattern", {
		id: e,
		width: "5",
		height: "5",
		patternUnits: "userSpaceOnUse",
		patternTransform: `rotate(${t})`,
		children: C.jsx("line", {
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
function uF({ series: e, kind: t, weak: n }) {
	return e.length < 2 ? null : C.jsx("ul", {
		className: "flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground",
		"aria-label": "Series",
		children: e.map((e, r) => C.jsxs("li", {
			className: "flex items-center gap-1.5",
			children: [C.jsx(cF, {
				i: r,
				kind: t,
				weak: n[r],
				colour: eF(e, r)
			}), e.label]
		}, e.key))
	});
}
function dF({ height: e, label: t }) {
	return C.jsxs("div", {
		role: "status",
		"aria-busy": "true",
		"aria-live": "polite",
		className: "flex items-end gap-2",
		style: { height: e },
		children: [C.jsxs("span", {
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
		].map((e, t) => C.jsx("span", {
			"aria-hidden": !0,
			className: "flex-1 animate-pulse rounded-md bg-muted",
			style: { height: `${e}%` }
		}, t))]
	});
}
function fF({ data: e, x: t, xLabel: n, series: r, format: i, caption: a }) {
	return C.jsx("div", {
		className: "max-h-80 overflow-auto rounded-xl border",
		children: C.jsxs("table", {
			className: "w-full text-sm",
			children: [
				C.jsx("caption", {
					className: "sr-only",
					children: a
				}),
				C.jsx("thead", {
					className: "sticky top-0 bg-card text-left text-muted-foreground",
					children: C.jsxs("tr", { children: [C.jsx("th", {
						scope: "col",
						className: "px-3 py-2 font-medium",
						children: n
					}), r.map((e) => C.jsx("th", {
						scope: "col",
						className: "px-3 py-2 text-right font-medium",
						children: e.label
					}, e.key))] })
				}),
				C.jsx("tbody", {
					className: "divide-y",
					children: e.map((e, n) => C.jsxs("tr", { children: [C.jsx("th", {
						scope: "row",
						className: "px-3 py-1.5 text-left font-normal",
						children: String(e[t] ?? "")
					}), r.map((t) => {
						let n = e[t.key];
						return C.jsx("td", {
							className: "wb-num px-3 py-1.5 text-right tabular-nums",
							children: typeof n == "number" ? i(n) : "—"
						}, t.key);
					})] }, n))
				})
			]
		})
	});
}
function pF({ kind: e = "line", data: t, x: n, xLabel: r, series: i, title: a, summary: o, format: s = TP, height: c = 220, className: l, bare: u = !1, loading: d, error: f, onRetry: p, empty: m }) {
	let [h, g] = v.useState("chart"), [_, y] = nF(), b = oF(_, i.map((e, t) => eF(e, t))), [x, S] = v.useState(null), w = v.useId().replace(/:/g, ""), T = typeof a == "string" ? a : "Chart", E = r ?? n.charAt(0).toUpperCase() + n.slice(1), D = e === "bar" || e === "stacked", O = v.useMemo(() => {
		let r = (e) => typeof e == "number" ? e : 0, a = e === "stacked" ? t.map((e) => i.reduce((t, n) => t + Math.max(0, r(e[n.key])), 0)) : t.flatMap((e) => i.map((t) => e[t.key])).filter((e) => typeof e == "number");
		e === "stacked" && a.push(0);
		let o = tF(a.length ? Math.min(...a) : 0, a.length ? Math.max(...a) : 1), l = o[0], u = o[o.length - 1], d = Math.max(...o.map((e) => s(e).length)) * 7 + 14, f = Math.max(40, y - d - 12), p = c - 10 - 26, m = Math.max(1, t.length), h = f / m, g = (e) => D ? d + h * (e + .5) : d + (m === 1 ? f / 2 : e / (m - 1) * f), _ = (e) => 10 + p - (e - l) / (u - l || 1) * p, v = t.map((e) => String(e[n] ?? ""));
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
	]), k = (e) => i.reduce((n, r) => n + (typeof t[e]?.[r.key] == "number" ? Math.max(0, t[e][r.key]) : 0), 0), A = (n) => `${O.labels[n]}: ${i.map((e) => `${e.label} ${typeof t[n]?.[e.key] == "number" ? s(t[n][e.key]) : "no value"}`).join(", ")}${e === "stacked" ? `, total ${s(k(n))}` : ""}`, j = (e) => S(Math.max(0, Math.min(t.length - 1, e))), M = (e) => {
		let n = x ?? -1, r = {
			ArrowRight: n + 1,
			ArrowDown: n + 1,
			ArrowLeft: n - 1,
			ArrowUp: n - 1,
			Home: 0,
			End: t.length - 1
		}[e.key];
		r !== void 0 && (e.preventDefault(), j(r)), e.key === "Escape" && S(null);
	}, N = (e, n) => {
		let r = e - n.getBoundingClientRect().left - O.left, i = D ? Math.floor(r / O.band) : Math.round(r / O.pw * (t.length - 1));
		i >= 0 && i < t.length && S(i);
	}, P = C.jsxs("div", {
		ref: _,
		className: "relative",
		children: [C.jsx("div", {
			role: "slider",
			tabIndex: 0,
			"aria-orientation": "horizontal",
			"aria-label": `${T}: ${e} chart of ${i.map((e) => e.label).join(" and ")} by ${E.toLowerCase()}, ${t.length} points`,
			"aria-valuemin": 0,
			"aria-valuemax": Math.max(0, t.length - 1),
			"aria-valuenow": x ?? 0,
			"aria-valuetext": x === null ? "Use the arrow keys to read each point" : A(x),
			onKeyDown: M,
			onFocus: () => x === null && t.length && j(0),
			onBlur: () => S(null),
			onPointerMove: (e) => N(e.clientX, e.currentTarget),
			onPointerLeave: () => S(null),
			className: "rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
			children: C.jsxs("svg", {
				width: y,
				height: c,
				className: "block overflow-visible text-[11px]",
				"aria-hidden": !0,
				children: [
					C.jsx("defs", { children: i.map((e, t) => C.jsx(lF, {
						id: `${w}-h${t}`,
						angle: CP[t % 5]
					}, t)) }),
					O.ticks.map((e) => C.jsxs("g", { children: [C.jsx("line", {
						x1: O.left,
						x2: O.left + O.pw,
						y1: O.yAt(e),
						y2: O.yAt(e),
						className: e === 0 ? "stroke-border" : "stroke-border/60",
						strokeDasharray: e === 0 ? "" : "2 4"
					}), C.jsx("text", {
						x: O.left - 8,
						y: O.yAt(e),
						dy: "0.32em",
						textAnchor: "end",
						className: "wb-num fill-muted-foreground tabular-nums",
						children: s(e)
					})] }, e)),
					O.labels.map((e, t) => t % O.every === 0 && C.jsx("text", {
						x: O.xAt(t),
						y: O.top + O.ph + 18,
						textAnchor: "middle",
						className: "fill-muted-foreground",
						children: e
					}, t)),
					x !== null && !D && C.jsx("line", {
						x1: O.xAt(x),
						x2: O.xAt(x),
						y1: O.top,
						y2: O.top + O.ph,
						className: "stroke-foreground/30"
					}),
					x !== null && D && C.jsx("rect", {
						x: O.left + O.band * x,
						y: O.top,
						width: O.band,
						height: O.ph,
						className: "fill-muted/60"
					}),
					i.map((n, r) => {
						let a = eF(n, r), o = t.map((e, t) => typeof e[n.key] == "number" ? [O.xAt(t), O.yAt(e[n.key])] : null);
						if (e === "stacked") {
							let e = O.band * .6;
							return C.jsx("g", { children: t.map((t, o) => {
								let s = typeof t[n.key] == "number" ? Math.max(0, t[n.key]) : 0;
								if (!s) return null;
								let c = i.slice(0, r).reduce((e, n) => e + (typeof t[n.key] == "number" ? Math.max(0, t[n.key]) : 0), 0), l = O.yAt(c + s), u = O.yAt(c), d = O.xAt(o) - e / 2, f = Math.max(1, u - l - 1);
								return C.jsxs("g", { children: [C.jsx("rect", {
									x: d,
									y: l,
									width: e,
									height: f,
									rx: 1.5,
									style: { fill: a },
									className: G(b[r] && "stroke-foreground"),
									strokeWidth: +!!b[r]
								}), CP[r % 5] !== null && C.jsx("rect", {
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
							return C.jsx("g", { children: o.map((t, n) => t && (() => {
								let i = O.xAt(n) - O.band * .72 / 2 + e * r, o = Math.min(t[1], O.zero), s = Math.max(1, Math.abs(O.zero - t[1]));
								return C.jsxs("g", { children: [C.jsx("rect", {
									x: i + .5,
									y: o,
									width: Math.max(1, e - 1),
									height: s,
									rx: Math.min(3, e / 3),
									style: { fill: a },
									className: G(b[r] && "stroke-foreground"),
									strokeWidth: +!!b[r]
								}), CP[r % 5] !== null && C.jsx("rect", {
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
						return C.jsxs("g", { children: [
							e === "area" && s.map((e, t) => C.jsx("path", {
								d: `M${e[0][0]},${O.zero}L${e.map((e) => e.join(",")).join("L")}L${e[e.length - 1][0]},${O.zero}Z`,
								style: { fill: a },
								fillOpacity: i.length > 1 ? .12 : .16
							}, t)),
							b[r] && s.map((e, t) => C.jsx("polyline", {
								points: e.map((e) => e.join(",")).join(" "),
								fill: "none",
								className: "stroke-foreground",
								strokeWidth: 4.25,
								strokeLinejoin: "round",
								strokeLinecap: "round",
								strokeDasharray: xP[r % 5]
							}, `c${t}`)),
							s.map((e, t) => C.jsx("polyline", {
								points: e.map((e) => e.join(",")).join(" "),
								fill: "none",
								style: { stroke: a },
								strokeWidth: 2.25,
								strokeLinejoin: "round",
								strokeLinecap: "round",
								strokeDasharray: xP[r % 5]
							}, t)),
							o.map((e, n) => e && (t.length <= 16 || x === n) && C.jsx(sF, {
								shape: SP[r % 5],
								x: e[0],
								y: e[1],
								r: x === n ? 4.5 : 3,
								style: {
									fill: a,
									stroke: b[r] ? void 0 : a
								},
								className: G(b[r] ? "stroke-foreground" : "", "stroke-[1.5]")
							}, n))
						] }, n.key);
					})
				]
			})
		}), x !== null && t[x] && C.jsxs("div", {
			"aria-hidden": !0,
			className: "pointer-events-none absolute top-0 z-10 min-w-32 -translate-x-1/2 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md",
			style: { left: Math.min(Math.max(O.xAt(x), 70), y - 70) },
			children: [
				C.jsx("div", {
					className: "mb-1 font-medium",
					children: O.labels[x]
				}),
				i.map((n, r) => C.jsxs("div", {
					className: "flex items-center justify-between gap-3",
					children: [C.jsxs("span", {
						className: "flex items-center gap-1.5 text-muted-foreground",
						children: [C.jsx(cF, {
							i: r,
							kind: e,
							weak: b[r],
							colour: eF(n, r)
						}), n.label]
					}), C.jsx("span", {
						className: "wb-num font-medium tabular-nums",
						children: typeof t[x][n.key] == "number" ? s(t[x][n.key]) : "—"
					})]
				}, n.key)),
				e === "stacked" && C.jsxs("div", {
					className: "mt-1 flex items-center justify-between gap-3 border-t pt-1",
					children: [C.jsx("span", {
						className: "text-muted-foreground",
						children: "Total"
					}), C.jsx("span", {
						className: "wb-num font-medium tabular-nums",
						children: s(k(x))
					})]
				})
			]
		})]
	}), F = f ? C.jsx(gu, {
		name: "chart",
		title: "This chart didn’t load",
		body: f,
		onRetry: p
	}) : d ? C.jsx(dF, {
		height: c,
		label: `Loading ${T}`
	}) : t.length === 0 ? m ?? C.jsx(hs, {
		title: "No data yet",
		body: "Points appear here as soon as there is something to plot."
	}) : h === "table" ? C.jsx(fF, {
		data: t,
		x: n,
		xLabel: E,
		series: i,
		format: s,
		caption: a ?? T
	}) : C.jsxs("div", {
		className: "space-y-3",
		children: [P, C.jsx(uF, {
			series: i,
			kind: e,
			weak: b
		})]
	}), I = !d && !f && t.length > 0 && C.jsx(pu, {
		type: "button",
		variant: "ghost",
		size: "sm",
		className: "wb-press h-8 rounded-full text-muted-foreground",
		"aria-pressed": h === "table",
		onClick: () => {
			let e = h === "chart" ? "table" : "chart";
			J("chart.view", {
				chart: T,
				view: e
			}), g(e);
		},
		children: h === "chart" ? "Show as table" : "Show as chart"
	});
	return u ? C.jsx("div", {
		className: l,
		children: F
	}) : C.jsxs("figure", {
		className: G("wb-enter wb-lift min-w-0 rounded-2xl bg-card p-4 md:p-5", l),
		children: [C.jsxs("figcaption", {
			className: "mb-4 flex items-start justify-between gap-3",
			children: [C.jsxs("span", {
				className: "min-w-0",
				children: [a && C.jsx("span", {
					className: "text-balance block font-display text-lg font-semibold tracking-tight",
					children: a
				}), o && C.jsx("span", {
					className: "mt-0.5 block text-sm text-muted-foreground",
					children: o
				})]
			}), I]
		}), F]
	});
}
// src/components/workbench/breakdown.tsx
var mF = (e, t) => e.tone === "danger" ? "var(--destructive)" : e.tone === "muted" ? "var(--muted-foreground)" : EP(t), hF = (e, t) => {
	let n = e / t * 100;
	return n > 0 && n < 1 ? "<1%" : `${Math.round(n)}%`;
};
function gF({ parts: e, title: t, format: n = (e) => e.toLocaleString(), className: r, loading: i, error: a, onRetry: o, empty: s }) {
	let c = typeof t == "string" ? t : "Breakdown", l = e.filter((e) => e.value > 0), u = l.reduce((e, t) => e + t.value, 0), d = a ? C.jsx(gu, {
		name: "breakdown",
		title: "This breakdown didn’t load",
		body: a,
		onRetry: o
	}) : i ? C.jsx(mu, {
		rows: 2,
		label: `Loading ${c}`
	}) : u ? C.jsxs("div", {
		className: "space-y-3",
		children: [C.jsx("div", {
			role: "img",
			"aria-label": `${c}: ${l.map((e) => `${e.label} ${hF(e.value, u)}`).join(", ")}.`,
			className: "flex h-3 w-full gap-0.5 overflow-hidden rounded-full",
			children: l.map((e, t) => C.jsx("span", {
				title: `${e.label}: ${n(e.value)} (${hF(e.value, u)})`,
				className: "min-w-1 first:rounded-l-full last:rounded-r-full",
				style: {
					flexGrow: e.value,
					flexBasis: 0,
					background: mF(e, t)
				}
			}, e.id))
		}), C.jsx("ul", {
			className: "grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2",
			children: l.map((e, t) => C.jsxs("li", {
				className: "flex min-w-0 items-center gap-2",
				children: [
					C.jsx("span", {
						"aria-hidden": !0,
						className: "size-2.5 shrink-0 rounded-full",
						style: { background: mF(e, t) }
					}),
					C.jsx("span", {
						className: "min-w-0 flex-1 truncate",
						children: e.label
					}),
					C.jsx("span", {
						className: "wb-num shrink-0 tabular-nums text-muted-foreground",
						children: n(e.value)
					}),
					C.jsx("span", {
						className: "wb-num w-10 shrink-0 text-right tabular-nums font-medium",
						children: hF(e.value, u)
					})
				]
			}, e.id))
		})]
	}) : s ?? C.jsx(hs, {
		title: "Nothing to split yet",
		body: "Parts appear once there is something to count."
	});
	return C.jsxs("section", {
		"aria-label": c,
		className: G("wb-lift min-w-0 rounded-2xl bg-card p-5", r),
		children: [t && C.jsxs("div", {
			className: "mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1",
			children: [C.jsx("h3", {
				className: "text-balance min-w-0 font-semibold tracking-tight",
				children: t
			}), u > 0 && !i && !a && C.jsxs("span", {
				className: "wb-num text-sm text-muted-foreground",
				children: [n(u), " in all"]
			})]
		}), d]
	});
}
// src/components/workbench/sparkline.tsx
function _F({ data: e, className: t, label: n, series: r, format: i = String }) {
	if (e.length < 2) return null;
	let a = Math.max(...e), o = Math.min(...e), s = (e) => 34 - (e - o) / (a - o || 1) * 30, c = e.map((t, n) => `${n / (e.length - 1) * 120},${s(t)}`).join(" "), l = e[0], u = e[e.length - 1], d = n && `${n}: ${u > l ? "up" : u < l ? "down" : "flat"} from ${i(l)} to ${i(u)}, low ${i(o)}, high ${i(a)}`, f = r ? {
		stroke: `var(--chart-${r})`,
		fill: `var(--chart-${r})`
	} : void 0;
	return C.jsxs("svg", {
		viewBox: "0 0 120 36",
		preserveAspectRatio: "none",
		className: G("h-9 w-28", t),
		...d ? {
			role: "img",
			"aria-label": d
		} : { "aria-hidden": !0 },
		children: [C.jsx("polyline", {
			points: `0,36 ${c} 120,36`,
			className: G("stroke-none", !f && "fill-primary/10"),
			style: f && {
				fill: f.fill,
				fillOpacity: .12
			}
		}), C.jsx("polyline", {
			points: c,
			className: G("fill-none", !f && "stroke-primary"),
			style: f && { stroke: f.stroke },
			strokeWidth: "2",
			strokeLinejoin: "round",
			strokeLinecap: "round",
			vectorEffect: "non-scaling-stroke"
		})]
	});
}
// src/components/workbench/stat-card.tsx
function vF({ stat: e, className: t, style: n }) {
	let { label: r, value: i, detail: a, trend: o, delta: s, live: c, loading: l, error: u } = e, d = i == null || i === "";
	return C.jsxs("div", {
		className: G("wb-enter wb-lift wb-hover-lift min-w-0 rounded-2xl bg-card p-4 md:p-5", t),
		style: n,
		children: [
			C.jsxs("div", {
				className: "flex items-start justify-between",
				children: [C.jsx("div", {
					className: "text-sm font-medium text-muted-foreground",
					children: r
				}), c && C.jsxs(C.Fragment, { children: [C.jsx("span", {
					className: "wb-live size-2 rounded-full bg-primary",
					"aria-hidden": !0
				}), C.jsx("span", {
					className: "sr-only",
					children: "live"
				})] })]
			}),
			C.jsxs("div", {
				className: "mt-2 flex items-end justify-between gap-3",
				children: [l ? C.jsx(hu, { label: `Loading ${r}` }) : C.jsx("div", {
					className: "wb-num min-w-0 truncate font-display text-3xl font-semibold leading-none tracking-tight md:text-4xl",
					"data-empty": d || u ? "" : void 0,
					children: d || u ? "—" : i
				}), o && !l && !u && C.jsx(_F, {
					data: o,
					className: "w-auto min-w-0 max-w-28 flex-1"
				})]
			}),
			u ? C.jsx("div", {
				role: "alert",
				className: "mt-3 text-sm text-destructive",
				children: u
			}) : (a || s !== void 0 || d) && !l && C.jsxs("div", {
				className: "mt-3 flex items-center gap-1 text-sm text-muted-foreground",
				children: [s !== void 0 && s !== 0 && (s > 0 ? C.jsx(Ee, { className: "size-4 text-primary" }) : C.jsx(ge, { className: "size-4 text-muted-foreground" })), d && !a ? "No data yet" : a]
			})
		]
	});
}
function yF({ stats: e }) {
	return C.jsx("div", {
		className: G("grid grid-cols-2 gap-3 md:gap-4", e.length === 3 && "lg:grid-cols-3", e.length >= 4 && "lg:grid-cols-4"),
		children: e.map((e, t) => C.jsx(vF, {
			stat: e,
			style: { animationDelay: `${t * 70}ms` }
		}, String(e.label)))
	});
}
// src/components/workbench/issue-list.tsx
var bF = {
	danger: {
		badge: "bg-[var(--wb-s-red-bg,color-mix(in_oklab,var(--destructive),transparent_88%))] text-[var(--wb-s-red,var(--destructive))]",
		bar: "bg-[var(--wb-s-red,var(--destructive))]",
		icon: ti
	},
	warn: {
		badge: "bg-[var(--wb-s-amber-bg,var(--muted))] text-[var(--wb-s-amber,var(--foreground))]",
		bar: "bg-[var(--wb-s-amber,var(--foreground))]",
		icon: Ct
	},
	info: {
		badge: "bg-[var(--wb-s-blue-bg,var(--muted))] text-[var(--wb-s-blue,var(--foreground))]",
		bar: "bg-[var(--wb-s-blue,var(--primary))]",
		icon: yn
	},
	note: {
		badge: "bg-muted text-muted-foreground",
		bar: "bg-muted-foreground/50",
		icon: yn
	}
};
function xF(e, t = 60) {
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
function SF({ path: e }) {
	let [t, n] = v.useState(!1);
	return C.jsxs("li", {
		className: "flex min-w-0 items-center gap-1",
		children: [C.jsx("code", {
			title: e,
			className: "min-w-0 truncate rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs",
			children: xF(e)
		}), C.jsx(pu, {
			type: "button",
			variant: "ghost",
			size: "icon",
			className: "wb-press size-8 shrink-0 text-muted-foreground",
			onClick: () => {
				J("issue.copy-path", { path: e }), oi(e).then((e) => {
					e && (n(!0), setTimeout(() => n(!1), 1400));
				});
			},
			"aria-label": t ? "Copied" : `Copy ${e}`,
			children: t ? C.jsx(st, { className: "size-3.5" }) : C.jsx(an, { className: "size-3.5" })
		})]
	});
}
function CF({ issue: e, kind: t }) {
	let [n, r] = v.useState(!1), i = v.useId(), a = bF[t.tone], o = !!(e.why || e.fix || e.paths?.length || e.actions);
	return C.jsxs("li", {
		"data-kind": e.kind,
		"data-issue": e.id,
		className: "relative",
		children: [
			C.jsx("span", {
				"aria-hidden": !0,
				className: G("absolute inset-y-3 left-0 w-0.5 rounded-full", a.bar)
			}),
			C.jsxs("button", {
				type: "button",
				"aria-expanded": o ? n : void 0,
				"aria-controls": o ? i : void 0,
				disabled: !o,
				onClick: () => {
					J(n ? "issue.close" : "issue.open", {
						id: e.id,
						kind: e.kind
					}), r(!n);
				},
				className: "wb-press grid w-full grid-cols-[1fr_auto] items-start gap-x-3 gap-y-1 px-5 py-3 text-left transition-[background-color] duration-[var(--wb-dur,180ms)] hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:cursor-default disabled:hover:bg-transparent sm:grid-cols-[7.5rem_1fr_auto] sm:items-center",
				children: [
					C.jsxs("span", {
						className: G("inline-flex w-fit items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-semibold", a.badge),
						children: [C.jsx(a.icon, {
							className: "size-3",
							"aria-hidden": !0
						}), t.label]
					}),
					C.jsxs("span", {
						className: "col-span-2 row-start-2 min-w-0 sm:col-span-1 sm:row-start-auto",
						children: [C.jsx("span", {
							className: "text-pretty text-sm font-medium",
							children: e.title
						}), e.scope && C.jsx("span", {
							className: "ml-2 inline-flex whitespace-nowrap rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground",
							children: e.scope
						})]
					}),
					o ? C.jsx(lt, {
						"aria-hidden": !0,
						className: G("col-start-2 row-start-1 size-4 justify-self-end text-muted-foreground transition-transform duration-[var(--wb-dur,180ms)] sm:col-start-auto sm:row-start-auto", n && "rotate-180")
					}) : C.jsx("span", {})
				]
			}),
			o && n && C.jsxs("div", {
				id: i,
				className: "space-y-2 px-5 pb-4 text-sm sm:pl-[calc(7.5rem+2rem)]",
				children: [
					e.why && C.jsx("p", {
						className: "text-muted-foreground",
						children: e.why
					}),
					e.fix && C.jsxs("p", { children: [C.jsx("span", {
						className: "font-semibold",
						children: "What to do: "
					}), e.fix] }),
					e.paths && e.paths.length > 0 && C.jsx("ul", {
						"aria-label": "Where",
						className: "space-y-0.5",
						children: e.paths.map((e) => C.jsx(SF, { path: e }, e))
					}),
					e.actions && C.jsx("div", {
						className: "flex flex-wrap gap-x-4 gap-y-1 pt-1 text-sm",
						children: e.actions
					})
				]
			})
		]
	});
}
function wF({ title: e = "Needs attention", id: t, issues: n, kinds: r, limit: i = 6, empty: a, loading: o, error: s, onRetry: c, className: l }) {
	let [u, d] = v.useState(null), [f, p] = v.useState(!1), m = Object.keys(r), h = (e) => {
		let t = m.indexOf(e);
		return t < 0 ? m.length : t;
	}, g = n.map((e, t) => [e, t]).sort((e, t) => h(e[0].kind) - h(t[0].kind) || e[1] - t[1]).map(([e]) => e), _ = m.map((e) => [e, g.filter((t) => t.kind === e).length]).filter(([, e]) => e > 0), y = u !== null && _.some(([e]) => e === u) ? u : null, b = y ? g.filter((e) => e.kind === y) : g, x = f ? b : b.slice(0, i), S = {
		label: "Issue",
		tone: "note"
	}, w = (e, t, n) => C.jsxs("button", {
		type: "button",
		"aria-pressed": y === e,
		onClick: () => {
			J("issues.filter", { kind: e }), d(e), p(!1);
		},
		className: G("wb-press inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-[background-color,color] duration-[var(--wb-dur,180ms)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", y === e ? "border-foreground bg-foreground text-background" : "bg-card text-foreground hover:bg-muted"),
		children: [
			e && C.jsx("span", {
				"aria-hidden": !0,
				className: G("size-1.5 rounded-full", bF[(r[e] ?? S).tone].bar)
			}),
			t,
			" ",
			C.jsx("span", {
				className: "wb-num tabular-nums opacity-70",
				children: n
			})
		]
	}, e ?? "all");
	return C.jsxs("section", {
		"aria-labelledby": t,
		className: G("wb-enter rounded-2xl bg-card ring-1 ring-border", l),
		"data-state": o ? "loading" : s ? "error" : n.length ? "issues" : "clear",
		children: [C.jsxs("div", {
			className: "flex flex-wrap items-center gap-x-3 gap-y-2 px-5 pb-3 pt-4",
			children: [C.jsx("h2", {
				id: t,
				tabIndex: -1,
				className: "text-balance font-display text-xl font-bold tracking-tight focus:outline-none",
				children: e
			}), !o && !s && C.jsx("span", {
				className: "wb-num rounded-full bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums",
				"data-count": t,
				children: n.length
			})]
		}), s ? C.jsx(gu, {
			name: "issues",
			title: "Issues didn’t load",
			body: s,
			onRetry: c
		}) : o ? C.jsx(mu, {
			label: "Loading issues",
			rows: 3
		}) : n.length === 0 ? a ?? C.jsx(hs, {
			icon: C.jsx(st, { className: "size-5" }),
			title: "Nothing needs attention",
			body: "Issues show up here as soon as a check finds one."
		}) : C.jsxs(C.Fragment, { children: [
			_.length > 1 && C.jsxs("div", {
				role: "group",
				"aria-label": "Show only",
				className: "flex flex-wrap gap-2 px-5 pb-3",
				children: [w(null, "All", n.length), _.map(([e, t]) => w(e, t === 1 ? (r[e] ?? S).label : (r[e] ?? S).plural ?? (r[e] ?? S).label, t))]
			}),
			C.jsx("ol", {
				className: "divide-y border-t",
				children: x.map((e) => C.jsx(CF, {
					issue: e,
					kind: r[e.kind] ?? S
				}, e.id))
			}),
			b.length > i && C.jsx("div", {
				className: "border-t px-5 py-2.5",
				children: C.jsx("button", {
					type: "button",
					onClick: () => {
						J("issues.more", {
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
function TF({ name: e = "folder", open: t, onOpenChange: n, title: r = "Add a folder", body: i, label: a = "Folder", placeholder: o = "~/path/to/folder", suggestions: s, optionLabel: c = "Read it as", addLabel: l = "Add", check: u, add: d, footnote: f }) {
	let p = v.useId(), m = v.useId(), [h, g] = v.useState(""), _ = v.useRef(""), [y, b] = v.useState({ at: "idle" }), [x, S] = v.useState(), [w, T] = v.useState(null), E = () => {
		_.current = "", g(""), b({ at: "idle" }), T(null), S(void 0), n(!1);
	}, D = async (t = h) => {
		let n = t.trim();
		if (!n) T("Type a folder first.");
		else {
			J(`${e}.check`, {}), T(null), b({ at: "checking" });
			try {
				let e = await u(n);
				if (_.current.trim() !== n) return;
				b({
					at: "checked",
					path: n,
					result: e
				}), S(e.suggested ?? e.options?.[0]?.value);
			} catch (e) {
				if (_.current.trim() !== n) return;
				b({ at: "idle" }), T(e instanceof Error ? e.message : "The folder could not be checked.");
			}
		}
	}, O = async () => {
		if (y.at !== "checked" || !y.result.ok) return;
		let t = y.path, n = y;
		J(`${e}.add`, { option: x }), T(null), b({ at: "adding" });
		try {
			await d(t, x), E();
		} catch (e) {
			b(n), T(e instanceof Error ? e.message : "The folder was not added.");
		}
	}, k = y.at === "checked" ? y.result : null, A = y.at === "checking" || y.at === "adding";
	return C.jsx(rN, {
		open: t,
		onOpenChange: (e) => {
			A || (e ? n(!0) : E());
		},
		children: C.jsxs(oN, {
			className: "sm:max-w-lg",
			children: [C.jsxs(sN, { children: [C.jsxs(lN, {
				className: "flex items-center gap-2",
				children: [C.jsx(pn, {
					className: "size-4 text-muted-foreground",
					"aria-hidden": !0
				}), r]
			}), i && C.jsx(uN, { children: i })] }), C.jsxs("form", {
				className: "space-y-3",
				onSubmit: (e) => {
					e.preventDefault(), A || (k?.ok ? O() : D());
				},
				children: [
					C.jsx("label", {
						htmlFor: p,
						className: "block text-sm font-medium",
						children: a
					}),
					C.jsxs("div", {
						className: "flex gap-2",
						children: [C.jsx(d2, {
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
						}), C.jsxs(pu, {
							type: "button",
							variant: "outline",
							className: "wb-press shrink-0",
							disabled: A || !h.trim(),
							onClick: () => void D(),
							children: [y.at === "checking" ? C.jsx(Cn, {
								className: "size-4 animate-spin",
								"aria-hidden": !0
							}) : null, "Check"]
						})]
					}),
					C.jsxs("p", {
						id: m,
						className: "text-xs text-muted-foreground",
						children: [
							"Enter checks the folder. Nothing is written until you choose ",
							l,
							"."
						]
					}),
					s && s.length > 0 && y.at !== "checked" && C.jsxs("div", {
						className: "flex flex-wrap items-center gap-1.5 text-xs",
						children: [C.jsx("span", {
							className: "text-muted-foreground",
							children: "Found on this machine:"
						}), s.map((t) => C.jsx("button", {
							type: "button",
							onClick: () => {
								J(`${e}.suggestion`, {}), _.current = t, g(t), D(t);
							},
							className: "wb-press min-h-7 rounded-full bg-muted px-2.5 font-mono hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							children: t
						}, t))]
					}),
					C.jsxs("div", {
						"aria-live": "polite",
						children: [k && (k.ok ? C.jsxs("div", {
							className: "space-y-2 rounded-xl bg-muted/60 p-3 text-sm",
							"data-check": "ok",
							children: [
								C.jsxs("p", {
									className: "flex items-center gap-2 font-medium",
									children: [C.jsx(yt, {
										className: "size-4 shrink-0 text-[var(--wb-s-green,var(--primary))]",
										"aria-hidden": !0
									}), C.jsx("code", {
										className: "min-w-0 truncate font-mono text-xs",
										title: k.path,
										children: k.path ?? (y.at === "checked" ? y.path : "")
									})]
								}),
								k.facts && k.facts.length > 0 && C.jsx("ul", {
									className: "flex flex-wrap gap-x-3 gap-y-1 text-muted-foreground",
									children: k.facts.map((e, t) => C.jsx("li", { children: e }, t))
								}),
								k.sample && k.sample.length > 0 && C.jsxs("p", {
									className: "text-xs text-muted-foreground",
									children: ["e.g. ", C.jsx("span", {
										className: "font-mono",
										children: k.sample.join(", ")
									})]
								}),
								k.warning && C.jsxs("p", {
									className: "flex items-start gap-2 text-xs",
									children: [C.jsx(ti, {
										className: "mt-0.5 size-3.5 shrink-0 text-[var(--wb-s-amber,var(--foreground))]",
										"aria-hidden": !0
									}), k.warning]
								}),
								k.options && k.options.length > 1 && C.jsxs("div", {
									className: "space-y-1 pt-1",
									children: [C.jsx("span", {
										className: "block text-xs font-medium",
										children: c
									}), C.jsx(bP, {
										name: `${e}-option`,
										label: c,
										options: k.options,
										value: x,
										onChange: S
									})]
								})
							]
						}) : C.jsxs("p", {
							role: "alert",
							"data-check": "problem",
							className: "flex items-start gap-2 rounded-xl bg-[var(--wb-s-red-bg,var(--muted))] p-3 text-sm text-[var(--wb-s-red,var(--destructive))]",
							children: [C.jsx(ti, {
								className: "mt-0.5 size-4 shrink-0",
								"aria-hidden": !0
							}), C.jsx("span", { children: k.problem ?? "This folder cannot be added." })]
						})), w && C.jsx("p", {
							role: "alert",
							className: "text-sm text-[var(--wb-s-red,var(--destructive))]",
							children: w
						})]
					}),
					f && C.jsx("div", {
						className: G("border-t pt-3 text-xs text-muted-foreground"),
						children: f
					}),
					C.jsxs(cN, { children: [C.jsx(pu, {
						type: "button",
						variant: "outline",
						className: "wb-press",
						disabled: A,
						onClick: E,
						children: "Cancel"
					}), C.jsxs(pu, {
						type: "submit",
						className: "wb-press",
						children: [y.at === "adding" && C.jsx(Cn, {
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
var EF = [{
	value: "flat",
	label: "Flat",
	description: "<name>/SKILL.md"
}, {
	value: "tiers",
	label: "Tiers",
	description: "<tier>/<name>/SKILL.md"
}], eI = "skill-hall source add ~/your/skills";
function tI(e) {
	return e instanceof D && [
		404,
		405,
		503
	].includes(e.status) ? Error(`This copy of the page cannot change the configuration. On the machine, run: ${eI}`) : e instanceof Error ? e : Error("The folder could not be checked.");
}
function nI(e) {
	let t = e.layout === "tiers" ? e.tiers : e.flat, n = [`${Y.countOf(t, "skill")} ${e.layout === "tiers" ? "in tiers" : ""}`.trim(), e.git ? "in a git repository" : "not in a git repository"], r = t === 0 ? "No SKILL.md found yet. It is added anyway and read on every scan." : e.overlaps.length ? `It overlaps the source ${e.overlaps.join(", ")}: copies in both are read twice.` : e.partial ? "A large folder: the count covers part of it." : void 0;
	return {
		ok: !0,
		path: e.path,
		facts: n,
		sample: e.sample,
		warning: r,
		options: EF,
		suggested: e.layout
	};
}
async function rI(e) {
	for (let t = 0; e && Number.isInteger(e.id) && t < 240; t += 1) {
		let t = await L(e.id).catch(() => null);
		if (!t || te(t)) break;
		await new Promise((e) => {
			setTimeout(() => e(null), 500);
		});
	}
}
function iI({ variant: e = "default", label: t = "Add a source" }) {
	let [n, r] = v.useState(!1);
	return C.jsxs(C.Fragment, { children: [C.jsxs(pu, {
		type: "button",
		variant: e,
		className: "wb-press",
		"data-action": "add-source",
		onClick: () => r(!0),
		children: [
			C.jsx(pn, {
				className: "size-4",
				"aria-hidden": !0
			}),
			" ",
			t
		]
	}), C.jsx(TF, {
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
				t = await B(e);
			} catch (e) {
				throw tI(e);
			}
			return t.check ? nI(t.check) : {
				ok: !1,
				problem: t.problem ?? "This folder cannot be added."
			};
		},
		add: async (e, t) => {
			let n;
			try {
				n = await ne(e, t);
			} catch (e) {
				throw tI(e);
			}
			J("source.added", { path: n.added.path }), await rI(n.job), window.location.reload();
		},
		footnote: C.jsxs(C.Fragment, { children: ["Or from a terminal: ", C.jsx("code", {
			className: "font-mono",
			children: eI
		})] })
	})] });
}
// src/views/overview.tsx
var aI = [
	[
		"hurts",
		"hurt",
		"danger"
	],
	[
		"helps",
		"help",
		void 0
	],
	[
		"none",
		"no detectable effect",
		void 0
	],
	[
		"noverdict",
		"no verdict",
		void 0
	],
	[
		"unmeasured",
		"not tested",
		"muted"
	]
];
function oI(e, t) {
	let n = e && e.trends;
	if (!n || !n.runs) return;
	let r = n.weeks.length, i = t.map((e) => Y.own(n.runs, e)).filter(Array.isArray);
	return Array.from({ length: r }, (e, t) => i.reduce((e, n) => e + (n[t] || 0), 0)).slice(-12);
}
function sI({ hurting: e }) {
	let t = xh();
	return C.jsxs("section", {
		"aria-labelledby": "harm",
		"data-state": "hurts",
		className: "wb-enter overflow-hidden rounded-2xl bg-card ring-1 ring-hurts/40",
		children: [C.jsxs("div", {
			className: "flex flex-wrap items-center gap-3 bg-hurts-bg px-5 py-4 text-hurts",
			children: [
				C.jsx(ti, {
					className: "size-5 shrink-0",
					"aria-hidden": !0
				}),
				C.jsx("h2", {
					id: "harm",
					tabIndex: -1,
					className: "min-w-0 flex-1 basis-56 font-display text-lg font-bold tracking-tight",
					children: e.length === 1 ? "1 skill makes answers worse" : `${e.length} skills make answers worse`
				}),
				C.jsx("span", {
					className: "font-mono text-xs",
					children: "from their latest with/without tests"
				})
			]
		}), C.jsx("ul", {
			className: "divide-y",
			children: e.map((e) => {
				let n = Y.latestHelpRecord(t.bundle, e.name);
				return C.jsxs("li", {
					className: "grid gap-3 px-5 py-4 md:grid-cols-[minmax(10rem,1fr)_minmax(10rem,16rem)_auto] md:items-center",
					"data-skill": e.name,
					children: [
						C.jsxs("div", {
							className: "min-w-0",
							children: [C.jsx(X, {
								to: {
									view: "skill",
									name: e.name
								},
								className: "font-semibold hover:underline",
								children: e.name
							}), C.jsxs("p", {
								className: "mt-0.5 text-xs text-muted-foreground",
								children: [Y.helpNumbers(e.cell), e.agent_tools.length ? ` · loaded by ${e.agent_tools.map((e) => Y.toolName(t.idx, e)).join(", ")}` : ""]
							})]
						}),
						C.jsx(ag, {
							interval: e.cell.interval,
							rate: e.cell.win_rate,
							kind: "hurts"
						}),
						C.jsxs("div", {
							className: "flex flex-wrap gap-3 text-sm",
							children: [n && C.jsx(X, {
								to: {
									view: "result",
									name: e.name,
									id: n.id
								},
								children: "Open the result"
							}), C.jsx(X, {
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
function cI({ names: e, v: t }) {
	let n = xh().bundle.measures;
	if (!t) return C.jsx(sg, {
		title: "Does each skill help?",
		id: "helps",
		children: C.jsx(Z, { children: ug })
	});
	if (t.unmeasured === e.length) return C.jsx(sg, {
		title: "Does each skill help?",
		id: "helps",
		children: C.jsx("div", {
			"data-state": "no-tests",
			children: C.jsx(hs, {
				icon: C.jsx(dn, { className: "size-5" }),
				title: "No skill tested yet",
				body: "A with/without test runs each prompt with the skill, without it and with a placebo, and a blind judge says which answers are better.",
				action: C.jsx(X, {
					to: { view: "setup" },
					children: "Set up the first test"
				})
			})
		})
	});
	let r = (n.judge_checks || [])[0], i = Y.labelsText(r), a = e.map((e) => ({
		name: e,
		ww: (Y.own(n.skills, e) || {}).with_without
	})).filter((e) => e.ww && e.ww.reportable && e.ww.verdict !== "not loaded").sort((e, t) => +(Y.verdictKind(t.ww.verdict) === "hurts") - (Y.verdictKind(e.ww.verdict) === "hurts") || e.name.localeCompare(t.name));
	return C.jsxs(sg, {
		title: "Does each skill help?",
		id: "helps",
		eyebrow: `${e.length - t.unmeasured} of ${e.length} tested`,
		children: [
			C.jsx(gF, {
				title: "Skills by their latest verdict",
				className: "!shadow-none bg-transparent p-0",
				parts: aI.map(([e, n, r]) => ({
					id: e,
					label: n,
					value: t[e],
					tone: r
				}))
			}),
			a.length > 0 && C.jsx("ul", {
				className: "mt-4 divide-y",
				children: a.slice(0, 6).map((e) => {
					let t = Y.helpState(e.ww);
					return C.jsxs("li", {
						className: "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_9rem_auto]",
						children: [
							C.jsx(X, {
								to: {
									view: "skill",
									name: e.name
								},
								className: "truncate font-medium hover:underline",
								children: e.name
							}),
							C.jsx(ag, {
								interval: e.ww.interval,
								rate: e.ww.win_rate,
								kind: Y.verdictKind(e.ww.verdict),
								className: "hidden sm:block"
							}),
							C.jsx(Eh, {
								kind: t.kind,
								word: t.word
							})
						]
					}, e.name);
				})
			}),
			C.jsx(Z, {
				className: "mt-4",
				children: C.jsx("span", {
					"data-judge": r ? "checked" : "unchecked",
					children: i ? `The judge (${r.judge_model || "Claude Code's default model"}) ${i}.` : "The judge has not been checked against a person's labels yet: skill-hall judge-check measures it."
				})
			})
		]
	});
}
function lI() {
	let e = xh(), t = Y.nextStep(e.idx, e.tool, e.bundle.measures), n = e.bundle.measures ? Y.skillRows(e.idx, e.tool).filter((t) => t.tiers.includes("always-on") && !(Y.own(e.bundle.measures.skills, t.name) || {}).with_without) : [], r = e.tool ? Y.toolName(e.idx, e.tool) : "", i;
	return i = !t && e.tool && Y.counts(e.idx, e.tool).skills === 0 ? C.jsxs("p", {
		"data-state": "tool-empty",
		children: [
			r,
			" loads no skill on this machine. ",
			C.jsx(X, {
				to: { view: "tools" },
				children: "See the folders it reads"
			})
		]
	}) : t ? C.jsxs("div", {
		className: "space-y-2",
		children: [
			C.jsxs("p", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					C.jsx(ng, { kind: t.finding.kind }),
					" ",
					C.jsx("strong", {
						"data-step": "title",
						children: t.title
					})
				]
			}),
			C.jsx("p", {
				className: "text-sm",
				children: String(t.action)
			}),
			C.jsx(lg, { paths: t.where }),
			t.finding.name && e.idx.skills.has(t.finding.name) && C.jsx("p", {
				className: "pt-1 text-sm",
				children: C.jsxs(X, {
					to: {
						view: "skill",
						name: t.finding.name
					},
					children: ["Open ", t.finding.name]
				})
			})
		]
	}) : C.jsxs("p", {
		"data-state": "all-clear",
		className: "flex items-center gap-2 text-helps",
		children: [C.jsx(yt, {
			className: "size-4",
			"aria-hidden": !0
		}), e.tool ? `All clear for ${r}: no duplicate, fork, parse or reading problem.` : "All clear: no duplicate, fork, parse or reading problem."]
	}), C.jsxs(sg, {
		title: "Next step",
		id: "next-step",
		tone: t && t.finding.kind === "HURTS" ? "hurts" : void 0,
		children: [i, n.length > 0 && C.jsxs("div", {
			"data-step": "unproven",
			className: "mt-4 rounded-xl bg-caution-bg/60 p-3 text-sm",
			children: [C.jsxs("p", { children: [
				C.jsxs("strong", { children: [Y.countOf(n.length, "always-on skill"), " with no with/without result"] }),
				" (about ",
				n.reduce((e, t) => e + t.bodyTokens, 0),
				" body tokens, an estimate). The tier rules ask for a result that shows benefit before a skill stays always-on."
			] }), C.jsx("ul", {
				className: "mt-2 space-y-1",
				children: n.slice(0, 5).map((e) => C.jsxs("li", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						C.jsx(X, {
							to: {
								view: "skill",
								name: e.name
							},
							children: e.name
						}),
						C.jsxs("span", {
							className: "text-xs text-muted-foreground",
							children: [
								"~",
								e.bodyTokens,
								" tokens"
							]
						}),
						C.jsx(X, {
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
function uI() {
	let e = xh(), t = Y.evalRecords(e.bundle);
	return C.jsx(sg, {
		title: "Latest results",
		id: "latest",
		actions: C.jsxs(X, {
			to: { view: "evals" },
			className: "inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline",
			children: ["All evals ", C.jsx(Se, {
				className: "size-3.5",
				"aria-hidden": !0
			})]
		}),
		children: t ? t.length === 0 ? C.jsx(Z, { children: "No results yet: they show here once an evaluation runs." }) : C.jsx("ul", {
			className: "divide-y",
			children: t.slice(0, 5).map((e) => {
				let t = Y.recordState(e);
				return C.jsxs("li", {
					className: "flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5",
					children: [
						C.jsx(Eh, {
							kind: t.kind,
							word: t.word
						}),
						C.jsx(X, {
							to: {
								view: "result",
								name: e.skill,
								id: e.id
							},
							className: "min-w-0 truncate font-medium hover:underline",
							children: e.skill
						}),
						C.jsxs("span", {
							className: "ml-auto font-mono text-[11px] text-muted-foreground",
							children: [
								e.kind === "new-version" ? "new version" : "with/without",
								" · ",
								C.jsx(ig, { iso: e.generated_at })
							]
						})
					]
				}, `${e.skill}/${e.id}`);
			})
		}) : C.jsx(Z, { children: ug })
	});
}
function dI() {
	let e = xh(), t = Y.tierCounts(e.idx), n = Math.max(1, ...t.map(([, e]) => e));
	return C.jsx(sg, {
		title: "Tiers",
		id: "tiers",
		eyebrow: "always-on, core, domain, experimental, vendor",
		children: t.length === 0 ? C.jsx(Z, { children: "No source is laid out by tiers, so no skill has a tier." }) : C.jsx("ul", {
			className: "space-y-2",
			children: t.map(([e, t]) => C.jsxs("li", {
				className: "grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm",
				children: [
					C.jsx(X, {
						to: {
							view: "skills",
							query: {
								...Y.emptyQuery(),
								tier: e
							}
						},
						className: "truncate font-medium hover:underline",
						children: e
					}),
					C.jsx("span", {
						className: "h-2 rounded-full bg-muted",
						children: C.jsx("span", {
							className: "block h-full rounded-full bg-foreground/70",
							style: { width: `${t / n * 100}%` }
						})
					}),
					C.jsx("span", {
						className: "wb-num text-right font-mono text-xs text-muted-foreground",
						children: t
					})
				]
			}, e))
		})
	});
}
var fI = {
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
}, pI = {
	HURTS: "makes answers worse",
	DUPLICATE: "duplicate",
	FORK: "fork",
	PARSE: "front matter unreadable",
	UNREADABLE: "unreadable"
};
function mI({ label: e, text: t }) {
	let [n, r] = v.useState(!1);
	return C.jsxs(pu, {
		type: "button",
		size: "sm",
		variant: "outline",
		className: "wb-press rounded-full",
		title: t,
		"data-fix": "copy",
		onClick: async () => {
			J("attention.copy-fix", { label: e }), await oi(t) && (r(!0), setTimeout(() => r(!1), 2e3));
		},
		children: [
			n ? C.jsx(st, {
				className: "size-3.5",
				"aria-hidden": !0
			}) : C.jsx(an, {
				className: "size-3.5",
				"aria-hidden": !0
			}),
			n ? "Copied" : e,
			C.jsx("span", {
				className: "sr-only",
				"aria-live": "polite",
				children: n ? "Copied to the clipboard" : ""
			})
		]
	});
}
function hI() {
	let e = xh(), t = [...Y.hurtingSkills(e.idx, e.tool, e.bundle.measures), ...Y.rankFindings(Y.findingsFor(e.idx, e.tool))], n = new Map();
	for (let e of t) {
		let t = e.name || (e.paths || [])[0] || e.message;
		n.set(t, [...n.get(t) || [], e]);
	}
	let r = (e) => e.kind === "HURTS" ? e.agent_tools : e.agent_tool ? [e.agent_tool] : [], i = [...n.entries()].map(([t, n]) => {
		let i = n[0], a = n.map((t) => Y.findingAdvice(e.idx, t)), o = i.name && e.idx.skills.has(i.name), s = n.some((e) => e.kind === "HURTS") ? Y.latestHelpRecord(e.bundle, i.name) : null, c = [...new Set(n.flatMap(r))], l = n.map((e) => Y.fixCommand(e)).filter(Boolean), u = n.length === 1;
		return {
			id: `${i.kind}-${t}`,
			kind: i.kind,
			title: u ? a[0].title : `${i.name}: ${Y.countOf(n.length, "problem")} (${n.map((e) => pI[e.kind] || e.kind).join(", ")})`,
			scope: c.length > 2 ? `in ${c.length} agent tools` : c.length ? `in ${c.map((t) => Y.toolName(e.idx, t)).join(", ")}` : void 0,
			why: u ? i.kind === "HURTS" ? void 0 : i.message : C.jsx("ul", {
				className: "list-disc space-y-1 pl-4",
				children: n.map((e, t) => C.jsx("li", { children: e.message }, t))
			}),
			fix: u ? i.kind === "PARSE" ? "Fix the front matter in the file below, then scan again." : a[0].action : C.jsx("ul", {
				className: "list-disc space-y-1 pl-4",
				children: a.map((e, t) => C.jsx("li", { children: String(e.action).replace(`${n[t].message}. `, "") }, t))
			}),
			paths: [...new Set(a.flatMap((e) => e.where))],
			actions: C.jsxs(C.Fragment, { children: [
				l.map((e, t) => C.jsx(mI, {
					label: e.label,
					text: e.text
				}, t)),
				o && C.jsxs(X, {
					to: {
						view: "skill",
						name: i.name
					},
					children: ["Open ", i.name]
				}),
				n.some((e) => e.kind === "DUPLICATE") && C.jsx(X, {
					to: { view: "tools" },
					children: "See the agent tools' folders"
				}),
				i.kind === "UNREADABLE" && C.jsx(X, {
					to: { view: "sources" },
					children: "See the sources"
				}),
				s && C.jsx(X, {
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
	return C.jsx("div", {
		"data-count-findings": t.length,
		children: C.jsx(wF, {
			id: "attention",
			title: "Needs attention",
			issues: i,
			kinds: fI,
			limit: 6,
			empty: C.jsx("p", {
				"data-state": "all-clear",
				className: "px-5 pb-5 text-sm text-helps",
				children: "Nothing needs attention."
			})
		})
	});
}
function gI() {
	let e = xh(), { folders: t, config: n } = Y.searchedFolders(e.idx.catalog);
	return C.jsx(sg, {
		title: "No skills found yet",
		id: "first-run",
		children: C.jsxs("div", {
			"data-state": "no-skills",
			className: "space-y-3 text-sm",
			children: [
				C.jsxs("p", { children: [
					"skill-hall looked in ",
					Y.countOf(t.length, "folder"),
					" and found no SKILL.md. Add the folder where your skills live; the scan then runs again."
				] }),
				C.jsxs("ul", {
					"aria-label": "Where the scan looked",
					className: "space-y-1",
					children: [t.map((e) => C.jsxs("li", { children: [
						C.jsx("code", {
							className: "sh-code",
							children: e.path
						}),
						" ",
						C.jsx("span", {
							className: "text-muted-foreground",
							children: e.what
						})
					] }, e.path)), C.jsxs("li", {
						"data-config": "line",
						children: [
							C.jsx("code", {
								className: "sh-code",
								children: n.path
							}),
							" ",
							C.jsx("span", {
								className: "text-muted-foreground",
								children: n.what
							})
						]
					})]
				}),
				C.jsx(iI, { label: "Add your skills folder" }),
				C.jsxs("p", { children: [
					"Or add to ",
					C.jsx("code", {
						className: "sh-code",
						children: n.path
					}),
					", with your own folder:"
				] }),
				C.jsx(og, {
					text: Y.SOURCE_SNIPPET,
					label: "The lines to add",
					name: "sources"
				})
			]
		})
	});
}
function _I() {
	let e = xh();
	if (e.idx.catalog.skills.length === 0) return C.jsx(iW, {
		title: "Overview",
		crumbs: ["skill-hall"],
		children: C.jsx(gI, {})
	});
	let t = e.bundle.measures, n = function(e) {
		return e.idx.catalog.skills.filter((t) => !e.tool || t.agent_tools.includes(e.tool)).map((e) => e.name);
	}(e), r = Y.counts(e.idx, e.tool), i = t ? Y.verdictCounts(t, n) : null, a = Y.hurtingSkills(e.idx, e.tool, t), o = t ? n.reduce((e, n) => e + ((Y.own(t.skills, n) || {}).runs || 0), 0) : null, s = i ? n.length - i.unmeasured : 0, c = [
		{
			label: "Hurts answers",
			value: C.jsx("span", {
				"data-strip": "hurts",
				className: G(i && i.hurts > 0 && "text-hurts"),
				children: i ? i.hurts : "-"
			}),
			detail: i ? i.hurts ? "worse with the skill than without" : "no tested skill hurts" : "no tests on a published copy"
		},
		{
			label: "Helps",
			value: C.jsx("span", {
				className: G(i && i.helps > 0 && "text-helps"),
				children: i ? i.helps : "-"
			}),
			detail: i ? `${s} of ${n.length} tested` : "-"
		},
		{
			label: "Skills",
			value: C.jsx("span", {
				"data-strip": "skills",
				children: r.skills
			}),
			detail: `${Y.countOf(r.copies, "copy", "copies")} · ${Y.countOf(r.variants, "variant")}`
		},
		t ? {
			label: `Runs, ${t.days} days`,
			value: o,
			detail: "from the usage hook",
			trend: oI(t, n)
		} : {
			label: "Copies",
			value: r.copies,
			detail: "in every folder read"
		}
	];
	return C.jsxs(iW, {
		title: "Overview",
		crumbs: ["skill-hall", e.tool ? Y.toolName(e.idx, e.tool) : "all agent tools"],
		actions: C.jsx(lW, {}),
		lede: e.tool ? `What ${Y.toolName(e.idx, e.tool)} loads, read from the folders it uses on this machine.` : "Every skill copy in the configured sources and in the folders each agent tool reads, and whether each one helps.",
		children: [
			a.length > 0 ? C.jsx(sI, { hurting: a }) : i && s > 0 ? C.jsxs("p", {
				"data-state": "no-harm",
				className: "wb-enter flex items-center gap-2 rounded-2xl bg-helps-bg px-5 py-3 text-sm font-medium text-helps",
				children: [
					C.jsx(yt, {
						className: "size-4",
						"aria-hidden": !0
					}),
					" No tested skill makes answers worse. ",
					i.unmeasured,
					" still have no test."
				]
			}) : null,
			C.jsx(yF, { stats: c }),
			C.jsx(hI, {}),
			C.jsxs("div", {
				className: "grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]",
				children: [C.jsx(cI, {
					names: n,
					v: i
				}), C.jsx(lI, {})]
			}),
			C.jsxs("div", {
				className: "grid gap-6 lg:grid-cols-2",
				children: [C.jsx(uI, {}), C.jsx(dI, {})]
			}),
			C.jsxs("details", {
				className: "sh-card group p-5",
				children: [C.jsxs("summary", {
					className: "flex cursor-pointer items-center gap-2 font-display font-bold",
					onClick: () => void 0,
					children: [C.jsx(xn, {
						className: "size-4 text-muted-foreground",
						"aria-hidden": !0
					}), " Catalog details"]
				}), C.jsx("dl", {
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
					].map(([e, t, n]) => C.jsxs("div", {
						className: "rounded-xl bg-muted/60 p-3",
						children: [C.jsx("dt", {
							className: "sh-mono-label",
							children: e
						}), C.jsx("dd", {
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
// node_modules/@base-ui/react/select/root/SelectRootContext.mjs
var vI = v.createContext(void 0), yI = v.createContext(void 0);
function bI() {
	let e = v.useContext(vI);
	if (e === void 0) throw Error(fl(60));
	return e;
}
function xI() {
	let e = v.useContext(yI);
	if (e === void 0) throw Error(fl(61));
	return e;
}
// node_modules/@base-ui/utils/areArraysEqual.mjs
function SI(e, t, n = Object.is) {
	let { length: r } = e;
	if (r !== t.length) return !1;
	for (let i = 0; i < r; i += 1) if (!n(e[i], t[i])) return !1;
	return !0;
}
// node_modules/@base-ui/react/internals/itemEquality.mjs
var CI = (e, t) => Object.is(e, t);
function wI(e, t, n) {
	return e == null || t == null ? Object.is(e, t) : n(e, t);
}
function TI(e, t, n) {
	return e ? e.some((e) => e !== void 0 && wI(t, e, n)) : !1;
}
function EI(e, t, n) {
	return e ? e.findIndex((e) => e !== void 0 && wI(e, t, n)) : -1;
}
function eL(e, t) {
	if (t !== CI) return (n) => TI(e, n, t);
	let n = new Set(e);
	return n.delete(void 0), (t) => n.has(t) && (t !== 0 || e.some((e) => Object.is(t, e)));
}
function tL(e, t, n, r) {
	let i = r && Array.isArray(t) ? e.findIndex(eL(t, n)) : EI(e, t, n);
	return i === -1 ? null : i;
}
function nL(e, t, n, r, i, a) {
	return TI(r, t, i) ? a != null && e > a && TI(r, n[a], i) ? a : e : e === a ? tL(n, r, i, !0) : a;
}
// node_modules/@base-ui/react/internals/serializeValue.mjs
function rL(e) {
	if (e == null) return "";
	if (typeof e == "string") return e;
	try {
		return JSON.stringify(e);
	} catch {
		return String(e);
	}
}
function iL(e) {
	var t = e?.[0];
	return typeof t == "object" && !!t && Array.isArray(t.items);
}
function aL(e) {
	if (!Array.isArray(e)) return e != null && "null" in e;
	let t = e;
	if (iL(t)) {
		for (let e of t) for (let t of e.items) if (t && t.value == null && t.label != null) return !0;
		return !1;
	}
	for (let e of t) if (e && e.value == null && e.label != null) return !0;
	return !1;
}
function oL(e, t) {
	if (t && e != null) return t(e) ?? "";
	if (e && typeof e == "object") {
		if ("label" in e && e.label != null) return String(e.label);
		if ("value" in e) return String(e.value);
	}
	return rL(e);
}
function sL(e, t) {
	return t && e != null ? t(e) ?? "" : e && typeof e == "object" && "value" in e && "label" in e ? rL(e.value) : rL(e);
}
function cL(e, t, n) {
	function r() {
		return oL(e, n);
	}
	if (n && e != null) return n(e);
	if (e && typeof e == "object" && "label" in e && e.label != null) return e.label;
	if (t && !Array.isArray(t)) return (Object.hasOwn(t, e) ? t[e] : void 0) ?? r();
	if (Array.isArray(t)) {
		let n = function(e) {
			return iL(e) ? e.flatMap((e) => e.items) : e;
		}(t);
		if (typeof e != "object" || !e) {
			let t = n.find((t) => t.value === e);
			return t && t.label != null ? t.label : r();
		}
		if ("value" in e) {
			let t = n.find((t) => t && t.value === e.value);
			if (t && t.label != null) return t.label;
		}
	}
	return r();
}
// node_modules/@base-ui/react/select/store.mjs
var lL = {
	id: (e) => e.id,
	labelId: (e) => e.labelId,
	modal: (e) => e.modal,
	multiple: (e) => e.multiple,
	disabled: (e) => e.disabled,
	readOnly: (e) => e.readOnly,
	required: (e) => e.required,
	highlightItemOnHover: (e) => e.highlightItemOnHover,
	items: (e) => e.items,
	itemToStringLabel: (e) => e.itemToStringLabel,
	isItemEqualToValue: (e) => e.isItemEqualToValue,
	value: (e) => e.value,
	hasSelectedValue: (e) => {
		let { value: t, multiple: n, itemToStringValue: r } = e;
		return t == null ? !1 : n && Array.isArray(t) ? t.length > 0 : sL(t, r) !== "";
	},
	hasNullItemLabel: (e, t) => t ? aL(e.items) : !1,
	open: (e) => e.open,
	mounted: (e) => e.mounted,
	forceMount: (e) => e.forceMount,
	transitionStatus: (e) => e.transitionStatus,
	openMethod: (e) => e.openMethod,
	activeIndex: (e) => e.activeIndex,
	selectedIndex: (e) => e.selectedIndex,
	isActive: (e, t) => e.activeIndex === t,
	isSelected: (e, t) => {
		let n = e.isItemEqualToValue, r = e.value;
		return e.multiple ? Array.isArray(r) && r.some((e) => wI(t, e, n)) : wI(t, r, n);
	},
	isSelectedByFocus: (e, t) => e.selectedIndex === t,
	popupProps: (e) => e.popupProps,
	triggerProps: (e) => e.triggerProps,
	itemRoot: (e) => e.itemRoot,
	triggerElement: (e) => e.triggerElement,
	positionerElement: (e) => e.positionerElement,
	listElement: (e) => e.listElement,
	popupSide: (e) => e.popupSide,
	scrollUpArrowVisible: (e) => e.scrollUpArrowVisible,
	scrollDownArrowVisible: (e) => e.scrollDownArrowVisible,
	hasScrollArrows: (e) => e.hasScrollArrows
};
// node_modules/@base-ui/utils/clamp.mjs
function uL(e, t = -(2 ** 53 - 1), n = 2 ** 53 - 1) {
	return Math.max(t, Math.min(e, n));
}
function dL(e, t) {
	return Math.max(0, e - t);
}
function fL(e, t) {
	if (t <= 0) return 0;
	let n = uL(e, 0, t), r = n, i = t - n, a = r <= 1, o = i <= 1;
	return a && o ? r <= i ? 0 : t : a ? 0 : o ? t : n;
}
// node_modules/@base-ui/react/utils/getPseudoElementBounds.mjs
var pL = 5;
function mL(e) {
	let t = e.getBoundingClientRect(), n = xs(e);
	if (S_) return t;
	let r = n.getComputedStyle(e, "::before"), i = n.getComputedStyle(e, "::after");
	if (r.content === "none" && i.content === "none") return t;
	let a = parseFloat(r.width) || 0, o = parseFloat(r.height) || 0, s = parseFloat(i.width) || 0, c = parseFloat(i.height) || 0, l = Math.max(t.width, a, s), u = Math.max(t.height, o, c), d = l - t.width, f = u - t.height;
	return {
		left: t.left - d / 2,
		right: t.right + d / 2,
		top: t.top - f / 2,
		bottom: t.bottom + f / 2
	};
}
var hL = "data-popup-side", gL = 400, _L = {
	...h1,
	...bg,
	popupSide: (e) => e ? { [hL]: e } : null,
	value: () => null
}, vL = v.forwardRef(function(e, t) {
	let { render: n, className: r, id: i, disabled: a = !1, nativeButton: o = !0, style: s, ...c } = e, { setTouched: l, validationMode: u, validation: d, state: f, disabled: p } = Cg(), { labelId: m } = o_(), h = bI(), g = h.useState("readOnly"), _ = h.useState("required"), y = h.useState("disabled"), b = p || y || a, x = h.useState("open"), S = h.useState("mounted"), C = h.useState("value"), w = h.useState("triggerProps"), T = h.useState("positionerElement"), E = h.useState("listElement"), D = h.useState("popupSide"), O = h.useState("id"), k = h.useState("labelId"), A = h.useState("hasSelectedValue"), j = S && T ? D : null, M = i ?? O, N = function(e, t) {
		return e ?? t;
	}(m, k);
	l_({ id: i });
	let P = w2(T), F = v.useRef(null), I = yy(b, F), { getButtonProps: L, buttonRef: R } = vl({
		disabled: b,
		native: o
	}), z = h.useStateSetter("triggerElement"), ee = oy(), te = oy(), B = oy();
	v.useEffect(() => {
		if (x) return B.start(gL, () => {
			h.context.selectionRef.current.allowUnselectedMouseUp = !0, h.context.selectionRef.current.allowSelectedMouseUp = !0;
		}), () => {
			B.clear();
		};
		h.context.selectionRef.current = {
			allowSelectedMouseUp: !1,
			allowUnselectedMouseUp: !1,
			dragY: 0
		}, te.clear();
	}, [
		x,
		h,
		te,
		B
	]);
	let ne = Ec(w, {
		id: M,
		role: "combobox",
		"aria-expanded": x,
		"aria-haspopup": "listbox",
		"aria-controls": x ? E?.id ?? w1(T)?.id : void 0,
		"aria-labelledby": N,
		"aria-readonly": g || void 0,
		"aria-required": _ || void 0,
		tabIndex: b ? -1 : 0,
		onFocus(e) {
			I(!0), x && h.context.alignItemWithTriggerActiveRef.current && h.context.setOpen(!1, $(Sy, e.nativeEvent)), ee.start(0, () => {
				h.set("forceMount", !0);
			});
		},
		onBlur(e) {
			Q(T, e.relatedTarget) || (l(!0), I(!1), u === "onBlur" && d.commit(C));
		},
		onMouseDown(e) {
			if (x) return;
			let t = gl(e.currentTarget);
			function n(e) {
				if (!F.current) return;
				let t = e.target;
				Q(F.current, t) || Q(P.current, t) || function(e, t) {
					let n = mL(t);
					return e.clientX >= n.left - pL && e.clientX <= n.right + pL && e.clientY >= n.top - pL && e.clientY <= n.bottom + pL;
				}(e, F.current) || h.context.setOpen(!1, $(a2, e));
			}
			te.start(0, () => {
				t.addEventListener("mouseup", n, { once: !0 });
			});
		}
	}, c, L), re = d.getValidationProps(b, ne);
	re.role = "combobox";
	let ie = {
		...f,
		open: x,
		disabled: b,
		value: C,
		readOnly: g,
		popupSide: j,
		placeholder: !A
	};
	return ru("button", e, {
		ref: [
			t,
			F,
			R,
			z
		],
		state: ie,
		stateAttributesMapping: _L,
		props: re
	});
}), yL = { value: () => null }, bL = v.forwardRef(function(e, t) {
	let { className: n, render: r, children: i, placeholder: a, style: o, ...s } = e, c = bI(), l = c.useState("value"), u = c.useState("items"), d = c.useState("itemToStringLabel"), f = c.useState("hasSelectedValue"), p = !f && a != null && i == null, m = c.useState("hasNullItemLabel", p), h = {
		value: l,
		placeholder: !f
	}, g = null;
	return g = typeof i == "function" ? i(l) : i ?? (p && !m ? a : Array.isArray(l) ? function(e, t, n) {
		return e.reduce((e, r, i) => (i > 0 && e.push(", "), e.push(C.jsx(v.Fragment, { children: cL(r, t, n) }, i)), e), []);
	}(l, u, d) : cL(l, u, d)), ru("span", e, {
		state: h,
		ref: [t, c.context.valueRef],
		props: [{ children: g }, s],
		stateAttributesMapping: yL
	});
}), xL = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e;
	return ru("span", e, {
		state: { open: bI().useState("open") },
		ref: t,
		props: [{
			"aria-hidden": !0,
			children: "▼"
		}, a],
		stateAttributesMapping: m1
	});
}), SL = v.forwardRef(function(e, t) {
	let n = bI(), r = n.useState("mounted"), i = n.useState("forceMount");
	return r || i ? C.jsx(E4, {
		ref: t,
		...e
	}) : null;
}), CL = v.createContext({
	register: () => {},
	unregister: () => {},
	subscribeMapChange: () => () => {},
	nextIndexRef: { current: 0 }
});
// node_modules/@base-ui/react/internals/composite/list/CompositeList.mjs
function wL(e) {
	let { children: t, elementsRef: n, labelsRef: r, onMapChange: i } = e, a = K(i), [, o] = v.useState(0), s = yc(EL).current, c = yc(TL).current, l = v.useRef(0), u = v.useRef(!0), d = v.useRef(null), f = v.useRef(null), p = K(() => {
		u.current || (u.current = !0, o((e) => e + 1));
	}), m = K((e, t) => {
		c.set(e, t), p();
	}), h = K((e) => {
		c.delete(e), p();
	}), g = K((e) => {
		let t = new Map();
		return n.current.length = 0, r && (r.current.length = 0), e.forEach((e) => {
			t.set(e.element, {
				...e.registration.metadata ?? {},
				index: e.index
			}), n.current[e.index] = e.element, r && (r.current[e.index] = e.registration.label === void 0 ? e.registration.textRef?.current?.textContent ?? e.element.textContent : e.registration.label);
		}), l.current = n.current.length, t;
	});
	function _(e) {
		if (f.current?.disconnect(), f.current = null, typeof MutationObserver != "function" || e.length < 2) return;
		let t = new MutationObserver((n) => {
			if (!nR(n)) return;
			let r = null;
			for (let n of e) if (n.isConnected) {
				if (r && rR(r, n) > 0) {
					t.disconnect(), p();
					return;
				}
				r = n;
			}
		});
		f.current = t;
		let n = new Set();
		for (let t = 1; t < e.length; t += 1) {
			let r = tR(e[t - 1], e[t]);
			r && n.add(r);
		}
		n.forEach((e) => t.observe(e, { childList: !0 }));
	}
	let y = K(() => {
		let [e, t] = eR(c), n = g(e), r = d.current, i = !r || r.length !== e.length || e.some((e, t) => {
			let n = r[t];
			return e.index !== n.index || e.element !== n.element || e.registration.index !== n.registration.index || e.registration.metadata !== n.registration.metadata;
		});
		_(t), d.current = e, u.current = !1, i && (s.forEach((e) => e(n)), a(n));
	});
	q(() => (!u.current && d.current && g(d.current), () => {
		n.current = [], r && (r.current = []);
	}), [
		n,
		r,
		g
	]), q(() => {
		u.current && y();
	}), q(() => () => {
		f.current?.disconnect(), u.current = !0;
	}, []);
	let b = K((e) => (s.add(e), () => {
		s.delete(e);
	})), x = v.useMemo(() => ({
		register: m,
		unregister: h,
		subscribeMapChange: b,
		nextIndexRef: l
	}), [
		m,
		h,
		b,
		l
	]);
	return C.jsx(CL.Provider, {
		value: x,
		children: t
	});
}
function TL() {
	return new Map();
}
function EL() {
	return new Set();
}
function eR(e) {
	let t = new Set(), n = [], r = [];
	e.forEach((e, i) => {
		if (!i.isConnected) return;
		let a = e.index, o = {
			index: a ?? -1,
			element: i,
			registration: e
		};
		a === null ? r.push(o) : a >= 0 && (t.add(a), n.push(o));
	});
	let i = 0;
	return r.sort((e, t) => rR(e.element, t.element)), r.forEach((e) => {
		for (; t.has(i);) i += 1;
		e.index = i, n.push(e), i += 1;
	}), t.size > 0 && n.sort((e, t) => e.index - t.index), [n, r.map((e) => e.element)];
}
function tR(e, t) {
	let n = e.parentElement;
	for (; n && !n.contains(t);) n = n.parentElement;
	return n;
}
function nR(e) {
	for (let t of e) for (let e = 0; e < t.removedNodes.length; e += 1) if (t.removedNodes[e].isConnected) return !0;
	return !1;
}
function rR(e, t) {
	return e.nextElementSibling === t ? -1 : t.nextElementSibling === e ? 1 : e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}
// node_modules/@base-ui/react/select/positioner/SelectPositionerContext.mjs
var iR = v.createContext(void 0);
function aR() {
	let e = v.useContext(iR);
	if (!e) throw Error(fl(59));
	return e;
}
// node_modules/@base-ui/react/select/popup/utils.mjs
function oR(e, t) {
	e && Object.assign(e.style, t);
}
var sR = {
	position: "relative",
	maxHeight: "100%",
	overflowX: "hidden",
	overflowY: "auto"
}, cR = { position: "fixed" }, lR = v.forwardRef(function(e, t) {
	let { anchor: n, className: r, render: i, positionMethod: a, side: o, align: s, sideOffset: c, alignOffset: l, collisionBoundary: u = "clipping-ancestors", collisionPadding: d, arrowPadding: f, sticky: p, disableAnchorTracking: m, alignItemWithTrigger: h = !0, collisionAvoidance: g = y4, style: _, ...y } = e, b = bI(), x = xI(), S = b.useState("open"), w = b.useState("mounted"), T = b.useState("modal"), E = b.useState("value"), D = b.useState("openMethod"), O = b.useState("positionerElement"), k = b.useState("triggerElement"), A = b.useState("isItemEqualToValue"), j = b.useState("transitionStatus"), M = v.useRef(null), N = v.useRef(null), [P, F] = v.useState(h), I = w && P && D !== "touch";
	!w && P !== h && F(h), v.useImperativeHandle(b.context.alignItemWithTriggerActiveRef, () => I), dP((I || T) && S, D === "touch", O, k);
	let L = v9({
		anchor: n,
		floatingRootContext: x,
		positionMethod: a,
		mounted: w,
		side: o,
		sideOffset: c,
		align: s,
		alignOffset: l,
		arrowPadding: f,
		collisionBoundary: u,
		collisionPadding: d,
		sticky: p,
		disableAnchorTracking: m ?? I,
		collisionAvoidance: g,
		keepMounted: !0
	}), R = I ? "none" : L.side, z = I ? cR : L.positionerStyles, ee = {
		open: S,
		side: R,
		align: L.align,
		anchorHidden: L.anchorHidden
	};
	q(() => {
		b.set("popupSide", L.side);
	}, [b, L.side]);
	let te = S9(e, ee, {
		styles: z,
		transitionStatus: j,
		props: y,
		refs: [t, b.useStateSetter("positionerElement")],
		hidden: !w,
		inert: !S
	}), B = v.useRef(0), ne = K((e) => {
		if (b.context.valuesRef.current.length === 0) return;
		let t = B.current;
		B.current = e.size;
		let n = $(Sy);
		if (t !== 0 && !b.state.multiple && E !== null && EI(b.context.valuesRef.current, E, A) === -1) {
			let e = b.context.initialValueRef.current, t = e != null && EI(b.context.valuesRef.current, e, A) !== -1 ? e : null;
			b.context.setValue(t, n), t === null && (b.set("selectedIndex", null), b.context.selectedItemTextRef.current = null);
		}
		if (t !== 0 && b.state.multiple && Array.isArray(E)) {
			let e = E.filter((e) => EI(b.context.valuesRef.current, e, A) !== -1);
			e.length !== E.length && (b.context.setValue(e, n), e.length === 0 && (b.set("selectedIndex", null), b.context.selectedItemTextRef.current = null));
		}
		if (S && I) {
			b.update({
				scrollUpArrowVisible: !1,
				scrollDownArrowVisible: !1
			});
			let e = { height: "" };
			oR(O, e), oR(b.context.popupRef.current, e);
		}
	}), re = v.useMemo(() => ({
		...L,
		side: R,
		alignItemWithTriggerActive: I,
		setControlledAlignItemWithTrigger: F,
		scrollUpArrowRef: M,
		scrollDownArrowRef: N
	}), [
		L,
		R,
		I,
		F
	]);
	return C.jsx(wL, {
		elementsRef: b.context.listRef,
		labelsRef: b.context.labelsRef,
		onMapChange: ne,
		children: C.jsxs(iR.Provider, {
			value: re,
			children: [w && T && C.jsx(u5, {
				inert: l5(!S),
				cutout: k
			}), te]
		})
	});
}), uR = "base-ui-disable-scrollbar", dR = {
	className: uR,
	getElement(e) {
		return C.jsx("style", {
			nonce: e,
			href: uR,
			precedence: "base-ui:low",
			children: `.${uR}{scrollbar-width:none}.${uR}::-webkit-scrollbar{display:none}`
		});
	}
}, fR = "--transform-origin", pR = {
	...g1,
	...s1
}, mR = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, finalFocus: a, ...o } = e, s = bI(), c = s.useState("multiple"), l = s.useState("readOnly"), u = s.useState("highlightItemOnHover"), d = xI(), { side: f, align: p, alignItemWithTriggerActive: m, isPositioned: h, setControlledAlignItemWithTrigger: g } = aR(), _ = mP(!0) != null, y = o9(), { nonce: S, disableStyleElements: w } = v.useContext(b) ?? x, T = s.useState("id"), E = s.useState("open"), D = s.useState("openMethod"), O = s.useState("mounted"), k = s.useState("popupProps"), A = s.useState("transitionStatus"), j = s.useState("triggerElement"), M = s.useState("positionerElement"), N = s.useState("listElement"), P = v.useRef(!1), F = v.useRef(!1), I = v.useRef({}), L = uy(), R = K((e) => {
		if (!M || !s.context.popupRef.current || !F.current) return;
		let t = M.style.top === "0px", n = M.style.bottom === "0px";
		if (P.current || !m || !t && !n) {
			s.context.handleScrollArrowVisibility(e);
			return;
		}
		let r = _R(M), i = vR(M.getBoundingClientRect().height, "y", r), a = gl(M), o = xs(M), c = o.getComputedStyle(M), l = parseFloat(c.marginTop), u = parseFloat(c.marginBottom), d = hR(o.getComputedStyle(s.context.popupRef.current)), f = Math.min(a.documentElement.clientHeight - l - u, d), p = e.scrollTop, h = gR(e), g = null, _ = (e) => {
			M.style.height = `${e}px`;
		}, v = t ? h - p : p, y = Math.min(i + v, f);
		if (v <= 1) {
			let n = uL(v, 0, f - i);
			n > 0 && _(i + n), e.scrollTop = t ? h : 0, f - (i + n) <= 1 && (P.current = !0), s.context.handleScrollArrowVisibility(e);
			return;
		}
		f - y > 1 ? g = t ? 1e400 : 0 : n && p < h && (g = p - (v - (i + v - f)));
		let b = Math.ceil(y);
		if (b !== 0 && _(b), g != null) {
			let t = uL(g, 0, gR(e));
			Math.abs(e.scrollTop - t) > 1 && (e.scrollTop = t);
		}
		b >= f - 1 && (P.current = !0), s.context.handleScrollArrowVisibility(e);
	});
	v.useImperativeHandle(s.context.scrollHandlerRef, () => R, [R]), _y({
		open: E,
		ref: s.context.popupRef,
		onComplete() {
			E && s.context.onOpenChangeComplete(!0);
		}
	});
	let z = {
		open: E,
		transitionStatus: A,
		side: f,
		align: p
	};
	q(() => {
		M && s.context.popupRef.current && !Object.keys(I.current).length && (I.current = {
			top: M.style.top || "0",
			left: M.style.left || "0",
			right: M.style.right,
			height: M.style.height,
			bottom: M.style.bottom,
			minHeight: M.style.minHeight,
			maxHeight: M.style.maxHeight,
			marginTop: M.style.marginTop,
			marginBottom: M.style.marginBottom
		});
	}, [s, M]), q(() => {
		E || m || (F.current = !1, P.current = !1, oR(M, I.current));
	}, [
		E,
		m,
		M
	]), q(() => {
		let e = s.context.popupRef.current;
		if (!E || !j || !M || !e || m && !h || s.state.transitionStatus === "ending") return;
		if (F.current = !0, e.style.removeProperty(fR), !m) {
			L.request(() => s.context.handleScrollArrowVisibility(N || e));
			return;
		}
		let t = xR(e);
		try {
			let t = s.context.selectedItemTextRef.current;
			t?.isConnected || (t = !s.select("hasSelectedValue") && s.context.firstItemTextRef.current?.isConnected ? s.context.firstItemTextRef.current : null);
			let n = s.context.valueRef.current, r = xs(M), i = r.getComputedStyle(M), a = r.getComputedStyle(e), o = gl(j), c = _R(j), l = yR(j.getBoundingClientRect(), c), d = yR(M.getBoundingClientRect(), c), f = l.height, p = N || e, m = p.scrollHeight, h = parseFloat(a.borderBottomWidth), _ = parseFloat(i.marginTop) || 10, v = parseFloat(i.marginBottom) || 10, b = parseFloat(i.minHeight) || 100, x = hR(a), S = o.documentElement.clientHeight - _ - v, C = o.documentElement.clientWidth, w = S - l.bottom + f, T, E = y === "rtl" ? l.right - d.width : l.left, D = 0;
			if (t && n) {
				let e = yR(n.getBoundingClientRect(), c);
				T = yR(t.getBoundingClientRect(), c), E = d.left + (y === "rtl" ? e.right - T.right : e.left - T.left);
				let r = e.top - l.top + e.height / 2;
				D = T.top - d.top + T.height / 2 - r;
			}
			let O = w + D + v + h, k = Math.min(S, O), A = S - _ - v, F = O - k, L = C - 5;
			M.style.left = `${uL(E, 5, L - d.width)}px`, M.style.height = `${k}px`, M.style.maxHeight = "none", M.style.marginTop = `${_}px`, M.style.marginBottom = `${v}px`, e.style.height = "100%";
			let R = gR(p), z = F >= R - 1;
			z && (k = Math.min(S, d.height) - (F - R));
			let ee = l.top < 20 || l.bottom > S - 20 || Math.ceil(k) + 1 < Math.min(m, b), te = (r.visualViewport?.scale ?? 1) !== 1 && b_;
			if (ee || te) {
				oR(M, I.current), g(!1);
				return;
			}
			let B = Math.max(b, k);
			if (z) {
				let e = Math.max(0, S - O);
				M.style.top = d.height >= A ? "0" : `${e}px`, M.style.height = `${k}px`, p.scrollTop = gR(p);
			} else M.style.bottom = "0", p.scrollTop = F;
			if (T) {
				let t = d.top, n = d.height, r = T.top + T.height / 2, i = uL(n > 0 ? (r - t) / n * 100 : 50, 0, 100);
				e.style.setProperty(fR, `50% ${i}%`);
			}
			(B === S || k >= x) && (P.current = !0), s.context.handleScrollArrowVisibility(p), u && s.state.selectedIndex === null && s.state.activeIndex === null && s.context.listRef.current[0] != null && s.set("activeIndex", 0);
		} finally {
			t();
		}
	}, [
		s,
		E,
		M,
		j,
		m,
		g,
		L,
		N,
		u,
		y,
		h
	]), v.useEffect(() => !m || !M || !E ? void 0 : S2(xs(M), "resize", function(e) {
		s.context.setOpen(!1, $(c2, e));
	}), [
		s,
		m,
		M,
		E
	]);
	let ee = {
		...N ? { role: "presentation" } : {
			role: "listbox",
			"aria-multiselectable": c || void 0,
			"aria-readonly": l || void 0,
			id: `${T}-list`
		},
		onKeyDown(e) {
			_ && i5.has(e.key) && e.stopPropagation();
		},
		onScroll(e) {
			N || R(e.currentTarget);
		},
		...m && { style: N ? { height: "100%" } : sR },
		className: !N && m ? dR.className : void 0
	}, te = ru("div", e, {
		ref: [t, s.context.popupRef],
		state: z,
		stateAttributesMapping: pR,
		props: [
			k,
			ee,
			x9(A),
			o
		]
	});
	return C.jsxs(v.Fragment, { children: [!w && dR.getElement(S), C.jsx(g3, {
		context: d,
		modal: !1,
		disabled: !O,
		openInteractionType: D,
		returnFocus: a,
		restoreFocus: !0,
		children: te
	})] });
});
function hR(e) {
	let t = e.maxHeight;
	return t.endsWith("px") && parseFloat(t) || 1e400;
}
function gR(e) {
	return dL(e.scrollHeight, e.clientHeight);
}
function _R(e) {
	return cx.getScale(e);
}
function vR(e, t, n) {
	return e / n[t];
}
function yR(e, t) {
	return ev({
		x: vR(e.x, "x", t),
		y: vR(e.y, "y", t),
		width: vR(e.width, "x", t),
		height: vR(e.height, "y", t)
	});
}
var bR = [
	["transform", "none"],
	["scale", "1"],
	["translate", "0 0"]
];
function xR(e) {
	let { style: t } = e, n = {};
	for (let [e, r] of bR) n[e] = t.getPropertyValue(e), t.setProperty(e, r, "important");
	return () => {
		for (let [e] of bR) {
			let r = n[e];
			r ? t.setProperty(e, r) : t.removeProperty(e);
		}
	};
}
// node_modules/@base-ui/react/select/list/SelectList.mjs
var SR = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e, o = bI(), s = o.useState("multiple"), c = o.useState("readOnly"), { alignItemWithTriggerActive: l } = aR(), u = o.useState("hasScrollArrows"), d = o.useState("openMethod"), f = {
		id: `${o.useState("id")}-list`,
		role: "listbox",
		"aria-multiselectable": s || void 0,
		"aria-readonly": c || void 0,
		onScroll(e) {
			o.context.scrollHandlerRef.current?.(e.currentTarget);
		},
		...l && { style: sR },
		className: u && d !== "touch" ? dR.className : void 0
	};
	return ru("div", e, {
		ref: [t, o.useStateSetter("listElement")],
		props: [f, a]
	});
});
// node_modules/@base-ui/react/internals/composite/list/useCompositeListItem.mjs
function CR(e = {}) {
	let { guess: t, label: n, metadata: r, textRef: i, index: a } = e, { register: o, unregister: s, subscribeMapChange: c, nextIndexRef: l } = v.useContext(CL), u = v.useRef(-1), [d, f] = v.useState(a == null && t ? () => {
		if (u.current === -1) {
			let e = l.current;
			l.current += 1, u.current = e;
		}
		return u.current;
	} : -1), p = a ?? d, m = v.useRef(null), h = v.useCallback((e) => {
		let t = m.current;
		t && s(t), m.current = e, e && o(e, {
			metadata: r ?? null,
			index: a ?? null,
			label: n,
			textRef: i
		});
	}, [
		a,
		o,
		s,
		r,
		n,
		i
	]);
	return q(() => {
		if (a == null) return c((e) => {
			let t = m.current ? e.get(m.current)?.index : null;
			t != null && f(t);
		});
	}, [a, c]), {
		ref: h,
		index: p
	};
}
// node_modules/@base-ui/react/select/item/SelectItemContext.mjs
var wR = v.createContext(void 0);
function TR() {
	let e = v.useContext(wR);
	if (!e) throw Error(fl(57));
	return e;
}
// node_modules/@base-ui/react/select/item/SelectItem.mjs
var ER = v.memo(v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, value: a = null, label: o, disabled: s = !1, nativeButton: c = !1, ...l } = e, u = v.useRef(null), d = CR({
		guess: !0,
		label: o,
		textRef: u
	}), f = bI(), { props: p, multiple: m, disabled: h, readOnly: g, isItemEqualToValue: _ } = f.useState("itemRoot"), y = h || s, b = f.useState("isActive", d.index), x = f.useState("open"), S = f.useState("isSelected", a), w = f.useState("isSelectedByFocus", d.index), T = d.index, E = v.useRef(null);
	q(() => {
		let e = f.context.valuesRef.current;
		return e[T] = a, () => {
			delete e[T];
		};
	}, [
		T,
		a,
		f
	]), q(() => {
		let e = f.state.value, t = f.state.selectedIndex, n = t, r;
		m && Array.isArray(e) ? (n = nL(T, a, f.context.valuesRef.current, e, _, t), r = n === T, T === t && !r && (f.context.selectedItemTextRef.current = null)) : (r = e !== void 0 && wI(a, e, _)) && (n = T), f.set("selectedIndex", n), r && u.current && (f.context.selectedItemTextRef.current = u.current);
	}, [
		T,
		m,
		_,
		f,
		a
	]);
	let D = v.useRef("mouse"), O = v.useRef(!1), { getButtonProps: k, buttonRef: A } = vl({
		disabled: y,
		focusableWhenDisabled: !0,
		native: c,
		composite: !0
	}), j = {
		disabled: y,
		selected: S,
		highlighted: b
	};
	function M(e) {
		if (h || g) return;
		let t = f.state.value;
		if (m) {
			let n = Array.isArray(t) ? t : [], r = S ? function(e, t, n) {
				return e.filter((e) => !wI(t, e, n));
			}(n, a, _) : [...n, a];
			f.context.setValue(r, $(e2, e));
		} else f.context.setValue(a, $(e2, e)), f.context.setOpen(!1, $(e2, e));
	}
	function N() {
		f.context.selectionRef.current.dragY = 0;
	}
	let P = {
		role: "option",
		"aria-selected": S,
		tabIndex: x && b ? 0 : -1,
		onKeyDown(e) {
			f.set("activeIndex", T), e.key === " " && f.context.typingRef.current && e.preventDefault();
		},
		onClick(e) {
			let t = D.current !== "touch", n = e.nativeEvent.pointerType, r = t && t0(e.nativeEvent) && (n !== void 0 || b), i = t && !r && !O.current;
			O.current = !1, y || i || M(e.nativeEvent);
		},
		onPointerEnter(e) {
			D.current = e.pointerType;
		},
		onPointerMove(e) {
			if (e.pointerType === "mouse" && e.buttons === 1) {
				let t = f.context.selectionRef.current;
				t.dragY += e.movementY, t.dragY ** 2 >= 64 && (t.allowUnselectedMouseUp = !0);
			}
		},
		onPointerDown(e) {
			D.current = e.pointerType, O.current = !0, N();
		},
		onMouseUp() {
			if (N(), y || D.current === "touch" || O.current) return;
			let e = !f.context.selectionRef.current.allowSelectedMouseUp && S, t = !f.context.selectionRef.current.allowUnselectedMouseUp && !S;
			e || t || (O.current = !0, E.current?.click(), O.current = !1);
		}
	}, F = ru("div", e, {
		ref: [
			A,
			t,
			d.ref,
			E
		],
		state: j,
		props: [
			p,
			P,
			l,
			k
		]
	}), I = v.useMemo(() => ({
		selected: S,
		index: T,
		textRef: u,
		selectedByFocus: w
	}), [
		S,
		T,
		u,
		w
	]);
	return C.jsx(wR.Provider, {
		value: I,
		children: F
	});
})), ez = v.memo(v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, keepMounted: a, selected: o, ...s } = e, c = v.useRef(null), { transitionStatus: l, setMounted: u } = vy(o), d = ru("span", e, {
		ref: [t, c],
		state: {
			selected: o,
			transitionStatus: l
		},
		props: [{
			"aria-hidden": !0,
			children: "✔️"
		}, s],
		stateAttributesMapping: s1
	});
	return _y({
		batch: !0,
		enabled: !o,
		open: o,
		ref: c,
		onComplete() {
			o || u(!1);
		}
	}), d;
})), tz = v.forwardRef(function(e, t) {
	let { selected: n } = TR();
	return e.keepMounted || n ? C.jsx(ez, {
		...e,
		selected: n,
		ref: t
	}) : null;
}), nz = v.memo(v.forwardRef(function(e, t) {
	let { index: n, textRef: r, selectedByFocus: i } = TR(), a = bI(), { render: o, className: s, style: c, ...l } = e;
	return ru("div", e, {
		ref: [
			v.useCallback((e) => {
				e && (n === 0 && (a.context.firstItemTextRef.current = e), i && (a.context.selectedItemTextRef.current = e));
			}, [
				a,
				n,
				i
			]),
			t,
			r
		],
		props: l
	});
})), rz = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, direction: a, keepMounted: o, ...s } = e, c = a === "up", l = bI(), { side: u, scrollDownArrowRef: d, scrollUpArrowRef: f } = aR(), p = c ? "scrollUpArrowVisible" : "scrollDownArrowVisible", m = l.useState(p), h = l.useState("openMethod"), g = m && h !== "touch", _ = oy(), v = c ? f : d, { mounted: y, transitionStatus: b, setMounted: x } = vy(g);
	q(() => (l.context.scrollArrowsMountedCountRef.current += 1, l.set("hasScrollArrows", !0), () => {
		l.context.scrollArrowsMountedCountRef.current = Math.max(0, l.context.scrollArrowsMountedCountRef.current - 1), l.context.scrollArrowsMountedCountRef.current === 0 && l.set("hasScrollArrows", !1);
	}), [l]), _y({
		open: g,
		ref: v,
		onComplete() {
			g || x(!1);
		}
	});
	let S = ru("div", e, {
		ref: [t, v],
		state: {
			direction: a,
			visible: g,
			side: u,
			transitionStatus: b
		},
		props: [{
			"aria-hidden": !0,
			children: c ? "▲" : "▼",
			style: { position: "absolute" },
			onMouseMove(e) {
				if (e.movementX === 0 && e.movementY === 0 || _.isStarted()) return;
				l.set("activeIndex", null);
				function t() {
					let e = l.state.listElement ?? l.context.popupRef.current;
					if (!e) return;
					l.set("activeIndex", null), l.context.handleScrollArrowVisibility(e);
					let n = dL(e.scrollHeight, e.clientHeight), r = fL(e.scrollTop, n), i = r === (c ? 0 : n), a = l.context.listRef.current;
					if (r !== e.scrollTop && (e.scrollTop = r), i) _.clear();
					else {
						if (a.length > 0) {
							let t = v.current?.offsetHeight || 0;
							e.scrollTop = iz(a, c, r, e.clientHeight, t, n);
						}
						_.start(40, t);
					}
				}
				_.start(40, t);
			},
			onMouseLeave() {
				_.clear();
			}
		}, s],
		stateAttributesMapping: s1
	});
	return y || o ? S : null;
});
function iz(e, t, n, r, i, a) {
	if (t) {
		let t = 0, r = n + i - 1;
		for (let n = 0; n < e.length; n += 1) {
			let i = e[n];
			if (i && i.offsetTop >= r) {
				t = n;
				break;
			}
		}
		let o = Math.max(0, t - 1), s = e[o];
		return o < t && s ? fL(s.offsetTop - i, a) : 0;
	}
	let o = e.length - 1, s = n + r - i + 1;
	for (let t = 0; t < e.length; t += 1) {
		let n = e[t];
		if (n && n.offsetTop + n.offsetHeight > s) {
			o = Math.max(0, t - 1);
			break;
		}
	}
	let c = Math.min(e.length - 1, o + 1), l = e[c];
	return c > o && l ? fL(l.offsetTop + l.offsetHeight - r + i, a) : a;
}
// node_modules/@base-ui/react/select/scroll-down-arrow/SelectScrollDownArrow.mjs
var az = v.forwardRef(function(e, t) {
	return C.jsx(rz, {
		...e,
		ref: t,
		direction: "down"
	});
}), oz = v.forwardRef(function(e, t) {
	return C.jsx(rz, {
		...e,
		ref: t,
		direction: "up"
	});
}), sz = function(e) {
	let { id: t, value: n, defaultValue: r = null, onValueChange: i, open: a, defaultOpen: o = !1, onOpenChange: s, name: c, form: l, autoComplete: u, disabled: d = !1, readOnly: f = !1, required: p = !1, modal: m = !0, actionsRef: h, inputRef: g, onOpenChangeComplete: _, items: y, multiple: b = !1, itemToStringLabel: x, itemToStringValue: S, isItemEqualToValue: w = CI, highlightItemOnHover: T = !0, children: E } = e, { clearErrors: D } = Tg(), { setDirty: O, setTouched: k, setFocused: A, validityData: j, setFilled: M, name: N, disabled: P, validation: F, validationMode: I } = Cg(), L = l_({ id: t }), R = P || d, z = N ?? c, [ee, te] = wS({
		controlled: n,
		default: b ? r ?? eu : r,
		name: "Select",
		state: "value"
	}), [B, ne] = wS({
		controlled: a,
		default: o,
		name: "Select",
		state: "open"
	}), re = v.useRef([]), ie = v.useRef([]), ae = v.useRef(null), oe = v.useRef(null), se = v.useRef(0), ce = v.useRef(null), V = v.useRef([]), le = v.useRef(!1), ue = v.useRef(null), de = v.useRef(null), fe = v.useRef({
		allowSelectedMouseUp: !1,
		allowUnselectedMouseUp: !1,
		dragY: 0
	}), pe = v.useRef(!1), me = v.useRef(ee), { openMethod: H, triggerProps: he } = function(e) {
		let [t, n] = v.useState(null), r = a7(e, n);
		return xy(e, (t) => {
			t && !e && n(null);
		}), v.useMemo(() => ({
			openMethod: t,
			triggerProps: r
		}), [t, r]);
	}(B), ge = yc(() => new eb({
		id: L,
		labelId: void 0,
		modal: m,
		multiple: b,
		disabled: R,
		readOnly: f,
		required: p,
		highlightItemOnHover: T,
		itemToStringLabel: x,
		itemToStringValue: S,
		isItemEqualToValue: w,
		value: ee,
		open: B,
		mounted: B,
		transitionStatus: void 0,
		items: y,
		forceMount: !1,
		openMethod: null,
		activeIndex: null,
		selectedIndex: null,
		popupProps: tu,
		triggerProps: tu,
		itemRoot: {
			props: tu,
			multiple: b,
			disabled: R,
			readOnly: f,
			isItemEqualToValue: w
		},
		triggerElement: null,
		positionerElement: null,
		listElement: null,
		popupSide: null,
		scrollUpArrowVisible: !1,
		scrollDownArrowVisible: !1,
		hasScrollArrows: !1
	}, {
		setValue: El,
		setOpen: El,
		handleScrollArrowVisibility: El,
		onOpenChangeComplete: El,
		listRef: re,
		popupRef: ae,
		scrollHandlerRef: oe,
		scrollArrowsMountedCountRef: se,
		valueRef: ce,
		valuesRef: V,
		labelsRef: ie,
		typingRef: le,
		selectionRef: fe,
		firstItemTextRef: ue,
		selectedItemTextRef: de,
		alignItemWithTriggerActiveRef: pe,
		initialValueRef: me
	}, lL)).current, [_e, ve] = v.useState(!1), { mounted: ye, transitionStatus: be, forceUnmount: xe } = w3({
		open: B,
		ref: ae,
		preventUnmountOnClose: _e,
		setPreventUnmountOnClose: ve,
		onUnmount() {
			ge.update({
				activeIndex: null,
				openMethod: null,
				scrollUpArrowVisible: !1,
				scrollDownArrowVisible: !1
			}), _?.(!1);
		}
	}), Se = ge.useState("activeIndex"), Ce = ge.useState("selectedIndex"), we = ge.useState("triggerElement"), Te = ge.useState("positionerElement"), Ee = function(e) {
		let [t, n] = v.useState({
			current: e,
			previous: null
		});
		return Object.is(e, t.current) || n({
			current: e,
			previous: t.current
		}), t.previous;
	}(H), et = H ?? Ee, tt = v.useMemo(() => b ? "" : sL(ee, S), [
		b,
		ee,
		S
	]), nt = v.useMemo(() => b && Array.isArray(ee) ? ee.map((e) => sL(e, S)) : sL(ee, S), [
		b,
		ee,
		S
	]);
	by(w2(we), L, ee, K(() => nt), !R, c);
	let rt = b ? Array.isArray(ee) && ee.length > 0 : ee != null && tt !== "";
	q(() => {
		M(rt);
	}, [rt, M]), q(function() {
		let e = tL(V.current, ee, w, b);
		e === null && (de.current = null), B || ge.set("selectedIndex", e);
	}, [
		b,
		B,
		ee,
		w,
		ge
	]), xy(ee, () => {
		D(z), O(function(e, t, n) {
			return Array.isArray(e) && Array.isArray(t) ? !SI(e, t, (e, t) => wI(e, t, n)) : e !== t;
		}(ee, j.initialValue, w)), F.change(ee);
	});
	let it = K((e, t) => {
		let n = t, r = a6(n);
		s?.(e, n), t.isCanceled || (e || ve(r()), ne(e), e || t.reason !== "focus-out" && t.reason !== "outside-press" || (k(!0), A(!1), I === "onBlur" && F.commit(ee)));
	});
	v.useImperativeHandle(h, () => ({
		unmount: xe,
		close: () => {
			ge.state.open && it(!1, $(s2));
		}
	}), [
		xe,
		it,
		ge
	]);
	let at = K((e, t) => {
		i?.(e, t), t.isCanceled || te(e);
	}), ot = K((e) => {
		let t = dL(e.scrollHeight, e.clientHeight), n = fL(e.scrollTop, t), r = n > 0, i = n < t;
		ge.set("scrollUpArrowVisible", r), ge.set("scrollDownArrowVisible", i);
	}), st = ub({
		open: B,
		onOpenChange: it,
		elements: {
			reference: we,
			floating: Te
		}
	}), ct = _3(st, {
		enabled: !R,
		event: "mousedown"
	}), lt = S3(st), ut = Tb(st, {
		enabled: !R,
		listRef: re,
		activeIndex: Se,
		selectedIndex: Ce,
		disabledIndices: eu,
		onNavigate(e) {
			(e !== null || B) && ge.set("activeIndex", e);
		},
		focusItemOnHover: T
	}), dt = Eb(st, {
		enabled: !R && (B || !f && !b),
		listRef: ie,
		activeIndex: Se,
		selectedIndex: Ce,
		disabledIndices: (e) => {
			var t = re.current[e];
			return t == null || t.hasAttribute("disabled") || t.getAttribute("aria-disabled") === "true";
		},
		onMatch(e) {
			B ? ge.set("activeIndex", e) : at(V.current[e], $(Sy));
		},
		onTyping(e) {
			le.current = e;
		}
	}), ft = v.useMemo(() => Ec(dt.reference, ut.reference, lt.reference, ct.reference, he), [
		ct.reference,
		dt.reference,
		ut.reference,
		lt.reference,
		he
	]), pt = v.useMemo(() => Ec(T3, dt.floating, ut.floating, lt.floating), [
		dt.floating,
		ut.floating,
		lt.floating
	]), mt = ut.item ?? tu, ht = v.useMemo(() => ({
		props: mt,
		multiple: b,
		disabled: R,
		readOnly: f,
		isItemEqualToValue: w
	}), [
		mt,
		b,
		R,
		f,
		w
	]);
	ge.useContextCallback("setValue", at), ge.useContextCallback("setOpen", it), ge.useContextCallback("handleScrollArrowVisibility", ot), ge.useContextCallback("onOpenChangeComplete", _), function(e) {
		let t = v.useRef(!0);
		t.current && (t.current = !1, e());
	}(() => {
		ge.update({
			popupProps: pt,
			triggerProps: ft,
			itemRoot: ht
		});
	}), ge.useSyncedValues({
		id: L,
		modal: m,
		multiple: b,
		disabled: R,
		readOnly: f,
		required: p,
		highlightItemOnHover: T,
		value: ee,
		open: B,
		mounted: ye,
		transitionStatus: be,
		popupProps: pt,
		triggerProps: ft,
		itemRoot: ht,
		items: y,
		itemToStringLabel: x,
		itemToStringValue: S,
		isItemEqualToValue: w,
		openMethod: et
	});
	let gt = bl(g, F.inputRef), _t = b ? void 0 : z, vt = v.useMemo(() => !b || !Array.isArray(ee) || !z ? null : ee.map((e) => {
		let t = sL(e, S);
		return C.jsx("input", {
			type: "hidden",
			form: l,
			name: z,
			value: t,
			disabled: R
		}, t);
	}), [
		b,
		ee,
		l,
		z,
		S,
		R
	]);
	return C.jsxs(vI.Provider, {
		value: ge,
		children: [
			C.jsx(yI.Provider, {
				value: st,
				children: E
			}),
			C.jsx("input", {
				...F.getValidationProps(R, {
					onFocus() {
						ge.state.triggerElement?.focus({ focusVisible: !0 });
					},
					onChange(e) {
						if (e.nativeEvent.defaultPrevented || R || f) return;
						let t = e.currentTarget.value, n = $(Sy, e.nativeEvent);
						ge.set("forceMount", !0), queueMicrotask(function() {
							if (b) return;
							let e = t.toLowerCase(), r = V.current.findIndex((t) => sL(t, S).toLowerCase() === e || oL(t, x).toLowerCase() === e);
							r === -1 && (r = V.current.findIndex((t, n) => {
								let r = ie.current[n];
								return r != null && r.toLowerCase() === e;
							}));
							let i = V.current[r];
							i != null && at(i, n);
						});
					}
				}),
				id: L && _t == null ? `${L}-hidden-input` : void 0,
				form: l,
				name: _t,
				autoComplete: u,
				value: tt,
				disabled: R,
				required: p && !(b && rt),
				readOnly: f,
				ref: gt,
				style: z ? t4 : e4,
				tabIndex: -1,
				"aria-hidden": !0,
				suppressHydrationWarning: !0
			}),
			vt
		]
	});
};
function cz({ className: e, ...t }) {
	return C.jsx(bL, {
		"data-slot": "select-value",
		className: G("flex flex-1 text-left", e),
		...t
	});
}
function lz({ className: e, size: t = "default", children: n, ...r }) {
	return C.jsxs(vL, {
		"data-slot": "select-trigger",
		"data-size": t,
		className: G("border-input data-placeholder:text-muted-foreground dark:bg-input/30 dark:hover:bg-input/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 gap-1.5 rounded-lg border bg-transparent py-2 pr-2 pl-2.5 text-sm transition-colors select-none focus-visible:ring-3 aria-invalid:ring-3 data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] *:data-[slot=select-value]:flex *:data-[slot=select-value]:gap-1.5 [&_svg:not([class*='size-'])]:size-4 flex w-fit items-center justify-between whitespace-nowrap outline-none disabled:cursor-not-allowed disabled:opacity-50 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center [&_svg]:pointer-events-none [&_svg]:shrink-0", e),
		...r,
		children: [n, C.jsx(xL, { render: C.jsx(lt, { className: "text-muted-foreground size-4 pointer-events-none" }) })]
	});
}
function uz({ className: e, children: t, side: n = "bottom", sideOffset: r = 4, align: i = "center", alignOffset: a = 0, alignItemWithTrigger: o = !0, ...s }) {
	return C.jsx(SL, { children: C.jsx(lR, {
		side: n,
		sideOffset: r,
		align: i,
		alignOffset: a,
		alignItemWithTrigger: o,
		className: "isolate z-50",
		children: C.jsxs(mR, {
			"data-slot": "select-content",
			"data-align-trigger": o,
			className: G("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 min-w-36 rounded-lg shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2  animate-none! relative bg-popover/70 before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 **:data-[slot$=-item]:focus:bg-foreground/10 **:data-[slot$=-item]:data-highlighted:bg-foreground/10 **:data-[slot$=-separator]:bg-foreground/5 **:data-[slot$=-trigger]:focus:bg-foreground/10 **:data-[slot$=-trigger]:aria-expanded:bg-foreground/10! **:data-[variant=destructive]:focus:bg-foreground/10! **:data-[variant=destructive]:text-accent-foreground! **:data-[variant=destructive]:**:text-accent-foreground! relative isolate z-50 max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto data-[align-trigger=true]:animate-none", e),
			...s,
			children: [
				C.jsx(fz, {}),
				C.jsx(SR, { children: t }),
				C.jsx(pz, {})
			]
		})
	}) });
}
function dz({ className: e, children: t, ...n }) {
	return C.jsxs(ER, {
		"data-slot": "select-item",
		className: G("focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2 relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", e),
		...n,
		children: [C.jsx(nz, {
			className: "flex flex-1 gap-2 shrink-0 whitespace-nowrap",
			children: t
		}), C.jsx(tz, {
			render: C.jsx("span", { className: "pointer-events-none absolute right-2 flex size-4 items-center justify-center" }),
			children: C.jsx(st, { className: " pointer-events-none" })
		})]
	});
}
function fz({ className: e, ...t }) {
	return C.jsx(oz, {
		"data-slot": "select-scroll-up-button",
		className: G("bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4 top-0 w-full", e),
		...t,
		children: C.jsx(ht, {})
	});
}
function pz({ className: e, ...t }) {
	return C.jsx(az, {
		"data-slot": "select-scroll-down-button",
		className: G("bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4 bottom-0 w-full", e),
		...t,
		children: C.jsx(lt, {})
	});
}
// src/components/ui/table.tsx
function mz({ className: e, ...t }) {
	return C.jsx("div", {
		"data-slot": "table-container",
		className: "relative w-full overflow-x-auto",
		children: C.jsx("table", {
			"data-slot": "table",
			className: G("w-full caption-bottom text-sm", e),
			...t
		})
	});
}
function hz({ className: e, ...t }) {
	return C.jsx("thead", {
		"data-slot": "table-header",
		className: G("[&_tr]:border-b", e),
		...t
	});
}
function gz({ className: e, ...t }) {
	return C.jsx("tbody", {
		"data-slot": "table-body",
		className: G("[&_tr:last-child]:border-0", e),
		...t
	});
}
function _z({ className: e, ...t }) {
	return C.jsx("tr", {
		"data-slot": "table-row",
		className: G("hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors has-aria-expanded:bg-muted/50", e),
		...t
	});
}
function vz({ className: e, ...t }) {
	return C.jsx("th", {
		"data-slot": "table-head",
		className: G("text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0", e),
		...t
	});
}
function yz({ className: e, ...t }) {
	return C.jsx("td", {
		"data-slot": "table-cell",
		className: G("p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0", e),
		...t
	});
}
// src/components/workbench/data-table.tsx
var bz = (e) => `wb-table-size:${e}`, xz = (e, t, n) => {
	try {
		let r = Number(localStorage.getItem(bz(e)));
		return n.includes(r) ? r : t;
	} catch {
		return t;
	}
};
function Sz({ name: e = "table", title: t, rows: n, columns: r, filterOn: i, onOpen: a, actions: o, loading: s, error: c, onRetry: l, pageSize: u = 25, pageSizes: d = [
	10,
	25,
	50,
	100
] }) {
	let [f, p] = v.useState(""), [m, h] = v.useState(null), [g, _] = v.useState(0), y = v.useId(), [b, x] = v.useState(() => u === !1 ? 0 : xz(e, u, d)), S = i ?? r.map((e) => e.key), w = v.useMemo(() => {
		let e = f.trim().toLowerCase(), t = e ? n.filter((t) => S.some((n) => String(t[n] ?? "").toLowerCase().includes(e))) : n;
		if (!m) return t;
		let r = m.key, i = m.dir === "ascending" ? 1 : -1;
		return [...t].sort((e, t) => {
			let n = e[r], a = t[r];
			return (typeof n == "number" && typeof a == "number" ? n - a : String(n).localeCompare(String(a), void 0, { numeric: !0 })) * i;
		});
	}, [
		n,
		f,
		m,
		S
	]), T = b ? Math.max(1, Math.ceil(w.length / b)) : 1, E = Math.min(g, T - 1), D = b ? w.slice(E * b, E * b + b) : w, O = (t) => {
		let n = m?.key === t && m.dir === "ascending" ? "descending" : "ascending";
		J("table.sort", {
			table: e,
			key: t,
			dir: n
		}), h({
			key: t,
			dir: n
		}), _(0);
	}, k = (t) => {
		J("table.page", {
			table: e,
			page: t + 1,
			of: T
		}), _(t);
	}, A = (t) => {
		let n = Number(t);
		if (n && n !== b) {
			J("table.pagesize", {
				table: e,
				size: n
			});
			try {
				localStorage.setItem(bz(e), String(n));
			} catch {}
			_(Math.floor(E * b / n)), x(n);
		}
	}, j = E * b + 1, M = b ? Math.min(w.length, (E + 1) * b) : w.length, N = b > 0 && w.length > Math.min(b, ...d);
	return C.jsxs("section", {
		className: "wb-enter wb-lift overflow-hidden rounded-2xl bg-card",
		children: [
			C.jsxs("div", {
				className: "flex flex-wrap items-center gap-3 px-5 pb-3 pt-4",
				children: [
					t && C.jsx("h2", {
						className: "text-balance mr-auto font-display text-2xl font-bold tracking-tight",
						children: t
					}),
					C.jsxs("label", {
						className: "relative min-w-0 flex-1 sm:w-64 sm:flex-none",
						children: [
							C.jsx("span", {
								className: "sr-only",
								children: "Filter"
							}),
							C.jsx(mr, { className: "absolute left-3 top-2.5 size-4 text-muted-foreground" }),
							C.jsx(d2, {
								value: f,
								placeholder: "Filter",
								className: "h-9 rounded-full pl-9",
								onChange: (e) => {
									p(e.target.value), _(0);
								},
								onBlur: () => f && J("table.filter", {
									table: e,
									q: f,
									rows: w.length
								})
							})
						]
					}),
					o
				]
			}),
			c ? C.jsx(gu, {
				name: e,
				body: c,
				onRetry: l
			}) : s ? C.jsx(mu, { label: `Loading ${typeof t == "string" ? t.toLowerCase() : "rows"}` }) : w.length === 0 ? C.jsx(hs, {
				title: f ? "No matches" : "Nothing yet",
				body: f ? `Nothing matches “${f}”. Clear the filter to see all ${n.length}.` : "Rows appear here as work happens."
			}) : C.jsxs(mz, { children: [C.jsx(hz, { children: C.jsx(_z, {
				className: "hover:bg-transparent",
				children: r.map((e) => C.jsx(vz, {
					"aria-sort": m?.key === e.key ? m.dir : e.sort ? "none" : void 0,
					className: G("h-9 text-xs font-medium text-muted-foreground", e.align === "right" && "text-right", e.wide && "hidden md:table-cell"),
					children: e.sort ? C.jsxs("button", {
						type: "button",
						onClick: () => O(e.key),
						className: "inline-flex min-h-6 items-center gap-1 rounded hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						children: [e.label, m?.key === e.key ? m.dir === "ascending" ? C.jsx(tt, { className: "size-3" }) : C.jsx(ve, { className: "size-3" }) : C.jsx(we, { className: "size-3 opacity-50" })]
					}) : e.label
				}, e.key))
			}) }), C.jsx(gz, { children: D.map((t) => C.jsx(_z, {
				tabIndex: a ? 0 : void 0,
				onClick: a && (() => {
					J("table.open", {
						table: e,
						id: t.id
					}), a(t);
				}),
				onKeyDown: a && ((n) => {
					n.key === "Enter" && (J("table.open", {
						table: e,
						id: t.id
					}), a(t));
				}),
				className: G(a && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"),
				children: r.map((e) => C.jsx(yz, {
					className: G(e.mono && "font-mono text-xs text-muted-foreground", e.align === "right" && "wb-num text-right", e.wide && "hidden md:table-cell", e.prose && "min-w-64 whitespace-normal"),
					children: e.render ? e.render(t) : String(t[e.key] ?? "")
				}, e.key))
			}, t.id)) })] }),
			C.jsxs("footer", {
				className: "flex flex-wrap items-center gap-x-4 gap-y-2 border-t px-5 py-2 text-xs tabular-nums text-muted-foreground",
				children: [C.jsx("p", {
					"aria-live": "polite",
					className: "mr-auto",
					children: s || c ? "…" : T > 1 ? `${j}–${M} of ${w.length}${w.length < n.length ? ` · filtered from ${n.length}` : ""}` : `${w.length} of ${n.length}`
				}), N && !s && !c && C.jsxs(C.Fragment, { children: [C.jsxs("div", {
					className: "hidden items-center gap-2 sm:flex",
					children: [C.jsx("span", {
						id: y,
						children: "Rows per page"
					}), C.jsxs(sz, {
						value: String(b),
						onValueChange: A,
						children: [C.jsx(lz, {
							id: `${y}-v`,
							size: "sm",
							className: "h-7 w-[4.5rem] text-xs",
							"aria-labelledby": `${y} ${y}-v`,
							children: C.jsx(cz, {})
						}), C.jsx(uz, { children: d.map((e) => C.jsx(dz, {
							value: String(e),
							children: e
						}, e)) })]
					})]
				}), T > 1 && C.jsxs("nav", {
					"aria-label": `${typeof t == "string" ? t : "Table"} pages`,
					className: "flex items-center gap-1",
					children: [
						C.jsxs("span", {
							className: "mr-1",
							children: [
								"Page ",
								E + 1,
								" of ",
								T
							]
						}),
						C.jsx(pu, {
							variant: "ghost",
							size: "icon",
							className: "size-8",
							"aria-label": "Previous page",
							disabled: E === 0,
							onClick: () => k(E - 1),
							children: C.jsx(dt, { className: "size-4" })
						}),
						C.jsx(pu, {
							variant: "ghost",
							size: "icon",
							className: "size-8",
							"aria-label": "Next page",
							disabled: E >= T - 1,
							onClick: () => k(E + 1),
							children: C.jsx(pt, { className: "size-4" })
						})
					]
				})] })]
			})
		]
	});
}
// src/views/skills.tsx
var Cz = [
	["all", "All"],
	["hurts", "Hurts"],
	["untested", "No test"],
	["problems", "Problems"],
	["unused", "Unused"]
], wz = {
	hurts: 0,
	noverdict: 1,
	none: 2,
	helps: 3,
	untested: 4
};
function Tz() {
	let e = xh(), t = e.bundle.measures, n = !!t && !(t.sources && t.sources.usage_events === 0), r = {
		...Y.emptyQuery(),
		...e.route.query || {}
	}, [i, a] = v.useState("all"), o = Y.skillRows(e.idx, e.tool), s = Y.filterRows(o, {
		...r,
		q: ""
	}), c = v.useMemo(() => s.map((n) => {
		let r = t && Y.own(t.skills, n.name) || null, i = Y.helpState(r ? r.with_without : null);
		return {
			id: n.name,
			name: n.name,
			description: n.description || "",
			verdict: i.word,
			rank: wz[i.kind] ?? 5,
			runs: r && typeof r.runs == "number" ? r.runs : 0,
			bodySize: n.bodyTokens,
			tools: n.tools.map((t) => Y.toolName(e.idx, t)).join(", "),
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
			render: (e) => C.jsxs("div", {
				className: "min-w-0 max-w-[34rem] whitespace-normal",
				"data-skill": e.name,
				children: [C.jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						C.jsx(X, {
							to: {
								view: "skill",
								name: e.name
							},
							className: "font-semibold hover:underline",
							children: e.name
						}),
						e.raw.findings.map((e) => C.jsx(ng, { kind: e }, e)),
						e.raw.tiers.map((e) => C.jsx(rg, { children: e }, e))
					]
				}), C.jsx("p", {
					className: "mt-0.5 line-clamp-2 text-xs text-muted-foreground",
					children: e.description || "No description."
				})]
			})
		},
		{
			key: "rank",
			label: "Does it help",
			sort: !0,
			render: (e) => C.jsx(Eh, {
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
			render: (t) => C.jsx("span", {
				className: "flex flex-wrap gap-1",
				children: e.catalog.agent_tools.map((e) => C.jsx("span", {
					"data-loaded": t.raw.tools.includes(e.id) ? e.id : void 0,
					title: `${e.name}${t.raw.tools.includes(e.id) ? " loads it" : " does not load it"}`,
					className: G("rounded px-1.5 py-0.5 font-mono text-[10px]", t.raw.tools.includes(e.id) ? "bg-foreground/85 text-background" : "border border-dashed border-border text-muted-foreground"),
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
			render: (e) => {
				var t;
				return `~${(t = e.bodySize) >= 1e3 ? `${(t / 1e3).toFixed(t >= 1e4 ? 0 : 1)}k` : String(t)}`;
			}
		}
	], p = e.idx.catalog.sources, m = Y.tiersOf(o), h = e.idx.skills.size === 0;
	return C.jsxs(iW, {
		title: "Skills",
		crumbs: ["skill-hall", "skills"],
		actions: C.jsx(lW, {}),
		lede: e.tool ? `Skills ${Y.toolName(e.idx, e.tool)} loads, the ones that hurt first.` : "Every skill on this machine, the ones that hurt first. Pick an agent tool to see only what it loads.",
		children: [
			t && !h && !Object.values(t.skills || {}).some((e) => e && (e.runs > 0 || e.with_without)) && C.jsxs("p", {
				"data-state": "unmeasured",
				className: "rounded-xl bg-info-bg px-4 py-3 text-sm text-info",
				children: [
					C.jsx("strong", { children: "No skill has a recorded run or a test yet." }),
					" Runs appear once the usage hook is on (",
					C.jsx("code", {
						className: "sh-code",
						children: "skill-hall usage install claude-code"
					}),
					"); which skills help shows after a with/without test: ",
					C.jsx(X, {
						to: { view: "setup" },
						children: "set one up"
					}),
					"."
				]
			}),
			C.jsxs("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [C.jsx(dg, {
					name: "skills.view",
					label: "Show",
					value: i,
					onChange: a,
					options: Cz.filter(([e]) => e !== "unused" || n).map(([e, t]) => [e, C.jsxs(C.Fragment, { children: [
						t,
						" ",
						C.jsx("span", {
							className: G("font-mono text-[11px]", e === "hurts" && l.hurts > 0 && "text-hurts"),
							children: l[e]
						})
					] })])
				}), C.jsxs("div", {
					className: "flex flex-wrap gap-2",
					role: "search",
					"aria-label": "Filter the skills",
					children: [
						p.length > 1 && C.jsx(bP, {
							name: "skills.source",
							label: C.jsx("span", { children: "Source " }),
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
						m.length > 0 && C.jsx(bP, {
							name: "skills.tier",
							label: C.jsx("span", { children: "Tier " }),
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
						C.jsx(bP, {
							name: "skills.problem",
							label: C.jsx("span", { children: "Problem " }),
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
			C.jsxs("p", {
				role: "status",
				"aria-live": "polite",
				"data-count": "skills-list",
				className: "sr-only",
				children: [
					u.length,
					" of ",
					Y.countOf(o.length, "skill"),
					" shown"
				]
			}),
			o.length > 0 && u.length === 0 ? C.jsxs("div", {
				className: "sh-card p-10 text-center",
				"data-state": "no-match",
				children: [
					C.jsx(rt, {
						className: "mx-auto size-6 text-muted-foreground",
						"aria-hidden": !0
					}),
					C.jsx("p", {
						className: "mt-2 font-display font-bold",
						children: "No skill matches"
					}),
					C.jsx("p", {
						className: "mt-1 text-sm",
						children: C.jsx("button", {
							type: "button",
							className: "sh-link",
							onClick: () => {
								J("skills.clear"), a("all"), e.go({ view: "skills" });
							},
							children: "Clear search and filters"
						})
					})
				]
			}) : h ? C.jsxs("div", {
				className: "sh-card p-10 text-center",
				"data-state": "no-skills",
				children: [
					C.jsx(rt, {
						className: "mx-auto size-6 text-muted-foreground",
						"aria-hidden": !0
					}),
					C.jsx("p", {
						className: "mt-2 font-display font-bold",
						children: "No skills found yet"
					}),
					C.jsx("p", {
						className: "mx-auto mt-1 max-w-md text-sm text-muted-foreground",
						children: "skill-hall found no SKILL.md in the agent tools' folders. Add the folder where your skills live; the scan then runs again."
					}),
					C.jsx("div", {
						className: "mt-4 flex justify-center",
						children: C.jsx(iI, { label: "Add your skills folder" })
					})
				]
			}) : o.length === 0 ? C.jsxs("div", {
				className: "sh-card p-10 text-center",
				"data-state": "no-match",
				children: [
					C.jsx(rt, {
						className: "mx-auto size-6 text-muted-foreground",
						"aria-hidden": !0
					}),
					C.jsx("p", {
						className: "mt-2 font-display font-bold",
						children: "No skill here"
					}),
					C.jsx("p", {
						className: "text-sm text-muted-foreground",
						children: "Try another agent tool with the switch at the top."
					})
				]
			}) : C.jsx(Sz, {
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
var Ez = new Map();
function eB(e, t) {
	let n = Y.bundlePath(e);
	return n ? (Ez.has(n) || Ez.set(n, fetch(n, {
		cache: "no-store",
		credentials: "same-origin",
		redirect: "error"
	}).then((e) => {
		if (!e.ok) throw Error(`${n}: HTTP ${e.status}`);
		return t(e);
	})), Ez.get(n)) : Promise.reject(Error("not a file of this bundle"));
}
var tB = (e) => eB(e, (e) => e.text()), nB = (e) => eB(e, (e) => e.json()), rB = [
	["tried", "Tried"],
	["expected", "Expected"],
	["got", "Got"],
	["fix", "Suggested fix"]
], iB = new Set([
	"tried",
	"expected",
	"got"
]), aB = "skill-hall snag --print-skill";
function oB(e, t) {
	return t === Y.SNAG_UNKNOWN_AGENT ? "Agent not recorded" : Y.toolName(e, t);
}
function sB({ snag: e, showSkill: t = !1 }) {
	let n = xh();
	return C.jsxs("li", {
		"data-snag": e.id,
		className: "space-y-3 py-4 first:pt-0 last:pb-0",
		children: [
			C.jsxs("div", {
				className: "flex flex-wrap items-center gap-2 text-sm",
				children: [
					t && C.jsx(X, {
						to: {
							view: "skill",
							name: e.skill
						},
						className: "font-semibold hover:underline",
						children: e.skill
					}),
					C.jsx("span", {
						className: "text-muted-foreground",
						children: C.jsx(ig, { iso: e.ts })
					}),
					C.jsx(rg, { children: oB(n.idx, e.tool || Y.SNAG_UNKNOWN_AGENT) }),
					e.machine && C.jsxs(rg, { children: ["from ", e.machine] }),
					e.version && C.jsxs(rg, { children: ["SKILL.md ", e.version] })
				]
			}),
			C.jsx("dl", {
				className: "grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[minmax(7rem,max-content)_1fr]",
				children: rB.map(([t, n]) => {
					let r = typeof e[t] == "string" && e[t] ? e[t] : null;
					return !r && !iB.has(t) ? null : C.jsxs("div", {
						className: "contents",
						"data-field": t,
						children: [C.jsx("dt", {
							className: "font-mono text-xs text-muted-foreground sm:pt-0.5",
							children: n
						}), C.jsx("dd", {
							className: "min-w-0 break-words",
							children: r ?? C.jsx("span", {
								className: "text-muted-foreground",
								children: "left out (empty, or it looked like a secret)"
							})
						})]
					}, t);
				})
			}),
			typeof e.command == "string" && e.command && C.jsxs("div", {
				className: "space-y-1",
				children: [C.jsx("p", {
					className: "text-xs text-muted-foreground",
					children: "To make it a task in the skill's evaluations (its private spec), run:"
				}), C.jsx(og, {
					name: "snag-task",
					label: `Turn this snag in ${e.skill} into an evaluation task`,
					text: e.command
				})]
			})
		]
	});
}
function cB() {
	let e = xh(), t = e.bundle.measures, n = e.route, r = Y.snagList(t), i = typeof n.skill == "string" ? n.skill : "", a = typeof n.agent == "string" ? n.agent : "", o = Y.filterSnags(r, {
		skill: i,
		agent: a
	}), s = Y.groupSnags(o), c = Y.snagFacets(r), l = (t) => e.go({
		view: "snags",
		skill: i,
		agent: a,
		...t
	}, "replace"), u = [{
		value: "",
		label: "All skills",
		description: Y.countOf(r.length, "snag")
	}, ...c.skills.map(([e, t]) => ({
		value: e,
		label: e,
		description: Y.countOf(t, "snag")
	}))], d = [{
		value: "",
		label: "All agent tools",
		description: Y.countOf(r.length, "snag")
	}, ...c.agents.map(([t, n]) => ({
		value: t,
		label: oB(e.idx, t),
		description: Y.countOf(n, "snag")
	}))];
	return C.jsxs(iW, {
		title: "Snags",
		crumbs: ["skill-hall", "snags"],
		lede: C.jsxs(C.Fragment, { children: ["What agents logged when a skill let them down: what they tried, what they expected, what they got and the fix they suggest. ", t ? `${Y.countOf(t.snags_total || 0, "snag")} on record.` : ""] }),
		children: [
			!t && C.jsx(Z, { children: "This page was made without the local measures (a published site leaves them out). Run skill-hall ui on this machine to see them." }),
			t && r.length > 0 && C.jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				"data-filters": "snags",
				children: [
					C.jsx(bP, {
						name: "snag-skill",
						label: C.jsx("span", { children: "Skill " }),
						variant: "chip",
						options: u,
						value: i,
						onChange: (e) => l({ skill: e }),
						search: u.length > 8,
						className: "max-w-full"
					}),
					C.jsx(bP, {
						name: "snag-agent",
						label: C.jsx("span", { children: "Logged by " }),
						variant: "chip",
						options: d,
						value: a,
						onChange: (e) => l({ agent: e }),
						className: "max-w-full"
					}),
					(i || a) && C.jsx("button", {
						type: "button",
						className: "text-sm font-medium text-primary hover:underline",
						"data-clear": "snags",
						onClick: () => e.go({ view: "snags" }, "replace"),
						children: "Clear filters"
					})
				]
			}),
			t && s.length === 0 && C.jsxs("div", {
				"data-state": r.length ? "no-match" : "no-snags",
				children: [C.jsx(hs, {
					icon: C.jsx(er, { className: "size-5" }),
					title: r.length ? "No snag matches" : "No snag yet",
					body: r.length ? "No snag matches these filters." : "Give your agents the log-snag skill: when a skill's instructions are wrong or missing a step, they log a snag here."
				}), !r.length && C.jsx("div", {
					className: "mx-auto mt-4 max-w-xl",
					children: C.jsx(og, {
						name: "log-snag",
						label: "Print the log-snag skill",
						text: "skill-hall snag --print-skill"
					})
				})]
			}),
			s.map((e) => C.jsx(sg, {
				id: `snags-${e.skill}`,
				eyebrow: Y.countOf(e.snags.length, "snag"),
				title: C.jsx(X, {
					to: {
						view: "skill",
						name: e.skill
					},
					className: "hover:underline",
					children: e.skill
				}),
				children: C.jsx("ul", {
					className: "divide-y",
					"data-snags": e.skill,
					children: e.snags.map((e) => C.jsx(sB, { snag: e }, e.id))
				})
			}, e.skill)),
			t && r.length < (t.snags_total || 0) && C.jsxs(Z, { children: [
				"The newest ",
				r.length,
				" of ",
				t.snags_total,
				" are shown."
			] }),
			t && r.length > 0 && C.jsx(Z, {
				className: "text-xs",
				children: "Snags stay on this machine. A hub gets this machine's snags only after skill-hall config set hub.send_snags true."
			})
		]
	});
}
// src/views/skill.tsx
var lB = [
	["Usage", "skill-hall usage: the skill-use events an agent tool's hook writes"],
	["Files read", "the read hook (Claude Code): each file in the skill's own folder a run read"],
	["Cost", "skill-hall usage collect: the cost an agent tool reports while the skill is active"],
	["Does it help", "the with/without test: with the skill, without it and with a placebo, judged blind"],
	["Latest new version", "the new-version test (--candidate): the only gate that accepts a skill edit"],
	["Lint", "skill-hall lint: the Agent Skills reference validator, on the skill's reference copy"],
	["Scan", "skill-hall scan: Gitleaks, Bandit and Semgrep over the skill's folder"]
], uB = {
	user: "user skills",
	synced: "synced from claude.ai",
	plugin: "plugin",
	shared: "shared skills folder",
	global: "global skills",
	builtin: "built in"
};
function dB(e) {
	if (!e) return "not evaluated";
	let t = `${e.verdict}: ${Y.helpNumbers(e)}`;
	return e.reportable || (t += " (below the minimum)"), e.vs_placebo && (t += `; against the placebo: ${e.vs_placebo}`), t;
}
function fB(e) {
	if (!e) return "none tested";
	let t = [e.decision];
	if (e.try && t.push(`try ${e.try}`), e.held_out && t.push(`held-out ${e.held_out.passed ? "passed" : "failed"} (use ${e.held_out.use} of ${e.held_out.budget})`), e.judge_check === !1 && t.push("judge check failed"), typeof e.pass_rate_change == "number") {
		let n = Math.round(e.pass_rate_change * 100);
		t.push(`pass rate ${n >= 0 ? "+" : ""}${n} points`);
	}
	return e.cost_flag && t.push("costs more than double"), t.join("; ");
}
function pB(e, t, n, r, i) {
	if (!t) return "not measured yet";
	switch (e) {
		case "Usage": return t.runs ? C.jsxs(C.Fragment, { children: [
			Y.countOf(t.runs, "run"),
			" in ",
			Y.countOf(t.sessions, "session"),
			" over ",
			Y.countOf(n, "day"),
			"; last ",
			C.jsx(ig, { iso: t.last_used })
		] }) : `no runs in the last ${Y.countOf(n, "day")}`;
		case "Cost": return typeof t.cost_usd == "number" ? `${Y.moneyText(t.cost_usd)} over ${Y.countOf(n, "day")}, ${Y.moneyText(t.cost_per_run_usd)} a run` : "not measured";
		case "Files read": return Y.filesReadText(t.files_read, (e) => Y.toolName(i, e)) || `no run ended in the last ${Y.countOf(n, "day")}`;
		case "Does it help": return dB(t.with_without);
		case "Latest new version": return fB(t.new_version);
		case "Lint": return Y.lintText(t.lint, r);
		case "Scan": return Y.scanText(t.scan, r);
		default: return "not measured yet";
	}
}
function mB({ skill: e, f: t, insts: n }) {
	let r = xh(), i = e.name, a;
	if (t.kind === "HURTS") {
		let e = Y.latestHelpRecord(r.bundle, i);
		return C.jsxs("div", {
			"data-callout": "hurts",
			className: "wb-enter rounded-2xl bg-hurts-bg p-5 text-hurts ring-1 ring-hurts/30",
			children: [
				C.jsxs("p", {
					className: "flex items-start gap-2 font-semibold",
					children: [
						C.jsx(ti, {
							className: "mt-0.5 size-4 shrink-0",
							"aria-hidden": !0
						}),
						Y.hurtSentence(t.cell, e),
						Y.verdictKind(t.cell.vs_placebo) === "hurts" ? " It lost against the placebo too." : ""
					]
				}),
				C.jsx("p", {
					className: "mt-2 text-sm text-foreground",
					children: "Take it out of the folders that load it, or improve it and test the new version."
				}),
				C.jsxs("p", {
					className: "mt-3 flex flex-wrap gap-4 text-sm",
					children: [
						e && C.jsx(X, {
							to: {
								view: "result",
								name: i,
								id: e.id
							},
							children: "Open the result"
						}),
						C.jsx(X, {
							to: {
								view: "setup",
								skill: i,
								candidate: !0
							},
							children: "Test a new version"
						}),
						C.jsx(X, {
							to: { view: "improve" },
							children: "Propose an improvement"
						})
					]
				})
			]
		});
	}
	if (t.kind === "DUPLICATE") {
		let o = n.find((t) => t.variant === e.reference_variant), s = o && (t.paths || []).includes(o.path) ? o.path : null;
		a = C.jsxs(C.Fragment, { children: [
			C.jsxs("p", { children: [
				C.jsxs("strong", { children: [
					Y.toolName(r.idx, t.agent_tool),
					" lists ",
					i,
					" ",
					Y.countOf((t.listed_as || t.paths || []).length, "time"),
					"."
				] }),
				" ",
				s ? C.jsxs(C.Fragment, { children: [
					"Keep the reference copy at ",
					C.jsx("code", {
						className: "sh-code",
						children: s
					}),
					" and remove or rename the others, or turn off the plugin that brings one in."
				] }) : "Decide which copy it should load, then remove or rename the others, or turn off the plugin that brings one in."
			] }),
			C.jsx(lg, { paths: t.paths }),
			C.jsx("p", {
				className: "mt-2 text-sm",
				children: C.jsx(X, {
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
		let e = (t.instances || []).map((e) => r.idx.instances.get(e)).filter(Boolean), n = e[0], o = n && Y.own(Y.own(r.bundle.diffs, i), n.variant);
		a = C.jsxs(C.Fragment, { children: [
			C.jsxs("p", { children: [
				C.jsxs("strong", { children: [
					Y.countOf(e.length || 1, "copy", "copies"),
					" ",
					e.length === 1 ? "differs" : "differ",
					" from the reference."
				] }),
				" ",
				"Make it match the reference, or register it as a known fork with the reason it differs."
			] }),
			o && C.jsx("p", {
				className: "mt-2 text-sm",
				children: C.jsx(X, {
					to: {
						view: "diff",
						name: i,
						variant: n.variant
					},
					children: "Compare the copies"
				})
			}),
			e.map((e) => C.jsxs("details", {
				className: "mt-3",
				children: [
					C.jsx("summary", {
						className: "cursor-pointer text-sm font-medium",
						onClick: () => J("fork.register.open", { skill: i }),
						children: "Register as a known fork"
					}),
					C.jsx(Z, {
						className: "my-2",
						children: "Add these lines to the configuration file, with the real reason. skill-hall picks them up at the next scan."
					}),
					C.jsx(og, {
						text: Y.knownForkSnippet(e.path),
						label: "The lines to add to the configuration",
						name: "known-fork"
					})
				]
			}, e.id))
		] });
	} else a = t.kind === "PARSE" ? C.jsxs(C.Fragment, { children: [
		C.jsxs("p", { children: [
			C.jsx("strong", { children: "The front matter cannot be read." }),
			" ",
			t.message
		] }),
		C.jsx(lg, { paths: t.paths }),
		C.jsx("p", {
			className: "mt-2 text-sm",
			children: C.jsx(X, {
				to: {
					view: "skill",
					name: i,
					tab: "text"
				},
				children: "Open SKILL.md"
			})
		})
	] }) : C.jsx("p", { children: t.message });
	return C.jsxs("div", {
		"data-callout": t.kind.toLowerCase(),
		className: "sh-card wb-enter space-y-1 p-5 text-sm",
		children: [C.jsx("div", {
			className: "mb-2",
			children: C.jsx(ng, { kind: t.kind })
		}), a]
	});
}
function hB({ name: e, reference: t }) {
	let n = xh(), { tiles: r, measured: i } = Y.skillTiles(n.bundle.measures, e, t);
	return C.jsxs("div", {
		className: "space-y-2",
		children: [C.jsx("div", {
			className: G("grid grid-cols-1 gap-4 sm:grid-cols-2", r.length > 2 && "xl:grid-cols-4"),
			children: r.map((t) => C.jsx("div", {
				"data-tile": t.key,
				className: "min-w-0",
				children: C.jsx(vF, {
					className: G("h-full", t.kind === "hurts" && "ring-1 ring-hurts/40"),
					stat: {
						label: t.label,
						value: C.jsx("span", {
							className: G("text-4xl", t.kind === "hurts" && "text-hurts", t.kind === "helps" && "text-helps"),
							children: t.value
						}),
						detail: C.jsxs("span", {
							className: "flex min-w-0 flex-wrap items-center gap-2",
							children: [t.kind && C.jsx(Eh, {
								kind: t.kind,
								word: t.word
							}), t.key === "help" && t.kind === "untested" ? C.jsx(X, {
								to: {
									view: "setup",
									skill: e
								},
								children: "Set up its test"
							}) : C.jsx("span", {
								className: "min-w-0",
								children: t.sub
							})]
						})
					}
				})
			}, t.key))
		}), !i && C.jsx(Z, { children: C.jsx("span", {
			"data-state": "no-measures",
			children: "Use, cost and test results are measured on the machine that runs skill-hall ui; a published page leaves them out."
		}) })]
	});
}
function gB(e, t, n) {
	if (e.tool) {
		let t = Y.toolName(e.idx, e.tool), r = n.filter((t) => Y.loadedBy(t, e.tool));
		if (r.length === 0) return `${t} does not load this skill.`;
		let i = [...new Set(r.flatMap((t) => t.reached_by.filter((t) => t.agent_tool === e.tool).map((e) => e.listed_as)))];
		return `${t} loads ${r.length} of ${Y.countOf(n.length, "copy", "copies")}, listed as ${i.join(", ")}.`;
	}
	return t.agent_tools.length === 0 ? "No agent tool loads this skill; it is listed because it sits in a source." : `Loaded by ${t.agent_tools.map((t) => Y.toolName(e.idx, t)).join(", ")}.`;
}
function _B({ skill: e, insts: t, reference: n, more: r }) {
	let i = xh(), a = i.bundle.measures, o = a ? Y.own(a.skills, e.name) : null, s = (e) => {
		let t = o && (e === "Does it help" ? o.with_without : e === "Latest new version" ? o.new_version : null);
		return t && t.evaluated_at ? t.evaluated_at : "";
	}, c = n && Y.own(i.bundle.texts, n.id) || {};
	return C.jsxs("div", {
		className: "space-y-6",
		children: [
			C.jsx("p", {
				"data-shown": i.tool || "all",
				className: "text-sm",
				children: gB(i, e, t)
			}),
			r.length > 0 && C.jsxs("div", {
				className: "space-y-3",
				children: [C.jsx("h2", {
					className: "font-display text-lg font-bold",
					children: "Also to fix"
				}), r.map((n, r) => C.jsx(mB, {
					skill: e,
					f: n,
					insts: t
				}, r))]
			}),
			C.jsxs(sg, {
				title: "Measures",
				id: "measures",
				eyebrow: "what skill-hall recorded",
				children: [!a && C.jsx(Z, {
					className: "mb-3",
					children: "This page was made without the local measures (a published site leaves them out). Run skill-hall ui on this machine to see them."
				}), C.jsx("dl", {
					className: "divide-y",
					"data-measures": "",
					children: lB.map(([t, n]) => C.jsxs("div", {
						"data-measure": t,
						className: "grid gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]",
						children: [C.jsx("dt", {
							className: "text-sm font-medium",
							title: n,
							children: t
						}), C.jsxs("dd", {
							className: "min-w-0 text-sm",
							children: [a ? pB(t, o, a.days, e.name, i.idx) : C.jsx("span", {
								className: "text-muted-foreground",
								children: "not measured yet"
							}), s(t) && C.jsxs("span", {
								className: "block text-xs text-muted-foreground",
								children: ["Last run ", C.jsx(ig, { iso: s(t) })]
							})]
						})]
					}, t))
				})]
			}),
			C.jsx(yB, { name: e.name }),
			n && C.jsxs(sg, {
				title: "Size",
				id: "size",
				eyebrow: "the reference copy",
				children: [C.jsx(cg, { rows: [
					["SKILL.md", n.not_counted ? "not counted: a link out of the skill's folder" : `${Y.countOf(c.lines || 0, "line")}, ${Y.countOf(n.skill_md_bytes, "byte")}`],
					["Listing", `about ${n.listing_tokens_estimate} tokens (name and description), an estimate`],
					["Body", n.not_counted ? "not counted" : `about ${n.body_tokens_estimate} tokens, an estimate`],
					["Whole folder", `${Y.countOf(n.files, "file")}, ${Y.countOf(n.bytes, "byte")}, about ${Y.estimateTokens(n.bytes)} tokens`]
				] }), C.jsx(Z, {
					className: "mt-3",
					children: i.idx.catalog.estimates
				})]
			})
		]
	});
}
var vB = 3;
function yB({ name: e }) {
	let t = xh().bundle.measures;
	if (!t) return null;
	let n = Y.filterSnags(Y.snagList(t), { skill: e }), r = Y.own(t.skills, e), i = r && typeof r.snags == "number" ? r.snags : 0;
	return C.jsxs(sg, {
		title: "Snags",
		id: "skill-snags",
		eyebrow: "what agents logged when this skill let them down",
		actions: n.length > vB ? C.jsxs(X, {
			to: {
				view: "snags",
				skill: e
			},
			className: "text-sm font-medium text-primary hover:underline",
			children: ["All ", n.length]
		}) : void 0,
		children: [C.jsxs("p", {
			className: "mb-3 text-sm",
			"data-snag-count": i,
			children: [
				Y.countOf(i, "snag"),
				" in the last ",
				Y.countOf(t.days, "day"),
				n.length > i ? `, ${n.length} on record` : "",
				"."
			]
		}), n.length > 0 ? C.jsx("ul", {
			className: "divide-y",
			children: n.slice(0, vB).map((e) => C.jsx(sB, { snag: e }, e.id))
		}) : C.jsxs(Z, { children: [
			"None logged. Agents log one with the log-snag skill (",
			C.jsx("code", {
				className: "sh-code",
				children: aB
			}),
			" prints it)."
		] })]
	});
}
function bB({ skill: e, insts: t }) {
	let n = xh(), r = new Map(e.variants.map((e) => [e.variant, e])), i = new Map(e.variants.flatMap((e) => e.registered_forks.map((e) => [e.instance, e.reason])));
	return C.jsxs(sg, {
		title: `Copies (${t.length}) and variants (${e.variants.length})`,
		id: "copies",
		eyebrow: "the reference is the copy in the first source; the others are compared with it",
		children: [C.jsx("ul", {
			className: "divide-y",
			children: t.map((t) => {
				let a = r.get(t.variant), o = a && !a.reference ? Y.own(Y.own(n.bundle.diffs, e.name), t.variant) : null;
				return C.jsxs("li", {
					"data-instance": "",
					className: "space-y-2 py-4",
					children: [
						C.jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								C.jsx("span", {
									"data-role": a && a.reference ? "reference" : i.has(t.id) ? "registered" : "differs",
									children: a && a.reference ? C.jsx(rg, {
										className: "bg-info-bg text-info",
										children: "reference"
									}) : i.has(t.id) ? C.jsx(rg, {
										className: "bg-fork-bg text-fork",
										children: "registered fork"
									}) : C.jsx(rg, {
										className: "bg-dup-bg text-dup",
										children: "differs"
									})
								}),
								C.jsx("code", {
									className: "sh-code",
									children: t.path
								}),
								o && C.jsxs(X, {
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
						t.parse_error && C.jsxs("p", {
							className: "flex items-center gap-2 text-sm",
							children: [
								C.jsx(ng, { kind: "PARSE" }),
								" ",
								t.parse_error
							]
						}),
						C.jsxs("div", {
							className: "flex flex-wrap gap-1.5 text-xs text-muted-foreground",
							children: [t.reached_by.length ? t.reached_by.map((e, t) => C.jsxs(rg, {
								className: G(!e.loaded && "line-through"),
								children: [
									Y.toolName(n.idx, e.agent_tool),
									" as ",
									e.listed_as,
									e.loaded ? "" : " (another copy wins)"
								]
							}, t)) : C.jsx("span", { children: "no agent tool" }), t.sources.map((e) => {
								let t = n.idx.sources.get(e.source);
								return C.jsxs(rg, { children: [
									"source ",
									e.source,
									t ? `: ${t.path}` : "",
									e.tier ? `, tier ${e.tier}` : ""
								] }, e.source);
							})]
						}),
						t.seen_at.filter((e) => e !== t.path).length > 0 && C.jsxs(Z, {
							className: "text-xs",
							children: ["Also reached at: ", t.seen_at.filter((e) => e !== t.path).join(", ")]
						})
					]
				}, t.id);
			})
		}), i.size > 0 && C.jsx("ul", {
			className: "mt-2 text-xs text-muted-foreground",
			children: [...i.values()].map((e, t) => C.jsxs("li", { children: ["Registered in known_forks: ", e] }, t))
		})]
	});
}
function xB({ insts: e, value: t, onChange: n }) {
	return e.length < 2 ? null : C.jsxs("label", {
		className: "flex flex-wrap items-center gap-2 text-sm",
		children: [C.jsx("span", {
			className: "text-muted-foreground",
			children: "Copy shown"
		}), C.jsx("select", {
			id: "copy-pick",
			value: t.id,
			className: "h-9 max-w-full rounded-full border bg-card px-3 text-sm",
			onChange: (t) => {
				J("skill.copy.pick", {}), n(e.find((e) => e.id === t.target.value) || e[0]);
			},
			children: e.map((e) => C.jsx("option", {
				value: e.id,
				children: e.path
			}, e.id))
		})]
	});
}
function SB({ inst: e }) {
	let t = xh(), n = Y.own(t.bundle.texts, e.id), [r, i] = v.useState(null), [a, o] = v.useState("");
	v.useEffect(() => {
		if (i(null), o(""), !n || !n.file) return;
		let e = !0;
		return tB(n.file).then((t) => e && i(t), (t) => e && o(t.message)), () => {
			e = !1;
		};
	}, [n]);
	let s = Object.entries(e.frontmatter || {}), c = r === null ? [] : Y.splitLines(r), l = r === null ? { end: -1 } : Y.splitFrontmatter(c);
	return C.jsxs("div", {
		className: "space-y-6",
		children: [C.jsxs(sg, {
			title: "Front matter",
			id: "front",
			children: [e.parse_error && !e.withheld && C.jsxs("p", {
				className: "mb-2 flex items-center gap-2 text-sm",
				children: [C.jsx(ng, { kind: "PARSE" }), e.parse_error]
			}), e.withheld ? C.jsxs(Z, { children: [
				"Not shown: ",
				e.withheld,
				"."
			] }) : s.length ? C.jsx(cg, { rows: s.map(([e, t]) => [C.jsx("code", { children: e }, e), C.jsx("span", {
				className: "whitespace-pre-wrap",
				children: Y.formatValue(t)
			})]) }) : C.jsx(Z, { children: "No front matter could be read." })]
		}), C.jsx(sg, {
			title: "SKILL.md",
			id: "skill-md",
			eyebrow: e.path,
			children: !n || !n.file ? C.jsx(Z, { children: n && n.withheld ? `Not shown: ${n.withheld}.` : "The text could not be read." }) : a ? C.jsxs(Z, { children: ["The text could not be loaded: ", a] }) : r === null ? C.jsx(Z, { children: C.jsx("span", {
				role: "status",
				children: "Loading the text..."
			}) }) : C.jsxs(C.Fragment, { children: [C.jsxs(Z, {
				className: "mb-3",
				children: [
					Y.countOf(c.length, "line"),
					"; the shaded lines are the front matter.",
					n.truncated ? ` Cut at ${t.bundle.caps.text_bytes} bytes; the file has ${n.bytes}.` : ""
				]
			}), C.jsx("pre", {
				tabIndex: 0,
				"aria-label": "SKILL.md, numbered",
				className: "max-h-[70vh] overflow-auto rounded-xl bg-muted/50 py-3 font-mono text-xs leading-relaxed",
				children: c.map((e, t) => C.jsxs("span", {
					"data-line": t <= l.end ? "fm" : "body",
					className: G("grid grid-cols-[3.5rem_1fr] pr-4", t <= l.end && "bg-info-bg/60"),
					children: [C.jsx("span", {
						"aria-hidden": !0,
						className: "select-none pr-3 text-right text-muted-foreground/70",
						children: t + 1
					}), C.jsx("span", {
						className: "whitespace-pre-wrap break-words",
						children: e || " "
					})]
				}, t))
			})] })
		})]
	});
}
function CB({ inst: e }) {
	let t = xh(), n = Y.own(t.bundle.files, e.id) || {
		items: [],
		total: 0,
		truncated: !1,
		basis: null
	};
	return C.jsxs(sg, {
		title: `Files (${n.total})`,
		id: "files",
		eyebrow: e.path,
		children: [
			C.jsx(Z, {
				className: "mb-3",
				children: n.basis === "git" ? "The files git lists for this folder, which the variant hash covers." : "The files found by walking the folder, less the ignore list, which the variant hash covers."
			}),
			C.jsx("ul", {
				className: "divide-y font-mono text-xs",
				children: n.items.map((e) => C.jsxs("li", {
					className: "flex items-center gap-3 py-2",
					children: [
						C.jsx("span", {
							className: "min-w-0 flex-1 break-all",
							children: e.path
						}),
						e.link && C.jsx(rg, { children: "link" }),
						C.jsxs("span", {
							className: "wb-num text-muted-foreground",
							children: [e.bytes, " B"]
						})
					]
				}, e.path))
			}),
			n.truncated && C.jsxs(Z, {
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
function wB({ name: e }) {
	let t = xh(), n = Y.evalRecords(t.bundle);
	if (!n) return C.jsx(Z, { children: ug });
	let r = n.filter((t) => t.skill === e);
	return C.jsx(sg, {
		title: "Evals",
		id: "skill-evals",
		actions: C.jsxs("div", {
			className: "flex flex-wrap gap-3 text-sm",
			children: [C.jsx(X, {
				to: {
					view: "setup",
					skill: e
				},
				children: "Set up a with/without test"
			}), C.jsx(X, {
				to: {
					view: "setup",
					skill: e,
					candidate: !0
				},
				children: "Test a new version"
			})]
		}),
		children: r.length === 0 ? C.jsx(Z, { children: "Nothing about this skill has been evaluated yet." }) : C.jsx("ul", {
			className: "divide-y",
			children: r.map((t) => {
				let n = Y.recordState(t), r = t.kind === "new-version" ? t.comparisons.candidate_vs_current : t.comparisons.vs_without;
				return C.jsxs("li", {
					className: "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 py-3 sm:grid-cols-[auto_minmax(0,1fr)_12rem]",
					children: [
						C.jsx(Eh, {
							kind: n.kind,
							word: n.word
						}),
						C.jsxs(X, {
							to: {
								view: "result",
								name: e,
								id: t.id
							},
							children: [
								t.kind === "new-version" ? "New version" : "With/without",
								", ",
								C.jsx(ig, { iso: t.generated_at })
							]
						}),
						r && C.jsx(ag, {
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
var TB = new Map();
function EB() {
	let e = xh(), t = e.idx.skills.get(e.route.name), n = t ? t.instances.map((t) => e.idx.instances.get(t)).filter(Boolean) : [], r = t ? n.find((e) => e.variant === t.reference_variant) || n[0] : null, i = t ? n.find((e) => e.id === TB.get(t.name)) || e.tool && n.find((t) => Y.loadedBy(t, e.tool)) || r : null, [a, o] = v.useState(i);
	if (v.useEffect(() => o(i), [e.route.name]), !t) return C.jsx(iW, {
		title: "No skill by that name",
		crumbs: ["skill-hall", "skills"],
		children: C.jsxs("p", { children: [
			"This catalog has no skill named ",
			C.jsx("code", {
				className: "sh-code",
				children: e.route.name
			}),
			". ",
			C.jsx(X, {
				to: { view: "skills" },
				children: "Go to the skills"
			})
		] })
	});
	let s = Y.SKILL_TABS.includes(e.route.tab) ? e.route.tab : "overview", c = Y.skillActions(e.idx, e.tool, e.bundle.measures, t.name), l = Y.sharedBy(e.idx, t), u = [...new Set(c.map((e) => e.kind))], d = e.bundle.measures, f = d ? (Y.own(d.skills, t.name) || {}).with_without : null, p = Y.helpState(f), m = (e) => {
		TB.set(t.name, e.id), o(e);
	}, h = r && r.withheld ? `No description shown: ${r.withheld}.` : r && r.description ? r.description : "No description.";
	return C.jsxs(iW, {
		tabTitle: s === "overview" ? t.name : `${t.name}: ${Y.SKILL_TAB_LABELS[s]}`,
		crumbs: ["skills", t.name],
		title: C.jsxs("span", {
			className: "flex flex-wrap items-center gap-3 break-all",
			children: [
				C.jsx("span", {
					"data-name": "",
					children: t.name
				}),
				" ",
				d && C.jsx(Eh, {
					kind: p.kind,
					word: p.word,
					size: "lg"
				})
			]
		}),
		actions: C.jsxs("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [C.jsxs(X, {
				to: {
					view: "setup",
					skill: t.name,
					candidate: p.kind === "hurts"
				},
				log: "evaluation.new",
				className: "wb-glow inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90",
				children: [
					C.jsx(dn, {
						className: "size-4",
						"aria-hidden": !0
					}),
					" ",
					p.kind === "hurts" ? "Test a new version" : p.kind === "untested" ? "Set up its test" : "Test again"
				]
			}), C.jsxs(X, {
				to: { view: "improve" },
				className: "inline-flex h-9 items-center gap-1.5 rounded-full bg-muted px-4 text-sm font-medium hover:bg-accent",
				children: [C.jsx(ri, {
					className: "size-4",
					"aria-hidden": !0
				}), " Improve"]
			})]
		}),
		lede: C.jsx("span", {
			className: "line-clamp-3",
			children: h
		}),
		children: [
			C.jsx("p", {
				className: "-mt-2",
				children: C.jsxs(X, {
					to: { view: "skills" },
					className: "inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
					children: [C.jsx(be, {
						className: "size-3.5",
						"aria-hidden": !0
					}), "All skills"]
				})
			}),
			(u.length > 0 || l) && C.jsxs("div", {
				className: "flex flex-wrap gap-2",
				children: [u.map((e) => C.jsx(ng, { kind: e }, e)), l ? C.jsxs(rg, { children: [
					"shared by ",
					l,
					" agent tools"
				] }) : null]
			}),
			c.length > 0 && C.jsx(mB, {
				skill: t,
				f: c[0],
				insts: n
			}),
			C.jsx(hB, {
				name: t.name,
				reference: r
			}),
			f && Array.isArray(f.interval) && C.jsxs("div", {
				className: "sh-card grid items-center gap-3 p-5 sm:grid-cols-[10rem_minmax(0,1fr)_auto]",
				children: [
					C.jsx("span", {
						className: "sh-mono-label",
						children: "Blind win rate"
					}),
					C.jsx(ag, {
						interval: f.interval,
						rate: f.win_rate,
						kind: Y.verdictKind(f.verdict)
					}),
					C.jsx("span", {
						className: "font-mono text-xs text-muted-foreground",
						children: Y.helpNumbers(f)
					})
				]
			}),
			C.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [C.jsx(fg, {
					label: "Parts of this skill's page",
					value: s,
					options: Y.SKILL_TABS.map((e) => [
						e,
						Y.SKILL_TAB_LABELS[e],
						{
							view: "skill",
							name: t.name,
							tab: e
						}
					])
				}), C.jsx(lW, {})]
			}),
			C.jsx("div", {
				id: "skill-panel",
				"data-tab": s,
				children: s === "copies" ? C.jsx(bB, {
					skill: t,
					insts: n
				}) : s === "text" ? C.jsxs("div", {
					className: "space-y-4",
					children: [C.jsx(xB, {
						insts: n,
						value: a || r,
						onChange: m
					}), C.jsx(SB, { inst: a || r })]
				}) : s === "files" ? C.jsxs("div", {
					className: "space-y-4",
					children: [C.jsx(xB, {
						insts: n,
						value: a || r,
						onChange: m
					}), C.jsx(CB, { inst: a || r })]
				}) : s === "evals" ? C.jsx(wB, { name: t.name }) : C.jsx(_B, {
					skill: t,
					insts: n,
					reference: r,
					more: c.slice(1)
				})
			})
		]
	});
}
var eV = {
	add: "bg-helps-bg/70",
	del: "bg-hurts-bg/70",
	hunk: "bg-info-bg/60 text-info",
	meta: "text-muted-foreground",
	ctx: ""
};
function tV(e, t, n) {
	let r = Y.toolName(e.idx, e.tool);
	return t.instances.map((t) => e.idx.instances.get(t)).filter((e) => e && e.variant === n.variant).some((t) => Y.loadedBy(t, e.tool)) ? `${r} loads this copy.` : `${r} loads another copy, not this one.`;
}
function nV() {
	let e = xh(), t = e.idx.skills.get(e.route.name), n = t && t.variants.find((t) => t.variant === e.route.variant), r = n && Y.own(Y.own(e.bundle.diffs, t.name), n.variant), [i, a] = v.useState(null), [o, s] = v.useState("");
	if (v.useEffect(() => {
		if (!r) return;
		let e = !0;
		return nB(r.file).then((t) => e && a(t), (t) => e && s(t.message)), () => {
			e = !1;
		};
	}, [r]), !r) return C.jsx(iW, {
		title: "No differences recorded",
		crumbs: ["skills", e.route.name || ""],
		children: C.jsxs("p", { children: ["This catalog has no differences for that copy. ", t && C.jsxs(X, {
			to: {
				view: "skill",
				name: t.name
			},
			children: ["Back to ", t.name]
		})] })
	});
	let c = i ? i.files.filter((e) => e.status !== "same") : [];
	return C.jsxs(iW, {
		title: `Differences in ${t.name}`,
		crumbs: [
			"skills",
			t.name,
			"diff"
		],
		children: [
			e.tool && C.jsx("p", {
				"data-shown": e.tool,
				className: "-mt-2 text-sm text-muted-foreground",
				children: tV(e, t, n)
			}),
			C.jsx("p", {
				className: "-mt-2",
				children: C.jsxs(X, {
					to: {
						view: "skill",
						name: t.name,
						tab: "copies"
					},
					className: "inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
					children: [
						C.jsx(be, {
							className: "size-3.5",
							"aria-hidden": !0
						}),
						"Back to ",
						t.name
					]
				})
			}),
			o ? C.jsxs(Z, { children: ["The differences could not be loaded: ", o] }) : i ? C.jsxs(C.Fragment, { children: [C.jsxs(sg, { children: [C.jsx(cg, { rows: [["Reference", C.jsx("code", {
				className: "sh-code",
				children: i.reference.path
			})], ["This copy", C.jsx("code", {
				className: "sh-code",
				children: i.copy.path
			})]] }), C.jsxs("p", {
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
				let t = Y.diffStats(e);
				return C.jsxs(sg, {
					title: C.jsx("span", {
						className: "break-all font-mono text-base",
						children: e.path
					}),
					actions: C.jsxs("span", {
						className: "flex items-center gap-2 font-mono text-xs",
						children: [C.jsx(rg, { children: e.status }), e.status !== "binary" && C.jsxs(C.Fragment, { children: [C.jsxs("span", {
							className: "text-helps",
							children: ["+", t.adds]
						}), C.jsxs("span", {
							className: "text-hurts",
							children: ["-", t.dels]
						})] })]
					}),
					children: [e.status === "binary" || e.lines.length === 0 && e.sizes ? C.jsxs(Z, { children: [
						"Binary, or too large or too long to compare line by line; sizes ",
						e.sizes?.[0] ?? "absent",
						" and ",
						e.sizes?.[1] ?? "absent",
						" bytes."
					] }) : C.jsx("pre", {
						tabIndex: 0,
						"aria-label": `Changes to ${e.path}`,
						className: "max-h-[70vh] overflow-auto rounded-xl bg-muted/40 py-2 font-mono text-xs leading-relaxed",
						children: Y.diffRows(e.lines).map((e, t) => C.jsx("span", {
							"data-row": e.kind,
							className: G("block whitespace-pre-wrap break-words px-3", eV[e.kind] || ""),
							children: e.text || " "
						}, t))
					}), e.truncated && C.jsx(Z, {
						className: "mt-2",
						children: "The diff of this file is cut short."
					})]
				}, e.path);
			})] }) : C.jsx(Z, { children: C.jsx("span", {
				role: "status",
				children: "Loading the differences..."
			}) })
		]
	});
}
// src/views/evals.tsx
var rV = "This page was made without the local evaluation records (a published site leaves them out). Run skill-hall ui on this machine to see them.";
function iV({ current: e }) {
	return C.jsx(fg, {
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
function aV({ skill: e, candidate: t }) {
	return C.jsxs(X, {
		to: {
			view: "setup",
			skill: e || "",
			candidate: !!t
		},
		log: "evaluation.new",
		className: "wb-glow inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90",
		children: [C.jsx(ur, {
			className: "size-4",
			"aria-hidden": !0
		}), " New evaluation"]
	});
}
function oV(e) {
	let t = Y.recordState(e), n = Array.isArray(e.result.interval) && e.result.interval.length === 2 ? e.result.interval : null;
	return {
		id: `${e.skill}/${e.id}`,
		label: C.jsx(X, {
			to: {
				view: "result",
				name: e.skill,
				id: e.id
			},
			className: "font-semibold hover:underline",
			children: e.skill
		}),
		value: typeof e.result.win_rate == "number" ? e.result.win_rate : null,
		low: n ? n[0] : null,
		high: n ? n[1] : null,
		verdict: Th(t.kind),
		tone: wh(t.kind),
		badge: C.jsx(Eh, {
			kind: t.kind,
			word: t.word
		}),
		meta: C.jsxs("span", {
			"data-record": `${e.skill}/${e.id}`,
			className: "inline-flex flex-wrap items-center gap-x-2 gap-y-1",
			children: [
				C.jsx(rg, { children: e.kind === "new-version" ? "new version" : "with/without" }),
				e.method.judge_current === !1 && C.jsx(rg, { children: C.jsx("span", {
					"data-fact": "older-judge",
					title: "judged with an older judge prompt: judge it again or run it again",
					children: "older judge"
				}) }),
				C.jsxs("span", { children: [
					e.result.prompts ?? "-",
					" prompts · ",
					C.jsx(ig, { iso: e.generated_at })
				] })
			]
		})
	};
}
function sV() {
	let e = xh(), t = Y.evalRecords(e.bundle), n = e.route.show || "all";
	if (!t) return C.jsxs(iW, {
		title: "Evals",
		crumbs: ["skill-hall", "evals"],
		children: [C.jsx(iV, { current: "evals" }), C.jsx(Z, { children: rV })]
	});
	let r = Y.filterRecords(t, n), i = [["hurts", "Hurts"], ...Y.EVAL_FILTERS.filter(([e]) => e !== "hurts")].map(([e, n]) => {
		let r = Y.filterRecords(t, e).length;
		return [
			e,
			C.jsxs(C.Fragment, { children: [
				n,
				" ",
				C.jsx("span", {
					className: G("font-mono text-[11px]", e === "hurts" && r > 0 && "text-hurts"),
					children: r
				})
			] }),
			{
				view: "evals",
				show: e
			}
		];
	});
	return i.sort((e, t) => e[0] === "all" ? -1 : t[0] === "all" ? 1 : e[0] === "hurts" ? -1 : +(t[0] === "hurts")), C.jsxs(iW, {
		title: "Evals",
		crumbs: ["skill-hall", "evals"],
		actions: C.jsx(aV, {}),
		lede: "Every result the evaluator recorded on this machine, newest first: with/without (does a skill help?) and new-version tests (is a candidate no worse than the version in use?).",
		children: [C.jsx("div", {
			className: "flex flex-wrap items-center gap-3",
			children: C.jsx(iV, { current: "evals" })
		}), t.length === 0 ? C.jsx("div", {
			className: "sh-card",
			"data-state": "no-evals",
			children: C.jsx(hs, {
				title: "No evaluations yet",
				body: "Set one up, run it, and its verdict shows here.",
				action: C.jsx(X, {
					to: { view: "setup" },
					children: "Set up the first evaluation"
				})
			})
		}) : C.jsxs(C.Fragment, { children: [
			C.jsx(fg, {
				label: "Show",
				value: n,
				options: i
			}),
			C.jsxs("p", {
				role: "status",
				"aria-live": "polite",
				"data-count": "evals-list",
				className: "sr-only",
				children: [
					r.length,
					" of ",
					Y.countOf(t.length, "result"),
					" shown"
				]
			}),
			r.length === 0 ? C.jsx(Z, { children: C.jsxs("span", {
				"data-state": "filtered-empty",
				children: ["No result of this kind. ", C.jsx(X, {
					to: { view: "evals" },
					children: "Show all"
				})]
			}) }) : C.jsx("section", {
				className: "sh-card px-5 py-2",
				"aria-label": "Eval records",
				children: C.jsx(Cu, {
					rows: r.map((e) => oV(e)),
					note: "Each track runs from 0 to 100%: the bar is the 95% interval of the win rate, the dot its value, the dashed line 50%."
				})
			})
		] })]
	});
}
var cV = {
	ok: st,
	fail: ai,
	info: yn,
	unchecked: en
}, lV = {
	ok: "bg-helps-bg text-helps",
	fail: "bg-hurts-bg text-hurts",
	info: "bg-muted text-muted-foreground",
	unchecked: "bg-muted text-muted-foreground"
}, uV = {
	ok: "passed",
	fail: "failed",
	info: "for information",
	unchecked: "unchecked"
};
function dV({ checks: e, label: t }) {
	return C.jsx("ul", {
		"aria-label": t,
		className: "divide-y",
		children: e.map((e, t) => {
			let n = cV[e.state] || en;
			return C.jsxs("li", {
				"data-state": e.state,
				className: "grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-3 py-2.5 sm:grid-cols-[1.75rem_13rem_minmax(0,1fr)]",
				children: [
					C.jsx("span", {
						className: G("grid size-6 place-items-center rounded-full", lV[e.state]),
						"aria-hidden": !0,
						children: C.jsx(n, { className: "size-3.5" })
					}),
					C.jsxs("span", {
						className: "text-sm font-medium",
						children: [C.jsxs("span", {
							className: "sr-only",
							children: [uV[e.state], ": "]
						}), e.label]
					}),
					C.jsx("span", {
						className: "col-start-2 text-sm text-muted-foreground sm:col-start-3",
						children: e.detail
					})
				]
			}, t);
		})
	});
}
var fV = {
	hurts: "bg-hurts-bg text-hurts ring-hurts/40",
	helps: "bg-helps-bg text-helps ring-helps/30",
	none: "bg-muted text-foreground ring-border",
	noverdict: "bg-caution-bg text-caution ring-caution/30"
};
function pV({ rec: e, sentence: t }) {
	let n = Y.recordState(e);
	return C.jsxs("section", {
		"aria-labelledby": "verdict",
		"data-verdict": n.kind,
		className: G("wb-enter rounded-2xl p-6 ring-1", fV[n.kind] || fV.none),
		children: [
			C.jsx("p", {
				className: "sh-mono-label !text-current",
				children: "Verdict"
			}),
			C.jsx("h2", {
				id: "verdict",
				className: "mt-1 font-display text-3xl font-bold tracking-tight md:text-4xl",
				children: n.word
			}),
			C.jsx("p", {
				className: "mt-3 max-w-3xl text-[15px] text-foreground",
				children: t
			}),
			n.why && C.jsxs("p", {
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
function mV({ rec: e }) {
	let t = [];
	return (e.runner.model || e.runner.backend) && t.push(["agent", e.runner.model || e.runner.backend]), t.push(["k", String(e.method.k ?? "-")]), t.push(["judge", e.method.judge_model || "Claude Code's default model"]), e.runner.version && t.push(["caliper", e.runner.version]), t.push(["sandbox", e.method.sandbox || "not recorded"]), C.jsxs("div", {
		className: "flex flex-wrap items-center gap-2 text-xs",
		children: [
			C.jsxs(rg, { children: ["finished ", C.jsx(ig, { iso: e.generated_at })] }),
			t.map(([e, t]) => C.jsxs(rg, { children: [
				e,
				" ",
				t
			] }, e)),
			e.method.judge_current === !1 && C.jsx(rg, { children: C.jsxs("span", {
				"data-fact": "older-judge",
				children: [
					"judged with an older judge prompt: judge its kept answers again with ",
					C.jsx("code", { children: "--rejudge" }),
					", or run it again"
				]
			}) }),
			e.method.answers_from && C.jsx(rg, { children: C.jsxs("span", {
				"data-fact": "answers-from",
				children: [
					"judged again: the answers of the run of ",
					C.jsx(ig, { iso: e.method.answers_from }),
					"; no agent ran"
				]
			}) })
		]
	});
}
function hV({ rec: e }) {
	let { rows: t, noise: n } = Y.intervalRows(e);
	return C.jsxs(sg, {
		title: "Blind win rate, with its 95% interval over prompts",
		id: "plot",
		children: [C.jsxs("div", {
			className: "space-y-4",
			children: [C.jsxs("div", {
				"aria-hidden": !0,
				className: "grid grid-cols-[7rem_minmax(0,1fr)] gap-3 sm:grid-cols-[9rem_minmax(0,1fr)_9rem]",
				children: [C.jsx("span", {}), C.jsxs("span", {
					className: "flex justify-between font-mono text-[10px] text-muted-foreground",
					children: [
						C.jsx("span", { children: "0%" }),
						C.jsx("span", { children: "25%" }),
						C.jsx("span", { children: "50%" }),
						C.jsx("span", { children: "75%" }),
						C.jsx("span", { children: "100%" })
					]
				})]
			}), t.map((e) => C.jsxs("div", {
				role: "img",
				"aria-label": `${e.label}: win rate ${Y.pctText(e.rate)}, 95% interval ${Y.rangeText(e.interval)}${e.verdict ? `, ${e.verdict}` : ""}`,
				className: "grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[9rem_minmax(0,1fr)_9rem]",
				children: [
					C.jsx("span", {
						className: "text-sm font-medium",
						children: e.label
					}),
					C.jsx(ag, {
						interval: e.interval,
						rate: e.rate,
						kind: Y.verdictKind(e.verdict),
						noise: n ? n.interval : null,
						className: "h-4"
					}),
					C.jsxs("span", {
						className: "col-start-2 font-mono text-xs text-muted-foreground sm:col-start-3",
						children: [
							Y.pctText(e.rate),
							" · ",
							Y.rangeText(e.interval)
						]
					})
				]
			}, e.key))]
		}), C.jsxs(Z, {
			className: "mt-4",
			children: [n ? `Shaded band: the noise between two runs of the same arm, ${Y.rangeText(n.interval)}. ` : "No noise band was recorded. ", "Helps: lower bound above 50%. Hurts: upper bound below 50%. Otherwise no detectable effect."]
		})]
	});
}
function gV({ rec: e }) {
	let t = Y.recordState(e);
	return C.jsxs(sg, {
		title: "Can this result be trusted?",
		id: "trust",
		actions: e.result.reportable ? C.jsx(Eh, {
			kind: "ok",
			word: "reportable"
		}) : C.jsx(Eh, {
			kind: "noverdict",
			word: "not reportable"
		}),
		children: [
			t.why && !e.result.reportable && C.jsx("p", {
				className: "mb-2 text-sm text-caution",
				children: t.why
			}),
			C.jsx(dV, {
				checks: Y.trustChecks(e),
				label: "Checks behind this result"
			}),
			C.jsx(Z, {
				className: "mt-3",
				children: "Controls (the answer-key and never-loaded skills) are separate runs; this record does not say when they last passed."
			})
		]
	});
}
function _V({ rec: e, title: t, order: n }) {
	let r = n.filter((t) => Y.own(e.arms, t)).map((t) => ({
		arm: t,
		...e.arms[t]
	})), i = (e, t) => typeof e == "number" && typeof t == "number" && t > 0 ? e / t : null, a = (e, t) => typeof e == "number" ? e.toFixed(t) : "-", o = [
		["Time per attempt", (e) => i(e.wall_seconds, e.attempts) === null ? "-" : `${a(i(e.wall_seconds, e.attempts), 1)} s`],
		["Tokens per attempt", (e) => i(e.tokens, e.attempts) === null ? "-" : String(Math.round(i(e.tokens, e.attempts)))],
		["Loaded skill", (e) => Y.pctText(e.activation_rate)],
		["Success", (e) => Y.pctText(e.success_rate)],
		["Tool calls", (e) => a(i(e.tool_calls, e.attempts), 1)],
		["Attempts", (e) => typeof e.attempts == "number" ? String(e.attempts) : "-"]
	];
	return C.jsxs(sg, {
		title: t,
		id: "arms",
		children: [C.jsx("div", {
			className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3",
			children: r.map((e) => C.jsxs("div", {
				className: "rounded-xl bg-muted/50 p-4",
				children: [C.jsx("p", {
					className: "font-display font-bold capitalize",
					children: e.arm
				}), C.jsx("dl", {
					className: "mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-sm",
					children: o.map(([t, n]) => C.jsxs("div", {
						className: "contents",
						children: [C.jsx("dt", {
							className: "text-xs text-muted-foreground",
							children: t
						}), C.jsx("dd", {
							className: "wb-num text-right font-mono text-xs",
							children: n(e)
						})]
					}, t))
				})]
			}, e.arm))
		}), C.jsx(Z, {
			className: "mt-3",
			children: "No money column: caliper does not record it. Success is caliper's own grading against each task's expect: line."
		})]
	});
}
var vV = {
	won: "bg-helps",
	lost: "bg-hurts",
	tied: "bg-muted-foreground/50",
	"-": "bg-muted"
};
function yV({ comparison: e, title: t }) {
	let { rows: n, byScore: r, tally: i } = Y.promptRows(e);
	return n.length === 0 ? null : C.jsxs(sg, {
		title: t,
		id: "prompts",
		actions: C.jsxs("div", {
			className: "flex flex-wrap gap-1.5",
			children: [
				C.jsx(Eh, {
					kind: "helps",
					word: `${i.won} won`
				}),
				C.jsx(Eh, {
					kind: "none",
					word: `${i.tied} tied`
				}),
				C.jsx(Eh, {
					kind: "hurts",
					word: `${i.lost} lost`
				})
			]
		}),
		children: [
			C.jsx("div", {
				role: "img",
				"data-strip": "prompts",
				"aria-label": `${Y.countOf(n.length, "prompt")}, highest score first: ${i.won} won, ${i.tied} tied, ${i.lost} lost`,
				className: "flex flex-wrap gap-1.5",
				children: r.map((e) => C.jsx("span", {
					"data-result": e.result,
					title: `${e.label}: ${Y.pctText(e.score)}, ${e.result === "-" ? "not scored" : e.result}`,
					className: G("size-4 rounded-sm", vV[e.result])
				}, e.label))
			}),
			C.jsxs("details", {
				className: "mt-4",
				"data-numbers": "",
				children: [C.jsx("summary", {
					className: "cursor-pointer text-sm font-medium",
					children: "Show the numbers"
				}), C.jsx("div", {
					className: "mt-2 max-h-80 overflow-auto",
					role: "region",
					tabIndex: 0,
					"aria-label": "Each prompt's score",
					children: C.jsxs("table", {
						className: "w-full font-mono text-xs",
						children: [C.jsx("thead", { children: C.jsxs("tr", { children: [
							C.jsx("th", {
								scope: "col",
								className: "border-b py-1 text-left font-medium text-muted-foreground",
								children: "Prompt"
							}),
							C.jsx("th", {
								scope: "col",
								className: "border-b py-1 text-right font-medium text-muted-foreground",
								children: "Score"
							}),
							C.jsx("th", {
								scope: "col",
								className: "border-b py-1 text-right font-medium text-muted-foreground",
								children: "Result"
							})
						] }) }), C.jsx("tbody", { children: n.map((e) => C.jsxs("tr", { children: [
							C.jsx("th", {
								scope: "row",
								className: "border-b py-1 text-left font-normal",
								children: e.label
							}),
							C.jsx("td", {
								className: "border-b py-1 text-right",
								children: Y.pctText(e.score)
							}),
							C.jsx("td", {
								className: G("border-b py-1 text-right", e.result === "lost" && "text-hurts", e.result === "won" && "text-helps"),
								children: e.result === "-" ? "not scored" : e.result
							})
						] }, e.label)) })]
					})
				})]
			}),
			C.jsx(Z, {
				className: "mt-3",
				children: "The record keeps no prompt text or answer, so pairs cannot be shown side by side here."
			})
		]
	});
}
function bV() {
	let e = xh(), t = Y.findRecord(e.bundle, e.route.name, e.route.id);
	if (!t) return C.jsx(iW, {
		title: "No such result",
		crumbs: ["evals"],
		children: C.jsxs("p", { children: [
			Y.evalRecords(e.bundle) ? "This machine has no result recorded under that name." : rV,
			" ",
			C.jsx(X, {
				to: { view: "evals" },
				children: "Go to the evals"
			})
		] })
	});
	let n = t.kind === "new-version", r = n ? t.comparisons.candidate_vs_current : t.comparisons.vs_without, i = Y.recordState(t), a;
	if (!r || typeof r.win_rate != "number") a = "No judged pair was recorded.";
	else if (n) a = `Against the version in use, the blind judge preferred the candidate's answer in ${Y.pctText(r.win_rate)} of pairs (95% interval ${Y.rangeText(r.interval)}, over ${Y.countOf(r.prompts ?? 0, "prompt")}).`;
	else {
		let e = t.comparisons.vs_placebo;
		a = `With ${t.skill}, the blind judge preferred its answer in ${Y.pctText(r.win_rate)} of pairs against no skill (95% interval ${Y.rangeText(r.interval)}, over ${Y.countOf(r.prompts ?? 0, "prompt")})` + (e ? ` and in ${Y.pctText(e.win_rate)} against the placebo (${Y.rangeText(e.interval)})` : "") + ".", i.word === "not loaded" ? a += " The agent never loaded the skill, so this is not a verdict on it." : i.word === "not reportable" && (a += " The run does not meet every condition for a reportable result.");
	}
	return C.jsxs(iW, {
		tabTitle: `${t.skill}: ${n ? "new version" : "with/without"}`,
		crumbs: [
			"evals",
			t.skill,
			t.id
		],
		title: n ? `${t.skill}: candidate against the version in use` : `Does ${t.skill} help?`,
		actions: C.jsx(aV, {
			skill: t.skill,
			candidate: i.kind === "hurts" || n
		}),
		children: [
			C.jsxs("p", {
				className: "-mt-2 flex flex-wrap gap-4 text-sm",
				children: [C.jsxs(X, {
					to: { view: "evals" },
					className: "inline-flex items-center gap-1 text-muted-foreground hover:text-foreground",
					children: [C.jsx(be, {
						className: "size-3.5",
						"aria-hidden": !0
					}), "Evals"]
				}), C.jsx(X, {
					to: {
						view: "skill",
						name: t.skill
					},
					className: "text-muted-foreground hover:text-foreground",
					children: t.skill
				})]
			}),
			C.jsx(mV, { rec: t }),
			C.jsx(pV, {
				rec: t,
				sentence: a
			}),
			n && C.jsxs(sg, {
				title: "What the gate checked",
				id: "gate",
				children: [C.jsx(dV, {
					checks: Y.gateChecks(t),
					label: "The gate's checks"
				}), C.jsx(Z, {
					className: "mt-3",
					children: "Improvers only propose a new SKILL.md; the new-version test is the only thing that accepts one. The page shows the decision; it never changes a file."
				})]
			}),
			C.jsxs("div", {
				className: "grid gap-6 xl:grid-cols-2",
				children: [C.jsx(hV, { rec: t }), C.jsx(yV, {
					comparison: r,
					title: n ? "Prompts, candidate against the version in use" : "Prompts, against no skill"
				})]
			}),
			C.jsx(gV, { rec: t }),
			C.jsx(_V, {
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
function xV({ id: e, label: t, hint: n, children: r }) {
	return C.jsxs("div", {
		className: "grid gap-1.5",
		children: [
			C.jsx("label", {
				htmlFor: e,
				className: "text-sm font-medium",
				children: t
			}),
			r,
			n && C.jsx("p", {
				className: "text-xs text-muted-foreground",
				children: n
			})
		]
	});
}
var SV = "h-10 rounded-xl bg-background font-mono text-sm";
function CV(e) {
	let [t, n] = v.useState(e);
	return v.useEffect(() => {
		if (n(e), !e) return;
		let t = !0, r = 0, i = () => L(e.id).then((e) => {
			t && (n(e), te(e) ? J("evaluation.job.end", {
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
function wV() {
	let e = xh(), t = e.route, n = e.idx.catalog.skills.map((e) => e.name), [r, i] = v.useState({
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
	v.useEffect(() => i((e) => ({
		...e,
		skill: t.skill || e.skill,
		candidate: !!t.candidate
	})), [t.skill, t.candidate]);
	let a = (e, t) => i((n) => ({
		...n,
		[e]: t
	})), o = v.useMemo(() => Y.evalCommand(r, (e.bundle.commands || {}).evaluate), [r, e.bundle]), s = Y.setupWarnings(r, n), [c, l] = v.useState(null), [u, d] = v.useState(""), f = CV(c), p = e.bundle.signin === !0 && !r.candidate, m = async () => {
		d("");
		let e = Number.parseInt(r.k, 10), t = Y.judgeOf(r);
		J("evaluation.start", {
			skill: r.skill || null,
			k: e,
			placebo: !r.noPlacebo
		});
		try {
			l(await I({
				spec: r.spec,
				skill: r.skill || void 0,
				k: Number.isFinite(e) ? e : void 0,
				judge_model: t && t !== Y.JUDGE_PLACEHOLDER ? t : void 0,
				arms: r.noPlacebo ? ["with", "without"] : [
					"with",
					"without",
					"placebo"
				]
			}));
		} catch (e) {
			let t = e;
			d(t.message), t.job && l(t.job), J("evaluation.start.refused", { status: t.status ?? null });
		}
	}, h = (e, t, n, i) => C.jsxs("label", {
		className: G("flex cursor-pointer gap-3 rounded-2xl p-4 ring-1 ring-border transition-colors hover:bg-muted/50", r.candidate === e && "bg-primary/5 ring-2 ring-primary"),
		children: [C.jsx("input", {
			type: "radio",
			id: i,
			name: "question",
			className: "mt-1 accent-primary",
			checked: r.candidate === e,
			onChange: () => {
				J("evaluation.question", { candidate: e }), a("candidate", e);
			}
		}), C.jsxs("span", { children: [C.jsx("span", {
			className: "block font-semibold",
			children: t
		}), C.jsx("span", {
			className: "block text-sm text-muted-foreground",
			children: n
		})] })]
	});
	return C.jsxs(iW, {
		title: "New evaluation",
		crumbs: ["evals", "new"],
		lede: "Pick the question and the few settings; the command beside it runs the test. A with/without test can also start here, on this machine.",
		children: [t.skill && C.jsx("p", {
			className: "-mt-2",
			children: C.jsxs(X, {
				to: {
					view: "skill",
					name: t.skill
				},
				className: "inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
				children: [C.jsx(be, {
					className: "size-3.5",
					"aria-hidden": !0
				}), t.skill]
			})
		}), C.jsxs("div", {
			className: "grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]",
			children: [C.jsx(sg, {
				title: "Setup",
				id: "setup",
				children: C.jsxs("form", {
					className: "grid gap-5",
					onSubmit: (e) => e.preventDefault(),
					children: [
						C.jsxs("fieldset", {
							className: "grid gap-3 sm:grid-cols-2",
							"data-question": "",
							children: [
								C.jsx("legend", {
									className: "sr-only",
									children: "Question"
								}),
								h(!1, "Does it help?", "With the skill, without it and with a placebo, judged blind.", "s-q-help"),
								h(!0, "Is the new version no worse?", "A candidate SKILL.md against the version in use.", "s-q-candidate")
							]
						}),
						C.jsx(xV, {
							id: "s-spec",
							label: "Spec",
							hint: "the caliper spec file (YAML) whose tasks to run",
							children: C.jsx(d2, {
								id: "s-spec",
								className: SV,
								value: r.spec,
								autoComplete: "off",
								spellCheck: !1,
								onChange: (e) => a("spec", e.target.value.trim())
							})
						}),
						C.jsxs(xV, {
							id: "s-skill",
							label: "Skill",
							hint: `${Y.countOf(n.length, "skill")} in the catalog; only needed when the spec declares more than one`,
							children: [C.jsx(d2, {
								id: "s-skill",
								className: SV,
								list: "s-skill-names",
								value: r.skill,
								autoComplete: "off",
								spellCheck: !1,
								placeholder: "Type to search the catalog",
								onChange: (e) => a("skill", e.target.value.trim())
							}), C.jsx("datalist", {
								id: "s-skill-names",
								children: n.map((e) => C.jsx("option", { value: e }, e))
							})]
						}),
						C.jsxs("div", {
							className: "grid gap-5 sm:grid-cols-2",
							children: [C.jsx(xV, {
								id: "s-k",
								label: "Repeats k",
								hint: "3 or more for a reportable result",
								children: C.jsx(d2, {
									id: "s-k",
									className: SV,
									inputMode: "numeric",
									value: r.k,
									onChange: (e) => a("k", e.target.value.trim())
								})
							}), C.jsx(xV, {
								id: "s-judge-pick",
								label: "Judge model",
								hint: "best a model other than the agent's; the calibrated one is the evaluator's default",
								children: C.jsx("select", {
									id: "s-judge-pick",
									value: r.judgePick,
									onChange: (e) => {
										J("evaluation.judge", { pick: e.target.value }), a("judgePick", e.target.value);
									},
									className: "h-10 w-full rounded-xl border bg-background px-3 text-sm",
									children: Y.JUDGE_CHOICES.map(([e, t]) => C.jsx("option", {
										value: e,
										children: t
									}, e))
								})
							})]
						}),
						r.judgePick === "other" && C.jsx(xV, {
							id: "s-judge",
							label: "Judge model id",
							children: C.jsx(d2, {
								id: "s-judge",
								className: SV,
								value: r.judge,
								placeholder: "passed to claude --model",
								autoComplete: "off",
								spellCheck: !1,
								onChange: (e) => a("judge", e.target.value.trim())
							})
						}),
						C.jsx(xV, {
							id: "s-container",
							label: "Container image",
							hint: "keeps your home folder out of the agent's reach",
							children: C.jsx(d2, {
								id: "s-container",
								className: SV,
								value: r.container,
								autoComplete: "off",
								spellCheck: !1,
								onChange: (e) => a("container", e.target.value.trim())
							})
						}),
						r.candidate ? C.jsxs("div", {
							className: "grid gap-5 sm:grid-cols-2",
							children: [C.jsx(xV, {
								id: "s-candidate",
								label: "Candidate SKILL.md",
								hint: "the new version, beside its own folder",
								children: C.jsx(d2, {
									id: "s-candidate",
									className: SV,
									value: r.candidateMd,
									onChange: (e) => a("candidateMd", e.target.value.trim())
								})
							}), C.jsx(xV, {
								id: "s-heldout",
								label: "Held-out spec",
								hint: "needed after 3 tries on one spec",
								children: C.jsx(d2, {
									id: "s-heldout",
									className: SV,
									value: r.heldOut,
									onChange: (e) => a("heldOut", e.target.value.trim())
								})
							})]
						}) : C.jsxs("fieldset", {
							className: "grid gap-2",
							"data-arms": "",
							children: [
								C.jsx("legend", {
									className: "mb-1 text-sm font-medium",
									children: "Arms"
								}),
								C.jsxs("label", {
									className: "flex items-center gap-2 text-sm",
									children: [
										C.jsx("input", {
											id: "s-arm-with",
											type: "checkbox",
											checked: !0,
											disabled: !0,
											className: "accent-primary"
										}),
										" With the skill ",
										C.jsx("span", {
											className: "text-xs text-muted-foreground",
											children: "always run"
										})
									]
								}),
								C.jsxs("label", {
									className: "flex items-center gap-2 text-sm",
									children: [
										C.jsx("input", {
											id: "s-arm-without",
											type: "checkbox",
											checked: !0,
											disabled: !0,
											className: "accent-primary"
										}),
										" Without it ",
										C.jsx("span", {
											className: "text-xs text-muted-foreground",
											children: "always run"
										})
									]
								}),
								C.jsxs("label", {
									className: "flex items-start gap-2 text-sm",
									children: [C.jsx("input", {
										id: "s-arm-placebo",
										type: "checkbox",
										className: "mt-0.5 accent-primary",
										checked: !r.noPlacebo,
										onChange: (e) => {
											J("evaluation.placebo", { on: e.target.checked }), a("noPlacebo", !e.target.checked);
										}
									}), C.jsxs("span", { children: ["With a placebo ", C.jsx("span", {
										className: "block text-xs text-muted-foreground",
										children: "a skill of the same name that says nothing; shows whether any skill at all changes the answers"
									})] })]
								})
							]
						})
					]
				})
			}), C.jsxs("div", {
				className: "min-w-0 space-y-6",
				children: [
					C.jsxs(sg, {
						title: "Run it",
						id: "cmd",
						eyebrow: "in your terminal, or here",
						children: [
							C.jsx(og, {
								text: o,
								label: "The command",
								name: "evaluate"
							}),
							s.length > 0 && C.jsx("ul", {
								className: "mt-4 space-y-1.5",
								"data-warnings": "",
								children: s.map((e) => C.jsxs("li", {
									className: "flex gap-2 text-sm text-caution",
									children: [C.jsx(ti, {
										className: "mt-0.5 size-4 shrink-0",
										"aria-hidden": !0
									}), e]
								}, e))
							}),
							p && C.jsxs("div", {
								className: "mt-5 flex flex-wrap items-center gap-3 border-t pt-4",
								children: [C.jsxs("button", {
									type: "button",
									onClick: m,
									disabled: !r.spec || !(!f || te(f)),
									className: "wb-glow inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:shadow-none",
									children: [C.jsx(cr, {
										className: "size-4",
										"aria-hidden": !0
									}), " Run the with/without test here"]
								}), C.jsx("span", {
									className: "text-xs text-muted-foreground",
									children: "on this machine, with the settings above"
								})]
							}),
							u && C.jsx("p", {
								role: "alert",
								className: "mt-3 rounded-xl bg-hurts-bg p-3 text-sm text-hurts",
								children: u
							}),
							f && C.jsxs("div", {
								className: "mt-4 space-y-2 rounded-xl bg-muted/50 p-4",
								"data-job": f.state,
								"aria-live": "polite",
								children: [
									C.jsxs("div", {
										className: "flex items-center gap-3",
										children: [C.jsx(vs, { state: f.state === "done" ? "done" : f.state === "failed" ? "failed" : f.state === "queued" ? "queued" : "running" }), C.jsxs("span", {
											className: "font-mono text-xs text-muted-foreground",
											children: ["job ", f.id]
										})]
									}),
									f.state === "running" && C.jsx("div", {
										className: "h-1.5 overflow-hidden rounded-full bg-muted",
										children: C.jsx("div", { className: "wb-shimmer h-full w-full" })
									}),
									f.summary && C.jsx("p", {
										className: "text-sm",
										children: f.summary
									}),
									(f.log_tail || []).length > 0 && C.jsx("pre", {
										tabIndex: 0,
										"aria-label": "The run log",
										className: "sh-pre max-h-48",
										children: (f.log_tail || []).join("\n")
									}),
									te(f) && f.state === "done" && C.jsx("button", {
										type: "button",
										className: "text-sm font-medium text-primary hover:underline",
										onClick: () => {
											J("page.reload", { after: "evaluation" }), window.location.reload();
										},
										children: "Read the new result"
									})
								]
							})
						]
					}),
					C.jsx(sg, {
						title: "What the run checks before it reports",
						id: "checks",
						children: C.jsxs("ul", {
							className: "list-disc space-y-1.5 pl-5 text-sm",
							children: [
								C.jsx("li", { children: "Refused if any arm loads your own customizations." }),
								C.jsx("li", { children: "Not loaded: if the agent never loads the skill, there is no verdict." }),
								C.jsx("li", { children: "Not reportable, with every reason: under 20 prompts, k under 3, over 10% infrastructure errors, an arm that read the spec." }),
								C.jsx("li", { children: "A judge that prefers any canary answer makes the result not reportable." }),
								C.jsx("li", { children: "Timeouts and empty answers lose their pair." })
							]
						})
					}),
					!p && e.bundle.signin !== !0 && C.jsx(Z, { children: "Start a test from the page only where skill-hall ui serves it; a published copy shows the command." })
				]
			})]
		})]
	});
}
// src/components/workbench/heatmap.tsx
var TV = [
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
], EV = (e, t) => {
	if (e == null) return -1;
	let n = 0;
	return t.forEach((t, r) => {
		e >= t.from && (n = r);
	}), n;
}, eH = (e, t) => e <= 0 ? "var(--muted)" : `color-mix(in oklab, var(--chart-1) ${Math.round(25 + 75 * (e - 1) / Math.max(1, t - 2))}%, var(--card))`;
function tH({ rows: e, columns: t, value: n, bins: r = TV, unit: i = "", title: a, summary: o, className: s, loading: c, error: l, onRetry: u, empty: d }) {
	let [f, p] = v.useState(!1), m = typeof a == "string" ? a : "Heatmap", h = l ? C.jsx(gu, {
		name: "heatmap",
		title: "This heatmap didn’t load",
		body: l,
		onRetry: u
	}) : c ? C.jsx(mu, {
		rows: 4,
		label: `Loading ${m}`
	}) : !e.length || !t.length ? d ?? C.jsx(hs, {
		title: "No data yet",
		body: "Cells fill in as activity is recorded."
	}) : C.jsxs("div", {
		className: "space-y-3",
		children: [C.jsx("div", { children: C.jsxs("table", {
			className: "w-full table-fixed border-separate border-spacing-1 text-xs",
			children: [
				C.jsxs("caption", {
					className: "sr-only",
					children: [m, i ? `, ${i}` : ""]
				}),
				C.jsx("thead", { children: C.jsxs("tr", { children: [C.jsx("th", {
					scope: "col",
					className: "w-[30%] max-w-40",
					children: C.jsx("span", {
						className: "sr-only",
						children: "Row"
					})
				}), t.map((e) => C.jsx("th", {
					scope: "col",
					className: "wb-num truncate font-mono font-normal text-muted-foreground",
					children: e.label
				}, e.id))] }) }),
				C.jsx("tbody", { children: e.map((e) => C.jsxs("tr", { children: [C.jsx("th", {
					scope: "row",
					className: "truncate pr-2 text-left font-normal",
					children: e.label
				}), t.map((t) => {
					let a = n(e.id, t.id), o = EV(a, r), s = o >= Math.ceil(r.length * .6);
					return C.jsx("td", {
						className: G("h-6 rounded text-center font-mono tabular-nums", o < 0 && "border border-dashed"),
						style: o < 0 ? void 0 : { background: eH(o, r.length) },
						children: f ? C.jsx("span", {
							className: G("wb-num", s ? "font-semibold text-primary-foreground" : "text-foreground"),
							children: a ?? "–"
						}) : C.jsx("span", {
							className: "sr-only",
							children: a == null ? "no data" : `${a}${i ? ` ${i}` : ""}`
						})
					}, t.id);
				})] }, e.id)) })
			]
		}) }), C.jsx("ul", {
			className: "flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground",
			"aria-label": "Legend",
			children: r.map((e, t) => C.jsxs("li", {
				className: "flex items-center gap-1.5",
				children: [C.jsx("span", {
					className: "size-3 rounded-sm border border-foreground/10",
					style: { background: eH(t, r.length) },
					"aria-hidden": !0
				}), e.label]
			}, e.label))
		})]
	}), g = !c && !l && e.length > 0 && C.jsx(pu, {
		type: "button",
		variant: "ghost",
		size: "sm",
		className: "wb-press h-auto min-h-8 max-w-[50%] whitespace-normal rounded-full text-right text-muted-foreground",
		"aria-pressed": f,
		onClick: () => {
			J("heatmap.numbers", {
				chart: m,
				on: !f
			}), p(!f);
		},
		children: f ? "Hide the numbers" : "Show the numbers"
	});
	return C.jsxs("figure", {
		className: G("wb-enter wb-lift min-w-0 rounded-2xl bg-card p-4 md:p-5", s),
		children: [C.jsxs("figcaption", {
			className: "mb-4 flex items-start justify-between gap-3",
			children: [C.jsxs("span", {
				className: "min-w-0",
				children: [a && C.jsx("span", {
					className: "text-balance block font-display text-lg font-semibold tracking-tight",
					children: a
				}), o && C.jsx("span", {
					className: "mt-0.5 block text-sm text-muted-foreground",
					children: o
				})]
			}), g]
		}), h]
	});
}
// src/components/workbench/range.tsx
var nH = [
	{
		id: "7d",
		label: "7 days",
		short: "7d"
	},
	{
		id: "30d",
		label: "30 days",
		short: "30d"
	},
	{
		id: "90d",
		label: "90 days",
		short: "90d"
	}
];
function rH({ value: e, onChange: t, options: n = nH, label: r = "Period", name: i = "range", className: a }) {
	return C.jsx("div", {
		role: "group",
		"aria-label": r,
		className: G("inline-flex max-w-full flex-wrap gap-0.5 rounded-lg bg-muted p-0.5 text-sm", a),
		children: n.map((n) => {
			let r = n.id === e;
			return C.jsx("button", {
				type: "button",
				"aria-pressed": r,
				onClick: () => {
					r || (J("range.change", {
						name: i,
						range: n.id
					}), t(n.id));
				},
				className: G("wb-press min-h-7 rounded-md px-2.5 font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", r ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"),
				children: n.short ? C.jsxs(C.Fragment, { children: [C.jsx("span", {
					className: "sm:hidden",
					"aria-hidden": !0,
					children: n.short
				}), C.jsx("span", {
					className: "max-sm:sr-only",
					children: n.label
				})] }) : n.label
			}, n.id);
		})
	});
}
// src/components/workbench/tracker.tsx
var iH = {
	ok: "up",
	degraded: "degraded",
	down: "down",
	none: "no data"
}, aH = {
	ok: "var(--chart-1)",
	degraded: "repeating-linear-gradient(135deg, var(--destructive) 0 2px, color-mix(in oklab, var(--destructive) 35%, var(--card)) 2px 4px)",
	down: "var(--destructive)",
	none: "var(--muted)"
}, oH = [
	"ok",
	"degraded",
	"down",
	"none"
];
function sH({ beats: e, title: t, span: n, words: r = iH, className: i, loading: a, error: o, onRetry: s, empty: c }) {
	let l = typeof t == "string" ? t : "Status", u = Object.fromEntries(oH.map((t) => [t, e.filter((e) => e.state === t).length])), d = function(e) {
		let t = e.filter((e) => e.state !== "none");
		return t.length ? t.filter((e) => e.state === "ok").length / t.length : null;
	}(e), f = oH.filter((e) => u[e]).map((e) => `${u[e]} ${r[e]}`).join(", "), p = d == null ? null : `${(Math.floor(d * 1e3) / 10).toFixed(d === 1 ? 0 : 1)}%`, m = o ? C.jsx(gu, {
		name: "tracker",
		title: "This history didn’t load",
		body: o,
		onRetry: s
	}) : a ? C.jsx(mu, {
		rows: 1,
		label: `Loading ${l}`
	}) : e.length ? C.jsxs("div", {
		className: "space-y-2.5",
		children: [C.jsx("div", {
			role: "img",
			"aria-label": `${l}, ${n ?? `${e.length} beats`}: ${f}${p ? `; ${p} ${r.ok}` : ""}.`,
			className: "flex h-8 w-full items-stretch gap-px sm:gap-0.5",
			children: e.map((e) => C.jsx("span", {
				title: e.label ? `${e.label}: ${r[e.state]}` : r[e.state],
				className: G("min-w-0 flex-1 rounded-[2px] ring-1 ring-inset ring-foreground/10", e.state === "down" && "-my-0.5"),
				style: { background: aH[e.state] }
			}, e.id))
		}), C.jsx("ul", {
			"aria-hidden": !0,
			className: "flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground",
			children: oH.filter((e) => u[e] || e !== "none").map((e) => C.jsxs("li", {
				className: "inline-flex items-center gap-1.5",
				children: [
					C.jsx("span", {
						className: "size-2.5 shrink-0 rounded-[2px] ring-1 ring-inset ring-foreground/10",
						style: { background: aH[e] }
					}),
					C.jsx("span", {
						className: "wb-num",
						children: u[e]
					}),
					" ",
					r[e]
				]
			}, e))
		})]
	}) : c ?? C.jsx(hs, {
		title: "No history yet",
		body: "Each day or run adds a block here."
	});
	return C.jsxs("section", {
		"aria-label": l,
		className: G("wb-lift min-w-0 rounded-2xl bg-card p-5", i),
		children: [(t || p) && C.jsxs("div", {
			className: "mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1",
			children: [t && C.jsx("h3", {
				className: "text-balance min-w-0 font-semibold tracking-tight",
				children: t
			}), p && !a && !o && C.jsxs("span", {
				className: "wb-num text-sm text-muted-foreground",
				children: [
					C.jsx("span", {
						className: "font-medium text-foreground",
						children: p
					}),
					" ",
					r.ok,
					n ? ` · ${n}` : ""
				]
			})]
		}), m]
	});
}
// src/views/trends.tsx
function cH({ current: e }) {
	return C.jsx(fg, {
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
function lH() {
	let e = xh(), t = e.bundle.measures, [n, r] = v.useState("all");
	if (!t) return C.jsxs(iW, {
		title: "Scorecard",
		crumbs: ["skill-hall", "scorecard"],
		children: [C.jsx(cH, { current: "scorecard" }), C.jsx(Z, { children: ug })]
	});
	let i = [...e.idx.skills.values()].map((e) => ({
		...Y.own(t.skills, e.name) || {},
		name: e.name
	})), a = !(t.sources && t.sources.usage_events === 0), o = Y.scorecardRows(i, "hurts").length, s = Y.scorecardRows(i, n).map((e, t) => ({
		id: e.name,
		name: e.name,
		rank: t,
		runs: e.runs || 0,
		cost: typeof e.cost_usd == "number" ? e.cost_usd : -1,
		version: fB(e.new_version),
		r: e
	}));
	return C.jsxs(iW, {
		title: "Scorecard",
		crumbs: ["skill-hall", "scorecard"],
		actions: C.jsx(lW, {}),
		lede: C.jsxs(C.Fragment, { children: [
			"Use and cost over the last ",
			t.days,
			" days and the latest test results for ",
			Y.countOf(i.length, "skill"),
			". A skill that makes answers worse comes first; a value nobody measured shows as -, never as zero. Made ",
			C.jsx(ig, { iso: t.generated_at }),
			"."
		] }),
		children: [
			C.jsx(cH, { current: "scorecard" }),
			C.jsx(dg, {
				name: "scorecard.filter",
				label: "Show",
				value: n,
				onChange: r,
				options: Y.SCORE_FILTERS.map(([e, t]) => [e, e === "hurts" ? C.jsxs(C.Fragment, { children: [
					t,
					" ",
					C.jsx("span", {
						className: G("font-mono text-[11px]", o && "text-hurts"),
						children: o
					})
				] }) : t])
			}),
			i.length === 0 ? C.jsx(Z, { children: C.jsxs("span", {
				"data-state": "no-skills",
				children: [
					"No skills in the catalog yet, so nothing to score. ",
					C.jsx(X, {
						to: { view: "sources" },
						children: "Add your skills folder"
					}),
					"."
				]
			}) }) : s.length === 0 ? C.jsx(Z, { children: C.jsx("span", {
				"data-state": "filtered-empty",
				children: n === "hurts" ? "No skill hurts in its latest with/without test." : "Every skill has a with/without test."
			}) }) : C.jsx(Sz, {
				name: "scorecard",
				rows: s,
				columns: [
					{
						key: "name",
						label: "Skill",
						sort: !0,
						render: (e) => C.jsx("span", {
							className: "block min-w-0 max-w-[16rem] whitespace-normal break-words",
							children: C.jsx(X, {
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
						render: (e) => C.jsxs("span", {
							className: "flex flex-wrap items-center gap-2",
							children: [C.jsx(Eh, {
								kind: e.r.help.kind,
								word: e.r.help.word
							}), e.r.with_without && C.jsx("span", {
								className: "hidden font-mono text-[11px] text-muted-foreground lg:inline",
								children: Y.helpNumbers(e.r.with_without)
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
						render: (e) => Y.moneyText(e.r.cost_usd)
					},
					{
						key: "version",
						label: "Latest new version",
						wide: !0,
						render: (e) => C.jsx("span", {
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
var uH = {
	hurts: "danger",
	untested: "muted"
}, dH = () => Y.TREND_KINDS.map(([e, t]) => ({
	key: e,
	label: t,
	tone: uH[e]
})), fH = Y.HEAT_STEPS.map(([e, t]) => ({
	from: e,
	label: t
}));
function pH({ head: e, rows: t }) {
	return C.jsxs("details", {
		className: "mt-3",
		children: [C.jsx("summary", {
			className: "cursor-pointer text-sm font-medium",
			children: "Show the numbers"
		}), C.jsx("div", {
			className: "mt-2 overflow-x-auto",
			role: "region",
			tabIndex: 0,
			"aria-label": "The numbers",
			children: C.jsxs("table", {
				className: "w-full font-mono text-xs",
				children: [C.jsx("thead", { children: C.jsx("tr", { children: e.map((e, t) => C.jsx("th", {
					scope: "col",
					className: G("border-b py-1.5 font-medium text-muted-foreground", t ? "text-right" : "text-left"),
					children: e
				}, t)) }) }), C.jsx("tbody", { children: t.map((e, t) => C.jsx("tr", { children: e.map((e, t) => t ? C.jsx("td", {
					className: "border-b py-1 text-right",
					children: e
				}, t) : C.jsx("th", {
					scope: "row",
					className: "border-b py-1 text-left font-normal",
					children: e
				}, t)) }, t)) })]
			})
		})]
	});
}
function mH({ t: e, names: t, n }) {
	let r = xh(), { rows: i, totals: a } = Y.runsByVerdict(e, r.bundle.measures, t, n), o = Y.runsBefore(e, t, n), s = a.helps + a.none + a.hurts + a.noverdict, c = a.total ? a.untested / a.total : 0, l = a.hurts ? `${Y.countOf(a.hurts, "run")} in ${Y.countOf(n, "week")} ${a.hurts === 1 ? "was" : "were"} of a skill that makes answers worse` : a.untested === 0 ? `Every skill run in ${Y.countOf(n, "week")} was of a tested skill` : `${Math.round(c * 10)} in 10 skill runs are of skills nobody has tested`, u = o ? Math.round((a.total - o) / o * 100) : null;
	return C.jsxs("section", {
		className: "space-y-4",
		"data-chart": "runs",
		children: [C.jsx(yF, { stats: [
			{
				label: `Runs, ${Y.countOf(n, "week")}`,
				value: a.total.toLocaleString("en-US"),
				delta: u ?? void 0,
				detail: u === null ? "nothing to compare with" : `${u >= 0 ? "+" : ""}${u}% against the ${Y.countOf(n, "week")} before`,
				trend: i.map((e) => e.total)
			},
			{
				label: "Runs of tested skills",
				value: Y.pctText(a.total ? s / a.total : null),
				detail: `${Y.countOf(s, "run")} of ${a.total}`
			},
			{
				label: "Runs of a skill that hurts",
				value: C.jsx("span", {
					className: G(a.hurts && "text-hurts"),
					children: a.hurts
				}),
				detail: a.hurts ? "see the win rates below" : "none"
			}
		] }), C.jsxs("div", {
			id: "t-runs",
			className: "min-w-0",
			children: [C.jsx(pF, {
				kind: "stacked",
				x: "week",
				xLabel: "Week",
				series: dH(),
				title: l,
				summary: `Runs per week, by what we know about the skill: ${a.helps} help, ${a.none} no detectable effect, ${a.hurts} hurt, ${a.noverdict} no verdict, ${a.untested} not tested.`,
				className: G(a.hurts && "ring-1 ring-hurts/40"),
				data: i.map((t) => ({
					week: Y.weekLabel(t.week, e.partial),
					...Object.fromEntries(Y.TREND_KINDS.map(([e]) => [e, t[e] || 0]))
				}))
			}), C.jsxs(Z, {
				className: "mt-3",
				children: [
					"Each skill is counted under its latest with/without verdict, for every week. ",
					Y.weekLabel(e.partial, e.partial),
					": this week is still under way."
				]
			})]
		})]
	});
}
function hH({ names: e }) {
	let t = xh().bundle.measures, n = [...e].map((e) => ({
		name: e,
		ww: (Y.own(t.skills, e) || {}).with_without
	})).filter((e) => e.ww).map((e) => ({
		...e,
		help: Y.helpState(e.ww)
	})).sort((e, t) => Number(t.help.kind === "hurts") - Number(e.help.kind === "hurts") || (typeof t.ww.win_rate == "number" ? t.ww.win_rate : -1) - (typeof e.ww.win_rate == "number" ? e.ww.win_rate : -1) || e.name.localeCompare(t.name));
	if (n.length === 0) return C.jsx(sg, {
		eyebrow: "Latest with/without result",
		title: "No skill has been evaluated yet",
		id: "t-win",
		children: C.jsxs(Z, { children: ["A with/without test runs prompts with the skill, without it and with a placebo, judged blind. ", C.jsx(X, {
			to: { view: "setup" },
			children: "Set up an evaluation"
		})] })
	});
	let r = n.filter((e) => e.help.kind === "helps").length, i = n.filter((e) => e.help.kind === "hurts").length, a = (e, t, n) => e === 1 ? `one ${t}` : `${e === 0 ? "none" : e} ${n}`, o = r || i ? `${a(r, "skill clearly helps", "skills clearly help")}; ${a(i, "clearly hurts", "clearly hurt")}` : "No evaluated skill has a clear effect yet";
	return C.jsx(sg, {
		eyebrow: "Latest with/without result: blind win rate and its 95% interval",
		title: o[0].toUpperCase() + o.slice(1),
		id: "t-win",
		children: C.jsx("div", {
			"data-chart": "win-rate",
			children: C.jsx(Cu, {
				note: "Each track runs from 0 to 100%: the bar is the 95% interval, the dot the win rate, the dashed line 50%.",
				rows: n.map((e) => {
					let t = Array.isArray(e.ww.interval) && e.ww.interval.length === 2 ? e.ww.interval : null;
					return {
						id: e.name,
						label: C.jsx(X, {
							to: {
								view: "skill",
								name: e.name,
								tab: "evals"
							},
							className: "font-medium hover:underline",
							children: e.name
						}),
						value: typeof e.ww.win_rate == "number" ? e.ww.win_rate : null,
						low: t ? t[0] : null,
						high: t ? t[1] : null,
						verdict: Th(e.help.kind),
						tone: wh(Y.verdictKind(e.ww.verdict)),
						badge: C.jsx(Eh, {
							kind: e.help.kind,
							word: e.help.word
						})
					};
				})
			})
		})
	});
}
function gH({ t: e, rows: t, n }) {
	let r = t.filter((e) => e.total > 0).slice(0, 12), i = e.weeks.slice(-n), a = new Map(r.map((e) => [e.name, e.runs]));
	return C.jsx("div", {
		id: "t-heat",
		"data-chart": "heat",
		className: "min-w-0",
		children: C.jsx(tH, {
			title: "Who keeps coming back",
			summary: `Runs per week for the ${Y.countOf(r.length, "skill")} used most.`,
			unit: "runs",
			bins: fH,
			rows: r.map((e) => ({
				id: e.name,
				label: e.name
			})),
			columns: i.map((e, t) => ({
				id: String(t),
				label: n > 12 && t % 2 ? "" : Y.weekLabel(e.week, "").replace("W", "")
			})),
			value: (e, t) => (a.get(e) || [])[Number(t)] ?? 0,
			empty: C.jsxs(Z, { children: [
				"No catalogued skill ran in the last ",
				Y.countOf(n, "week"),
				"."
			] })
		})
	});
}
function _H({ rows: e }) {
	let t = xh(), { rising: n, fading: r } = Y.risingFading(e), i = (e) => e.before === 0 ? `new: ${Y.countOf(e.recent, "run")}` : e.recent === 0 ? `stopped: ${e.before} → 0` : `${Y.changePct(e) > 0 ? "+" : ""}${Y.changePct(e)}% (${e.before} → ${e.recent})`, a = (e, n) => C.jsx("ul", {
		className: "divide-y",
		children: e.map((e) => {
			let r = Y.own(t.bundle.measures.skills, e.name), a = Y.helpState(r ? r.with_without : null);
			return C.jsxs("li", {
				className: "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 sm:grid-cols-[minmax(0,1fr)_7rem_8rem_auto]",
				children: [
					C.jsx(X, {
						to: {
							view: "skill",
							name: e.name
						},
						className: "truncate font-medium hover:underline",
						children: e.name
					}),
					C.jsx(_F, {
						data: e.runs.slice(-8),
						className: "hidden h-6 w-full sm:block"
					}),
					C.jsx("span", {
						className: G("hidden font-mono text-xs sm:block", n ? "text-helps" : "text-muted-foreground"),
						children: i(e)
					}),
					C.jsx(Eh, {
						kind: a.kind,
						word: a.word
					})
				]
			}, e.name);
		})
	});
	return C.jsx(sg, {
		eyebrow: "Runs in the last 4 weeks against the 4 before",
		title: "Rising and fading",
		id: "t-rise",
		children: n.length === 0 && r.length === 0 ? C.jsx(Z, { children: "No skill's use changed between the two spans, or there is too little to compare." }) : C.jsxs("div", {
			className: "space-y-4",
			"data-chart": "rising",
			children: [n.length > 0 && C.jsxs("div", { children: [C.jsx("h3", {
				className: "sh-mono-label mb-1",
				children: "Rising"
			}), a(n, !0)] }), r.length > 0 && C.jsxs("div", { children: [C.jsx("h3", {
				className: "sh-mono-label mb-1",
				children: "Fading"
			}), a(r, !1)] })]
		})
	});
}
var vH = {
	ok: "no failed tool call",
	degraded: "some runs failed a tool call",
	down: "half or more failed a tool call",
	none: "no run ended"
};
function yH({ t: e, names: t, n, picked: r }) {
	let i = e.ends, a = i.ended.slice(-n).reduce((e, t) => e + t, 0);
	if (!a) return C.jsxs(sg, {
		eyebrow: "How runs ended",
		title: "No run has an end recorded yet",
		id: "t-ends",
		children: [C.jsx("p", {
			className: "mb-3 text-sm",
			children: "Run time and failed tool calls come from the end hooks. Print the hooks block again and add the Stop, StopFailure, Interrupt, PostToolUseFailure and SessionEnd entries:"
		}), C.jsx(og, {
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
	return C.jsxs(sg, {
		eyebrow: `How runs ended: wall time and failed tool calls${r ? ". This card counts every model." : ""}`,
		id: "t-ends",
		title: l ? `${Y.countOf(s, "run")} of ${a} hit a failed tool call; ${l.name} the most often` : `No run hit a failed tool call in ${Y.countOf(n, "week")}`,
		children: [
			C.jsxs("div", {
				className: "grid gap-6 lg:grid-cols-2",
				"data-chart": "ends",
				children: [C.jsxs("div", {
					className: "min-w-0",
					children: [
						C.jsx("h3", {
							className: "sh-mono-label mb-2",
							children: "Median run time per week"
						}),
						C.jsx(pF, {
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
								week: Y.weekLabel(e.week, ""),
								median: e.median
							}))
						}),
						C.jsxs(Z, {
							className: "mt-2 text-xs",
							children: [
								"Tallest: ",
								Y.durationText(Math.max(...o.map((e) => e.median || 0)) || null),
								"."
							]
						})
					]
				}), C.jsxs("div", {
					className: "min-w-0",
					children: [C.jsx("h3", {
						className: "sh-mono-label mb-2",
						children: "Each week: did a run hit a failed tool call?"
					}), C.jsx(sH, {
						title: "Weeks without a failed tool call",
						span: Y.countOf(n, "week"),
						words: vH,
						className: "!shadow-none bg-transparent p-0",
						beats: o.map((e) => ({
							id: e.week,
							label: `${Y.weekLabel(e.week, "")}: ${e.ended} ended, ${e.failed} with a failed tool call`,
							state: e.ended ? e.failed ? e.failed * 2 >= e.ended ? "down" : "degraded" : "ok" : "none"
						}))
					})]
				})]
			}),
			c.length > 0 && C.jsx("ul", {
				className: "mt-5 divide-y",
				children: c.slice(0, 6).map((e) => C.jsxs("li", {
					className: "grid grid-cols-2 gap-2 py-2 text-sm sm:grid-cols-[minmax(0,1fr)_repeat(4,6.5rem)]",
					children: [
						C.jsx(X, {
							to: {
								view: "skill",
								name: e.name
							},
							className: "col-span-2 truncate font-medium hover:underline sm:col-span-1",
							children: e.name
						}),
						C.jsxs("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: [e.ended, " ended"]
						}),
						C.jsxs("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: ["median ", Y.durationText(e.median_ms)]
						}),
						C.jsxs("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: ["p90 ", Y.durationText(e.p90_ms)]
						}),
						C.jsxs("span", {
							className: G("font-mono text-xs", e.runs_with_tool_failures ? "text-hurts" : "text-muted-foreground"),
							children: [e.runs_with_tool_failures, " failed"]
						})
					]
				}, e.name))
			}),
			C.jsx(Z, {
				className: "mt-3",
				children: "Wall time counts people's waits too. A failed tool call is counted by tool name only; never its arguments or error text."
			}),
			C.jsx(pH, {
				head: [
					"Week",
					"Ended",
					"Median time",
					"With a failed tool",
					"Interrupted",
					"API error"
				],
				rows: o.map((t) => [
					Y.weekLabel(t.week, e.partial),
					String(t.ended),
					Y.durationText(t.median || null),
					String(t.failed),
					String(t.interrupted),
					String(t.apiError)
				])
			})
		]
	});
}
function bH() {
	let e = xh(), t = e.bundle.measures;
	if (!t || !t.trends) return C.jsxs(iW, {
		title: "Trends",
		crumbs: ["skill-hall", "trends"],
		children: [C.jsx(cH, { current: "trends" }), C.jsx(Z, { children: ug })]
	});
	let n = t.trends, r = Math.min(e.route.weeks || Y.TREND_DEFAULT, n.weeks.length), i = e.route.model && Y.trendsForModel(n, e.route.model) ? e.route.model : null, a = i ? Y.trendsForModel(n, i) : n, o = Y.trendNames(e.idx, e.tool), s = Y.skillTrendRows(a, o, r), c = (n.models || {}).by_model || {}, l = Y.modelGaps(n), u = Object.values(a.runs || {}).some((e) => e.some((e) => e > 0)), d = l.known === 0 ? "No run has a model yet: only Claude Code reports the model, in the cost events skill-hall usage collect receives." : l.unknown > 0 ? `${Y.countOf(l.unknown, "run")} of ${l.known + l.unknown} have no model and count only under All models: ${l.tools.map(([t, n]) => `${t === "claude-code" ? "Claude Code without skill-hall usage collect" : Y.toolName(e.idx, t)} ${n}`).join(", ")}. Only Claude Code reports the model, in the cost events skill-hall usage collect receives.` : "Every run has a model, taken from the API request in its session nearest its start.";
	return C.jsxs(iW, {
		title: "Trends",
		crumbs: ["skill-hall", "trends"],
		actions: C.jsx(lW, {}),
		lede: C.jsxs(C.Fragment, { children: [
			"Usage from the agent tool's hook, run time and failures from its end hooks, verdicts from with/without tests. Made ",
			C.jsx(ig, { iso: t.generated_at }),
			"."
		] }),
		children: [
			C.jsxs("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [C.jsx(cH, { current: "trends" }), C.jsx(rH, {
					label: "Time range",
					name: "trends.weeks",
					value: String(r),
					onChange: (t) => e.go({
						view: "trends",
						weeks: Number(t),
						model: e.route.model
					}),
					options: Y.TREND_RANGES.map(([e, t]) => ({
						id: String(e),
						label: t,
						short: `${e}w`
					}))
				})]
			}),
			C.jsxs("div", {
				className: "space-y-1.5",
				"data-models": String(Object.keys(c).length),
				children: [
					C.jsx(fg, {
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
					C.jsx(Z, {
						className: "text-xs",
						children: C.jsx("span", {
							"data-note": "model",
							children: d
						})
					}),
					e.route.model && !i && C.jsx(Z, {
						className: "text-xs",
						children: C.jsxs("span", {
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
			u ? C.jsxs(C.Fragment, { children: [
				C.jsx(mH, {
					t: a,
					names: o,
					n: r
				}),
				C.jsx(hH, { names: o }),
				C.jsx(_H, { rows: s }),
				C.jsx(gH, {
					t: a,
					rows: s,
					n: r
				}),
				C.jsx(yH, {
					t: n,
					names: o,
					n: r,
					picked: i
				})
			] }) : C.jsxs(C.Fragment, { children: [C.jsx(sg, {
				title: "No skill runs recorded yet",
				id: "no-runs",
				children: C.jsxs("div", {
					"data-state": "no-runs",
					className: "space-y-3 text-sm",
					children: [
						C.jsxs("p", { children: [
							"Trends draws only what skill-hall records on this machine. No run has been recorded in the last ",
							Y.countOf(n.weeks.length, "week"),
							"."
						] }),
						C.jsx("p", { children: "Print the hooks block, add it to Claude Code's settings, then use a skill:" }),
						C.jsx(og, {
							text: "skill-hall usage install claude-code",
							label: "The command that prints the hooks",
							name: "install-hooks"
						})
					]
				})
			}), C.jsx(hH, { names: o })] })
		]
	});
}
// node_modules/@base-ui/react/alert-dialog/root/AlertDialogRoot.mjs
function xH(e) {
	return t7("alert-dialog", e);
}
// src/components/ui/alert-dialog.tsx
function SH({ ...e }) {
	return C.jsx(xH, {
		"data-slot": "alert-dialog",
		...e
	});
}
function CH({ ...e }) {
	return C.jsx(d5, {
		"data-slot": "alert-dialog-portal",
		...e
	});
}
function wH({ className: e, ...t }) {
	return C.jsx(m2, {
		"data-slot": "alert-dialog-overlay",
		className: G("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 isolate z-50", e),
		...t
	});
}
function TH({ className: e, size: t = "default", ...n }) {
	return C.jsxs(CH, { children: [C.jsx(wH, {}), C.jsx(c5, {
		"data-slot": "alert-dialog-content",
		"data-size": t,
		className: G("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 bg-popover text-popover-foreground ring-foreground/10 gap-4 rounded-xl p-4 ring-1 duration-100 data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-sm group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 outline-none", e),
		...n
	})] });
}
function EH({ className: e, ...t }) {
	return C.jsx("div", {
		"data-slot": "alert-dialog-header",
		className: G("grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-4 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]", e),
		...t
	});
}
function eU({ className: e, ...t }) {
	return C.jsx("div", {
		"data-slot": "alert-dialog-footer",
		className: G("bg-muted/50 -mx-4 -mb-4 rounded-b-xl border-t p-4 flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end", e),
		...t
	});
}
function tU({ className: e, ...t }) {
	return C.jsx(r7, {
		"data-slot": "alert-dialog-title",
		className: G("text-base font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2 ", e),
		...t
	});
}
function nU({ className: e, ...t }) {
	return C.jsx(g2, {
		"data-slot": "alert-dialog-description",
		className: G("text-muted-foreground *:[a]:hover:text-foreground text-sm text-balance md:text-pretty *:[a]:underline *:[a]:underline-offset-3", e),
		...t
	});
}
// src/components/workbench/confirm.tsx
function rU() {
	let [e, t] = v.useState(null), n = v.useRef(() => void 0), r = v.useCallback((e) => new Promise((r) => {
		n.current = r, t(e);
	}), []), i = (r) => {
		e && J(`confirm.${e.name}`, { yes: r }), t(null), n.current(r);
	};
	return [C.jsx(SH, {
		open: e !== null,
		onOpenChange: (t) => {
			!t && e && i(!1);
		},
		children: C.jsxs(TH, { children: [C.jsxs(EH, { children: [C.jsx(tU, { children: e?.title }), e?.body && C.jsx(nU, { children: e.body })] }), C.jsxs(eU, { children: [C.jsx(pu, {
			variant: "outline",
			onClick: () => i(!1),
			children: e?.no ?? "Cancel"
		}), C.jsx(pu, {
			variant: e?.danger ? "destructive" : "default",
			onClick: () => i(!0),
			children: e?.yes ?? "Continue"
		})] })] })
	}), r];
}
// src/views/improve.tsx
var iU = {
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
function aU(e) {
	return e.startsWith("~/") ? `~/${Y.shellWord(e.slice(2))}` : Y.shellWord(e);
}
function oU(e) {
	let t = [
		"skill-hall",
		"improve",
		"propose",
		"SKILL_DIR",
		"--proposer",
		e.name
	];
	return e.name === "file" && t.push("--candidate", "PATH"), e.name === "command" && t.push("--command", "'PROGRAM ARGS'"), t.map((e, t) => t < 3 || e.startsWith("'") || e === e.toUpperCase() ? e : Y.shellWord(e)).join(" ");
}
async function sU(e) {
	for (let t = 0; e && Number.isInteger(e.id) && t < 240; t += 1) {
		let t = await L(e.id).catch(() => null);
		if (!t || te(t)) break;
		await new Promise((e) => {
			setTimeout(() => e(null), 500);
		});
	}
}
function cU({ imp: e, p: t }) {
	let n = xh(), [r, i, a] = iU[t.status] || iU["not-evaluated"], o = `${e.state || "~/.local/state/skill-hall"}/improve/${t.id}/candidate/${t.skill}/SKILL.md`, s = aU(o.replace(/\/SKILL\.md$/, "")), c = t.targets || [], [l, u] = rU(), [d, f] = v.useState(""), [p, m] = v.useState(!1), h = Array.isArray((n.bundle.commands || {}).evaluate) && n.bundle.commands.evaluate.length ? n.bundle.commands.evaluate : ["skill-hall", "COMMAND"], g = async () => {
		if (await u({
			name: "improve.apply",
			title: `Apply this candidate to ${t.skill}?`,
			danger: !0,
			yes: "Apply",
			body: `Copies the candidate over ${c[0]}. The version there now is replaced.`
		})) {
			m(!0), f("Working...");
			try {
				let e = await ee(t.id);
				J("improve.applied", { proposal: t.id }), f(`Applied to ${e.folder}${e.note ? ` (${e.note})` : ""}; reading the skills again...`), await sU(e.job), window.location.reload();
			} catch (e) {
				f(e.message), m(!1);
			}
		}
	};
	return C.jsxs("li", {
		"data-proposal": t.id,
		"data-status": t.status,
		className: "space-y-3 py-5 first:pt-0 last:pb-0",
		children: [
			C.jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					C.jsx(X, {
						to: {
							view: "skill",
							name: t.skill
						},
						className: "font-semibold hover:underline",
						children: t.skill
					}),
					C.jsx(Eh, {
						kind: i,
						word: r
					}),
					C.jsxs("span", {
						className: "font-mono text-[11px] text-muted-foreground",
						children: [
							"by ",
							t.proposer.name || "an unknown proposer",
							t.generated_at ? C.jsxs(C.Fragment, { children: [", ", C.jsx(ig, { iso: t.generated_at })] }) : null
						]
					}),
					t.claimed && C.jsx(rg, { children: "proposer claimed a result (not a verdict)" })
				]
			}),
			C.jsxs("p", {
				className: "text-sm text-muted-foreground",
				children: [
					a,
					" ",
					t.judged && C.jsx(X, {
						to: {
							view: "result",
							name: t.skill,
							id: t.judged.id
						},
						children: "See the result"
					})
				]
			}),
			t.status === "not-evaluated" && C.jsx(og, {
				name: "evaluate-candidate",
				label: `Evaluate ${t.skill}`,
				text: [
					...h,
					"SPEC",
					"--skill",
					Y.shellWord(t.skill),
					"--candidate",
					aU(o)
				].join(" ")
			}),
			t.status === "accepted" && c.length === 0 && C.jsx(Z, { children: C.jsx("span", {
				"data-apply": "none",
				children: "No copy of the skill is still the version this was made from, so there is nothing to apply it to: propose again from the version in use."
			}) }),
			t.status === "accepted" && c.length > 0 && C.jsxs("div", {
				className: "space-y-2",
				children: [c.length === 1 && n.bundle.signin === !0 && C.jsxs("div", {
					className: "flex flex-wrap items-center gap-3",
					"data-apply": t.id,
					children: [C.jsxs("button", {
						type: "button",
						disabled: p,
						onClick: g,
						className: "inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50",
						children: [C.jsx(ri, {
							className: "size-4",
							"aria-hidden": !0
						}), " Apply"]
					}), C.jsx("span", {
						role: "status",
						"aria-live": "polite",
						className: "text-sm text-muted-foreground",
						children: d
					})]
				}), c.map((e) => C.jsx(og, {
					name: "apply",
					label: `Apply ${t.skill}`,
					text: `skill-hall improve apply ${s} ${aU(e)}`
				}, e))]
			}),
			l
		]
	});
}
function lU() {
	let e = xh(), t = e.bundle.improve;
	if (!t) return C.jsxs(iW, {
		title: "Improve",
		crumbs: ["skill-hall", "improve"],
		children: [C.jsx(iV, { current: "improve" }), C.jsx(Z, { children: "This page was made without the proposals (a published site leaves them out). Run skill-hall ui on this machine to see it." })]
	});
	let n = t.proposals.filter((t) => {
		let n = e.idx.skills.get(t.skill);
		return !e.tool || !n || (n.agent_tools || []).includes(e.tool);
	}), r = t.proposals.filter((e) => e.status === "accepted").length;
	return C.jsxs(iW, {
		title: "Improve",
		crumbs: ["skill-hall", "improve"],
		actions: C.jsx(aV, { candidate: !0 }),
		lede: C.jsxs(C.Fragment, { children: [
			"Tools propose new versions of skills; only an evaluation accepts one. ",
			Y.countOf(t.proposals_total, "proposal"),
			" kept, ",
			r,
			" accepted."
		] }),
		children: [C.jsx(iV, { current: "improve" }), C.jsxs("div", {
			className: "grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]",
			children: [C.jsxs(sg, {
				title: "Proposals",
				id: "i-proposals",
				children: [n.length ? C.jsx("ul", {
					className: "divide-y",
					children: n.map((e) => C.jsx(cU, {
						imp: t,
						p: e
					}, e.id))
				}) : C.jsx("div", {
					"data-state": "no-proposals",
					children: C.jsx(hs, {
						icon: C.jsx(ri, { className: "size-5" }),
						title: t.proposals.length ? "None for this agent tool" : "No proposal yet",
						body: t.proposals.length ? "No proposal is for a skill this agent tool loads." : "Run a proposer on a skill's folder; its candidate shows here with the gate's verdict."
					})
				}), t.proposals_total > t.proposals.length && C.jsxs(Z, {
					className: "mt-3",
					children: [
						"The newest ",
						t.proposals.length,
						" of ",
						t.proposals_total,
						" are shown."
					]
				})]
			}), C.jsxs(sg, {
				title: "Proposers",
				id: "i-proposers",
				eyebrow: "each proposes; none decides",
				children: [
					C.jsx(Z, { children: "Each gets a scratch copy of the skill folder without its evals, and nothing else of yours. What it hands back is checked and kept; its own verdict is recorded and decides nothing." }),
					t.proposers_error && C.jsxs("p", {
						"data-note": "proposers-error",
						className: "mt-3 rounded-xl bg-caution-bg p-3 text-sm text-caution",
						children: ["proposers.yaml was not read: ", t.proposers_error]
					}),
					C.jsx("ul", {
						className: "mt-4 space-y-5",
						children: t.proposers.map((e) => C.jsxs("li", {
							"data-proposer": e.name,
							className: "space-y-2",
							children: [
								C.jsxs("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [C.jsx("strong", { children: e.name }), C.jsx(rg, { children: e.builtin ? "built in" : "yours" })]
								}),
								C.jsx("p", {
									className: "text-sm text-muted-foreground",
									children: e.about
								}),
								C.jsx(og, {
									name: "propose",
									label: `Propose with ${e.name}`,
									text: oU(e)
								})
							]
						}, e.name))
					}),
					C.jsx(Z, {
						className: "mt-4 text-xs",
						children: "Add your own loop under proposers: in proposers.yaml beside the configuration file. It runs with SKILL_HALL_SKILL_DIR (the copy to edit) and SKILL_HALL_OUT (a folder for a new SKILL.md)."
					})
				]
			})]
		})]
	});
}
// src/views/settings.tsx
var uU = {
	"claude-code": "Claude Code",
	codex: "Codex",
	pi: "Pi",
	zed: "Zed",
	opencode: "OpenCode",
	antigravity: "Antigravity",
	copilot: "GitHub Copilot"
}, dU = {
	flat: "flat: <name>/SKILL.md",
	tiers: "tiers: <tier>/<name>/SKILL.md"
};
function fU({ summary: e, text: t }) {
	return C.jsxs("details", {
		className: "mt-2",
		children: [C.jsx("summary", {
			className: "cursor-pointer text-xs font-medium text-primary",
			onClick: () => J("settings.change.open", { summary: e }),
			children: e
		}), C.jsx("div", {
			className: "mt-2",
			children: C.jsx(og, {
				text: t,
				label: e,
				name: "config-change"
			})
		})]
	});
}
function pU({ title: e, text: t, help: n }) {
	return C.jsxs("div", {
		className: "space-y-2 border-t pt-4",
		children: [
			C.jsx("h3", {
				className: "sh-mono-label",
				children: e
			}),
			n && C.jsx(Z, {
				className: "text-xs",
				children: n
			}),
			C.jsx(og, {
				text: t,
				label: e,
				name: "config"
			})
		]
	});
}
function mU({ children: e, data: t }) {
	return C.jsx("li", {
		className: "rounded-xl bg-muted/40 p-4",
		...Object.fromEntries(Object.entries(t || {}).map(([e, t]) => [`data-${e}`, t])),
		children: e
	});
}
function hU(e) {
	if (!e) return "not in a git repository";
	let t = e.dirty === !0 ? "uncommitted changes" : e.dirty === !1 ? "no uncommitted changes" : "status unknown";
	return e.head ? `commit ${e.head.slice(0, 12)}, ${t}` : `no commits, ${t}`;
}
function gU({ s: e }) {
	let t = xh().idx.catalog.sources;
	return C.jsxs(C.Fragment, { children: [
		C.jsxs("div", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: [C.jsx(Z, { children: "The skills folders you maintain, in order of precedence: where two hold a skill of the same name, the copy in the earlier one is the reference." }), C.jsx(iI, {})]
		}),
		e.sources.length === 0 ? C.jsx(Z, { children: C.jsx("span", {
			"data-state": "no-sources",
			children: "The file lists no source; only the agent tools' folders are read."
		}) }) : C.jsx("ol", {
			"aria-label": "Sources",
			className: "space-y-2",
			children: e.sources.map((n, r) => {
				let i = t.find((e) => e.index === r + 1) || null;
				return C.jsxs(mU, {
					data: { source: String(r + 1) },
					children: [
						C.jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								C.jsxs("span", {
									className: "font-mono text-xs text-muted-foreground",
									children: [r + 1, "."]
								}),
								C.jsx("code", {
									className: "sh-code",
									children: n.path
								}),
								i && i.exists === !1 && C.jsx(rg, {
									className: "bg-hurts-bg text-hurts",
									children: "not found"
								})
							]
						}),
						C.jsxs("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [
								"Layout ",
								dU[n.layout] || n.layout,
								i ? ` · ${Y.countOf(i.skills || 0, "skill")} · ${hU(i.git)}` : ""
							]
						}),
						C.jsx(fU, {
							summary: `Remove source ${r + 1}: copy the change`,
							text: Y.sourcesYaml(e.sources, r)
						})
					]
				}, r);
			})
		}),
		C.jsx(pU, {
			title: "In the file",
			text: Y.sourcesYaml(e.sources)
		}),
		C.jsx(pU, {
			title: "Or add one in the file",
			text: Y.sourcesYaml([...e.sources, {
				path: "~/your/skills",
				layout: "flat"
			}]),
			help: "Replace the last line with your folder; layout: tiers for <tier>/<name>/SKILL.md."
		})
	] });
}
function _U({ s: e }) {
	return C.jsxs(C.Fragment, { children: [
		C.jsx(Z, { children: "Patterns left out of every copy's content hash, on top of git's own ignore rules. A pattern ending in / is a folder name at any depth." }),
		e.ignore.length === 0 ? C.jsx(Z, { children: C.jsx("span", {
			"data-state": "no-ignore",
			children: "The file adds no pattern."
		}) }) : C.jsx("ul", {
			"aria-label": "Ignore patterns",
			className: "space-y-2",
			children: e.ignore.map((t, n) => C.jsxs(mU, { children: [C.jsx("code", {
				className: "sh-code",
				children: t
			}), C.jsx(fU, {
				summary: `Remove ${t}: copy the change`,
				text: Y.ignoreYaml(e.ignore, n)
			})] }, t))
		}),
		C.jsx(pU, {
			title: "In the file",
			text: Y.ignoreYaml(e.ignore)
		}),
		C.jsx(pU, {
			title: "Add a pattern",
			text: Y.ignoreYaml([...e.ignore, "*.tmp"]),
			help: "Replace the last line with your pattern."
		})
	] });
}
function vU({ s: e }) {
	return C.jsxs(C.Fragment, { children: [
		C.jsx(Z, { children: "Copies meant to differ from the reference, registered by location with the reason." }),
		e.known_forks.length === 0 ? C.jsx(Z, { children: C.jsx("span", {
			"data-state": "no-forks",
			children: "The file registers no fork."
		}) }) : C.jsx("ul", {
			"aria-label": "Known forks",
			className: "space-y-2",
			children: e.known_forks.map((t, n) => C.jsxs(mU, { children: [
				C.jsx("code", {
					className: "sh-code",
					children: t.path
				}),
				C.jsx("p", {
					className: "mt-1 text-sm",
					children: t.reason
				}),
				C.jsx(fU, {
					summary: "Remove this fork: copy the change",
					text: Y.forksYaml(e.known_forks, n)
				})
			] }, t.path))
		}),
		C.jsx(pU, {
			title: "In the file",
			text: Y.forksYaml(e.known_forks)
		}),
		C.jsx(pU, {
			title: "Register a fork",
			text: Y.forksYaml([...e.known_forks, {
				path: "~/path/to/the/copy",
				reason: "why it differs"
			}]),
			help: "Replace the last entry with the copy's folder and why it is meant to differ."
		})
	] });
}
function yU({ s: e }) {
	let t = xh();
	return C.jsxs(C.Fragment, { children: [C.jsx(Z, { children: "Each agent tool is read at its documented folders unless the file turns it off or replaces its folders." }), C.jsx("ul", {
		"aria-label": "Agent tools",
		className: "space-y-2",
		children: Object.keys(e.agents).map((n) => {
			let r = e.agents[n], i = t.idx.tools.get(n);
			return C.jsxs(mU, {
				data: { agent: n },
				children: [
					C.jsxs("div", {
						className: "flex items-center gap-2",
						children: [C.jsx("strong", { children: i ? i.name : uU[n] || Y.toolName(t.idx, n) }), C.jsx(rg, {
							className: r.enabled ? "bg-helps-bg text-helps" : "",
							children: r.enabled ? "on" : "off"
						})]
					}),
					C.jsx("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: r.enabled ? Array.isArray(r.folders) ? `Folders from the file: ${r.folders.join(", ") || "none"}` : i ? `Documented folders: ${Y.countOf(i.folders.length, "folder")}` : "Documented folders" : "Not read: the file turns it off."
					}),
					r.listed && C.jsx("pre", {
						tabIndex: 0,
						className: "sh-pre mt-2",
						"aria-label": `${n} in the file`,
						children: Y.agentYaml(n, r)
					}),
					C.jsx(fU, {
						summary: `${r.enabled ? "Turn it off" : "Turn it on"}: copy the change`,
						text: Y.agentYaml(n, {
							...r,
							enabled: !r.enabled
						})
					})
				]
			}, n);
		})
	})] });
}
function bU() {
	let [e, t] = v.useState(void 0), [n, r] = v.useState(""), [i, a] = rU(), o = v.useCallback(() => {
		R().then(t, () => t(null));
	}, []);
	v.useEffect(o, [o]);
	let s = async (e) => {
		if (await a({
			name: "machine.revoke",
			danger: !0,
			yes: "Revoke",
			title: `Revoke the key of ${e.name}?`,
			body: `Its next push is refused; a new key needs skill-hall hub keys add ${e.name}.`
		})) try {
			await z(e.name), J("machine.revoked", { name: e.name }), r(`Revoked ${e.name}.`), o();
		} catch (e) {
			r(e.message);
		}
	};
	return C.jsxs("div", {
		className: "space-y-2 border-t pt-4",
		"data-machines": e === void 0 ? "loading" : e === null ? "unknown" : String(e.length),
		children: [
			C.jsx("h3", {
				className: "sh-mono-label",
				children: "Machines that send usage here"
			}),
			C.jsx(Z, {
				className: "text-xs",
				children: "On a hub, each machine pushes its usage with a key of its own. Revoking a key is the one change this page makes here."
			}),
			e === void 0 ? C.jsx(Z, { children: "Reading the machines..." }) : e === null ? C.jsx(Z, { children: "The machines could not be read." }) : e.length === 0 ? C.jsx(Z, { children: "No machine sends its usage here: this skill-hall ui is not a hub, or no machine has a key yet (skill-hall hub keys add NAME)." }) : C.jsx("ul", {
				className: "divide-y rounded-xl bg-muted/40",
				children: e.map((e) => C.jsxs("li", {
					"data-machine": e.name,
					className: "flex flex-wrap items-center gap-3 px-4 py-3",
					children: [
						C.jsx("strong", { children: e.name }),
						C.jsxs("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: [
								Y.countOf(e.events || 0, "event"),
								" · last push ",
								e.last_push || "never"
							]
						}),
						C.jsx("button", {
							type: "button",
							onClick: () => s(e),
							className: "ml-auto h-8 rounded-full bg-hurts-bg px-3 text-xs font-semibold text-hurts hover:ring-1 hover:ring-hurts/40",
							children: "Revoke"
						})
					]
				}, e.name))
			}),
			C.jsx("p", {
				role: "status",
				"aria-live": "polite",
				className: "text-sm",
				children: n
			}),
			i
		]
	});
}
function xU({ s: e }) {
	let t = xh(), n = e.ui || {}, r = n.password_set === !0 ? "on" : n.password_set === !1 ? "off" : "-";
	return C.jsxs(C.Fragment, { children: [
		C.jsx(Z, { children: "Where skill-hall ui listens. Any address but 127.0.0.1 asks for the page password." }),
		C.jsx("div", {
			"data-access": "facts",
			children: C.jsx(cg, { rows: [
				["Address in the file", n.host ? C.jsx("code", {
					className: "sh-code",
					children: String(n.host)
				}) : "not set (127.0.0.1)"],
				["Port in the file", n.port ? String(n.port) : "not set (8765)"],
				["Served now at", n.served_host ? C.jsx("code", {
					className: "sh-code",
					children: `${n.served_host}:${n.served_port}`
				}) : "-"],
				["Page password", C.jsx("span", {
					"data-password": r,
					children: r === "on" ? "on (kept as a hash beside the file)" : r
				})]
			] })
		}),
		C.jsx(pU, {
			title: "In the file",
			text: Y.uiYaml(n)
		}),
		C.jsxs("div", {
			className: "space-y-3 border-t pt-4",
			children: [C.jsx("h3", {
				className: "sh-mono-label",
				children: "Commands"
			}), [
				["Listen on every address", Y.configCommand("ui.host", "0.0.0.0")],
				["Back to this machine only", Y.configCommand("ui.host", null)],
				["Another port", Y.configCommand("ui.port", n.port || 8765)],
				[r === "on" ? "Change or remove the page password" : "Choose a page password", r === "on" ? "skill-hall ui password set\nskill-hall ui password clear" : "skill-hall ui password set"]
			].map(([e, t]) => C.jsxs("div", {
				className: "space-y-1",
				children: [C.jsx("p", {
					className: "text-xs text-muted-foreground",
					children: e
				}), C.jsx(og, {
					text: t,
					label: e,
					name: "config-command"
				})]
			}, e))]
		}),
		t.bundle.signin === !0 && C.jsx(bU, {})
	] });
}
function SU({ s: e }) {
	let t = e.usage || {}, n = t.in_use || Y.USAGE_WINDOWS[0];
	return C.jsxs(C.Fragment, { children: [
		C.jsx(Z, { children: "How many days of use the Overview, each skill's measures and skill-hall scorecard count. A short window calls a skill you use once a season unused; a long one keeps counting a skill nobody runs any more." }),
		C.jsx("div", {
			"data-usage": "facts",
			children: C.jsx(cg, { rows: [["Usage window", C.jsxs("span", {
				"data-window": String(n),
				children: [Y.countOf(n, "day"), t.window_days ? " (from the file)" : " (the default)"]
			})]] })
		}),
		C.jsx("div", {
			role: "group",
			"aria-label": "Usage window",
			className: "inline-flex flex-wrap gap-1 rounded-full bg-muted p-1",
			children: Y.USAGE_WINDOWS.map((e) => C.jsxs("span", {
				"aria-current": e === n ? "true" : void 0,
				className: G("rounded-full px-3 py-1 text-sm text-muted-foreground", e === n && "bg-card font-medium text-foreground shadow-sm"),
				children: [e, " days"]
			}, e))
		}),
		C.jsxs("div", {
			className: "space-y-3 border-t pt-4",
			children: [
				C.jsx("h3", {
					className: "sh-mono-label",
					children: "Change it"
				}),
				Y.USAGE_WINDOWS.filter((e) => e !== n).map((e) => C.jsxs("div", {
					className: "space-y-1",
					children: [C.jsxs("p", {
						className: "text-xs text-muted-foreground",
						children: [e, " days"]
					}), C.jsx(og, {
						text: Y.configCommand("usage.window_days", e),
						label: `${e} days`,
						name: "config-command"
					})]
				}, e)),
				t.window_days && C.jsxs("div", {
					className: "space-y-1",
					children: [C.jsx("p", {
						className: "text-xs text-muted-foreground",
						children: "Back to the default (30 days)"
					}), C.jsx(og, {
						text: Y.configCommand("usage.window_days", null),
						label: "Back to the default",
						name: "config-command"
					})]
				})
			]
		}),
		C.jsx(Z, {
			className: "text-xs",
			children: C.jsx("span", {
				"data-state": "not-in-file",
				children: "The page picks a new window up when skill-hall ui starts again."
			})
		})
	] });
}
function CU() {
	let e = xh(), t = e.bundle.settings;
	if (!t) return C.jsx(iW, {
		title: "Settings",
		crumbs: ["skill-hall", "settings"],
		children: C.jsx(Z, { children: "This page was made without the configuration (a published site leaves it out). Run skill-hall ui on this machine to see it." })
	});
	let n = e.route.section, r = (Y.SETTINGS_SECTIONS.find(([e]) => e === n) || Y.SETTINGS_SECTIONS[0])[1], i = {
		sources: () => C.jsx(gU, { s: t }),
		ignore: () => C.jsx(_U, { s: t }),
		forks: () => C.jsx(vU, { s: t }),
		agents: () => C.jsx(yU, { s: t }),
		access: () => C.jsx(xU, { s: t }),
		other: () => C.jsx(SU, { s: t })
	};
	return C.jsxs(iW, {
		tabTitle: `Settings: ${r}`,
		title: "Settings",
		crumbs: [
			"skill-hall",
			"settings",
			r.toLowerCase()
		],
		lede: C.jsxs(C.Fragment, { children: [
			"Configuration file: ",
			C.jsx("code", {
				className: "sh-code",
				"data-config": "path",
				children: t.path
			}),
			t.found ? "" : " (no file yet: every key is optional)"
		] }),
		children: [C.jsxs("p", {
			role: "note",
			className: "flex items-center gap-2 rounded-xl bg-info-bg px-4 py-3 text-sm text-info",
			children: [C.jsx(ln, {
				className: "size-4 shrink-0",
				"aria-hidden": !0
			}), "Add a source writes the file for you. Every other change shows the line to put in the file; Skill Hall picks it up on the next scan."]
		}), C.jsxs("div", {
			className: "grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]",
			children: [C.jsx("nav", {
				"aria-label": "Settings sections",
				className: "flex flex-wrap gap-1 lg:flex-col",
				children: Y.SETTINGS_SECTIONS.map(([e, t]) => C.jsx("a", {
					href: Sh({
						view: "settings",
						section: e
					}),
					"aria-current": e === n ? "page" : void 0,
					onClick: () => J("settings.section", { key: e }),
					className: G("whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground", e === n && "bg-card text-foreground shadow-sm"),
					children: t
				}, e))
			}), C.jsx(sg, {
				title: r,
				id: "settings-section",
				children: C.jsx("div", {
					className: "space-y-4",
					"data-section": n,
					children: (i[n] || i.sources)()
				})
			})]
		})]
	});
}
// src/views/catalog.tsx
var wU = {
	children: "in its own folders",
	grandchildren: "two levels down",
	nested: "at any depth"
};
function TU({ tool: e }) {
	let t = xh().idx.catalog.findings.filter((t) => t.kind === "DUPLICATE" && t.agent_tool === e.id);
	return C.jsx(sg, {
		id: `tool-${e.id}`,
		title: C.jsxs("span", {
			className: "flex items-center gap-2",
			children: [C.jsx(Sr, {
				className: "size-4 text-muted-foreground",
				"aria-hidden": !0
			}), e.name]
		}),
		tone: t.length ? "hurts" : void 0,
		children: C.jsxs("div", {
			"data-tool": e.id,
			className: "space-y-5",
			children: [
				C.jsxs("div", {
					className: "grid gap-3 sm:grid-cols-3",
					children: [
						C.jsx(vF, { stat: {
							label: "Skills listed",
							value: C.jsx("span", {
								"data-count": "loads",
								children: e.loads
							})
						} }),
						C.jsx(vF, { stat: {
							label: "Listing text",
							value: C.jsxs("span", {
								className: "text-3xl",
								children: ["~", e.listing_tokens_estimate]
							}),
							detail: "tokens for names and descriptions"
						} }),
						C.jsx(vF, { stat: {
							label: "Duplicates",
							value: C.jsx("span", {
								"data-count": "tool-duplicates",
								className: G(t.length && "text-hurts"),
								children: t.length
							})
						} })
					]
				}),
				C.jsx(cg, { rows: [["Two skills of one name", e.duplicate_rule]] }),
				t.length > 0 && C.jsx("ul", {
					className: "space-y-1.5",
					children: t.map((e) => C.jsxs("li", {
						className: "flex flex-wrap items-center gap-2 text-sm",
						children: [
							C.jsx(ng, { kind: "DUPLICATE" }),
							C.jsx(X, {
								to: {
									view: "skill",
									name: e.name
								},
								children: e.name
							}),
							C.jsxs("span", {
								className: "text-muted-foreground",
								children: ["listed as ", (e.listed_as || []).join(", ")]
							})
						]
					}, e.name))
				}),
				C.jsxs("details", { children: [C.jsxs("summary", {
					className: "cursor-pointer text-sm font-semibold",
					children: [
						"Folders read (",
						e.folders.length,
						")"
					]
				}), C.jsx("ul", {
					className: "mt-3 divide-y",
					children: e.folders.map((e) => C.jsxs("li", {
						className: "flex flex-wrap items-center gap-2 py-2.5",
						children: [
							C.jsx("code", {
								className: G("sh-code", !e.exists && "opacity-60"),
								children: e.path
							}),
							C.jsx(rg, { children: e.plugin ? `${uB[e.role] || e.role} ${e.plugin}` : uB[e.role] || e.role }),
							C.jsx(rg, { children: wU[e.depth] || e.depth }),
							C.jsxs(rg, { children: ["shown as ", e.prefix ? `${e.prefix}:name` : "name"] }),
							C.jsx(rg, {
								className: e.exists ? "bg-helps-bg text-helps" : "",
								children: e.exists ? "on this machine" : "not here"
							})
						]
					}, e.path))
				})] }),
				C.jsxs("div", {
					className: "grid gap-4 md:grid-cols-2",
					children: [C.jsxs("div", { children: [C.jsx("h3", {
						className: "sh-mono-label mb-1",
						children: "Not read from disk"
					}), C.jsx("ul", {
						className: "list-disc space-y-1 pl-5 text-sm",
						children: e.not_read.map((e) => C.jsx("li", { children: e }, e))
					})] }), e.notes.length > 0 && C.jsxs("div", { children: [C.jsx("h3", {
						className: "sh-mono-label mb-1",
						children: "Notes"
					}), C.jsx("ul", {
						className: "list-disc space-y-1 pl-5 text-sm",
						children: e.notes.map((e) => C.jsx("li", { children: e }, e))
					})] })]
				}),
				C.jsxs("details", { children: [C.jsxs("summary", {
					className: "cursor-pointer text-sm font-semibold",
					children: [
						"Pages followed (",
						e.docs.length,
						")"
					]
				}), C.jsx("ul", {
					className: "mt-2 space-y-2 text-sm",
					children: e.docs.map((e) => C.jsxs("li", { children: [
						C.jsx("code", {
							className: "sh-code",
							children: e.url
						}),
						" ",
						C.jsxs("span", {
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
function EU() {
	let e = xh(), t = e.tool ? [e.idx.tools.get(e.tool)].filter(Boolean) : e.idx.catalog.agent_tools;
	return C.jsx(iW, {
		title: "Agent tools",
		crumbs: ["skill-hall", "agent tools"],
		actions: C.jsx(lW, {}),
		lede: "What each agent tool loads from the folders it reads on this machine, and what this version cannot read.",
		children: C.jsx("div", {
			"data-shown": e.tool || "all",
			className: "space-y-6",
			children: t.map((e) => C.jsx(TU, { tool: e }, e.id))
		})
	});
}
function eW() {
	let e = xh(), t = e.tool ? Y.toolName(e.idx, e.tool) : "", n = (t) => {
		let n = new Set();
		for (let r of e.idx.catalog.instances) r.sources.some((e) => e.source === t && e.in_layout) && Y.loadedBy(r, e.tool) && n.add(r.name);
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
			render: (e) => C.jsxs("div", {
				className: "min-w-0 space-y-1 whitespace-normal",
				children: [C.jsxs("span", {
					className: "flex flex-wrap items-center gap-2",
					children: [C.jsx("code", {
						className: "sh-code",
						children: e.path
					}), !e.s.exists && C.jsxs(C.Fragment, { children: [C.jsx(ng, { kind: "UNREADABLE" }), C.jsx("span", {
						className: "text-xs",
						children: "not found"
					})] })]
				}), C.jsx("span", {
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
	return C.jsxs(iW, {
		title: "Sources",
		crumbs: ["skill-hall", "sources"],
		actions: C.jsxs(C.Fragment, { children: [C.jsx(iI, { variant: "outline" }), C.jsx(lW, {})] }),
		lede: r.length ? "The skills folders named in the configuration, in order of precedence: the first one holds the reference copy." : "The configuration names no source; only the agent tools' folders were read.",
		children: [
			C.jsxs(Z, { children: [
				"Configuration: ",
				C.jsx("code", {
					className: "sh-code",
					children: e.idx.catalog.config.path
				}),
				e.idx.catalog.config.found ? "" : " (not found)"
			] }),
			r.length > 0 ? C.jsx(Sz, {
				name: "sources",
				title: "Sources",
				rows: i,
				columns: a,
				filterOn: ["path", "layout"]
			}) : C.jsxs("div", {
				className: "sh-card p-10 text-center",
				children: [
					C.jsx(hn, {
						className: "mx-auto size-6 text-muted-foreground",
						"aria-hidden": !0
					}),
					C.jsx("p", {
						className: "mt-2 font-display font-bold",
						children: "No source configured"
					}),
					C.jsx("div", {
						className: "mt-4",
						children: C.jsx(iI, {})
					})
				]
			}),
			o && C.jsx(sg, {
				title: "What the file says",
				id: "file-says",
				actions: C.jsx(X, {
					to: {
						view: "settings",
						section: "sources"
					},
					className: "text-sm font-medium text-primary hover:underline",
					children: "Settings: Sources"
				}),
				children: C.jsx(og, {
					text: Y.sourcesYaml(o.sources),
					label: "The sources in the file",
					name: "file-sources"
				})
			})
		]
	});
}
// src/app/frame.tsx
var tW = {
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
}, nW = [
	[
		"overview",
		"Overview",
		_n
	],
	[
		"skills",
		"Skills",
		rt
	],
	[
		"evals",
		"Evals",
		dn
	],
	[
		"trends",
		"Trends",
		at
	]
], rW = {
	overview: () => C.jsx(_I, {}),
	skills: () => C.jsx(Tz, {}),
	skill: () => C.jsx(EB, {}),
	diff: () => C.jsx(nV, {}),
	evals: () => C.jsx(sV, {}),
	result: () => C.jsx(bV, {}),
	setup: () => C.jsx(wV, {}),
	scorecard: () => C.jsx(lH, {}),
	trends: () => C.jsx(bH, {}),
	improve: () => C.jsx(lU, {}),
	snags: () => C.jsx(cB, {}),
	tools: () => C.jsx(EU, {}),
	sources: () => C.jsx(eW, {}),
	settings: () => C.jsx(CU, {})
};
function iW({ title: e, crumbs: t, actions: n, lede: r, children: i, tabTitle: a }) {
	let o = a ?? (typeof e == "string" ? e : "skill-hall");
	return v.useEffect(() => {
		document.title = `${o} - skill-hall`;
	}, [o]), C.jsxs(C.Fragment, { children: [C.jsxs("div", {
		id: "view-head",
		tabIndex: -1,
		className: "min-w-0 outline-none",
		children: [C.jsx(mC, {
			crumbs: t,
			title: e,
			actions: n
		}), r && C.jsx("p", {
			className: "max-w-3xl text-[15px] text-muted-foreground",
			"data-lede": "",
			children: r
		})]
	}), i] });
}
function aW() {
	return C.jsx(iW, {
		title: "No such page",
		crumbs: ["skill-hall"],
		children: C.jsx("p", { children: C.jsx(X, {
			to: { view: "overview" },
			children: "Go to the overview"
		}) })
	});
}
function oW(e) {
	let [t, n] = v.useState({
		line: "checking...",
		signedIn: !1
	});
	return v.useEffect(() => {
		if (e.signin !== !0) {
			n({
				line: "none: a static copy of the page",
				signedIn: !1
			});
			return;
		}
		let t = !0;
		return P().then((e) => {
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
function sW() {
	let { catalog: e, bundle: t } = xh(), n = Y.exposedOverHttp(window.location), r = oW(t), i = n ? vr : gr;
	return C.jsxs(_P, { children: [C.jsxs(vP, {
		id: "trust",
		"data-trust": "line",
		onClick: () => J("trust.open"),
		className: G("inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", n ? "bg-caution-bg text-caution ring-caution/30" : "bg-muted text-muted-foreground ring-transparent hover:text-foreground"),
		children: [C.jsx(i, {
			className: "size-3.5",
			"aria-hidden": !0
		}), " Local, read-only"]
	}), C.jsxs(yP, {
		align: "start",
		side: "top",
		className: "w-[min(22rem,calc(100vw-2rem))] gap-3 p-4",
		children: [
			C.jsx("p", {
				className: "font-display text-base font-bold",
				children: "Local, read-only"
			}),
			C.jsx("p", {
				className: "text-sm text-muted-foreground",
				children: "Runs on this machine; nothing is uploaded. The page reads files and asks this machine's server for the few changes it offers, each named on its button."
			}),
			n && C.jsx("p", {
				"data-exposed": "http",
				className: "rounded-lg bg-caution-bg p-3 text-sm text-caution",
				children: "This page is served over plain HTTP on a network address: the page and its password cross the network unencrypted. Put HTTPS in front of it, or serve it on 127.0.0.1 only."
			}),
			C.jsx(cg, { rows: [
				["Scanned", `${Y.relativeTime(e.generated_at) || "-"} (${Y.formatTime(e.generated_at)})`],
				["Address", C.jsx("code", {
					className: "sh-code",
					children: window.location.host || "a file on this machine"
				})],
				["Page password", C.jsx("span", {
					"data-password": "line",
					children: r.line
				})]
			] }),
			C.jsx("p", {
				className: "text-xs text-muted-foreground",
				children: "Rescan: restart skill-hall ui."
			}),
			C.jsx(og, {
				text: "skill-hall ui",
				label: "The command that rescans",
				name: "rescan"
			}),
			r.signedIn && C.jsx("button", {
				type: "button",
				className: "self-start text-sm font-medium text-primary hover:underline",
				onClick: () => {
					J("signin.signout"), F().finally(() => window.location.reload());
				},
				children: "Sign out"
			})
		]
	})] });
}
function cW() {
	let { catalog: e } = xh(), t = e.summary, n = t.skills === 0 ? "none" : t.check === "pass" ? "pass" : "fail";
	return C.jsxs("div", {
		className: "space-y-3",
		children: [C.jsxs("div", {
			className: "flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground",
			children: [C.jsxs("span", {
				"data-scanned": "",
				title: Y.formatTime(e.generated_at),
				children: ["Scanned ", Y.relativeTime(e.generated_at) || Y.formatTime(e.generated_at)]
			}), n === "fail" ? C.jsx("span", {
				"data-check": "fail",
				children: C.jsx(X, {
					to: {
						view: "overview",
						at: "attention"
					},
					className: "rounded-full bg-hurts-bg px-2 py-0.5 font-semibold text-hurts hover:underline",
					label: "Open Needs attention",
					children: Y.checkWord(t)
				})
			}) : C.jsx("span", {
				"data-check": n,
				className: G("rounded-full px-2 py-0.5 font-semibold", n === "pass" ? "bg-helps-bg text-helps" : "bg-muted"),
				children: Y.checkWord(t)
			})]
		}), C.jsxs("div", {
			className: "flex items-center justify-between gap-2",
			children: [C.jsx(sW, {}), C.jsx(dC, {})]
		})]
	});
}
function lW() {
	let { catalog: e, idx: t, bundle: n, tool: r, setTool: i } = xh(), a = e.summary.skills, o = [{
		value: "",
		label: "All agent tools",
		description: `${a} ${a === 1 ? "skill" : "skills"}`
	}, ...e.agent_tools.map((e) => ({
		value: e.id,
		label: e.name,
		description: Y.toolSubline(t, e.id, n.measures || null)
	}))];
	return C.jsx(bP, {
		name: "agent-tool",
		label: C.jsx("span", { children: "Agent tool " }),
		variant: "chip",
		options: o,
		value: r,
		onChange: i,
		className: "max-w-full"
	});
}
function uW({ section: e }) {
	let { setOpenMobile: t, toggleSidebar: n } = lS(), { route: r } = xh();
	v.useEffect(() => t(!1), [r, t]);
	let i = !nW.some(([t]) => t === e);
	return C.jsxs("nav", {
		id: "tabbar",
		"aria-label": "Sections",
		className: "fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden",
		children: [nW.map(([t, n, r]) => C.jsxs("a", {
			href: Sh({ view: t }),
			"aria-current": e === t ? "page" : void 0,
			onClick: () => J("tab.open", { view: t }),
			className: G("flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground", e === t && "text-primary"),
			children: [C.jsx(r, {
				className: "size-5",
				"aria-hidden": !0
			}), n]
		}, t)), C.jsxs("button", {
			type: "button",
			"data-current": i ? "true" : void 0,
			onClick: () => {
				J("tab.menu"), n();
			},
			className: G("flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground", i && "text-primary"),
			children: [C.jsx(Tn, {
				className: "size-5",
				"aria-hidden": !0
			}), "More"]
		})]
	});
}
function dW({ section: e }) {
	let { route: t } = xh(), n = v.useRef(!0), r = rW[t.view] || aW, i = `${t.view}|${t.name ?? ""}|${t.id ?? ""}|${t.section ?? ""}`;
	return v.useEffect(() => {
		if (t.at === "attention") {
			let e = document.getElementById("attention");
			e?.scrollIntoView({ block: "start" }), e?.focus({ preventScroll: !0 });
		} else n.current ? n.current = !1 : (window.scrollTo(0, 0), document.getElementById("view-head")?.focus({ preventScroll: !0 }));
	}, [i, t.at]), C.jsxs("div", {
		className: "space-y-6 pb-20 md:pb-0",
		"data-view": t.view,
		"data-section": e,
		children: [C.jsx(r, { route: t }), C.jsx(uW, { section: e })]
	});
}
function fW() {
	let { catalog: e, idx: t, tool: n, bundle: r, route: i, go: a } = xh(), o = tW[i.view] || "", s = Y.hurtingSkills(t, n, r.measures).length, c = s + Y.findingsFor(t, n).length, l = Y.counts(t, n).skills, u = Y.snagList(r.measures).length, d = [{
		label: "Measure",
		items: [
			{
				id: "overview",
				label: "Overview",
				icon: _n,
				count: c || void 0
			},
			{
				id: "skills",
				label: "Skills",
				icon: rt,
				count: l
			},
			{
				id: "evals",
				label: "Evals",
				icon: dn,
				count: s || void 0
			},
			{
				id: "trends",
				label: "Trends",
				icon: at
			},
			{
				id: "improve",
				label: "Improve",
				icon: br
			},
			{
				id: "snags",
				label: "Snags",
				icon: er,
				count: u || void 0
			}
		]
	}, {
		label: "Catalog",
		items: [
			{
				id: "tools",
				label: "Agent tools",
				icon: Sr,
				count: e.agent_tools.length
			},
			{
				id: "sources",
				label: "Sources",
				icon: hn,
				count: e.sources.length || void 0
			},
			{
				id: "settings",
				label: "Settings",
				icon: nn
			}
		]
	}];
	return C.jsx(pC, {
		brand: "skill-hall",
		status: `${e.summary.skills} skills · ${e.agent_tools.length} agent tools`,
		groups: d,
		active: o,
		onNavigate: (e) => a({ view: e }),
		actions: C.jsxs("a", {
			href: Sh({ view: "setup" }),
			onClick: () => J("evaluation.new", { from: "sidebar" }),
			className: "wb-glow inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
			children: [C.jsx(ur, {
				className: "size-4",
				"aria-hidden": !0
			}), " New evaluation"]
		}),
		footer: C.jsx(cW, {}),
		children: C.jsx(dW, { section: o })
	});
}
// src/main.tsx
var pW = "skill-hall.agent-tool";
function mW() {
	let [e, t] = v.useState(() => Y.parseRoute(window.location.hash));
	return v.useEffect(() => {
		let e = () => t(Y.parseRoute(window.location.hash));
		return window.addEventListener("hashchange", e), window.addEventListener("popstate", e), () => {
			window.removeEventListener("hashchange", e), window.removeEventListener("popstate", e);
		};
	}, []), [e, v.useCallback((e, n = "push") => {
		let r = Sh(e);
		n === "replace" ? window.history.replaceState(null, "", r) : window.history.pushState(null, "", r), t(Y.parseRoute(r));
	}, [])];
}
function hW({ error: e }) {
	return C.jsxs("main", {
		id: "main",
		className: "mx-auto max-w-xl px-6 py-24",
		children: [
			C.jsx("p", {
				className: "sh-mono-label",
				children: "skill-hall"
			}),
			C.jsx("h1", {
				tabIndex: -1,
				className: "mt-2 font-display text-3xl font-bold tracking-tight",
				children: "The catalog could not be loaded"
			}),
			C.jsx("p", {
				role: "alert",
				className: "mt-4 rounded-xl bg-hurts-bg p-4 text-sm text-hurts",
				children: e
			}),
			C.jsx("p", {
				className: "mt-4 text-sm text-muted-foreground",
				children: "Open this page through skill-hall ui or a web server: a browser does not let a page opened from a file read the files beside it."
			})
		]
	});
}
function gW() {
	return C.jsx("main", {
		id: "main",
		className: "grid min-h-svh place-items-center",
		"aria-busy": "true",
		children: C.jsxs("p", {
			role: "status",
			className: "font-mono text-sm text-muted-foreground",
			children: [C.jsx("span", { className: "wb-live mr-3 inline-block size-2 rounded-full bg-primary" }), "Loading the catalog..."]
		})
	});
}
(function() {
	let e = "";
	try {
		e = window.localStorage.getItem("wb-theme") || "";
	} catch {
		e = "";
	}
	let t = e ? e === "dark" : window.matchMedia?.("(prefers-color-scheme: dark)").matches;
	document.documentElement.classList.toggle("dark", !!t);
})(), w.createRoot(document.getElementById("root")).render(C.jsx(v.StrictMode, { children: C.jsx(function(e) {
	let { children: t, nonce: n, disableStyleElements: r } = e, i = v.useMemo(() => ({
		nonce: n,
		disableStyleElements: r
	}), [n, r]);
	return C.jsx(b.Provider, {
		value: i,
		children: t
	});
}, {
	disableStyleElements: !0,
	children: C.jsx(function() {
		let [e, t] = v.useState(null), [n, r] = v.useState(null), [i, a] = v.useState(""), [o, s] = mW();
		v.useEffect(() => {
			Promise.all([M(), N()]).then(([e, n]) => {
				let r = Y.indexCatalog(e), i = function(e) {
					try {
						return window.localStorage.getItem(e) || "";
					} catch {
						return "";
					}
				}(pW);
				a(r.tools.has(i) ? i : ""), t({
					catalog: e,
					bundle: n,
					idx: r
				}), J("page.load", {
					skills: e.summary.skills,
					tools: e.agent_tools.length,
					measures: !!n.measures
				});
			}, (e) => r(e.message));
		}, []);
		let c = v.useCallback((e) => {
			a(e), function(e, t) {
				try {
					t ? window.localStorage.setItem(e, t) : window.localStorage.removeItem(e);
				} catch {}
			}(pW, e);
		}, []), l = v.useMemo(() => e ? {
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
		return n ? C.jsx(hW, { error: n }) : l ? C.jsx(bh.Provider, {
			value: l,
			children: C.jsx(fW, {})
		}) : C.jsx(gW, {});
	}, {})
}) }));

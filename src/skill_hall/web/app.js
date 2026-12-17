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
	function ee(e) {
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
	function F(e) {
		var t = w.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else ee(F.bind(null, e));
	}
	var te = {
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
	e.Activity = f, e.Children = te, e.Component = v, e.Fragment = r, e.Profiler = a, e.PureComponent = b, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = w, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return w.H.useMemoCache(e);
		}
	}, e.addTransitionType = F, e.cache = function(e) {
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
	}, e.startTransition = ee, e.unstable_useCacheRefresh = function() {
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
	var E = Object.assign, D = Symbol.for("react.element"), O = Symbol.for("react.transitional.element"), k = Symbol.for("react.portal"), A = Symbol.for("react.fragment"), j = Symbol.for("react.strict_mode"), M = Symbol.for("react.profiler"), N = Symbol.for("react.consumer"), P = Symbol.for("react.context"), ee = Symbol.for("react.forward_ref"), F = Symbol.for("react.suspense"), te = Symbol.for("react.suspense_list"), ne = Symbol.for("react.memo"), re = Symbol.for("react.lazy"), ie = Symbol.for("react.activity"), ae = Symbol.for("react.legacy_hidden"), oe = Symbol.for("react.memo_cache_sentinel"), se = Symbol.for("react.view_transition"), ce = Symbol.for("react.recoverable"), le = Symbol.iterator;
	function ue(e) {
		return typeof e != "object" || !e ? null : typeof (e = le && e[le] || e["@@iterator"]) == "function" ? e : null;
	}
	var I = Symbol.for("react.client.reference");
	function de(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === I ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case A: return "Fragment";
			case M: return "Profiler";
			case j: return "StrictMode";
			case F: return "Suspense";
			case te: return "SuspenseList";
			case ie: return "Activity";
			case se: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case k: return "Portal";
			case P: return e.displayName || "Context";
			case N: return (e._context.displayName || "Context") + ".Consumer";
			case ee:
				var t = e.render;
				return e = e.displayName, e ||= (e = t.displayName || t.name || "") === "" ? "ForwardRef" : "ForwardRef(" + e + ")";
			case ne: return (t = e.displayName || null) === null ? de(e.type) || "Memo" : t;
			case re:
				t = e._payload, e = e._init;
				try {
					return de(e(t));
				} catch {}
		}
		return null;
	}
	var fe = Array.isArray, L = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, pe = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, me = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, he = [], ge = -1;
	function _e(e) {
		return { current: e };
	}
	function R(e) {
		0 > ge || (e.current = he[ge], he[ge] = null, ge--);
	}
	function ve(e, t) {
		ge++, he[ge] = e.current, e.current = t;
	}
	var ye = _e(null), be = _e(null), xe = _e(null), Se = _e(null);
	function Ce(e, t) {
		switch (ve(xe, t), ve(be, e), ve(ye, null), t.nodeType) {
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
		R(ye), ve(ye, e);
	}
	function we() {
		R(ye), R(be), R(xe);
	}
	function Te(e) {
		var t = e.memoizedState;
		t !== null && (_5._currentValue = t.memoizedState, ve(Se, e)), t = ye.current;
		var n = ab(t, e.type);
		t !== n && (ve(be, e), ve(ye, n));
	}
	function Ee(e) {
		be.current === e && (R(ye), R(be)), Se.current === e && (R(Se), _5._currentValue = me);
	}
	var et, tt;
	function nt(e) {
		if (et === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			et = t && t[1] || "", tt = -1 < e.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < e.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + et + e + tt;
	}
	var rt = !1;
	function it(e, t) {
		if (!e || rt) return "";
		rt = !0;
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
			rt = !1, Error.prepareStackTrace = n;
		}
		return (n = e ? e.displayName || e.name : "") ? nt(n) : "";
	}
	function at(e, t) {
		switch (e.tag) {
			case 26:
			case 27:
			case 5: return nt(e.type);
			case 16: return nt("Lazy");
			case 13: return e.child !== t && t !== null ? nt("Suspense Fallback") : nt("Suspense");
			case 19: return nt("SuspenseList");
			case 0:
			case 15: return it(e.type, !1);
			case 11: return it(e.type.render, !1);
			case 1: return it(e.type, !0);
			case 31: return nt("Activity");
			case 30: return nt("ViewTransition");
			default: return "";
		}
	}
	function ot(e) {
		try {
			var t = "", n = null;
			do
				t += at(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var st = Object.prototype.hasOwnProperty, ct = t.unstable_scheduleCallback, lt = t.unstable_cancelCallback, ut = t.unstable_shouldYield, dt = t.unstable_requestPaint, ft = t.unstable_now, pt = t.unstable_getCurrentPriorityLevel, mt = t.unstable_ImmediatePriority, ht = t.unstable_UserBlockingPriority, gt = t.unstable_NormalPriority, _t = t.unstable_LowPriority, vt = t.unstable_IdlePriority, yt = t.log, bt = t.unstable_setDisableYieldValue, xt = null, St = null;
	function Ct(e) {
		if (typeof yt == "function" && bt(e), St && typeof St.setStrictMode == "function") try {
			St.setStrictMode(xt, e);
		} catch {}
	}
	var wt = Math.clz32 ? Math.clz32 : function(e) {
		return (e >>>= 0) == 0 ? 32 : 31 - (Tt(e) / Et | 0) | 0;
	}, Tt = Math.log, Et = Math.LN2, en = 256, tn = 262144, nn = 4194304;
	function rn(e) {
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
	function an(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 0x7ffffff;
		return s === 0 ? (s = r & ~a) === 0 ? o === 0 ? n || (n = r & ~e) !== 0 && (i = rn(n)) : i = rn(o) : i = rn(s) : (r = s & ~a) === 0 ? (o &= s) === 0 ? n || (n = s & ~e) !== 0 && (i = rn(n)) : i = rn(o) : i = rn(r), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function on(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function sn(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - wt(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function cn(e, t) {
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
	function ln() {
		var e = nn;
		return !((nn <<= 1) & 62914560) && (nn = 4194304), e;
	}
	function un(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function dn(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function fn(e, t, n, r, i, a) {
		var o = e.pendingLanes;
		e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
		var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
		for (n = o & ~n; 0 < n;) {
			var u = 31 - wt(n), d = 1 << u;
			s[u] = 0, c[u] = -1;
			var f = l[u];
			if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
				var p = f[u];
				p !== null && (p.lane &= -536870913);
			}
			n &= ~d;
		}
		r !== 0 && pn(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
	}
	function pn(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - wt(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 0x40000000 | n & 261930;
	}
	function mn(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - wt(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function hn(e, t) {
		var n = t & -t;
		return ((n = n & 42 ? 1 : gn(n)) & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function gn(e) {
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
	function _n(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 0x7ffffff ? 32 : 268435456 : 8 : 2;
	}
	function vn() {
		var e = pe.p;
		return e === 0 ? (e = window.event) === void 0 ? 32 : a7(e.type) : e;
	}
	function yn(e, t) {
		var n = pe.p;
		try {
			return pe.p = e, t();
		} finally {
			pe.p = n;
		}
	}
	var bn = Math.random().toString(36).slice(2), xn = "__reactFiber$" + bn, Sn = "__reactProps$" + bn, Cn = "__reactContainer$" + bn, wn = "__reactEvents$" + bn, Tn = "__reactListeners$" + bn, En = "__reactHandles$" + bn, er = "__reactResources$" + bn, tr = "__reactMarker$" + bn, nr = "__reactLoad$" + bn;
	function rr(e) {
		delete e[xn], delete e[Sn], delete e[Tn], delete e[En];
	}
	function ir(e) {
		var t;
		if (t = e[xn]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[Cn] || n[xn]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = ax(e); e !== null;) {
					if (n = e[xn]) return n;
					e = ax(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function ar(e) {
		if (e = e[xn] || e[Cn]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function or(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function sr(e) {
		var t = e[er];
		return t ||= e[er] = {
			hoistableStyles: new Map(),
			hoistableScripts: new Map()
		};
	}
	function cr(e) {
		e[tr] = !0;
	}
	function lr(e) {
		e[nr] = void 0;
	}
	var ur = new Set(), dr = {};
	function fr(e, t) {
		pr(e, t), pr(e + "Capture", t);
	}
	function pr(e, t) {
		for (dr[e] = t, e = 0; e < t.length; e++) ur.add(t[e]);
	}
	var mr = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), hr = {}, gr = {};
	function _r(e) {
		return st.call(gr, e) ? !0 : st.call(hr, e) ? !1 : mr.test(e) ? gr[e] = !0 : (hr[e] = !0, !1);
	}
	var vr = !1;
	function yr() {
		var e = vr;
		return vr = !1, e;
	}
	function br(e, t, n) {
		if (_r(t)) {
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
	function xr(e, t, n) {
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
	function Sr(e, t, n, r) {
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
	function Cr(e) {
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
	function wr(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function Tr(e, t, n) {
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
	function Er(e) {
		if (!e._valueTracker) {
			var t = wr(e) ? "checked" : "value";
			e._valueTracker = Tr(e, t, "" + e[t]);
		}
	}
	function ei(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = wr(e) ? e.checked ? "true" : "false" : e.value), (e = r) !== n && (t.setValue(e), !0);
	}
	var ti = /[\n"\\]/g;
	function ni(e) {
		return e.replace(ti, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function ri(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + Cr(t)) : e.value !== "" + Cr(t) && (e.value = "" + Cr(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : ai(e, Cr(n)) : o === "number" && e.value == t ? ai(e, Cr(e.value)) : ai(e, Cr(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + Cr(s) : e.removeAttribute("name");
	}
	function ii(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				Er(e);
				return;
			}
			n = n == null ? "" : "" + Cr(n), t = t == null ? n : "" + Cr(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r ??= i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), Er(e);
	}
	function ai(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function oi(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + Cr(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function si(e, t, n) {
		t != null && ((t = "" + Cr(t)) !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + Cr(n);
	}
	function ci(e, t, n, r) {
		if (t == null) {
			if (r != null) {
				if (n != null) throw Error(i(92));
				if (fe(r)) {
					if (1 < r.length) throw Error(i(93));
					r = r[0];
				}
				n = r;
			}
			t = n ??= "";
		}
		n = Cr(t), e.defaultValue = n, (r = e.textContent) === n && r !== "" && r !== null && (e.value = r), Er(e);
	}
	function li(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var ui = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function di(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || ui.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function fi(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", vr = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (di(e, a, r), vr = !0);
		} else for (var o in t) t.hasOwnProperty(o) && di(e, o, t[o]);
	}
	function pi(e) {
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
	var mi = new Map([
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
	]), hi = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function gi(e) {
		return hi.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function _i() {}
	var vi = null;
	function yi(e) {
		return (e = e.target || e.srcElement || window).correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var bi = null, xi = null;
	function Si(e) {
		var t = ar(e);
		if (t && (e = t.stateNode)) {
			var n = e[Sn] || null;
			switch (e = t.stateNode, t.type) {
				case "input":
					if (ri(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + ni("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[Sn] || null;
								if (!a) throw Error(i(90));
								ri(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) (r = n[t]).form === e.form && ei(r);
					}
					break;
				case "textarea":
					si(e, n.value, n.defaultValue);
					break;
				case "select": (t = n.value) != null && oi(e, !!n.multiple, t, !1);
			}
		}
	}
	var Ci = !1;
	function wi(e, t, n) {
		if (Ci) return e(t, n);
		Ci = !0;
		try {
			return e(t);
		} finally {
			if (Ci = !1, (bi !== null || xi !== null) && (o4(), bi && (t = bi, e = xi, xi = bi = null, Si(t), e))) for (t = 0; t < e.length; t++) Si(e[t]);
		}
	}
	function Ti(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[Sn] || null;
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
	var Ei = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, ea = !1;
	if (Ei) try {
		var ta = {};
		Object.defineProperty(ta, "passive", { get: function() {
			ea = !0;
		} }), window.addEventListener("test", ta, ta), window.removeEventListener("test", ta, ta);
	} catch {
		ea = !1;
	}
	var na = null, ra = null, ia = null;
	function aa() {
		if (ia) return ia;
		var e, t = ra, n = t.length, r, i = "value" in na ? na.value : na.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return ia = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function oa(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode) === 0 && t === 13 && (e = 13) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function sa() {
		return !0;
	}
	function ca() {
		return !1;
	}
	function la(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? sa : ca, this.isPropagationStopped = ca, this;
		}
		return E(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = sa);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = sa);
			},
			persist: function() {},
			isPersistent: sa
		}), t;
	}
	var ua = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, da = la(ua), fa = E({}, ua, {
		view: 0,
		detail: 0
	}), pa = la(fa), ma, ha, ga, _a = E({}, fa, {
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
		getModifierState: eo,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== ga && (ga && e.type === "mousemove" ? (ma = e.screenX - ga.screenX, ha = e.screenY - ga.screenY) : ha = ma = 0, ga = e), ma);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : ha;
		}
	}), va = la(_a), ya = la(E({}, _a, { dataTransfer: 0 })), ba = la(E({}, fa, { relatedTarget: 0 })), xa = la(E({}, ua, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), Sa = la(E({}, ua, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), Ca = la(E({}, ua, { data: 0 })), wa = {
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
	}, z = {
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
	}, Ta = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function Ea(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = Ta[e]) ? !!t[e] : !1;
	}
	function eo() {
		return Ea;
	}
	var to = la(E({}, fa, {
		key: function(e) {
			if (e.key) {
				var t = wa[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = oa(e)) === 13 ? "Enter" : String.fromCharCode(e) : e.type === "keydown" || e.type === "keyup" ? z[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: eo,
		charCode: function(e) {
			return e.type === "keypress" ? oa(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? oa(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), no = la(E({}, _a, {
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
	})), ro = la(E({}, ua, { submitter: 0 })), io = la(E({}, fa, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: eo
	})), ao = la(E({}, ua, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), oo = la(E({}, _a, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), so = la(E({}, ua, {
		newState: 0,
		oldState: 0,
		source: 0
	})), co = [
		9,
		13,
		27,
		32
	], lo = Ei && "CompositionEvent" in window, B = null;
	Ei && "documentMode" in document && (B = document.documentMode);
	var uo = Ei && "TextEvent" in window && !B, fo = Ei && (!lo || B && 8 < B && 11 >= B), po = " ", mo = !1;
	function ho(e, t) {
		switch (e) {
			case "keyup": return co.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function go(e) {
		return typeof (e = e.detail) == "object" && "data" in e ? e.data : null;
	}
	var _o = !1;
	function vo(e, t) {
		switch (e) {
			case "compositionend": return go(t);
			case "keypress": return t.which === 32 ? (mo = !0, po) : null;
			case "textInput": return (e = t.data) === po && mo ? null : e;
			default: return null;
		}
	}
	function V(e, t) {
		if (_o) return e === "compositionend" || !lo && ho(e, t) ? (e = aa(), ia = ra = na = null, _o = !1, e) : null;
		switch (e) {
			case "paste": return null;
			case "keypress":
				if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
					if (t.char && 1 < t.char.length) return t.char;
					if (t.which) return String.fromCharCode(t.which);
				}
				return null;
			case "compositionend": return fo && t.locale !== "ko" ? null : t.data;
			default: return null;
		}
	}
	var yo = {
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
	function bo(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!yo[e.type] : t === "textarea";
	}
	function xo(e, t, n, r) {
		bi ? xi ? xi.push(r) : xi = [r] : bi = r, t = m6(t, "onChange"), 0 < t.length && (n = new da("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var So = null, Co = null;
	function wo(e) {
		o6(e, 0);
	}
	function To(e) {
		if (ei(or(e))) return e;
	}
	function Eo(e, t) {
		if (e === "change") return t;
	}
	var es = !1;
	if (Ei) {
		var ts;
		if (Ei) {
			var ns = "oninput" in document;
			if (!ns) {
				var rs = document.createElement("div");
				rs.setAttribute("oninput", "return;"), ns = typeof rs.oninput == "function";
			}
			ts = ns;
		} else ts = !1;
		es = ts && (!document.documentMode || 9 < document.documentMode);
	}
	function is() {
		So && (So.detachEvent("onpropertychange", as), Co = So = null);
	}
	function as(e) {
		if (e.propertyName === "value" && To(Co)) {
			var t = [];
			xo(t, Co, e, yi(e)), wi(wo, t);
		}
	}
	function os(e, t, n) {
		e === "focusin" ? (is(), So = t, Co = n, So.attachEvent("onpropertychange", as)) : e === "focusout" && is();
	}
	function ss(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return To(Co);
	}
	function cs(e, t) {
		if (e === "click") return To(t);
	}
	function ls(e, t) {
		if (e === "input" || e === "change") return To(t);
	}
	var us = typeof Object.is == "function" ? Object.is : function(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	};
	function ds(e, t) {
		if (us(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!st.call(t, i) || !us(e[i], t[i])) return !1;
		}
		return !0;
	}
	function H(e) {
		if ((e ||= typeof document < "u" ? document : void 0) === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function fs(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function ps(e, t) {
		var n = fs(e);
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
			n = fs(n);
		}
	}
	function ms(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? ms(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function hs(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = H(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = H(e.document);
		}
		return t;
	}
	function gs(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var _s = Ei && "documentMode" in document && 11 >= document.documentMode, vs = null, ys = null, bs = null, xs = !1;
	function Ss(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		xs || vs == null || vs !== H(r) || (r = vs, "selectionStart" in r && gs(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), bs && ds(bs, r) || (bs = r, r = m6(ys, "onSelect"), 0 < r.length && (t = new da("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = vs)));
	}
	function Cs(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var ws = {
		animationend: Cs("Animation", "AnimationEnd"),
		animationiteration: Cs("Animation", "AnimationIteration"),
		animationstart: Cs("Animation", "AnimationStart"),
		transitionrun: Cs("Transition", "TransitionRun"),
		transitionstart: Cs("Transition", "TransitionStart"),
		transitioncancel: Cs("Transition", "TransitionCancel"),
		transitionend: Cs("Transition", "TransitionEnd")
	}, Ts = {}, Es = {};
	Ei && (Es = document.createElement("div").style, "AnimationEvent" in window || (delete ws.animationend.animation, delete ws.animationiteration.animation, delete ws.animationstart.animation), "TransitionEvent" in window || delete ws.transitionend.transition);
	function ec(e) {
		if (Ts[e]) return Ts[e];
		if (!ws[e]) return e;
		var t = ws[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in Es) return Ts[e] = t[n];
		return e;
	}
	var tc = ec("animationend"), nc = ec("animationiteration"), rc = ec("animationstart"), ic = ec("transitionrun"), ac = ec("transitionstart"), oc = ec("transitioncancel"), sc = ec("transitionend"), cc = new Map(), lc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	lc.push("scrollEnd");
	function uc(e, t) {
		cc.set(e, t), fr(t, [e]);
	}
	var dc = 0;
	function fc(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = m2.identifierPrefix;
		var n = dc++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function pc(e) {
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
	function mc(e, t) {
		return e = pc(e), (t = pc(t)) == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var hc = typeof reportError == "function" ? reportError : function(e) {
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
	}, gc = [], _c = 0, vc = 0;
	function U() {
		for (var e = _c, t = vc = _c = 0; t < e;) {
			var n = gc[t];
			gc[t++] = null;
			var r = gc[t];
			gc[t++] = null;
			var i = gc[t];
			gc[t++] = null;
			var a = gc[t];
			if (gc[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && xc(n, i, a);
		}
	}
	function yc(e, t, n, r) {
		gc[_c++] = e, gc[_c++] = t, gc[_c++] = n, gc[_c++] = r, vc |= r, e.lanes |= r, (e = e.alternate) !== null && (e.lanes |= r);
	}
	function bc(e, t, n, r) {
		return yc(e, t, n, r), Sc(e);
	}
	function W(e, t) {
		return yc(e, null, null, t), Sc(e);
	}
	function xc(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, (r = a.alternate) !== null && (r.childLanes |= n), a.tag === 22 && ((e = a.stateNode) === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - wt(n), e = a.hiddenUpdates, (r = e[i]) === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function Sc(e) {
		if (50 < C2) throw C2 = 0, w2 = null, Error(i(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var Cc = {};
	function wc(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function Tc(e, t, n, r) {
		return new wc(e, t, n, r);
	}
	function Ec(e) {
		return !(!(e = e.prototype) || !e.isReactComponent);
	}
	function el(e, t) {
		var n = e.alternate;
		return n === null ? (n = Tc(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 0x47f00000, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function tl(e, t) {
		e.flags &= 0x47f00002;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function nl(e, t, n, r, a, o) {
		var s = 0;
		if (typeof (r = e) == "function") Ec(r) && (s = 1);
		else if (typeof r == "string") s = r5(e, n, ye.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else e: switch (r) {
			case ie: return e = Tc(31, n, t, a), e.elementType = ie, e.lanes = o, e;
			case A: return rl(n.children, a, o, t);
			case j:
				s = 8, a |= 24;
				break;
			case M: return e = Tc(12, n, t, a | 2), e.elementType = M, e.lanes = o, e;
			case F: return e = Tc(13, n, t, a), e.elementType = F, e.lanes = o, e;
			case te: return e = Tc(19, n, t, a), e.elementType = te, e.lanes = o, e;
			case ae:
			case se: return e = a | 32, e = Tc(30, n, t, e), e.elementType = se, e.lanes = o, e.stateNode = {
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
					case ee:
						s = 11;
						break e;
					case ne:
						s = 14;
						break e;
					case re:
						s = 16, r = null;
						break e;
				}
				s = 29, n = Error(i(130, e === null ? "null" : typeof e, "")), r = null;
		}
		return t = Tc(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function rl(e, t, n, r) {
		return e = Tc(7, e, r, t), e.lanes = n, e;
	}
	function il(e, t, n) {
		return e = Tc(6, e, null, t), e.lanes = n, e;
	}
	function al(e) {
		var t = Tc(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function ol(e, t, n) {
		return t = Tc(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var sl = new WeakMap();
	function cl(e, t) {
		if (typeof e == "object" && e) {
			var n = sl.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: ot(t)
			}, sl.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: ot(t)
		};
	}
	var ll = [], ul = 0, dl = null, fl = 0, pl = [], ml = 0, hl = null, gl = 1, _l = "";
	function vl(e, t) {
		ll[ul++] = fl, ll[ul++] = dl, dl = e, fl = t;
	}
	function yl(e, t, n) {
		pl[ml++] = gl, pl[ml++] = _l, pl[ml++] = hl, hl = e;
		var r = gl;
		e = _l;
		var i = 32 - wt(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - wt(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, gl = 1 << 32 - wt(t) + i | n << i | r, _l = a + e;
		} else gl = 1 << a | n << i | r, _l = e;
	}
	function bl(e) {
		e.return !== null && (vl(e, 1), yl(e, 1, 0));
	}
	function xl(e) {
		for (; e === dl;) dl = ll[--ul], ll[ul] = null, fl = ll[--ul], ll[ul] = null;
		for (; e === hl;) hl = pl[--ml], pl[ml] = null, _l = pl[--ml], pl[ml] = null, gl = pl[--ml], pl[ml] = null;
	}
	function Sl(e, t) {
		pl[ml++] = gl, pl[ml++] = _l, pl[ml++] = hl, gl = t.id, _l = t.overflow, hl = e;
	}
	var Cl = null, wl = null, G = !1, Tl = null, El = !1, eu = Error(i(519));
	function tu(e) {
		throw su(cl(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), eu;
	}
	function nu(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[xn] = e, t[Sn] = r, n) {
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
				s6("invalid", t), ii(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				s6("invalid", t);
				break;
			case "textarea": s6("invalid", t), ci(t, r.value, r.defaultValue, r.children);
		}
		typeof (n = r.children) != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || b6(t.textContent, n) ? (r.popover != null && (s6("beforetoggle", t), s6("toggle", t)), r.onScroll != null && s6("scroll", t), r.onScrollEnd != null && s6("scrollend", t), r.onClick != null && (t.onclick = _i), t = !0) : t = !1, t || tu(e, !0);
	}
	function ru(e) {
		for (Cl = e.return; Cl;) switch (Cl.tag) {
			case 5:
			case 31:
			case 13:
				El = !1;
				return;
			case 27:
			case 3:
				El = !0;
				return;
			default: Cl = Cl.return;
		}
	}
	function iu(e) {
		if (e !== Cl) return !1;
		if (!G) return ru(e), G = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || sb(e.type, e.memoizedProps)), n = !n), n && wl && tu(e), ru(e), t === 13) {
			if (e = e.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(317));
			wl = ix(e);
		} else if (t === 31) {
			if (e = e.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(317));
			wl = ix(e);
		} else t === 27 ? (t = wl, hb(e.type) ? (e = rx, rx = null, wl = e) : wl = t) : wl = Cl ? nx(e.stateNode.nextSibling) : null;
		return !0;
	}
	function au() {
		wl = Cl = null, G = !1;
	}
	function ou() {
		var e = Tl;
		return e !== null && (o2 === null ? o2 = e : o2.push.apply(o2, e), Tl = null), e;
	}
	function su(e) {
		Tl === null ? Tl = [e] : Tl.push(e);
	}
	var cu = _e(null), lu = null, K = null;
	function uu(e, t, n) {
		ve(cu, t._currentValue), t._currentValue = n;
	}
	function du(e) {
		e._currentValue = cu.current, R(cu);
	}
	function fu(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function pu(e, t, n, r) {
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
						o.lanes |= n, (c = o.alternate) !== null && (c.lanes |= n), fu(o.return, n, e), r || (s = null);
						break e;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if ((s = a.return) === null) throw Error(i(341));
				s.lanes |= n, (o = s.alternate) !== null && (o.lanes |= n), fu(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, (s = a.alternate) !== null && (s.lanes |= n), fu(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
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
	function mu(e, t, n, r) {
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
					us(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (a === Se.current) {
				if ((s = a.alternate) === null) throw Error(i(387));
				s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [_5] : e.push(_5));
			}
			a = a.return;
		}
		return e !== null && pu(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function hu(e) {
		for (e = e.firstContext; e !== null;) {
			if (!us(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function gu(e) {
		lu = e, K = null, (e = e.dependencies) !== null && (e.firstContext = null);
	}
	function _u(e) {
		return yu(lu, e);
	}
	function vu(e, t) {
		return lu === null && gu(e), yu(e, t);
	}
	function yu(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, K === null) {
			if (e === null) throw Error(i(308));
			K = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else K = K.next = t;
		return n;
	}
	var bu = typeof AbortController < "u" ? AbortController : function() {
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
	}, xu = t.unstable_scheduleCallback, Su = t.unstable_NormalPriority, Cu = {
		$$typeof: P,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function wu() {
		return {
			controller: new bu(),
			data: new Map(),
			refCount: 0
		};
	}
	function Tu(e) {
		e.refCount--, e.refCount === 0 && xu(Su, function() {
			e.controller.abort();
		});
	}
	function Eu(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var ed = null, td = null, nd = 0, rd = 0, id = null;
	function ad(e, t) {
		if (td === null) {
			var n = td = [];
			nd = 0, rd = E3(), id = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return nd++, t.then(od, od), t;
	}
	function od() {
		if (--nd === 0 && (ed = null, td !== null)) {
			id !== null && (id.status = "fulfilled");
			var e = td;
			td = null, rd = 0, id = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function sd(e, t) {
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
	var cd = L.S;
	L.S = function(e, t) {
		if (l2 = ft(), typeof t == "object" && t && typeof t.then == "function" && ad(e, t), ed !== null) for (var n = p3; n !== null;) Eu(n, ed), n = n.next;
		if ((n = e.types) !== null) {
			for (var r = p3; r !== null;) Eu(r, n), r = r.next;
			if (rd !== 0) {
				(r = ed) === null && (r = ed = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		cd !== null && cd(e, t);
	};
	var ld = _e(null);
	function ud() {
		var e = ld.current;
		return e === null ? vy.pooledCache : e;
	}
	function dd(e, t) {
		t === null ? ve(ld, ld.current) : ve(ld, t.pool);
	}
	function fd() {
		var e = ud();
		return e === null ? null : {
			parent: Cu._currentValue,
			pool: e
		};
	}
	var pd = Error(i(460)), md = Error(i(474)), hd = Error(i(542)), gd = { then: function() {} };
	function _d(e) {
		return (e = e.status) === "fulfilled" || e === "rejected";
	}
	function vd(e, t, n) {
		switch ((n = e[n]) === void 0 ? e.push(t) : n !== t && (t.then(_i, _i), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, Sd(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(_i, _i);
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
					case "rejected": throw e = t.reason, Sd(e), e;
				}
				throw bd = t, pd;
		}
	}
	function yd(e) {
		try {
			return (0, e._init)(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (bd = e, pd) : e;
		}
	}
	var bd = null;
	function xd() {
		if (bd === null) throw Error(i(459));
		var e = bd;
		return bd = null, e;
	}
	function Sd(e) {
		if (e === pd || e === hd) throw Error(i(483));
	}
	var Cd = null, wd = 0;
	function Td(e) {
		var t = wd;
		return wd += 1, Cd === null && (Cd = []), vd(Cd, e, t);
	}
	function Ed(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function ef(e, t) {
		throw t.$$typeof === D ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function tf(e) {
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
			return e = el(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate) === null ? (t.flags |= 0x8000002, n) : (r = r.index) < n ? (t.flags |= 2, n) : r : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 0x8000002), t;
		}
		function c(e, t, n, r) {
			return t === null || t.tag !== 6 ? (t = il(n, e.mode, r), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === A ? (e = d(e, t, n.props.children, r, n.key), Ed(e, n), e) : t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === re && yd(i) === t.type) ? (t = a(t, n.props), Ed(t, n), t.return = e, t) : (t = nl(n.type, n.key, n.props, null, e.mode, r), Ed(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = ol(n, e.mode, r), t.return = e, t) : (t = a(t, n.children || []), t.return = e, t);
		}
		function d(e, t, n, r, i) {
			return t === null || t.tag !== 7 ? (t = rl(n, e.mode, r, i), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = il("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case O: return n = nl(t.type, t.key, t.props, null, e.mode, n), Ed(n, t), n.return = e, n;
					case k: return t = ol(t, e.mode, n), t.return = e, t;
					case re: return t = yd(t), f(e, t, n);
				}
				if (fe(t) || ue(t)) return t = rl(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, Td(t), n);
				if (t.$$typeof === P) return f(e, vu(e, t), n);
				ef(e, t);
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
					case re: return n = yd(n), p(e, t, n, r);
				}
				if (fe(n) || ue(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, Td(n), r);
				if (n.$$typeof === P) return p(e, t, vu(e, n), r);
				ef(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case O: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case k: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case re: return r = yd(r), m(e, t, n, r, i);
				}
				if (fe(r) || ue(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, Td(r), i);
				if (r.$$typeof === P) return m(e, t, n, vu(t, r), i);
				ef(t, r);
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
			if (h === s.length) return n(i, d), G && vl(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) (d = f(i, s[h], c)) !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
				return G && vl(i, h), l;
			}
			for (d = r(d); h < s.length; h++) (g = m(d, i, h, s[h], c)) !== null && (e && (_ = g.alternate) !== null && d.delete(_.key === null ? h : _.key), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), G && vl(i, h), l;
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
			if (v.done) return n(a, h), G && vl(a, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) (v = f(a, v.value, l)) !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
				return G && vl(a, g), u;
			}
			for (h = r(h); !v.done; g++, v = c.next()) (v = m(h, a, g, v.value, l)) !== null && (e && (_ = v.alternate) !== null && h.delete(_.key === null ? g : _.key), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(a, e);
			}), G && vl(a, g), u;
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
											n(e, r.sibling), c = a(r, o.props.children), Ed(c, o), c.return = e, e = c;
											break e;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === re && yd(l) === r.type) {
										n(e, r.sibling), c = a(r, o.props), Ed(c, o), c.return = e, e = c;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							o.type === A ? (c = rl(o.props.children, e.mode, c, o.key), Ed(c, o), c.return = e, e = c) : (c = nl(o.type, o.key, o.props, null, e.mode, c), Ed(c, o), c.return = e, e = c);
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
							c = ol(o, e.mode, c), c.return = e, e = c;
						}
						return s(e);
					case re: return o = yd(o), _(e, r, o, c);
				}
				if (fe(o)) return h(e, r, o, c);
				if (ue(o)) {
					if (typeof (l = ue(o)) != "function") throw Error(i(150));
					return o = l.call(o), g(e, r, o, c);
				}
				if (typeof o.then == "function") return _(e, r, Td(o), c);
				if (o.$$typeof === P) return _(e, r, vu(e, o), c);
				ef(e, o);
			}
			return typeof o == "string" && o !== "" || typeof o == "number" || typeof o == "bigint" ? (o = "" + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = il(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				wd = 0;
				var i = _(e, t, n, r);
				return Cd = null, i;
			} catch (t) {
				if (t === pd || t === hd) throw t;
				var a = Tc(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var nf = tf(!0), rf = tf(!1), af = !1;
	function of(e) {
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
	function sf(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function cf(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function lf(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, _y & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = Sc(e), xc(e, null, n), t;
		}
		return yc(e, r, t, n), Sc(e);
	}
	function uf(e, t, n) {
		if ((t = t.updateQueue) !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, mn(e, n);
		}
	}
	function df(e, t) {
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
	var ff = !1;
	function pf() {
		if (ff) {
			var e = id;
			if (e !== null) throw e;
		}
	}
	function mf(e, t, n, r) {
		ff = !1;
		var i = e.updateQueue;
		af = !1;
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
					f !== 0 && f === rd && (ff = !0), u !== null && (u = u.next = {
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
							case 2: af = !0;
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
	function hf(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function gf(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) hf(n[e], t);
	}
	var _f = _e(null), vf = _e(0);
	function yf(e, t) {
		e = $, ve(vf, e), ve(_f, t), $ = e | t.baseLanes;
	}
	function bf() {
		ve(vf, $), ve(_f, _f.current);
	}
	function xf() {
		$ = vf.current, R(_f), R(vf);
	}
	var Sf = _e(null), Cf = null;
	function wf(e) {
		var t = e.alternate;
		ve(np, np.current & 1), ve(Sf, e), Cf === null && (t === null || _f.current !== null || t.memoizedState !== null) && (Cf = e);
	}
	function Tf(e) {
		ve(np, np.current), ve(Sf, e), Cf === null && (Cf = e);
	}
	function Ef(e) {
		e.tag === 22 ? (ve(np, np.current), ve(Sf, e), Cf === null && (Cf = e)) : ep();
	}
	function ep() {
		ve(np, np.current), ve(Sf, Sf.current);
	}
	function tp(e) {
		R(Sf), Cf === e && (Cf = null), R(np);
	}
	var np = _e(0);
	function rp(e, t) {
		ve(Sf, Sf.current), ve(np, t);
	}
	function ip(e) {
		R(np), R(Sf), Cf === e && (Cf = null);
	}
	function ap(e) {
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
	var op = 0, q = null, sp = null, cp = null, lp = !1, up = !1, dp = !1, fp = 0, pp = 0, mp = null, hp = 0;
	function gp() {
		throw Error(i(321));
	}
	function _p(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!us(e[n], t[n])) return !1;
		return !0;
	}
	function vp(e, t, n, r, i, a) {
		return op = a, q = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, L.H = e === null || e.memoizedState === null ? ig : ag, dp = !1, a = n(r, i), dp = !1, up && (a = bp(t, n, r, i)), yp(e), a;
	}
	function yp(e) {
		L.H = rg;
		var t = sp !== null && sp.next !== null;
		if (op = 0, cp = sp = q = null, lp = !1, pp = 0, mp = null, t) throw Error(i(300));
		e === null || Sg || (e = e.dependencies) !== null && hu(e) && (Sg = !0);
	}
	function bp(e, t, n, r) {
		q = e;
		var a = 0;
		do {
			if (up && (mp = null), pp = 0, up = !1, 25 <= a) throw Error(i(301));
			if (a += 1, cp = sp = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			L.H = og, o = t(n, r);
		} while (up);
		return o;
	}
	function xp() {
		var e = L.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? tm(t) : t, e = e.useState()[0], (sp === null ? null : sp.memoizedState) !== e && (q.flags |= 1024), t;
	}
	function Sp() {
		var e = fp !== 0;
		return fp = 0, e;
	}
	function Cp(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function wp(e) {
		if (lp) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			lp = !1;
		}
		op = 0, cp = sp = q = null, up = !1, pp = fp = 0, mp = null;
	}
	function Tp() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return cp === null ? q.memoizedState = cp = e : cp = cp.next = e, cp;
	}
	function Ep() {
		if (sp === null) {
			var e = q.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = sp.next;
		var t = cp === null ? q.memoizedState : cp.next;
		if (t !== null) cp = t, sp = e;
		else {
			if (e === null) throw q.alternate === null ? Error(i(467)) : Error(i(310));
			sp = e, e = {
				memoizedState: sp.memoizedState,
				baseState: sp.baseState,
				baseQueue: sp.baseQueue,
				queue: sp.queue,
				next: null
			}, cp === null ? q.memoizedState = cp = e : cp = cp.next = e;
		}
		return cp;
	}
	function em() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function tm(e) {
		var t = pp;
		return pp += 1, mp === null && (mp = []), e = vd(mp, e, t), t = q, (cp === null ? t.memoizedState : cp.next) === null && (t = t.alternate, L.H = t === null || t.memoizedState === null ? ig : ag), e;
	}
	function nm(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return tm(e);
			if (e.$$typeof === ce) return;
			if (e.$$typeof === P) return _u(e);
		}
		throw Error(i(438, String(e)));
	}
	function rm(e) {
		var t = null, n = q.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = q.alternate;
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
		}, n === null && (n = em(), q.updateQueue = n), n.memoCache = t, (n = t.data[t.index]) === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = oe;
		return t.index++, n;
	}
	function im(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function am(e) {
		return om(Ep(), sp, e);
	}
	function om(e, t, n) {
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
				if (f === u.lane ? (op & f) === f : (by & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === rd && (d = !0);
					else if ((op & p) === p) {
						u = u.next, p === rd && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, q.lanes |= p, e2 |= p;
					f = u.action, dp && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, q.lanes |= f, e2 |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !us(o, e.memoizedState) && (Sg = !0, d && (n = id) !== null)) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function sm(e) {
		var t = Ep(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			us(o, t.memoizedState) || (Sg = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function cm(e, t, n) {
		var r = q, a = Ep(), o = G;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !us((sp || a).memoizedState, n);
		if (s && (a.memoizedState = n, Sg = !0), a = a.queue, oh(dm.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || cp !== null && !!(cp.memoizedState.tag & 1), th(e ? 9 : 8, { destroy: void 0 }, um.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, vy === null) throw Error(i(349));
			o || op & 127 || lm(r, t, n);
		}
		return n;
	}
	function lm(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, (t = q.updateQueue) === null ? (t = em(), q.updateQueue = t, t.stores = [e]) : (n = t.stores) === null ? t.stores = [e] : n.push(e);
	}
	function um(e, t, n, r) {
		t.value = n, t.getSnapshot = r, fm(t) && pm(e);
	}
	function dm(e, t, n) {
		return n(function() {
			fm(t) && pm(e);
		});
	}
	function fm(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !us(e, n);
		} catch {
			return !0;
		}
	}
	function pm(e) {
		var t = W(e, 2);
		t !== null && t4(t, e, 2);
	}
	function mm(e) {
		var t = Tp();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), dp) {
				Ct(!0);
				try {
					n();
				} finally {
					Ct(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: im,
			lastRenderedState: e
		}, t;
	}
	function hm(e, t, n, r) {
		return e.baseState = n, om(e, sp, typeof r == "function" ? r : im);
	}
	function gm(e, t, n, r, a) {
		if (eg(e)) throw Error(i(485));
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
			L.T === null ? o.isTransition = !1 : n(!0), r(o), (n = t.pending) === null ? (o.next = t.pending = o, _m(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function _m(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = L.T, o = {};
			o.types = a === null ? null : a.types, L.T = o;
			try {
				var s = n(i, r), c = L.S;
				c !== null && c(o, s), vm(e, t, s);
			} catch (n) {
				bm(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), L.T = a;
			}
		} else try {
			a = n(i, r), vm(e, t, a);
		} catch (n) {
			bm(e, t, n);
		}
	}
	function vm(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			ym(e, t, n);
		}, function(n) {
			return bm(e, t, n);
		}) : ym(e, t, n);
	}
	function ym(e, t, n) {
		t.status = "fulfilled", t.value = n, xm(t), e.state = n, (t = e.pending) !== null && ((n = t.next) === t ? e.pending = null : (n = n.next, t.next = n, _m(e, n)));
	}
	function bm(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, xm(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function xm(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function Sm(e, t) {
		return t;
	}
	function Cm(e, t) {
		if (G) {
			var n = vy.formState;
			if (n !== null) {
				e: {
					var r = q;
					if (G) {
						if (wl) {
							t: {
								for (var i = wl, a = El; i.nodeType !== 8;) if (!a || (i = nx(i.nextSibling)) === null) {
									i = null;
									break t;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								wl = nx(i.nextSibling), r = i.data === "F!";
								break e;
							}
						}
						tu(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = Tp(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: Sm,
			lastRenderedState: t
		}, n.queue = r, n = Th.bind(null, q, r), r.dispatch = n, r = mm(!1), a = Z.bind(null, q, !1, r.queue), r = Tp(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = gm.bind(null, q, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function wm(e) {
		return Tm(Ep(), sp, e);
	}
	function Tm(e, t, n) {
		if (t = om(e, t, Sm)[0], e = am(im)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = tm(t);
		} catch (e) {
			throw e === pd ? hd : e;
		}
		else r = t;
		t = Ep();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (q.flags |= 2048, th(9, { destroy: void 0 }, Em.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function Em(e, t) {
		e.action = t;
	}
	function eh(e) {
		var t = Ep(), n = sp;
		if (n !== null) return Tm(t, n, e);
		Ep(), t = t.memoizedState, n = Ep();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function th(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, (t = q.updateQueue) === null && (t = em(), q.updateQueue = t), (n = t.lastEffect) === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function nh() {
		return Ep().memoizedState;
	}
	function rh(e, t, n, r) {
		var i = Tp();
		q.flags |= e, i.memoizedState = th(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function ih(e, t, n, r) {
		var i = Ep();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		sp !== null && r !== null && _p(r, sp.memoizedState.deps) ? i.memoizedState = th(t, a, n, r) : (q.flags |= e, i.memoizedState = th(1 | t, a, n, r));
	}
	function ah(e, t) {
		rh(8390656, 8, e, t);
	}
	function oh(e, t) {
		ih(2048, 8, e, t);
	}
	function sh(e) {
		q.flags |= 4;
		var t = q.updateQueue;
		if (t === null) t = em(), q.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function ch(e) {
		var t = Ep().memoizedState;
		return sh({
			ref: t,
			nextImpl: e
		}), function() {
			if (_y & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function lh(e, t) {
		return ih(4, 2, e, t);
	}
	function uh(e, t) {
		return ih(4, 4, e, t);
	}
	function dh(e, t) {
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
	function fh(e, t, n) {
		n = n == null ? null : n.concat([e]), ih(4, 4, dh.bind(null, t, e), n);
	}
	function J() {}
	function ph(e, t) {
		var n = Ep();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && _p(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function Y(e, t) {
		var n = Ep();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && _p(t, r[1])) return r[0];
		if (r = e(), dp) {
			Ct(!0);
			try {
				e();
			} finally {
				Ct(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function mh(e, t, n) {
		return n === void 0 || op & 0x40000000 && !(by & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = E2(), q.lanes |= e, e2 |= e, n);
	}
	function X(e, t, n, r) {
		return us(n, t) ? n : _f.current === null ? !(op & 106) || op & 0x40000000 && !(by & 261930) ? (Sg = !0, e.memoizedState = n) : (e = E2(), q.lanes |= e, e2 |= e, t) : (e = mh(e, n, r), us(e, t) || (Sg = !0), e);
	}
	function hh(e, t, n, r, i) {
		var a = pe.p;
		pe.p = a !== 0 && 8 > a ? a : 8;
		var o = L.T, s = {};
		s.types = o === null ? null : o.types, L.T = s, Z(e, !1, t, n);
		try {
			var c = i(), l = L.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? Eh(e, t, sd(c, r), T2(e)) : Eh(e, t, r, T2(e));
		} catch (n) {
			Eh(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, T2());
		} finally {
			pe.p = a, o !== null && s.types !== null && (o.types = s.types), L.T = o;
		}
	}
	function gh() {}
	function _h(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		hh(e, vh(e).queue, t, me, n === null ? gh : function() {
			return yh(e), n(r);
		});
	}
	function vh(e) {
		var t = e.memoizedState;
		if (t !== null) return t;
		t = {
			memoizedState: me,
			baseState: me,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: im,
				lastRenderedState: me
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
				lastRenderedReducer: im,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, (e = e.alternate) !== null && (e.memoizedState = t), t;
	}
	function yh(e) {
		var t = vh(e);
		t.next === null && (t = e.alternate.memoizedState), Eh(e, t.next.queue, {}, T2());
	}
	function bh() {
		return _u(_5);
	}
	function xh() {
		return Ep().memoizedState;
	}
	function Sh() {
		return Ep().memoizedState;
	}
	function Ch(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = T2();
					e = cf(n);
					var r = lf(t, e, n);
					r !== null && (t4(r, t, n), uf(r, t, n)), t = { cache: wu() }, e.payload = t;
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
		}, eg(e) ? tg(t, n) : (n = bc(e, t, n, r)) !== null && (t4(n, e, r), ng(n, t, r));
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
		if (eg(e)) tg(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer) !== null) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, us(s, o)) return yc(e, t, i, 0), vy === null && U(), !1;
			} catch {}
			if ((n = bc(e, t, i, r)) !== null) return t4(n, e, r), ng(n, t, r), !0;
		}
		return !1;
	}
	function Z(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: E3(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, eg(e)) {
			if (t) throw Error(i(479));
		} else (t = bc(e, n, r, 2)) !== null && t4(t, e, 2);
	}
	function eg(e) {
		var t = e.alternate;
		return e === q || t !== null && t === q;
	}
	function tg(e, t) {
		up = lp = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function ng(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, mn(e, n);
		}
	}
	var rg = {
		readContext: _u,
		use: nm,
		useCallback: gp,
		useContext: gp,
		useEffect: gp,
		useImperativeHandle: gp,
		useLayoutEffect: gp,
		useInsertionEffect: gp,
		useMemo: gp,
		useReducer: gp,
		useRef: gp,
		useState: gp,
		useDebugValue: gp,
		useDeferredValue: gp,
		useTransition: gp,
		useSyncExternalStore: gp,
		useId: gp,
		useHostTransitionStatus: gp,
		useFormState: gp,
		useActionState: gp,
		useOptimistic: gp,
		useMemoCache: gp,
		useCacheRefresh: gp,
		useEffectEvent: gp
	}, ig = {
		readContext: _u,
		use: nm,
		useCallback: function(e, t) {
			return Tp().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: _u,
		useEffect: ah,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), rh(4194308, 4, dh.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return rh(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			rh(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = Tp();
			t = t === void 0 ? null : t;
			var r = e();
			if (dp) {
				Ct(!0);
				try {
					e();
				} finally {
					Ct(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = Tp();
			if (n !== void 0) {
				var i = n(t);
				if (dp) {
					Ct(!0);
					try {
						n(t);
					} finally {
						Ct(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = wh.bind(null, q, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = Tp();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = mm(e);
			var t = e.queue, n = Th.bind(null, q, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: J,
		useDeferredValue: function(e, t) {
			return mh(Tp(), e, t);
		},
		useTransition: function() {
			var e = mm(!1);
			return e = hh.bind(null, q, e.queue, !0, !1), Tp().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = q, a = Tp();
			if (G) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), vy === null) throw Error(i(349));
				by & 127 || lm(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, ah(dm.bind(null, r, o, e), [e]), r.flags |= 2048, th(9, { destroy: void 0 }, um.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = Tp(), t = vy.identifierPrefix;
			if (G) {
				var n = _l, r = gl;
				n = (r & ~(1 << 32 - wt(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = fp++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = hp++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: bh,
		useFormState: Cm,
		useActionState: Cm,
		useOptimistic: function(e) {
			var t = Tp();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = Z.bind(null, q, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: rm,
		useCacheRefresh: function() {
			return Tp().memoizedState = Ch.bind(null, q);
		},
		useEffectEvent: function(e) {
			var t = Tp(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (_y & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, ag = {
		readContext: _u,
		use: nm,
		useCallback: ph,
		useContext: _u,
		useEffect: oh,
		useImperativeHandle: fh,
		useInsertionEffect: lh,
		useLayoutEffect: uh,
		useMemo: Y,
		useReducer: am,
		useRef: nh,
		useState: function() {
			return am(im);
		},
		useDebugValue: J,
		useDeferredValue: function(e, t) {
			return X(Ep(), sp.memoizedState, e, t);
		},
		useTransition: function() {
			var e = am(im)[0], t = Ep().memoizedState;
			return [typeof e == "boolean" ? e : tm(e), t];
		},
		useSyncExternalStore: cm,
		useId: xh,
		useHostTransitionStatus: bh,
		useFormState: wm,
		useActionState: wm,
		useOptimistic: function(e, t) {
			return hm(Ep(), sp, e, t);
		},
		useMemoCache: rm,
		useCacheRefresh: Sh,
		useEffectEvent: ch
	}, og = {
		readContext: _u,
		use: nm,
		useCallback: ph,
		useContext: _u,
		useEffect: oh,
		useImperativeHandle: fh,
		useInsertionEffect: lh,
		useLayoutEffect: uh,
		useMemo: Y,
		useReducer: sm,
		useRef: nh,
		useState: function() {
			return sm(im);
		},
		useDebugValue: J,
		useDeferredValue: function(e, t) {
			var n = Ep();
			return sp === null ? mh(n, e, t) : X(n, sp.memoizedState, e, t);
		},
		useTransition: function() {
			var e = sm(im)[0], t = Ep().memoizedState;
			return [typeof e == "boolean" ? e : tm(e), t];
		},
		useSyncExternalStore: cm,
		useId: xh,
		useHostTransitionStatus: bh,
		useFormState: eh,
		useActionState: eh,
		useOptimistic: function(e, t) {
			var n = Ep();
			return sp === null ? (n.baseState = e, [e, n.queue.dispatch]) : hm(n, sp, e, t);
		},
		useMemoCache: rm,
		useCacheRefresh: Sh,
		useEffectEvent: ch
	};
	function sg(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : E({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var cg = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = T2(), i = cf(r);
			i.payload = t, n != null && (i.callback = n), (t = lf(e, i, r)) !== null && (t4(t, e, r), uf(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = T2(), i = cf(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), (t = lf(e, i, r)) !== null && (t4(t, e, r), uf(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = T2(), r = cf(n);
			r.tag = 2, t != null && (r.callback = t), (t = lf(e, r, n)) !== null && (t4(t, e, n), uf(t, e, n));
		}
	};
	function lg(e, t, n, r, i, a, o) {
		return typeof (e = e.stateNode).shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !ds(n, r) || !ds(i, a) : !0;
	}
	function ug(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && cg.enqueueReplaceState(t, t.state, null);
	}
	function dg(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = E({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function fg(e) {
		hc(e);
	}
	function pg(e) {
		console.error(e);
	}
	function mg(e) {
		hc(e);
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
		return n = cf(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			hg(e, t);
		}, n;
	}
	function vg(e) {
		return e = cf(e), e.tag = 3, e;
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
			if ((t = n.alternate) !== null && mu(t, n, a, !0), (n = Sf.current) !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return Cf === null ? p4() : n.alternate === null && Ey === 0 && (Ey = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === gd ? n.flags |= 16384 : ((t = n.updateQueue) === null ? n.updateQueue = new Set([r]) : t.add(r), c3(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === gd ? n.flags |= 16384 : ((t = n.updateQueue) === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue) === null ? t.retryQueue = new Set([r]) : n.add(r), c3(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return c3(e, r, a), p4(), !1;
		}
		if (G) return (t = Sf.current) === null ? (r !== eu && (t = Error(i(423), { cause: r }), su(cl(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = cl(r, n), a = _g(e.stateNode, r, a), df(e, a), Ey !== 4 && (Ey = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== eu && (e = Error(i(422), { cause: r }), su(cl(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = cl(o, n), a2 === null ? a2 = [o] : a2.push(o), Ey !== 4 && (Ey = 2), t === null) return !0;
		r = cl(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = _g(n.stateNode, r, e), df(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (f2 === null || !f2.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = vg(a), yg(a, e, n, r), df(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var xg = Error(i(461)), Sg = !1;
	function Cg(e, t, n, r) {
		t.child = e === null ? rf(t, null, n, r) : nf(t, e.child, n, r);
	}
	function wg(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return gu(t), r = vp(e, t, n, o, a, i), s = Sp(), e !== null && !Sg ? (Cp(e, t, i), w_(e, t, i)) : (G && s && bl(t), t.flags |= 1, Cg(e, t, r, i), t.child);
	}
	function Tg(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !Ec(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Eg(e, t, a, r, i)) : (e = nl(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !T_(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? ds : n, n(o, r) && e.ref === t.ref) return w_(e, t, i);
		}
		return t.flags |= 1, e = el(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function Eg(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (ds(a, r) && e.ref === t.ref) {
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
			}, e !== null && dd(t, a === null ? null : a.cachePool), a === null ? bf() : yf(t, a), Ef(t);
			else return r = t.lanes = 536870912, n_(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && dd(t, null), bf(), ep()) : (dd(t, a.cachePool), yf(t, a), ep(), t.memoizedState = null);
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
		var a = ud();
		return a = a === null ? null : {
			parent: Cu._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && dd(t, null), bf(), Ef(t), e !== null && mu(e, t, r, !0), t.childLanes = i, null;
	}
	function r_(e, t) {
		return t = h_({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function i_(e, t, n) {
		return nf(t, e.child, null, n), e = r_(t, t.pendingProps), e.flags |= 2, tp(t), t.memoizedState = null, e;
	}
	function a_(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (G) {
				if (r.mode === "hidden") return e = r_(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, t_(null, e);
				if (Tf(t), (e = wl) ? (e = T8(e, El), (e = e !== null && e.data === "&" ? e : null) !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: hl === null ? null : {
						id: gl,
						overflow: _l
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = al(e), n.return = t, t.child = n, Cl = t, wl = null)) : e = null, e === null) throw tu(t);
				return t.lanes = 536870912, null;
			}
			return r_(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (Tf(t), a) {
				if (t.flags & 256) t.flags &= -257, t = i_(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (Sg || mu(e, t, n, !1), a = (n & e.childLanes) !== 0, Sg || a) {
				if (_f.current === null) {
					if ((r = vy) !== null && (s = hn(r, n)) !== 0 && s !== o.retryLane) throw o.retryLane = s, W(e, s), t4(r, e, s), xg;
					p4();
				}
				t = i_(e, t, n);
			} else e = o.treeContext, wl = nx(s.nextSibling), Cl = t, G = !0, Tl = null, El = !1, e !== null && Sl(t, e), t = r_(t, r), t.flags |= 0x8001000;
			return t;
		}
		return e = el(e.child, {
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
		return gu(t), n = vp(e, t, n, r, void 0, i), r = Sp(), e !== null && !Sg ? (Cp(e, t, i), w_(e, t, i)) : (G && r && bl(t), t.flags |= 1, Cg(e, t, n, i), t.child);
	}
	function c_(e, t, n, r, i, a) {
		return gu(t), t.updateQueue = null, n = bp(t, r, n, i), yp(e), r = Sp(), e !== null && !Sg ? (Cp(e, t, a), w_(e, t, a)) : (G && r && bl(t), t.flags |= 1, Cg(e, t, n, a), t.child);
	}
	function l_(e, t, n, r, i) {
		if (gu(t), t.stateNode === null) {
			var a = Cc, o = n.contextType;
			typeof o == "object" && o && (a = _u(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = cg, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, of(t), o = n.contextType, a.context = typeof o == "object" && o ? _u(o) : Cc, a.state = t.memoizedState, typeof (o = n.getDerivedStateFromProps) == "function" && (sg(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && cg.enqueueReplaceState(a, a.state, null), mf(t, r, a, i), pf(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = dg(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = Cc, typeof u == "object" && u && (o = _u(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && ug(t, a, r, o), af = !1;
			var f = t.memoizedState;
			a.state = f, mf(t, r, a, i), pf(), l = t.memoizedState, s || f !== l || af ? (typeof d == "function" && (sg(t, n, d, r), l = t.memoizedState), (c = af || lg(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, sf(e, t), o = t.memoizedProps, u = dg(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = Cc, typeof l == "object" && l && (c = _u(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && ug(t, a, r, c), af = !1, f = t.memoizedState, a.state = f, mf(t, r, a, i), pf();
			var p = t.memoizedState;
			o !== d || f !== p || af || e !== null && e.dependencies !== null && hu(e.dependencies) ? (typeof s == "function" && (sg(t, n, s, r), p = t.memoizedState), (u = af || lg(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && hu(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, o_(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = nf(t, e.child, null, i), t.child = nf(t, null, n, i)) : Cg(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = w_(e, t, i), e;
	}
	function u_(e, t, n, r) {
		return au(), t.flags |= 256, Cg(e, t, n, r), t.child;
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
			cachePool: fd()
		};
	}
	function p_(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= r2), e;
	}
	function m_(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(np.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (G) {
				if (i ? wf(t) : ep(), (e = wl) ? (e = T8(e, El), (e = e !== null && e.data !== "&" ? e : null) !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: hl === null ? null : {
						id: gl,
						overflow: _l
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = al(e), n.return = t, t.child = n, Cl = t, wl = null)) : e = null, e === null) throw tu(t);
				return t.lanes = ex(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (ep(), i = t.mode, a = h_({
				mode: "hidden",
				children: a
			}, i), r = rl(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = f_(n), r.childLanes = p_(e, o, n), t.memoizedState = d_, t_(null, r)) : (wf(t), Q(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return __(e, t, a, o, r, c, s, n);
		}
		return i ? (ep(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = el(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 0x47f00000, c === null ? (i = rl(i, a, n, null), i.flags |= 2) : i = el(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, t_(null, r), r = t.child, (i = e.child.memoizedState) === null ? i = f_(n) : ((a = i.cachePool) === null ? a = fd() : (s = Cu._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = p_(e, o, n), t.memoizedState = d_, t_(e.child, r)) : (wf(t), n = e.child, e = n.sibling, n = el(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && ((o = t.deletions) === null ? (t.deletions = [e], t.flags |= 16) : o.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function Q(e, t) {
		return t = h_({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function h_(e, t) {
		return e = Tc(22, e, null, t), e.lanes = 0, e;
	}
	function g_(e, t, n) {
		return nf(t, e.child, null, n), e = Q(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function __(e, t, n, r, a, o, s, c) {
		if (n) return t.flags & 256 ? (wf(t), t.flags &= -257, g_(e, t, c)) : t.memoizedState === null ? (ep(), o = a.fallback, s = t.mode, a = h_({
			mode: "visible",
			children: a.children
		}, s), o = rl(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, nf(t, e.child, null, c), a = t.child, a.memoizedState = f_(c), a.childLanes = p_(e, r, c), t.memoizedState = d_, t_(null, a)) : (ep(), t.child = e.child, t.flags |= 128, null);
		if (wf(t), ex(o)) {
			if (r = o.nextSibling && o.nextSibling.dataset) var l = r.dgst;
			return (r = l) !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, su({
				value: a,
				source: null,
				stack: null
			})), g_(e, t, c);
		}
		if (Sg || mu(e, t, c, !1), r = (c & e.childLanes) !== 0, Sg || r) {
			if (_f.current !== null) return g_(e, t, c);
			if ((r = vy) !== null && (a = hn(r, c)) !== 0 && a !== s.retryLane) throw s.retryLane = a, W(e, a), t4(r, e, a), xg;
			return E8(o) || p4(), g_(e, t, c);
		}
		return E8(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, wl = nx(o.nextSibling), Cl = t, G = !0, Tl = null, El = !1, e !== null && Sl(t, e), t = Q(t, a.children), t.flags |= 0x8001000, t);
	}
	function v_(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), fu(e.return, t, n);
	}
	function y_(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && ap(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function b_(e, t, n, r, i, a) {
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
	function x_(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function S_(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = np.current;
		if (t.flags & 128) return rp(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, rp(t, o), i === "backwards" && e !== null ? (x_(e), Cg(e, t, r, n), x_(e)) : Cg(e, t, r, n), r = G ? fl : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && v_(e, n, t);
			else if (e.tag === 19) v_(e, n, t);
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
				(n = y_(t.child)) === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, x_(t)), b_(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if ((e = i.alternate) !== null && ap(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				b_(t, !0, n, null, a, r);
				break;
			case "together":
				b_(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: (n = y_(t.child)) === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), b_(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function C_(e, t, n) {
		var r = t.pendingProps;
		return uu(t, t.type, r.value), Cg(e, t, r.children, n), t.child;
	}
	function w_(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), e2 |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (mu(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = el(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = el(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function T_(e, t) {
		return (e.lanes & t) !== 0 || !!((e = e.dependencies) !== null && hu(e));
	}
	function E_(e, t, n) {
		switch (t.tag) {
			case 3:
				Ce(t, t.stateNode.containerInfo), uu(t, Cu, e.memoizedState.cache), au();
				break;
			case 27:
			case 5:
				Te(t);
				break;
			case 4:
				Ce(t, t.stateNode.containerInfo);
				break;
			case 10:
				uu(t, t.type, t.memoizedProps.value);
				break;
			case 31:
				if (t.memoizedState !== null) return t.flags |= 128, Tf(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return wf(t), t.flags |= 128, null;
					r = mu(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? m_(e, t, n) : (wf(t), (e = w_(e, t, n)) === null ? null : e.sibling);
				}
				wf(t);
				break;
			case 19:
				if (t.flags & 128) return S_(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (mu(e, t, n, !1), (n & t.childLanes) !== 0), i) {
					if (r) return S_(e, t, n);
					t.flags |= 128;
				}
				if ((i = t.memoizedState) !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), rp(t, np.current), r) break;
				return null;
			case 22: return t.lanes = 0, e_(e, t, n, t.pendingProps);
			case 24: uu(t, Cu, e.memoizedState.cache);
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
		} else Sg = !1, G && t.flags & 1048576 && yl(t, fl, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				e: {
					var r = t.pendingProps;
					if (e = yd(t.elementType), t.type = e, typeof e == "function") Ec(e) ? (r = dg(e, r), t.tag = 1, t = l_(null, t, e, r, n)) : (t.tag = 0, t = s_(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === ee) {
								t.tag = 11, t = wg(null, t, e, r, n);
								break e;
							}
							if (a === ne) {
								t.tag = 14, t = Tg(null, t, e, r, n);
								break e;
							}
							if (a === P) {
								t.tag = 10, t.type = e, t = C_(null, t, n);
								break e;
							}
						}
						throw t = de(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return s_(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = dg(r, t.pendingProps), l_(e, t, r, a, n);
			case 3:
				e: {
					if (Ce(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, sf(e, t), mf(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, uu(t, Cu, r), r !== o.cache && pu(t, [Cu], n, !0), pf(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = u_(e, t, r, n);
							break e;
						}
						if (r !== a) {
							a = cl(Error(i(424)), t), su(a), t = u_(e, t, r, n);
							break e;
						}
						for (e = (e = t.stateNode.containerInfo).nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, wl = nx(e.firstChild), Cl = t, G = !0, Tl = null, El = !0, n = rf(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling;
					} else {
						if (au(), r === a) {
							t = w_(e, t, n);
							break e;
						}
						Cg(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return o_(e, t), e === null ? (n = gx(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : G || (t.stateNode = ob(t.type, t.pendingProps, xe.current, t)) : t.memoizedState = gx(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return Te(t), e === null && G && (r = t.stateNode = sx(t.type, t.pendingProps, xe.current), Cl = t, El = !0, a = wl, hb(t.type) ? (rx = a, wl = nx(r.firstChild)) : wl = a), Cg(e, t, t.pendingProps.children, n), o_(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && G && ((a = r = wl) && ((r = C8(r, t.type, t.pendingProps, El)) === null ? a = !1 : (t.stateNode = r, Cl = t, wl = nx(r.firstChild), El = !1, a = !0)), a || tu(t)), Te(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, sb(a, o) ? r = null : s !== null && sb(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = vp(e, t, xp, null, null, n), _5._currentValue = a), o_(e, t), Cg(e, t, r, n), t.child;
			case 6: return e === null && G && ((e = n = wl) && ((n = w8(n, t.pendingProps, El)) === null ? e = !1 : (t.stateNode = n, Cl = t, wl = null, e = !0)), e || tu(t)), null;
			case 13: return m_(e, t, n);
			case 4: return Ce(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = nf(t, null, r, n) : Cg(e, t, r, n), t.child;
			case 11: return wg(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, o_(e, t), Cg(e, t, r, n), t.child;
			case 8:
			case 12: return Cg(e, t, t.pendingProps.children, n), t.child;
			case 10: return C_(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, gu(t), a = _u(a), r = r(a), t.flags |= 1, Cg(e, t, r, n), t.child;
			case 14: return Tg(e, t, t.type, t.pendingProps, n);
			case 15: return Eg(e, t, t.type, t.pendingProps, n);
			case 19: return S_(e, t, n);
			case 31: return a_(e, t, n);
			case 22: return e_(e, t, n, t.pendingProps);
			case 24: return gu(t), r = _u(Cu), e === null ? ((a = ud()) === null && (a = vy, o = wu(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, of(t), uu(t, Cu, a)) : ((e.lanes & n) !== 0 && (sf(e, t), mf(t, null, null, n), pf()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, uu(t, Cu, r), r !== a.cache && pu(t, [Cu], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), uu(t, Cu, r))), Cg(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), (r = t.pendingProps).name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : G && bl(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : o_(e, t), Cg(e, t, r.children, n), t.child;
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
				else throw bd = gd, md;
			}
		} else e.flags &= -16777217;
	}
	function r1(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !a5(t)) {
			if (u4()) e.flags |= 8192;
			else throw bd = gd, md;
		}
	}
	function i1(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : ln(), e.lanes |= t, i2 |= t);
	}
	function a1(e, t) {
		if (!G) switch (e.tailMode) {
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
		switch (xl(t), t.tag) {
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
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), du(Cu), we(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (iu(t) ? t1(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, ou())), o1(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (t1(t), o === null ? (o1(t), n1(t, a, null, r, n)) : (o1(t), r1(t, o))) : o ? o === e.memoizedState ? (o1(t), t.flags &= -16777217) : (t1(t), o1(t), r1(t, o)) : ((e = e.memoizedProps) !== r && t1(t), o1(t), n1(t, a, e, r, n)), null;
			case 27:
				if (Ee(t), n = xe.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && t1(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return o1(t), t.subtreeFlags &= -33554433, null;
					}
					e = ye.current, iu(t) ? nu(t, e) : (e = sx(a, r, n), t.stateNode = e, t1(t));
				}
				return o1(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (Ee(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && t1(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return o1(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = ye.current, iu(t)) nu(t, o);
					else {
						var s = rb(xe.current);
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
						o[xn] = t, o[Sn] = r;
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
					if (e = xe.current, iu(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, (a = Cl) !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[xn] = t, (e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || b6(e.nodeValue, n))) || tu(t, !0);
					} else e = rb(e).createTextNode(r), e[xn] = t, t.stateNode = e;
				}
				return o1(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = iu(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(557));
							e[xn] = t;
						} else au(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						o1(t), e = !1;
					} else n = ou(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (tp(t), t) : (tp(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return o1(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = iu(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, !(a = a === null ? null : a.dehydrated)) throw Error(i(317));
							a[xn] = t;
						} else au(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						o1(t), a = !1;
					} else a = ou(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (tp(t), t) : (tp(t), null);
				}
				return tp(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), i1(t, t.updateQueue), o1(t), null);
			case 4: return we(), e === null && u6(t.stateNode.containerInfo), t.flags |= 67108864, o1(t), null;
			case 10: return du(t.type), o1(t), null;
			case 19:
				if (ip(t), (r = t.memoizedState) === null) return o1(t), null;
				if (a = !!(t.flags & 128), (o = r.rendering) === null) {
					if (a) a1(r, !1);
					else {
						if (Ey !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if ((o = ap(e)) !== null) {
								for (t.flags |= 128, a1(r, !1), e = o.updateQueue, t.updateQueue = e, i1(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) tl(n, e), n = n.sibling;
								return rp(t, np.current & 1 | 2), G && vl(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && ft() > u2 && (t.flags |= 128, a = !0, a1(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if ((e = ap(o)) !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, i1(t, e), a1(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !G) return o1(t), null;
						} else 2 * ft() - r.renderingStartTime > u2 && n !== 536870912 && (t.flags |= 128, a = !0, a1(r, !1), t.lanes = 4194304);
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
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = ft(), e.sibling = null, o = np.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || G ? rp(t, o) : (n = o, ve(Sf, t), ve(np, n), Cf === null && (Cf = t)), G && vl(t, r.treeForkCount), e;
				}
				return o1(t), null;
			case 22:
			case 23: return tp(t), xf(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (o1(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : o1(t), (n = t.updateQueue) !== null && i1(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && R(ld), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), du(Cu), o1(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, o1(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function c1(e, t) {
		switch (xl(t), t.tag) {
			case 1: return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return du(Cu), we(), (e = t.flags) & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return Ee(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (tp(t), t.alternate === null) throw Error(i(340));
					au();
				}
				return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (tp(t), (e = t.memoizedState) !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					au();
				}
				return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return ip(t), (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, (e = t.memoizedState) !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return we(), null;
			case 10: return du(t.type), null;
			case 22:
			case 23: return tp(t), xf(), e !== null && R(ld), (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return du(Cu), null;
			default: return null;
		}
	}
	function l1(e, t) {
		switch (xl(t), t.tag) {
			case 3:
				du(Cu), we();
				break;
			case 26:
			case 27:
			case 5:
				Ee(t);
				break;
			case 4:
				we();
				break;
			case 31:
				t.memoizedState !== null && tp(t);
				break;
			case 13:
				tp(t);
				break;
			case 19:
				ip(t);
				break;
			case 10:
				du(t.type);
				break;
			case 22:
			case 23:
				tp(t), xf(), e !== null && R(ld);
				break;
			case 24: du(Cu);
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
				gf(t, n);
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
						var i = e.stateNode, a = fc(e.memoizedProps, i);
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
			T6(r, e.type, n, t), r[Sn] = t;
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
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : ((t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).appendChild(i), (n = n._reactRootContainer) != null || t.onclick !== null || (t.onclick = _i)), g1(e, r), vr = !0;
		else if (i !== 4 && (i === 27 && (g1(e, r), r = null, hb(e.type) && (n = e.stateNode, t = null)), (e = e.child) !== null)) for (T1(e, t, n, r), e = e.sibling; e !== null;) T1(e, t, n, r), e = e.sibling;
	}
	function E1(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), g1(e, r), vr = !0;
		else if (i !== 4 && (i === 27 && (g1(e, r), r = null, hb(e.type) && (n = e.stateNode)), (e = e.child) !== null)) for (E1(e, t, n, r), e = e.sibling; e !== null;) E1(e, t, n, r), e = e.sibling;
	}
	function e0(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			C6(t, r, n), t[xn] = e, t[Sn] = n;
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
				(t = mc(t.default, t.share)) !== "none" && (s0(e, n, t, null, !1) || l0(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function d0(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = fc(r, n), a = mc(r.default, n.paired ? r.share : r.enter);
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
								var a = mc(n.default, n.share);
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
			var t = e.memoizedProps, n = fc(t, e.stateNode), r = n0 === null ? void 0 : n0.get(n), i = mc(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (s0(e, n, i, null, !1) ? r === void 0 ? e4(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, n0.delete(n), e4(e, t.onShare)) : l0(e.child, !1)), n0 !== null && f0(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) p0(e), e = e.sibling;
		else n0 !== null && f0(e);
	}
	function m0(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = fc(t, e.stateNode);
				t = mc(t.default, t.update), e.flags &= -5, t !== "none" && s0(e, n, t, e.memoizedState = [], !1);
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
				var n = e.memoizedProps, r = e.stateNode, i = fc(n, r), a = mc(n.default, n.update);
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
		if (e = e.containerInfo, tb = T5, e = hs(e), gs(e)) {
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
					n && r !== null && (n = fc(r.memoizedProps, r.stateNode), a = t.memoizedProps, (a = mc(a.default, a.update)) !== "none" && s0(r, n, a, r.memoizedState = [], !0));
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
						gf(e, t);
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
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, vr = !0;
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
		t !== null && (e.alternate = null, lv(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode) !== null && rr(t), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var uv = null, dv = !1;
	function fv(e, t, n) {
		for (n = n.child; n !== null;) pv(e, t, n), n = n.sibling;
	}
	function pv(e, t, n) {
		if (St && typeof St.onCommitFiberUnmount == "function") try {
			St.onCommitFiberUnmount(xt, n);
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
						(uv.nodeType === 9 ? uv.body : uv.nodeName === "HTML" ? uv.ownerDocument.body : uv).removeChild(n.stateNode), vr = !0;
					} catch (e) {
						s3(n, t, e);
					}
					else try {
						uv.removeChild(n.stateNode), vr = !0;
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
												(!(r = a.getElementsByTagName("title")[0]) || r[tr] || r[xn] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), C6(r, t, n), r[xn] = e, cr(r), t = r;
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
										r[xn] = e, cr(r), t = r;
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
						li(t, ""), vr = !0;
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
						n.nodeValue = t, vr = !0;
					} catch (t) {
						s3(e, e.return, t);
					}
				}
				break;
			case 3:
				if (vr = !1, e5 = null, o = yv, yv = fx(t.containerInfo), vv(t, e, n), yv = o, xv(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					w7(t.containerInfo);
				} catch (t) {
					s3(e, e.return, t);
				}
				C0 && (C0 = !1, Sv(e)), vr = !1;
				break;
			case 4:
				a = S0, S0 = b0, r = yr(), o = yv, yv = fx(e.stateNode.containerInfo), vv(t, e, n), xv(e), yv = o, vr && ev && (tv = !0), vr = r, S0 = a;
				break;
			case 12:
				vv(t, e, n), xv(e);
				break;
			case 31:
				vv(t, e, n), xv(e), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, _v(e, t));
				break;
			case 13:
				vv(t, e, n), xv(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (c2 = ft()), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, _v(e, t));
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
				a & 512 && (x0 || r === null || h1(r, r.return)), a = yr(), o = ev, s = (n & 335544064) === n, c = e.memoizedProps, ev = s && mc(c.default, c.update) !== "none", vv(t, e, n), xv(e), s && r !== null && vr && (e.flags |= 4), ev = o, vr = a;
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
						n.flags & 32 && (li(l, ""), n.flags &= -33), E1(e, w1(e), l, s);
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
				t = fc(a, o), o = fc(n.memoizedProps, o);
				var s = mc(a.default, a.update);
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
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) hf(l[i], c);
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
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Tu(n));
	}
	function ny(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), (t = t.memoizedState.cache) !== e && (t.refCount++, e != null && Tu(e));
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
				ry(e, t, n, r), i && nv && (e = e.containerInfo, (e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e).style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), (e = e.ownerDocument.documentElement) !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), (t = t.memoizedState.cache) !== a && (t.refCount++, a != null && Tu(a)));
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
				case 24: Tu(n.memoizedState.cache);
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
			var t = _u(Cu), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return _u(Cu).controller.signal;
		}
	}, gy = typeof WeakMap == "function" ? WeakMap : Map, _y = 0, vy = null, yy = null, by = 0, xy = 0, Sy = null, Cy = !1, wy = !1, Ty = !1, $ = 0, Ey = 0, e2 = 0, t2 = 0, n2 = 0, r2 = 0, i2 = 0, a2 = null, o2 = null, s2 = !1, c2 = 0, l2 = 0, u2 = 1e400, d2 = null, f2 = null, p2 = 0, m2 = null, h2 = null, g2 = 0, _2 = 0, v2 = null, y2 = null, b2 = null, x2 = null, S2 = null, C2 = 0, w2 = null;
	function T2() {
		return _y & 2 && by !== 0 ? by & -by : L.T === null ? vn() : E3();
	}
	function E2() {
		if (r2 === 0) {
			if (!(by & 536870912) || G) {
				var e = tn;
				!((tn <<= 1) & 3932160) && (tn = 262144), r2 = e;
			} else r2 = 536870912;
		}
		return (e = Sf.current) !== null && (e.flags |= 32), r2;
	}
	function e4(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = e8(fc(e.memoizedProps, n))), x2 === null && (x2 = []), x2.push(t.bind(null, r));
		}
	}
	function t4(e, t, n) {
		(e === vy && (xy === 2 || xy === 9) || e.cancelPendingCommit !== null) && (c4(e, 0), a4(e, by, r2, !1)), dn(e, n), _y & 2 && e === vy || (e === vy && (!(_y & 2) && (t2 |= n), Ey === 4 && a4(e, by, r2, !1)), y3(e));
	}
	function n4(e, t, n) {
		if (_y & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || on(e, t), a = r ? g4(e, t) : m4(e, t, !0), o = r;
		do {
			if (a === 0) {
				wy && !r && a4(e, t, 0, !1);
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
								if (Ty && !l) {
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
							a4(r, t, r2, !Cy);
							break e;
						case 2:
							o2 = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(i(329));
					}
					if ((t & 62914560) === t && (a = c2 + 300 - ft(), 10 < a)) {
						if (a4(r, t, r2, !Cy), an(r, 0, !0) !== 0) break e;
						g2 = t, r.timeoutHandle = lb(r4.bind(null, r, n, o2, d2, s2, t, r2, t2, i2, Cy, o, "Throttled", -0, 0), a);
						break e;
					}
					r4(r, n, o2, d2, s2, t, r2, t2, i2, Cy, o, null, -0, 0);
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
			unsuspend: _i
		}, n0 = null, ly(t, a, d), h && (m = d, h = e.containerInfo, (h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition) != null && (m.count++, m.waitingForViewTransition = !0, m = f5.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? c2 - ft() : (a & 4194048) === a ? l2 - ft() : 0, (m = u5(d, m)) !== null) ? (g2 = a, e.cancelPendingCommit = m(C4.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), a4(e, a, o, !l)) : C4(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function i4(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue) !== null && (n = n.stores) !== null) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!us(a(), i)) return !1;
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
		t = sn(e, t), t &= ~n2, t &= ~t2, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - wt(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && pn(e, n, t);
	}
	function o4() {
		return _y & 6 ? !0 : (b3(0, !1), !1);
	}
	function s4() {
		if (yy !== null) {
			if (xy === 0) var e = yy.return;
			else e = yy, K = lu = null, wp(e), Cd = null, wd = 0, e = yy;
			for (; e !== null;) l1(e.alternate, e), e = e.return;
			yy = null;
		}
	}
	function c4(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, ub(n)), (n = e.cancelPendingCommit) !== null && (e.cancelPendingCommit = null, n()), g2 = 0, s4(), vy = e, yy = n = el(e.current, null), by = t, xy = 0, Sy = null, Cy = !1, wy = on(e, t), Ty = !1, i2 = r2 = n2 = t2 = e2 = Ey = 0, o2 = a2 = null, s2 = !1, $ = sn(e, t), U(), n;
	}
	function l4(e, t) {
		q = null, L.H = rg, t === pd || t === hd ? (t = xd(), xy = 3) : t === md ? (t = xd(), xy = 4) : xy = t === xg ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, Sy = t, yy === null && (Ey = 1, hg(e, cl(t, e.current)));
	}
	function u4() {
		var e = Sf.current;
		return e === null ? !0 : (by & 4194048) === by ? Cf === null : (by & 62914560) === by || by & 536870912 ? e === Cf : !1;
	}
	function d4() {
		var e = L.H;
		return L.H = rg, e === null ? rg : e;
	}
	function f4() {
		var e = L.A;
		return L.A = hy, e;
	}
	function p4() {
		Ey = 4, Cy || (by & 4194048) !== by && Sf.current !== null || (wy = !0), !(e2 & 0x7ffffff) && !(t2 & 0x7ffffff) || vy === null || a4(vy, by, r2, !1);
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
					var s = yy, c = Sy;
					switch (xy) {
						case 8:
							s4(), o = 6;
							break e;
						case 3:
						case 2:
						case 9:
						case 6:
							Sf.current === null && (t = !0);
							var l = xy;
							if (xy = 0, Sy = null, b4(e, s, c, l), n && wy) {
								o = 0;
								break e;
							}
							break;
						default: l = xy, xy = 0, Sy = null, b4(e, s, c, l);
					}
				}
				h4(), o = Ey;
				break;
			} catch (t) {
				l4(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, K = lu = null, _y = r, L.H = i, L.A = a, yy === null && (vy = null, by = 0, U()), o;
	}
	function h4() {
		for (; yy !== null;) v4(yy);
	}
	function g4(e, t) {
		var n = _y;
		_y |= 2;
		var r = d4(), a = f4();
		vy !== e || by !== t ? (d2 = null, u2 = ft() + 500, c4(e, t)) : wy = on(e, t);
		e: do
			try {
				if (xy !== 0 && yy !== null) {
					t = yy;
					var o = Sy;
					t: switch (xy) {
						case 1:
							xy = 0, Sy = null, b4(e, t, o, 1);
							break;
						case 2:
						case 9:
							if (_d(o)) {
								xy = 0, Sy = null, y4(t);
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
							_d(o) ? (xy = 0, Sy = null, y4(t)) : (xy = 0, Sy = null, b4(e, t, o, 7));
							break;
						case 5:
							var s = null;
							switch (yy.tag) {
								case 26: s = yy.memoizedState;
								case 5:
								case 27:
									var c = yy;
									if (s ? a5(s) : c.stateNode.complete) {
										xy = 0, Sy = null;
										var l = c.sibling;
										if (l !== null) yy = l;
										else {
											var u = c.return;
											u === null ? yy = null : (yy = u, x4(u));
										}
										break t;
									}
							}
							xy = 0, Sy = null, b4(e, t, o, 5);
							break;
						case 6:
							xy = 0, Sy = null, b4(e, t, o, 6);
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
		return K = lu = null, L.H = r, L.A = a, _y = n, yy === null ? (vy = null, by = 0, U(), Ey) : 0;
	}
	function _4() {
		for (; yy !== null && !ut();) v4(yy);
	}
	function v4(e) {
		var t = e1(e.alternate, e, $);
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
				wp(t);
				var r = t;
				r === Cl && (G ? (ru(r), r.tag === 5 && r.stateNode != null && (wl = r.stateNode)) : (ru(r), G = !0));
			default: l1(n, t), t = yy = tl(t, $), t = e1(n, t, $);
		}
		e.memoizedProps = e.pendingProps, t === null ? x4(e) : yy = t;
	}
	function b4(e, t, n, r) {
		K = lu = null, wp(t), Cd = null, wd = 0;
		var i = t.return;
		try {
			if (bg(e, i, t, n, by)) {
				Ey = 1, hg(e, cl(n, e.current)), yy = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw yy = i, t;
			Ey = 1, hg(e, cl(n, e.current)), yy = null;
			return;
		}
		t.flags & 32768 ? (G || r === 1 ? e = !0 : wy || by & 536870912 ? e = !1 : (Cy = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = Sf.current) !== null && r.tag === 13 && (r.flags |= 16384)), S4(t, e)) : x4(t);
	}
	function x4(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				S4(t, Cy);
				return;
			}
			e = t.return;
			var n = s1(t.alternate, t, $);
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
		if (_2 = s, s |= vc, fn(e, n, s, r, i, a), x2 = null, (n & 335544064) === n ? (S2 = function(e) {
			var t = e.transitionTypes;
			return e.transitionTypes = null, t;
		}(e), r = 10262) : (S2 = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, function(e, t) {
			return ct(e, t);
		}(gt, function() {
			return a3(), null;
		})) : (e.callbackNode = null, e.callbackPriority = 0), t0 = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
			r = L.T, L.T = null, i = pe.p, pe.p = 2, a = _y, _y |= 4;
			try {
				rv(e, t, n);
			} finally {
				_y = a, pe.p = i, L.T = r;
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
				r = L.T, L.T = null;
				var i = pe.p;
				pe.p = 2;
				var a = _y;
				_y |= 4;
				try {
					ev = tv = !1, bv(t, e, n), n = nb;
					var o = hs(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && ms(s.ownerDocument.documentElement, s)) {
						if (c !== null && gs(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = ps(s, h), v = ps(s, g);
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
					_y = a, pe.p = i, L.T = r;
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
				n = L.T, L.T = null;
				var r = pe.p;
				pe.p = 2;
				var i = _y;
				_y |= 4;
				try {
					av(e, t.alternate, t);
				} finally {
					_y = i, pe.p = r, L.T = n;
				}
			}
			p2 = 3;
		}
	}
	function n3() {
		if (p2 === 4 || p2 === 3) {
			p2 = 0;
			var e = b2;
			b2 = null, dt();
			var t = m2, n = h2, r = g2, i = y2, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? p2 = 5 : (p2 = 0, h2 = m2 = null, r3(t, t.pendingLanes)), (a = t.pendingLanes) === 0 && (f2 = null), _n(r), n = n.stateNode, St && typeof St.onCommitFiberRoot == "function") try {
				St.onCommitFiberRoot(xt, n, void 0, (n.current.flags & 128) == 128);
			} catch {}
			if (i !== null) {
				n = L.T, a = pe.p, pe.p = 2, L.T = null;
				try {
					for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
						var c = i[s];
						o(c.value, { componentStack: c.stack });
					}
				} finally {
					L.T = n, pe.p = a;
				}
			}
			if (i = x2, o = S2, S2 = null, i !== null && (x2 = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) (n = (0, i[c])(o)) !== void 0 && e.finished.finally(n);
			g2 & 3 && i3(), y3(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === w2 ? C2++ : (C2 = 0, w2 = t) : (C2 = 0, w2 = null), b3(0, !1);
		}
	}
	function r3(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache) != null && (e.pooledCache = null, Tu(t));
	}
	function i3() {
		return b2 !== null && (b2.skipTransition(), b2 = null), e3(), t3(), n3(), a3();
	}
	function a3() {
		if (p2 !== 5) return !1;
		var e = m2, t = _2;
		_2 = 0;
		var n = _n(g2), r = L.T, a = pe.p;
		try {
			pe.p = 32 > n ? 32 : n, L.T = null, n = v2, v2 = null;
			var o = m2, s = g2;
			if (p2 = 0, h2 = m2 = null, g2 = 0, _y & 6) throw Error(i(331));
			var c = _y;
			if (_y |= 4, fy(o.current), iy(o, o.current, s, n), _y = c, b3(0, !1), St && typeof St.onPostCommitFiberRoot == "function") try {
				St.onPostCommitFiberRoot(xt, o);
			} catch {}
			return !0;
		} finally {
			pe.p = a, L.T = r, r3(e, t);
		}
	}
	function o3(e, t, n) {
		t = cl(n, t), t = _g(e.stateNode, t, 2), (e = lf(e, t, 2)) !== null && (dn(e, 2), y3(e));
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
					e = cl(n, e), n = vg(2), (r = lf(t, n, 2)) !== null && (yg(n, r, t, e), dn(r, 2), y3(r));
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
		i.has(n) || (Ty = !0, i.add(n), e = l3.bind(null, e, t, n), t.then(e, e));
	}
	function l3(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, vy === e && (by & n) === n && (Ey === 4 || Ey === 3 && (by & 62914560) === by && 300 > ft() - c2 ? _y & 2 ? n2 |= n : c4(e, 0) : n2 |= n, i2 === by && (i2 = 0)), y3(e);
	}
	function u3(e, t) {
		t === 0 && (t = ln()), (e = W(e, t)) !== null && (dn(e, t), y3(e));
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
			_y & 6 ? ct(mt, x3) : S3();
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
								a = (1 << 31 - wt(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 0xc000095 ? a & 0xc000095 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, T3(r, a));
						} else a = by, !((a = an(r, r === vy ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1)) & 3) || on(r, a) || (n = !0, T3(r, a));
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
		for (var t = ft(), n = null, r = p3; r !== null;) {
			var i = r.next, a = C3(r, t);
			a === 0 ? (r.next = null, n === null ? p3 = i : n.next = i, i === null && (m3 = n)) : (n = r, (e !== 0 || a & 3) && (g3 = !0)), r = i;
		}
		p2 !== 0 && p2 !== 5 || b3(e, !1), v3 !== 0 && (v3 = 0);
	}
	function C3(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - wt(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = cn(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = vy, n = by, n = an(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (xy === 2 || xy === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && lt(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || on(e, n)) {
			if ((t = n & -n) === e.callbackPriority) return t;
			switch (r !== null && lt(r), _n(n)) {
				case 2:
				case 8:
					n = ht;
					break;
				case 32:
					n = gt;
					break;
				case 268435456:
					n = vt;
					break;
				default: n = gt;
			}
			return r = w3.bind(null, e), n = ct(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && lt(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function w3(e, t) {
		if (p2 !== 0 && p2 !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (i3() && e.callbackNode !== n) return null;
		var r = by;
		return (r = an(e, e === vy ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1)) === 0 ? null : (n4(e, r, t), C3(e, ft()), e.callbackNode != null && e.callbackNode === n ? w3.bind(null, e) : null);
	}
	function T3(e, t) {
		if (i3()) return null;
		n4(e, t, !0);
	}
	function E3() {
		if (v3 === 0) {
			var e = rd;
			e === 0 && (e = en, !((en <<= 1) & 261888) && (en = 256)), v3 = e;
		}
		return v3;
	}
	function e6(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : gi(e);
	}
	function t6(e, t, n, r, i) {
		if (t === "submit" && n && n.stateNode === i) {
			var a = e6((i[Sn] || null).action), o = r.submitter;
			o && (t = (t = o[Sn] || null) ? e6(t.formAction) : o.getAttribute("formAction")) !== null && (a = t, o = null);
			var s = new da("action", "action", null, r, i);
			e.push({
				event: s,
				listeners: [{
					instance: null,
					listener: function() {
						if (r.defaultPrevented) {
							if (v3 !== 0) {
								var e = new FormData(i, o);
								_h(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), _h(n, {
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
	for (var n6 = 0; n6 < lc.length; n6++) {
		var r6 = lc[n6];
		uc(r6.toLowerCase(), "on" + (r6[0].toUpperCase() + r6.slice(1)));
	}
	uc(tc, "onAnimationEnd"), uc(nc, "onAnimationIteration"), uc(rc, "onAnimationStart"), uc("dblclick", "onDoubleClick"), uc("focusin", "onFocus"), uc("focusout", "onBlur"), uc(ic, "onTransitionRun"), uc(ac, "onTransitionStart"), uc(oc, "onTransitionCancel"), uc(sc, "onTransitionEnd"), pr("onMouseEnter", ["mouseout", "mouseover"]), pr("onMouseLeave", ["mouseout", "mouseover"]), pr("onPointerEnter", ["pointerout", "pointerover"]), pr("onPointerLeave", ["pointerout", "pointerover"]), fr("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), fr("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), fr("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), fr("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), fr("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), fr("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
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
						hc(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						hc(e);
					}
					i.currentTarget = null, a = c;
				}
			}
		}
	}
	function s6(e, t) {
		var n = t[wn];
		n === void 0 && (n = t[wn] = new Set());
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
			e[l6] = !0, ur.forEach(function(t) {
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
		n = i.bind(null, t, n, e), i = void 0, !ea || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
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
					if ((s = ir(c)) === null) return;
					if ((l = s.tag) === 5 || l === 6 || l === 26 || l === 27) {
						r = o = s;
						continue e;
					}
					c = c.parentNode;
				}
			}
			r = r.return;
		}
		wi(function() {
			var r = o, i = yi(n), s = [];
			e: {
				var c = cc.get(e);
				if (c !== void 0) {
					var l = da, u = e;
					switch (e) {
						case "keypress": if (oa(n) === 0) break e;
						case "keydown":
						case "keyup":
							l = to;
							break;
						case "focusin":
							u = "focus", l = ba;
							break;
						case "focusout":
							u = "blur", l = ba;
							break;
						case "beforeblur":
						case "afterblur":
							l = ba;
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
							l = va;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							l = ya;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							l = io;
							break;
						case tc:
						case nc:
						case rc:
							l = xa;
							break;
						case sc:
							l = ao;
							break;
						case "scroll":
						case "scrollend":
							l = pa;
							break;
						case "wheel":
							l = oo;
							break;
						case "copy":
						case "cut":
						case "paste":
							l = Sa;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							l = no;
							break;
						case "submit":
							l = ro;
							break;
						case "toggle":
						case "beforetoggle": l = so;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? c === null ? null : c + "Capture" : c;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, (g = g.tag) !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = Ti(m, p)) != null && d.push(p6(m, g, h)), f) break;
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
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== vi && (u = n.relatedTarget || n.fromElement) && (ir(u) || u[Cn])) break e;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, (l = l ? ir(l) : null) !== null && (f = a(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = va, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = no, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : or(c), h = l == null ? u : or(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, ir(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? T(c, l, h6) : null, c !== null && g6(s, u, c, d, !1), l !== null && f !== null && g6(s, f, l, d, !0)));
				}
				e: {
					if (c = r ? or(r) : window, (l = c.nodeName && c.nodeName.toLowerCase()) === "select" || l === "input" && c.type === "file") var _ = Eo;
					else if (bo(c)) {
						if (es) _ = ls;
						else {
							_ = ss;
							var v = os;
						}
					} else !(l = c.nodeName) || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && pi(r.elementType) && (_ = Eo) : _ = cs;
					if (_ &&= _(e, r)) {
						xo(s, _, n, i);
						break e;
					}
					v && v(e, c, r);
				}
				switch (v = r ? or(r) : window, e) {
					case "focusin":
						(bo(v) || v.contentEditable === "true") && (vs = v, ys = r, bs = null);
						break;
					case "focusout":
						bs = ys = vs = null;
						break;
					case "mousedown":
						xs = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						xs = !1, Ss(s, n, i);
						break;
					case "selectionchange": if (_s) break;
					case "keydown":
					case "keyup": Ss(s, n, i);
				}
				var y;
				if (lo) e: {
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
				else _o ? ho(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (fo && n.locale !== "ko" && (_o || b !== "onCompositionStart" ? b === "onCompositionEnd" && _o && (y = aa()) : (na = i, ra = "value" in na ? na.value : na.textContent, _o = !0)), v = m6(r, b), 0 < v.length && (b = new Ca(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), (y || (y = go(n)) !== null) && (b.data = y))), (y = uo ? vo(e, n) : V(e, n)) && (b = m6(r, "onBeforeInput"), 0 < b.length && (v = new Ca("onBeforeInput", "beforeinput", null, n, i), s.push({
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
			if ((i = i.tag) !== 5 && i !== 26 && i !== 27 || a === null || ((i = Ti(e, n)) != null && r.unshift(p6(e, i, a)), (i = Ti(e, t)) != null && r.push(p6(e, i, a))), e.tag === 3) return r;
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
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = Ti(n, a)) != null && o.unshift(p6(n, l, c)) : i || (l = Ti(n, a)) != null && o.push(p6(n, l, c))), n = n.return;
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
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || li(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && li(e, "" + r);
				else return;
				break;
			case "className":
				xr(e, "class", r);
				break;
			case "tabIndex":
				xr(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				xr(e, n, r);
				break;
			case "style":
				fi(e, r, o);
				return;
			case "data": if (t !== "object") {
				xr(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = gi(r), e.setAttribute(n, r);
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
				r = gi(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = _i);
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
				n = gi(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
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
				s6("beforetoggle", e), s6("toggle", e), br(e, "popover", r);
				break;
			case "xlinkActuate":
				Sr(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				Sr(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				Sr(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				Sr(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				Sr(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				Sr(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				Sr(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				Sr(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				Sr(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				br(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = mi.get(n) || n, br(e, n, r);
			else return;
		}
		vr = !0;
	}
	function S6(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				fi(e, r, o);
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
				if (typeof r == "string") li(e, r);
				else if (typeof r == "number" || typeof r == "bigint") li(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && s6("scroll", e);
				return;
			case "onScrollEnd":
				r != null && s6("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = _i);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref":
			case "innerText":
			case "textContent": return;
			default:
				if (!dr.hasOwnProperty(n)) e: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[Sn] || null, typeof (t = t == null ? null : t[n]) == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break e;
					}
					vr = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : br(e, n, r);
				}
				return;
		}
		vr = !0;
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
				ii(e, o, c, l, u, s, a, !1);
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
				t = o, n = s, e.multiple = !!r, t == null ? n != null && oi(e, !!r, n, !0) : oi(e, !!r, t, !1);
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
				ci(e, r, a, o);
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
			default: if (pi(t)) {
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
							m !== f && (vr = !0), o = m;
							break;
						case "name":
							m !== f && (vr = !0), a = m;
							break;
						case "checked":
							m !== f && (vr = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (vr = !0), d = m;
							break;
						case "value":
							m !== f && (vr = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (vr = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && x6(e, t, p, m, r, f);
					}
				}
				ri(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || x6(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (vr = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (vr = !0), c = o;
						break;
					case "multiple": o !== l && (vr = !0), s = o;
					default: o !== l && x6(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? oi(e, !!n, n ? [] : "", !1) : oi(e, !!n, t, !0)) : oi(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value":
					case "children": break;
					default: x6(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && (vr = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (vr = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && x6(e, t, s, a, r, o);
				}
				si(e, p, m);
				return;
			case "option":
				for (var h in n) p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h) && (h === "selected" ? e.selected = !1 : x6(e, t, h, null, r, p));
				for (l in r) p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null) && (l === "selected" ? (p !== m && (vr = !0), e.selected = p && typeof p != "function" && typeof p != "symbol") : x6(e, t, l, p, r, m));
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
			default: if (pi(t)) {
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
		return n = rb(n).createElement(e), n[xn] = r, n[Sn] = t, C6(n, e, t), cr(n), n;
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
						a[tr] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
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
		var a = ir(i);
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
					S8(n), rr(n);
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
			} else if (!e[tr]) switch (t) {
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
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === _i && (e.onclick = null), rr(e);
	}
	function lx(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		rr(e);
	}
	var ux = new Map(), dx = new Set();
	function fx(e) {
		if (typeof e.getRootNode == "function") {
			var t = e.getRootNode();
			if (t.nodeType === 9 || t.nodeType === 11) return t;
		}
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	var px = pe.d;
	pe.d = {
		f: function() {
			var e = px.f(), t = o4();
			return e || t;
		},
		r: function(e) {
			var t = ar(e);
			t !== null && t.tag === 5 && t.type === "form" ? yh(t) : px.r(e);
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
				var i = "link[rel=\"preload\"][as=\"" + ni(t) + "\"]";
				t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + ni(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + ni(n.imageSizes) + "\"]")) : i += "[href=\"" + ni(e) + "\"]";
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
					C6(o, "link", e), t === "style" && (o[nr] = !0, o.onload = o.onerror = function() {
						lr(o);
					}), cr(o), r.head.appendChild(o);
				}
			}
		},
		m: function(e, t) {
			px.m(e, t);
			var n = mx;
			if (n && e) {
				var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + ni(r) + "\"][href=\"" + ni(e) + "\"]", a = i;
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
					r = n.createElement("link"), C6(r, "link", e), cr(r), n.head.appendChild(r);
				}
			}
		},
		X: function(e, t) {
			px.X(e, t);
			var n = mx;
			if (n && e) {
				var r = sr(n).hoistableScripts, i = xx(e), a = r.get(i);
				a || ((a = n.querySelector(Sx(i))) || (e = E({
					src: e,
					async: !0
				}, t), (t = ux.get(i)) && Ex(e, t), a = n.createElement("script"), cr(a), C6(a, "link", e), n.head.appendChild(a)), a = {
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
				var i = sr(r).hoistableStyles, a = _x(e);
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
						cr(c), C6(c, "link", e), c._p = new Promise(function(e, t) {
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
				var r = sr(n).hoistableScripts, i = xx(e), a = r.get(i);
				a || ((a = n.querySelector(Sx(i))) || (e = E({
					src: e,
					async: !0,
					type: "module"
				}, t), (t = ux.get(i)) && Ex(e, t), a = n.createElement("script"), cr(a), C6(a, "link", e), n.head.appendChild(a)), a = {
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
			var i = ni(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), dx.has(i) || (dx.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), C6(t, "link", e), cr(t), r.head.appendChild(t)));
		}
	}
	function gx(e, t, n, r) {
		var a = (a = xe.current) ? fx(a) : null;
		if (!a) throw Error(i(446));
		switch (e) {
			case "meta":
			case "title": return null;
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = _x(n.href), t = sr(a).hoistableStyles, (r = t.get(n)) || (r = {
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
					var o = sr(a).hoistableStyles, s = o.get(e);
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
			case "script": return t = n.async, typeof (n = n.src) == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = xx(n), t = sr(a).hoistableScripts, (r = t.get(n)) || (r = {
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
		return "href=\"" + ni(e) + "\"";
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
			if (!0 !== t[nr]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[nr] = !0, t.onload = t.onerror = lr.bind(null, t), C6(t, "link", n), cr(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function xx(e) {
		return "[src=\"" + ni(e) + "\"]";
	}
	function Sx(e) {
		return "script[async]" + e;
	}
	function Cx(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + ni(n.href) + "\"]");
				if (r) return t.instance = r, cr(r), r;
				var a = E({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), cr(r), C6(r, "style", a), wx(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = _x(n.href);
				var o = e.querySelector(vx(a));
				if (o) return t.state.loading |= 4, t.instance = o, cr(o), o;
				r = yx(n), (a = ux.get(a)) && Tx(r, a), o = (e.ownerDocument || e).createElement("link"), cr(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), C6(o, "link", r), t.state.loading |= 4, wx(o, n.precedence, e), t.instance = o;
			case "script": return o = xx(n.src), (a = e.querySelector(Sx(o))) ? (t.instance = a, cr(a), a) : (r = n, (a = ux.get(o)) && (r = E({}, n), Ex(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), cr(a), C6(a, "link", r), e.head.appendChild(a), t.instance = a);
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
			if (!(a[tr] || a[xn] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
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
					typeof (t = a._p) == "object" && t && typeof t.then == "function" && (e.count++, e = f5.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, cr(a);
					return;
				}
				a = t.ownerDocument || t, r = yx(r), (i = ux.get(i)) && Tx(r, i), a = a.createElement("link"), cr(a);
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
		_currentValue: me,
		_currentValue2: me,
		_threadCount: 0
	};
	function v5(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = un(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = un(0), this.hiddenUpdates = un(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = new Map();
	}
	function y5(e, t, n, r, i, a, o, s, c, l, u, d) {
		return e = new v5(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Tc(3, null, null, t), e.current = a, a.stateNode = e, t = wu(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, of(a), e;
	}
	function b5(e, t, n, r, i, a) {
		i = function(e) {
			return e ? e = Cc : Cc;
		}(i), r.context === null ? r.context = i : r.pendingContext = i, r = cf(t), r.payload = { element: n }, (a = a === void 0 ? null : a) !== null && (r.callback = a), (n = lf(e, r, t)) !== null && (t4(n, e, t), uf(n, e, t));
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
			var t = W(e, 67108864);
			t !== null && t4(t, e, 67108864), S5(e, 67108864);
		}
	}
	function w5(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = T2();
			t = gn(t);
			var n = W(e, t);
			n !== null && t4(n, e, t), S5(e, t);
		}
	}
	var T5 = !0;
	function E5(e, t, n, r) {
		var i = L.T;
		L.T = null;
		var a = pe.p;
		try {
			pe.p = 2, t7(e, t, n, r);
		} finally {
			pe.p = a, L.T = i;
		}
	}
	function e7(e, t, n, r) {
		var i = L.T;
		L.T = null;
		var a = pe.p;
		try {
			pe.p = 8, t7(e, t, n, r);
		} finally {
			pe.p = a, L.T = i;
		}
	}
	function t7(e, t, n, r) {
		if (T5) {
			var i = n7(r);
			if (i === null) f6(e, t, r, r7, n), m7(e, r);
			else if (g7(i, e, t, n, r)) r.stopPropagation();
			else if (m7(e, r), t & 4 && -1 < p7.indexOf(e)) {
				for (; i !== null;) {
					var a = ar(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if ((a = a.stateNode).current.memoizedState.isDehydrated) {
								var o = rn(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - wt(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									y3(a), !(_y & 6) && (u2 = ft() + 500, b3(0, !1));
								}
							}
							break;
						case 31:
						case 13: (s = W(a, 2)) !== null && t4(s, a, 2), o4(), S5(a, 2);
					}
					if ((a = n7(r)) === null && f6(e, t, r, r7, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else f6(e, t, r, null, n);
		}
	}
	function n7(e) {
		return e = yi(e), i7(e);
	}
	var r7 = null;
	function i7(e) {
		if (r7 = null, (e = ir(e)) !== null) {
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
			case "message": switch (pt()) {
				case mt: return 2;
				case ht: return 8;
				case gt:
				case _t: return 32;
				case vt: return 268435456;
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
		}, t !== null && (t = ar(t)) !== null && C5(t), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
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
		var t = ir(e.target);
		if (t !== null) {
			var n = a(t);
			if (n !== null) {
				if ((t = n.tag) === 13) {
					if ((t = o(n)) !== null) {
						e.blockedOn = t, yn(e.priority, function() {
							w5(n);
						});
						return;
					}
				} else if (t === 31) {
					if ((t = s(n)) !== null) {
						e.blockedOn = t, yn(e.priority, function() {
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
				vi = r, n.target.dispatchEvent(r), vi = null;
			} else return (t = ar(n)) !== null && C5(t), e.blockedOn = n, !1;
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
				var a = ar(n);
				a !== null && (e.splice(t, 3), t -= 3, _h(a, {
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
			var i = n[r], a = n[r + 1], o = i[Sn] || null;
			if (typeof a == "function") o || C7(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[Sn] || null) s = o.formAction;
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
			b5(e.current, 2, null, e, null, null), o4(), t[Cn] = null;
		}
	};
	function e9(e) {
		this._internalRoot = e;
	}
	e9.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = vn();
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
	pe.findDOMNode = function(e) {
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(i(188)) : (e = Object.keys(e).join(","), Error(i(268, e)));
		return e = l(t), e = e === null ? null : u(e), e = e === null ? null : e.stateNode;
	};
	var n9 = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: L,
		reconcilerVersion: "19.3.1"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var r9 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!r9.isDisabled && r9.supportsFiber) try {
			xt = r9.inject(n9), St = r9;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11) throw Error(i(299));
		var n = !1, r = "", a = fg, o = pg, s = mg;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (a = t.onUncaughtError), t.onCaughtError !== void 0 && (o = t.onCaughtError), t.onRecoverableError !== void 0 && (s = t.onRecoverableError)), t = y5(e, 1, !1, null, null, n, r, null, a, o, s, T7), e[Cn] = t.current, u6(e), new E7(t);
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
})), v = l(d(), 1), y = l(d()), b = v.createContext(void 0), x = o(((e) => {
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
})), S = o(((e, t) => {
	t.exports = x();
}))(), C = _(), w = "skill-hall/ui-bundle@0", T = "skill-hall/catalog@0", E = class extends Error {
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
var N = () => k("api/signin"), P = () => A("api/signout", {}), ee = (e) => A("api/evals", e).then((e) => e.job), F = (e) => k(`api/jobs/${Math.trunc(e)}`), te = () => k("api/machines").then((e) => e.machines), ne = (e) => A("api/machines/revoke", { name: e }), re = (e) => A("api/improve/apply", { proposal: e }), ie = (e) => e.state === "done" || e.state === "failed", ae = (e) => A("api/sources/check", { path: e }), oe = (e, t) => A("api/sources/add", t ? {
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
function L(e, t = {}) {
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
function pe(e, t = {}) {
	return L(e, {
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
}, he = v.createContext({}), ge = () => v.useContext(he), _e = v.forwardRef(({ color: e, size: t, width: n, height: r, strokeWidth: i, absoluteStrokeWidth: a, nonScalingStroke: o, className: s = "", children: c, iconNode: l = [], icon: u = {
	node: l,
	aliases: [],
	size: 24
}, ...d }, f) => {
	let { size: p = 24, strokeWidth: m = 2, absoluteStrokeWidth: h = !1, nonScalingStroke: g = !1, color: _ = "currentColor", className: y = "" } = ge() ?? {}, b = me(d), [x, S, C = []] = pe(u, {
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
	return v.createElement(x, {
		ref: f,
		...S
	}, [...C.map(([e, t]) => v.createElement(e, t)), ...Array.isArray(c) ? c : [c]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function R(e, t = [], n = []) {
	let r = typeof e == "string" ? ce(e, t, n) : e, i = v.forwardRef(({ className: e, ...t }, n) => v.createElement(_e, {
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
var et = R(Ee), tt = {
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
tt.node;
var nt = R(tt), rt = {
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
rt.node;
var it = R(rt), at = {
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
at.node;
var ot = R(at), st = {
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
st.node;
var ct = R(st), lt = {
	name: "check",
	size: 24,
	node: [["path", {
		d: "M20 6 9 17l-5-5",
		key: "1gmf2c"
	}]]
};
lt.node;
var ut = R(lt), dt = {
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
};
dt.node;
var ft = R(dt), pt = {
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
};
pt.node;
var mt = R(pt), ht = {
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
ht.node;
var gt = R(ht), _t = {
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
_t.node;
var vt = R(_t), yt = {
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
yt.node;
var bt = R(yt), xt = {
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
xt.node;
var St = R(xt), Ct = {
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
Ct.node;
var wt = R(Ct), Tt = {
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
Tt.node;
var Et = R(Tt), en = {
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
en.node;
var tn = R(en), nn = {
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
nn.node;
var rn = R(nn), an = {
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
an.node;
var on = R(an), sn = {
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
sn.node;
var cn = R(sn), ln = {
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
ln.node;
var un = R(ln), dn = {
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
dn.node;
var fn = R(dn), pn = {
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
pn.node;
var mn = R(pn), hn = {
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
hn.node;
var gn = R(hn), _n = {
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
_n.node;
var vn = R(_n), yn = {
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
yn.node;
var bn = R(yn), xn = {
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
};
xn.node;
var Sn = R(xn), Cn = {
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
Cn.node;
var wn = R(Cn), Tn = {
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
Tn.node;
var En = R(Tn), er = {
	name: "minus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}]]
};
er.node;
var tr = R(er), nr = {
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
};
nr.node;
var rr = R(nr), ir = {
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
ir.node;
var ar = R(ir), or = {
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
};
or.node;
var sr = R(or), cr = {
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
cr.node;
var lr = R(cr), ur = {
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
ur.node;
var dr = R(ur), fr = {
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
fr.node;
var pr = R(fr), mr = {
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
mr.node;
var hr = R(mr), gr = {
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
gr.node;
var _r = R(gr), vr = {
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
vr.node;
var yr = R(vr), br = {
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
br.node;
var xr = R(br), Sr = {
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
Sr.node;
var Cr = R(Sr), wr = {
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
wr.node;
var Tr = R(wr), Er = {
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
Er.node;
var ei = R(Er), ti = {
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
ti.node;
var ni = R(ti), ri = {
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
ri.node;
var ii = R(ri);
// node_modules/clsx/dist/clsx.mjs
function ai(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = ai(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function oi() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = ai(e)) && (r && (r += " "), r += t);
	return r;
}
// node_modules/tailwind-merge/dist/bundle-mjs.mjs
var si = (e, t) => {
	let n = Array(e.length + t.length);
	for (let t = 0; t < e.length; t++) n[t] = e[t];
	for (let r = 0; r < t.length; r++) n[e.length + r] = t[r];
	return n;
}, ci = (e, t) => ({
	classGroupId: e,
	validator: t
}), li = (e = new Map(), t = null, n) => ({
	nextPart: e,
	validators: t,
	classGroupId: n
}), ui = "-", di = [], fi = "arbitrary..", pi = (e) => {
	let t = gi(e), { conflictingClassGroups: n, conflictingClassGroupModifiers: r } = e;
	return {
		getClassGroupId: (e) => {
			if (e.startsWith("[") && e.endsWith("]")) return hi(e);
			let n = e.split(ui);
			return mi(n, +(n[0] === "" && n.length > 1), t);
		},
		getConflictingClassGroupIds: (e, t) => {
			if (t) {
				let t = r[e], i = n[e];
				return t ? i ? si(i, t) : t : i || di;
			}
			return n[e] || di;
		}
	};
}, mi = (e, t, n) => {
	if (e.length - t === 0) return n.classGroupId;
	let r = e[t], i = n.nextPart.get(r);
	if (i) {
		let n = mi(e, t + 1, i);
		if (n) return n;
	}
	let a = n.validators;
	if (a === null) return;
	let o = t === 0 ? e.join(ui) : e.slice(t).join(ui), s = a.length;
	for (let e = 0; e < s; e++) {
		let t = a[e];
		if (t.validator(o)) return t.classGroupId;
	}
}, hi = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
	let t = e.slice(1, -1), n = t.indexOf(":"), r = t.slice(0, n);
	return r ? fi + r : void 0;
})(), gi = (e) => {
	let { theme: t, classGroups: n } = e;
	return _i(n, t);
}, _i = (e, t) => {
	let n = li();
	for (let r in e) vi(e[r], n, r, t);
	return n;
}, vi = (e, t, n, r) => {
	let i = e.length;
	for (let a = 0; a < i; a++) yi(e[a], t, n, r);
}, yi = (e, t, n, r) => {
	typeof e == "string" ? bi(e, t, n) : typeof e == "function" ? xi(e, t, n, r) : Si(e, t, n, r);
}, bi = (e, t, n) => {
	let r = e === "" ? t : Ci(t, e);
	r.classGroupId = n;
}, xi = (e, t, n, r) => {
	wi(e) ? vi(e(r), t, n, r) : (t.validators === null && (t.validators = []), t.validators.push(ci(n, e)));
}, Si = (e, t, n, r) => {
	let i = Object.entries(e), a = i.length;
	for (let e = 0; e < a; e++) {
		let [a, o] = i[e];
		vi(o, Ci(t, a), n, r);
	}
}, Ci = (e, t) => {
	let n = e, r = t.split(ui), i = r.length;
	for (let e = 0; e < i; e++) {
		let t = r[e], i = n.nextPart.get(t);
		i || (i = li(), n.nextPart.set(t, i)), n = i;
	}
	return n;
}, wi = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, Ti = (e) => {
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
}, Ei = "!", ea = ":", ta = [], na = (e, t, n, r, i) => ({
	modifiers: e,
	hasImportantModifier: t,
	baseClassName: n,
	maybePostfixModifierPosition: r,
	isExternal: i
}), ra = (e) => {
	let { prefix: t, experimentalParseClassName: n } = e, r = (e) => {
		let t = [], n = 0, r = 0, i = 0, a, o = e.length;
		for (let s = 0; s < o; s++) {
			let c = e[s];
			if (n === 0 && r === 0) {
				if (c === ea) {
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
		s.endsWith(Ei) ? (c = s.slice(0, -1), l = !0) : s.startsWith(Ei) && (c = s.slice(1), l = !0);
		let u = l && s.startsWith(Ei) ? 1 : 0, d = a && a > i ? a - i - u : void 0;
		return na(t, l, c, d);
	};
	if (t) {
		let e = t + ea, n = r;
		r = (t) => t.startsWith(e) ? n(t.slice(e.length)) : na(ta, !1, t, void 0, !0);
	}
	if (n) {
		let e = r;
		r = (t) => n({
			className: t,
			parseClassName: e
		});
	}
	return r;
}, ia = (e) => {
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
}, aa = (e) => ({
	cache: Ti(e.cacheSize),
	parseClassName: ra(e),
	sortModifiers: ia(e),
	postfixLookupClassGroupIds: oa(e),
	...pi(e)
}), oa = (e) => {
	let t = Object.create(null), n = e.postfixLookupClassGroups;
	if (n) for (let e = 0; e < n.length; e++) t[n[e]] = !0;
	return t;
}, sa = /\s+/, ca = (e, t) => {
	let { parseClassName: n, getClassGroupId: r, getConflictingClassGroupIds: i, sortModifiers: a, postfixLookupClassGroupIds: o } = t, s = [], c = e.trim().split(sa), l = "";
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
		let _ = d.length === 0 ? "" : d.length === 1 ? d[0] : a(d).join(":"), v = f ? _ + Ei : _, y = v + g;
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
}, la = (...e) => {
	let t = 0, n, r, i = "";
	for (; t < e.length;) (n = e[t++]) && (r = ua(n)) && (i && (i += " "), i += r);
	return i;
}, ua = (e) => {
	if (typeof e == "string") return e;
	let t, n = "";
	for (let r = 0; r < e.length; r++) e[r] && (t = ua(e[r])) && (n && (n += " "), n += t);
	return n;
}, da = (e, ...t) => {
	let n, r, i, a, o = (o) => (n = aa(t.reduce((e, t) => t(e), e())), r = n.cache.get, i = n.cache.set, a = s, s(o)), s = (e) => {
		let t = r(e);
		if (t) return t;
		let a = ca(e, n);
		return i(e, a), a;
	};
	return a = o, (...e) => a(la(...e));
}, fa = [], pa = (e) => {
	let t = (t) => t[e] || fa;
	return t.isThemeGetter = !0, t.themeKey = e, t;
}, ma = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, ha = /^\((?:(\w[\w-]*):)?(.+)\)$/i, ga = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, _a = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, va = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, ya = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, ba = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, xa = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, Sa = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, Ca = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, wa = (e) => ga.test(e), z = (e) => !!e && !Number.isNaN(Number(e)), Ta = (e) => !!e && Number.isInteger(Number(e)), Ea = (e) => e.endsWith("%") && z(e.slice(0, -1)), eo = (e) => _a.test(e), to = () => !0, no = (e) => (va.test(e) || ya.test(e)) && !ba.test(e), ro = (e) => xa.test(e) && !ba.test(e), io = () => !1, ao = (e) => Sa.test(e), oo = (e) => Ca.test(e), so = (e) => !B(e) && !V(e), co = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), lo = (e) => es(e, is, io), B = (e) => ma.test(e), uo = (e) => es(e, as, no), fo = (e) => es(e, os, ro), po = (e) => es(e, ss, z), mo = (e) => es(e, ls, to), ho = (e) => es(e, cs, io), go = (e) => es(e, ns, io), _o = (e) => es(e, rs, oo), vo = (e) => es(e, us, ao), V = (e) => ha.test(e), yo = (e) => ts(e, as), bo = (e) => ts(e, os, !0), xo = (e) => ts(e, cs), So = (e) => ts(e, ns), Co = (e) => ts(e, is), wo = (e) => ts(e, rs), To = (e) => ts(e, us, !0), Eo = (e) => ts(e, ls, !0), es = (e, t, n) => {
	let r = ma.exec(e);
	return r ? r[1] ? t(r[1]) : n(r[2]) : !1;
}, ts = (e, t, n = !1) => {
	let r = ha.exec(e);
	return r ? r[1] ? t(r[1]) : n : !1;
}, ns = (e) => e === "position" || e === "percentage", rs = (e) => e === "image" || e === "url", is = (e) => e === "length" || e === "size" || e === "bg-size", as = (e) => e === "length", os = (e) => e !== "color", ss = (e) => e === "number", cs = (e) => e === "family-name", ls = (e) => e === "number" || e === "weight", us = (e) => e === "shadow", ds = da(() => {
	let e = pa("color"), t = pa("font"), n = pa("text"), r = pa("font-weight"), i = pa("tracking"), a = pa("leading"), o = pa("breakpoint"), s = pa("container"), c = pa("spacing"), l = pa("radius"), u = pa("shadow"), d = pa("inset-shadow"), f = pa("text-shadow"), p = pa("drop-shadow"), m = pa("blur"), h = pa("perspective"), g = pa("aspect"), _ = pa("ease"), v = pa("animate"), y = () => [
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
		wa,
		"full",
		"auto",
		...w()
	], E = () => [
		Ta,
		"none",
		"subgrid",
		V,
		B
	], D = () => [
		"auto",
		{ span: [
			"full",
			Ta,
			V,
			B
		] },
		Ta,
		V,
		B
	], O = () => [
		Ta,
		"auto",
		V,
		B
	], k = () => [
		"auto",
		"min",
		"max",
		"fr",
		z,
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
		wa,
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
		wa,
		"screen",
		"full",
		"dvw",
		"lvw",
		"svw",
		"min",
		"max",
		"fit",
		...w()
	], ee = () => [
		wa,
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
		So,
		go,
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
		Co,
		lo,
		{ size: [V, B] }
	], ie = () => [
		Ea,
		yo,
		uo
	], ae = () => [
		"",
		"none",
		"full",
		l,
		V,
		B
	], oe = () => [
		"",
		z,
		yo,
		uo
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
		z,
		Ea,
		bo,
		fo
	], ue = () => [
		"",
		"none",
		m,
		V,
		B
	], I = () => [
		"none",
		z,
		V,
		B
	], de = () => [
		"none",
		z,
		V,
		B
	], fe = () => [
		z,
		V,
		B
	], L = () => [
		wa,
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
			blur: [eo],
			breakpoint: [eo],
			color: [to],
			container: [eo],
			"drop-shadow": [eo],
			ease: [
				"in",
				"out",
				"in-out"
			],
			font: [so],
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
			"inset-shadow": [eo],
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
			radius: [eo],
			shadow: [eo],
			spacing: ["px", z],
			text: [eo],
			"text-shadow": [eo],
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
				wa,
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
			"container-named": [co],
			columns: [{ columns: [
				z,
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
				Ta,
				"auto",
				V,
				B
			] }],
			basis: [{ basis: [
				wa,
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
				z,
				wa,
				"auto",
				"initial",
				"none",
				V,
				B
			] }],
			grow: [{ grow: [
				"",
				z,
				V,
				B
			] }],
			shrink: [{ shrink: [
				"",
				z,
				V,
				B
			] }],
			order: [{ order: [
				Ta,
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
			"inline-size": [{ inline: ["auto", ...P()] }],
			"min-inline-size": [{ "min-inline": ["auto", ...P()] }],
			"max-inline-size": [{ "max-inline": ["none", ...P()] }],
			"block-size": [{ block: ["auto", ...ee()] }],
			"min-block-size": [{ "min-block": ["auto", ...ee()] }],
			"max-block-size": [{ "max-block": ["none", ...ee()] }],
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
				yo,
				uo
			] }],
			"font-smoothing": ["antialiased", "subpixel-antialiased"],
			"font-style": ["italic", "not-italic"],
			"font-weight": [{ font: [
				r,
				Eo,
				mo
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
				Ea,
				V,
				B
			] }],
			"font-family": [{ font: [
				xo,
				ho,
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
				z,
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
				z,
				"from-font",
				"auto",
				yo,
				So,
				uo
			] }],
			"text-decoration-color": [{ decoration: F() }],
			"underline-offset": [{ "underline-offset": [
				z,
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
				Ta,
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
						Ta,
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
						Ta,
						V,
						B
					]
				},
				wo,
				_o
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
				z,
				V,
				B
			] }],
			"outline-w": [{ outline: [
				"",
				z,
				yo,
				uo
			] }],
			"outline-color": [{ outline: F() }],
			shadow: [{ shadow: [
				"",
				"inner",
				"none",
				u,
				To,
				vo
			] }],
			"shadow-color": [{ shadow: F() }],
			"inset-shadow": [{ "inset-shadow": [
				"none",
				d,
				To,
				vo
			] }],
			"inset-shadow-color": [{ "inset-shadow": F() }],
			"ring-w": [{ ring: oe() }],
			"ring-w-inset": ["ring-inset"],
			"ring-color": [{ ring: F() }],
			"ring-offset-w": [{ "ring-offset": [z, uo] }],
			"ring-offset-color": [{ "ring-offset": F() }],
			"inset-ring-w": [{ "inset-ring": oe() }],
			"inset-ring-color": [{ "inset-ring": F() }],
			"text-shadow": [{ "text-shadow": [
				"none",
				f,
				To,
				vo
			] }],
			"text-shadow-color": [{ "text-shadow": F() }],
			opacity: [{ opacity: [
				z,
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
				z,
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
				z,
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
				z,
				V,
				B
			] }],
			contrast: [{ contrast: [
				z,
				V,
				B
			] }],
			"drop-shadow": [{ "drop-shadow": [
				"",
				"none",
				p,
				To,
				vo
			] }],
			"drop-shadow-color": [{ "drop-shadow": F() }],
			grayscale: [{ grayscale: [
				"",
				z,
				V,
				B
			] }],
			"hue-rotate": [{ "hue-rotate": [
				z,
				V,
				B
			] }],
			invert: [{ invert: [
				"",
				z,
				V,
				B
			] }],
			saturate: [{ saturate: [
				z,
				V,
				B
			] }],
			sepia: [{ sepia: [
				"",
				z,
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
				z,
				V,
				B
			] }],
			"backdrop-contrast": [{ "backdrop-contrast": [
				z,
				V,
				B
			] }],
			"backdrop-grayscale": [{ "backdrop-grayscale": [
				"",
				z,
				V,
				B
			] }],
			"backdrop-hue-rotate": [{ "backdrop-hue-rotate": [
				z,
				V,
				B
			] }],
			"backdrop-invert": [{ "backdrop-invert": [
				"",
				z,
				V,
				B
			] }],
			"backdrop-opacity": [{ "backdrop-opacity": [
				z,
				V,
				B
			] }],
			"backdrop-saturate": [{ "backdrop-saturate": [
				z,
				V,
				B
			] }],
			"backdrop-sepia": [{ "backdrop-sepia": [
				"",
				z,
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
				z,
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
				z,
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
			translate: [{ translate: L() }],
			"translate-x": [{ "translate-x": L() }],
			"translate-y": [{ "translate-y": L() }],
			"translate-z": [{ "translate-z": L() }],
			"translate-none": ["translate-none"],
			"translate-3d": ["translate-3d"],
			zoom: [{ zoom: [
				Ta,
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
				z,
				yo,
				uo,
				po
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
	return ds(oi(e));
}
// src/components/workbench/empty-state.tsx
function fs({ icon: e, title: t, body: n, action: r }) {
	return S.jsxs("div", {
		className: "flex flex-col items-center gap-3 px-6 py-12 text-center",
		children: [
			S.jsx("span", {
				className: "grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary",
				children: e ?? S.jsx(yr, { className: "size-5" })
			}),
			S.jsx("div", {
				className: "text-balance font-display text-lg font-semibold tracking-tight",
				children: t
			}),
			n && S.jsx("p", {
				className: "max-w-sm text-sm text-muted-foreground",
				children: n
			}),
			r
		]
	});
}
// src/components/workbench/state-badge.tsx
var ps = {
	running: "Running",
	review: "Needs you",
	done: "Done",
	queued: "Queued",
	paused: "Paused",
	failed: "Failed"
}, ms = {
	positive: {
		look: "bg-[var(--wb-s-green-bg,color-mix(in_oklab,var(--primary),transparent_88%))] text-[var(--wb-s-green,var(--primary))]",
		icon: Tr
	},
	negative: {
		look: "bg-[var(--wb-s-red-bg,color-mix(in_oklab,var(--destructive),transparent_88%))] text-[var(--wb-s-red,var(--destructive))] ring-1 ring-[color-mix(in_oklab,var(--wb-s-red,var(--destructive)),transparent_70%)]",
		icon: Cr
	},
	neutral: {
		look: "bg-muted text-muted-foreground",
		icon: tr
	},
	caution: {
		look: "bg-[var(--wb-s-amber-bg,var(--muted))] text-[var(--wb-s-amber,var(--foreground))]",
		icon: Et
	},
	pending: {
		look: "border border-dashed border-border text-muted-foreground",
		icon: bt
	},
	info: {
		look: "bg-[var(--wb-s-blue-bg,var(--muted))] text-[var(--wb-s-blue,var(--foreground))]",
		icon: vn
	}
};
function hs(e) {
	if ("tone" in e) {
		let { tone: t, label: n, icon: r, size: i = "sm", className: a } = e, o = ms[t] ?? ms.neutral, s = r ?? o.icon;
		return S.jsxs("span", {
			"data-tone": t,
			className: H("inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full font-semibold", i === "lg" ? "px-3 py-1.5 text-sm" : "px-2 py-0.5 text-xs", o.look, a),
			children: [
				S.jsx(s, {
					className: i === "lg" ? "size-4" : "size-3.5",
					"aria-hidden": !0
				}),
				" ",
				n
			]
		});
	}
	let { state: t, className: n } = e, r = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap";
	if (t === "running") return S.jsxs("span", {
		className: H(r, "bg-primary/10 text-[color-mix(in_oklab,var(--primary),var(--foreground)_25%)]", n),
		children: [
			S.jsx("span", { className: "wb-live size-2 rounded-full bg-primary" }),
			" ",
			ps[t]
		]
	});
	if (t === "review") return S.jsxs("span", {
		className: H(r, "border border-primary/40 text-foreground", n),
		children: [
			S.jsx(on, { className: "size-3.5 text-primary" }),
			" ",
			ps[t]
		]
	});
	if (t === "failed") return S.jsxs("span", {
		className: H(r, "bg-destructive/10 text-destructive", n),
		children: [
			S.jsx(ei, { className: "size-3.5" }),
			" ",
			ps[t]
		]
	});
	if (t === "done") return S.jsxs("span", {
		className: H(r, "bg-muted font-medium text-muted-foreground", n),
		children: [
			S.jsx(ut, { className: "size-3.5" }),
			" ",
			ps[t]
		]
	});
	let i = t === "paused" ? wt : bt;
	return S.jsxs("span", {
		className: H(r, "font-medium text-muted-foreground", n),
		children: [
			S.jsx(i, { className: "size-3.5" }),
			" ",
			ps[t]
		]
	});
}
// node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function gs() {
	return typeof window < "u";
}
function _s(e) {
	return bs(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function vs(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function ys(e) {
	return ((bs(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function bs(e) {
	return gs() ? e instanceof Node || e instanceof vs(e).Node : !1;
}
function xs(e) {
	return gs() ? e instanceof Element || e instanceof vs(e).Element : !1;
}
function Ss(e) {
	return gs() ? e instanceof HTMLElement || e instanceof vs(e).HTMLElement : !1;
}
function Cs(e) {
	return !gs() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof vs(e).ShadowRoot;
}
function ws(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = cc(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function Ts(e) {
	return /^(table|td|th)$/.test(_s(e));
}
function Es(e) {
	try {
		if (e.matches(":popover-open")) return !0;
	} catch {}
	try {
		return e.matches(":modal");
	} catch {
		return !1;
	}
}
var ec = /transform|translate|scale|rotate|perspective|filter/, tc = /paint|layout|strict|content/, nc = (e) => !!e && e !== "none", rc;
function ic(e) {
	let t = xs(e) ? cc(e) : e;
	return nc(t.transform) || nc(t.translate) || nc(t.scale) || nc(t.rotate) || nc(t.perspective) || !oc() && (nc(t.backdropFilter) || nc(t.filter)) || ec.test(t.willChange || "") || tc.test(t.contain || "");
}
function ac(e) {
	let t = uc(e);
	for (; Ss(t) && !sc(t);) {
		if (ic(t)) return t;
		if (Es(t)) return null;
		t = uc(t);
	}
	return null;
}
function oc() {
	return rc ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none");
}
function sc(e) {
	return /^(html|body|#document)$/.test(_s(e));
}
function cc(e) {
	return vs(e).getComputedStyle(e);
}
function lc(e) {
	return xs(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function uc(e) {
	if (_s(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || Cs(e) && e.host || ys(e);
	return Cs(t) ? t.host : t;
}
function dc(e) {
	let t = uc(e);
	return sc(t) ? (e.ownerDocument || e).body : Ss(t) && ws(t) ? t : dc(t);
}
function fc(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = dc(e), i = r === e.ownerDocument?.body, a = vs(r);
	if (i) {
		let e = pc(a);
		return t.concat(a, a.visualViewport || [], ws(r) ? r : [], e && n ? fc(e) : []);
	}
	return t.concat(r, fc(r, [], n));
}
function pc(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
// node_modules/@base-ui/utils/safeReact.mjs
var mc = { ...v }, hc = {};
function gc(e, t) {
	let n = v.useRef(hc);
	return n.current === hc && (n.current = e(t)), n;
}
// node_modules/@base-ui/utils/useStableCallback.mjs
var _c = mc.useInsertionEffect, vc = _c && _c !== mc.useLayoutEffect ? _c : (e) => e();
function U(e) {
	let t = gc(yc).current;
	return t.next = e, vc(t.effect), t.trampoline;
}
function yc() {
	let e = {
		next: void 0,
		callback: bc,
		trampoline: (...t) => e.callback?.(...t),
		effect: () => {
			e.callback = e.next;
		}
	};
	return e;
}
function bc() {}
var W = typeof document < "u" ? v.useLayoutEffect : () => {};
// node_modules/@base-ui/utils/mergeObjects.mjs
function xc(e, t) {
	if (e && !t) return e;
	if (!e && t) return t;
	if (e || t) return {
		...e,
		...t
	};
}
// node_modules/@base-ui/react/merge-props/mergeProps.mjs
var Sc = {};
function Cc(e, t, n, r, i) {
	if (!n && !r && !i && !e) return Tc(t);
	let a = Tc(e);
	return t && (a = Ec(a, t)), n && (a = Ec(a, n)), r && (a = Ec(a, r)), i && (a = Ec(a, i)), a;
}
function wc(e) {
	if (e.length === 0) return Sc;
	if (e.length === 1) return Tc(e[0]);
	let t = Tc(e[0]);
	for (let n = 1; n < e.length; n += 1) t = Ec(t, e[n]);
	return t;
}
function Tc(e) {
	return rl(e) ? { ...e(Sc) } : el(e);
}
function Ec(e, t) {
	return rl(t) ? t(e) : tl(e, t);
}
function el(e) {
	let t = { ...e };
	for (let e in t) {
		let n = t[e];
		nl(e, n) && (t[e] = al(n));
	}
	return t;
}
function tl(e, t) {
	if (!t) return e;
	for (let n in t) {
		let r = t[n];
		switch (n) {
			case "style":
				e[n] = xc(e.style, r);
				break;
			case "className":
				e[n] = sl(e.className, r);
				break;
			default: e[n] = nl(n, r) ? il(e[n], r) : r;
		}
	}
	return e;
}
function nl(e, t) {
	let n = e.charCodeAt(0), r = e.charCodeAt(1), i = e.charCodeAt(2);
	return n === 111 && r === 110 && i >= 65 && i <= 90 && (typeof t == "function" || t === void 0);
}
function rl(e) {
	return typeof e == "function";
}
function il(e, t) {
	return t ? e ? (...n) => {
		let r = n[0];
		if (cl(r)) {
			let i = r;
			ol(i);
			let a = t(...n);
			return i.baseUIHandlerPrevented || e?.(...n), a;
		}
		let i = t(...n);
		return e?.(...n), i;
	} : al(t) : e;
}
function al(e) {
	return e && ((...t) => {
		let n = t[0];
		return cl(n) && ol(n), e(...t);
	});
}
function ol(e) {
	return e.preventBaseUIHandler = () => {
		e.baseUIHandlerPrevented = !0;
	}, e;
}
function sl(e, t) {
	return t ? e ? t + " " + e : t : e;
}
function cl(e) {
	return typeof e == "object" && !!e && "nativeEvent" in e;
}
var ll = function(e, t) {
	return function(n, ...r) {
		let i = new URL(e);
		return i.searchParams.set("code", n.toString()), r.forEach((e) => i.searchParams.append("args[]", e)), `${t} error #${n}; visit ${i} for the full message.`;
	};
}("https://base-ui.com/production-error", "Base UI"), ul = v.createContext(void 0);
function dl(e = !1) {
	let t = v.useContext(ul);
	if (t === void 0 && !e) throw Error(ll(16));
	return t;
}
// node_modules/@base-ui/react/utils/useFocusableWhenDisabled.mjs
function fl(e) {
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
function pl(e) {
	return e?.ownerDocument || document;
}
// node_modules/@base-ui/react/utils/dispatchClickWithModifiers.mjs
function ml(e, t, { detail: n = 0, pointerType: r = "" } = {}) {
	e.dispatchEvent(new (vs(e)).PointerEvent("click", {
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
function hl(e = {}) {
	let { disabled: t = !1, focusableWhenDisabled: n, tabIndex: r = 0, native: i = !0, composite: a } = e, o = v.useRef(null), s = dl(!0), c = a ?? s !== void 0, { props: l } = fl({
		focusableWhenDisabled: n,
		disabled: t,
		composite: c,
		tabIndex: r,
		isNativeButton: i
	}), u = v.useCallback(() => {
		let e = o.current;
		gl(e) && c && t && l.disabled === void 0 && e.disabled && (e.disabled = !1);
	}, [
		t,
		l.disabled,
		c
	]);
	return W(u, [u]), {
		getButtonProps: v.useCallback((e = {}) => {
			let { onClick: n, onMouseDown: r, onKeyUp: a, onKeyDown: o, onPointerDown: s, ...u } = e;
			return Cc({
				onClick(e) {
					t ? e.preventDefault() : n?.(e);
				},
				onMouseDown(e) {
					t || r?.(e);
				},
				onKeyDown(e) {
					if (t || (ol(e), o?.(e), e.baseUIHandlerPrevented)) return;
					let n = e.target === e.currentTarget, r = e.currentTarget, a = gl(r), s = !i && Ss(r) && r.tagName === "A" && !!r.href, l = n && (i ? a : !s), u = e.key === "Enter", d = e.key === " ", f = r.getAttribute("role"), p = f?.startsWith("menuitem") || f === "option" || f === "gridcell";
					if (n && c && d) {
						if (e.defaultPrevented && p) return;
						e.preventDefault(), (!i || a) && (e.preventBaseUIHandler(), ml(r, e));
					} else !l || i || !d && !u ? n && s && d && e.preventDefault() : e.defaultPrevented || (e.preventDefault(), u && (e.preventBaseUIHandler(), ml(r, e)));
				},
				onKeyUp(e) {
					t || (ol(e), a?.(e), e.target === e.currentTarget && i && c && gl(e.currentTarget) && e.key === " " ? e.preventDefault() : e.baseUIHandlerPrevented || e.target !== e.currentTarget || i || c || e.defaultPrevented || e.key !== " " || (e.preventBaseUIHandler(), ml(e.currentTarget, e)));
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
		buttonRef: U((e) => {
			o.current = e, u();
		})
	};
}
function gl(e) {
	return Ss(e) && e.tagName === "BUTTON";
}
// node_modules/@base-ui/utils/useMergedRefs.mjs
function _l(e, t, n, r) {
	let i = gc(vl).current;
	return function(e, t, n, r, i) {
		return e.refs[0] !== t || e.refs[1] !== n || e.refs[2] !== r || e.refs[3] !== i;
	}(i, e, t, n, r) && yl(i, [
		e,
		t,
		n,
		r
	]), i.callback;
}
function vl() {
	return {
		callback: null,
		cleanup: null,
		refs: []
	};
}
function yl(e, t) {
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
var bl = 19;
function xl(e) {
	return bl >= e;
}
// node_modules/@base-ui/utils/getReactElementRef.mjs
function Sl(e) {
	if (!v.isValidElement(e)) return null;
	let t = e, n = t.props;
	return (xl(19) ? n?.ref : t.ref) ?? null;
}
// node_modules/@base-ui/utils/empty.mjs
function Cl() {}
var wl = Object.freeze([]), G = Object.freeze({});
// node_modules/@base-ui/react/internals/getStateAttributesProps.mjs
function Tl(e, t) {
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
function El(e, t, n = {}) {
	let r = t.render;
	n.enabled !== !1 && (r = nu(r));
	let i = eu(t, n, r);
	if (n.enabled === !1) return null;
	let a = n.state ?? G;
	return ru(e, r, i, a);
}
function eu(e, t, n) {
	var r;
	let { className: i, style: a } = e, { state: o = G, ref: s, props: c, stateAttributesMapping: l, enabled: u = !0 } = t, d = u ? function(e, t) {
		return typeof e == "function" ? e(t) : e;
	}(i, o) : void 0, f = u ? function(e, t) {
		return typeof e == "function" ? e(t) : e;
	}(a, o) : void 0, p = u ? Tl(o, l) : G, m = u && c ? (r = c, Array.isArray(r) ? wc(r) : Cc(void 0, r)) : void 0, h = u ? xc(p, m) ?? {} : G;
	return typeof document < "u" && (u ? h.ref = Array.isArray(s) ? function(e) {
		let t = gc(vl).current;
		return function(e, t) {
			return e.refs.length !== t.length || e.refs.some((e, n) => e !== t[n]);
		}(t, e) && yl(t, e), t.callback;
	}([
		h.ref,
		Sl(n),
		...s
	]) : _l(h.ref, Sl(n), s) : _l(null, null)), u ? (d !== void 0 && (h.className = sl(h.className, d)), f !== void 0 && (h.style = xc(h.style, f)), h) : G;
}
var tu = Symbol.for("react.lazy");
function nu(e) {
	if (e?.$$typeof !== tu) return e;
	let t = v.Children.toArray(e)[0];
	return v.isValidElement(t) ? t : e;
}
function ru(e, t, n, r) {
	if (t) {
		if (typeof t == "function") return t(n, r);
		let e = Cc(n, t.props);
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
var iu = v.forwardRef(function(e, t) {
	let { render: n, className: r, disabled: i = !1, focusableWhenDisabled: a = !1, nativeButton: o = !0, style: s, ...c } = e, { getButtonProps: l, buttonRef: u } = hl({
		disabled: i,
		focusableWhenDisabled: a,
		native: o
	});
	return El("button", e, {
		state: { disabled: i },
		ref: [t, u],
		props: [c, l]
	});
}), au = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, ou = oi, su = (e, t) => (n) => {
	if (t?.variants == null) return ou(e, n?.class, n?.className);
	let { variants: r, defaultVariants: i } = t, a = Object.keys(r).map((e) => {
		let t = n?.[e], a = i?.[e];
		if (t === null) return null;
		let o = au(t) || au(a);
		return r[e][o];
	}), o = n && Object.entries(n).reduce((e, t) => {
		let [n, r] = t;
		return r === void 0 || (e[n] = r), e;
	}, {});
	return ou(e, a, t?.compoundVariants?.reduce((e, t) => {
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
}, cu = su("focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 rounded-lg border border-transparent bg-clip-padding text-sm font-medium focus-visible:ring-3 aria-invalid:ring-3 active:not-aria-[haspopup]:translate-y-px [&_svg:not([class*='size-'])]:size-4 group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", {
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
function lu({ className: e, variant: t = "default", size: n = "default", ...r }) {
	return S.jsx(iu, {
		"data-slot": "button",
		className: H(cu({
			variant: t,
			size: n,
			className: e
		})),
		...r
	});
}
// src/components/workbench/log.ts
function K(e, t = {}) {
	let n = new Date().toISOString();
	console.info(`[wb] ${e}`, t), typeof window < "u" && window.dispatchEvent(new CustomEvent("wb:action", { detail: {
		name: e,
		at: n,
		...t
	} }));
}
// src/components/workbench/load-state.tsx
function uu({ rows: e = 4, label: t = "Loading", className: n }) {
	return S.jsxs("div", {
		role: "status",
		"aria-busy": "true",
		"aria-live": "polite",
		className: H("divide-y", n),
		children: [S.jsxs("span", {
			className: "sr-only",
			children: [t, "…"]
		}), Array.from({ length: e }, (e, t) => S.jsxs("div", {
			className: "flex items-center gap-3 px-5 py-3.5",
			"aria-hidden": !0,
			children: [
				S.jsx("span", { className: "size-8 shrink-0 animate-pulse rounded-full bg-muted" }),
				S.jsxs("span", {
					className: "flex-1 space-y-2",
					children: [S.jsx("span", {
						className: "block h-3 animate-pulse rounded bg-muted",
						style: { width: `${70 - t * 9}%` }
					}), S.jsx("span", { className: "block h-2.5 w-1/3 animate-pulse rounded bg-muted/70" })]
				}),
				S.jsx("span", { className: "hidden h-1.5 w-40 animate-pulse rounded-full bg-muted md:block" })
			]
		}, t))]
	});
}
function du({ label: e = "Loading" }) {
	return S.jsx("span", {
		role: "status",
		"aria-busy": "true",
		className: "inline-block h-12 w-28 animate-pulse rounded-lg bg-muted",
		children: S.jsxs("span", {
			className: "sr-only",
			children: [e, "…"]
		})
	});
}
function fu({ name: e = "view", title: t = "This didn’t load", body: n, onRetry: r, action: i }) {
	return S.jsxs("div", {
		role: "alert",
		className: "flex flex-col items-center gap-3 px-6 py-12 text-center",
		children: [
			S.jsx("span", {
				className: "grid size-12 place-items-center rounded-2xl bg-destructive/10 text-destructive",
				children: S.jsx(ei, { className: "size-5" })
			}),
			S.jsx("div", {
				className: "font-display text-lg font-bold tracking-tight",
				children: t
			}),
			n && S.jsx("p", {
				className: "max-w-sm text-sm text-muted-foreground",
				children: n
			}),
			r && S.jsxs(lu, {
				variant: "outline",
				className: "wb-press h-9 rounded-full",
				onClick: () => {
					K(`${e}.retry`), r();
				},
				children: [S.jsx(dr, { className: "size-4" }), " Try again"]
			}),
			i
		]
	});
}
var pu = (e) => `${Math.round(e * 100)}%`, mu = {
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
}, hu = {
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
function gu({ value: e, low: t, high: n, min: r = 0, max: i = 1, reference: a = .5, verdict: o, tone: s, band: c, format: l = pu, label: u, decorative: d, className: f }) {
	let p = typeof t == "number" && typeof n == "number", m = o ?? (p ? function(e, t, n) {
		return e > n ? "better" : t < n ? "worse" : "unclear";
	}(t, n, a) : "unclear"), h = (e) => `${(Math.min(i, Math.max(r, e)) - r) / (i - r || 1) * 100}%`, g = mu[m], _ = hu[s ?? g.tone], v = m === "better" ? `above ${l(a)}` : m === "worse" ? `below ${l(a)}` : `across ${l(a)}`;
	return S.jsxs("div", {
		...d ? { "aria-hidden": !0 } : {
			role: "img",
			"aria-label": p && typeof e == "number" ? `${u ? `${u}: ` : ""}${l(e)}, 95% interval ${l(t)} to ${l(n)}, ${v}: ${g.text}` : `${u ? `${u}: ` : ""}no result`
		},
		"data-track": "interval",
		className: H("relative h-4 min-w-24", f),
		children: [
			S.jsx("div", { className: "absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-muted" }),
			c && S.jsx("div", {
				className: "absolute top-1/2 h-3 -translate-y-1/2 rounded-full bg-[color-mix(in_oklab,var(--wb-s-blue,var(--primary)),transparent_85%)]",
				style: {
					left: h(c[0]),
					width: `calc(${h(c[1])} - ${h(c[0])})`
				}
			}),
			S.jsx("div", {
				className: "absolute top-0 h-full border-l border-dashed border-muted-foreground",
				style: { left: h(a) }
			}),
			p && S.jsx("div", {
				className: H("absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full", _.fill),
				style: {
					left: h(t),
					width: `calc(${h(n)} - ${h(t)})`
				}
			}),
			typeof e == "number" && S.jsx("div", {
				className: H("absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card", _.dot),
				style: { left: h(e) }
			})
		]
	});
}
// ../src/skill_hall/web/model.js
var _u = s({
	CONFIG_CLI_KEYS: () => cm,
	DEFAULT_JUDGE_MODEL: () => lp,
	EVAL_FILTERS: () => _f,
	HEAT_STEPS: () => eh,
	HELP_WORDS: () => hp,
	JUDGE_CHOICES: () => up,
	JUDGE_PLACEHOLDER: () => dp,
	KIND_ORDER: () => vu,
	MAX_INFRA_SHARE: () => ff,
	MIN_K: () => 3,
	MIN_PROMPTS: () => 20,
	MODEL_NAME: () => _m,
	PAGE_SIZE: () => 200,
	SCORE_FILTERS: () => vp,
	SETTINGS_SECTIONS: () => Ep,
	SKILL_TABS: () => Cu,
	SKILL_TAB_LABELS: () => wu,
	SNAG_UNKNOWN_AGENT: () => sh,
	SORTS: () => yu,
	SOURCE_SNIPPET: () => Cp,
	TREND_DEFAULT: () => 12,
	TREND_KINDS: () => bm,
	TREND_RANGES: () => gm,
	USAGE_WINDOWS: () => lm,
	agentYaml: () => om,
	bundlePath: () => af,
	changePct: () => rh,
	checkWord: () => Sp,
	columnUnits: () => Em,
	configCommand: () => um,
	copyText: () => Tp,
	countOf: () => md,
	counts: () => fd,
	decisionKind: () => mf,
	diffRows: () => nf,
	diffStats: () => rf,
	durationText: () => ah,
	emptyQuery: () => Tu,
	estimateTokens: () => ef,
	evalCommand: () => op,
	evalRecords: () => hf,
	exposedOverHttp: () => lf,
	filesReadText: () => sp,
	filterRecords: () => yf,
	filterRows: () => Sd,
	filterSnags: () => uh,
	findRecord: () => gf,
	findingAdvice: () => hd,
	findingsFor: () => ld,
	fixCommand: () => _d,
	forksYaml: () => am,
	formatRoute: () => nd,
	formatTime: () => of,
	formatValue: () => tf,
	gateChecks: () => rp,
	groupSnags: () => fh,
	heatLevel: () => th,
	helpNumbers: () => _p,
	helpState: () => gp,
	hurtSentence: () => pm,
	hurtingSkills: () => bp,
	ignoreYaml: () => im,
	indexCatalog: () => rd,
	intervalRows: () => Tf,
	isLoopbackHost: () => cf,
	judgeOf: () => fp,
	knownForkSnippet: () => hm,
	labelsText: () => Cf,
	latestHelpRecord: () => xp,
	lintText: () => q,
	loadedBy: () => sd,
	modelGaps: () => ym,
	moneyText: () => fm,
	nextStep: () => vd,
	offered: () => pd,
	own: () => xu,
	paginate: () => wd,
	parseRoute: () => td,
	pctText: () => ep,
	promptRows: () => np,
	queryString: () => ed,
	rangeText: () => tp,
	rankFindings: () => dd,
	reachedBy: () => od,
	recordState: () => bf,
	relativeTime: () => sf,
	risingFading: () => ih,
	runsBefore: () => Tm,
	runsByVerdict: () => wm,
	scanText: () => cp,
	scorecardRows: () => yp,
	searchedFolders: () => wp,
	setupWarnings: () => pp,
	sharedBy: () => yd,
	shellPath: () => gd,
	shellWord: () => ap,
	skillActions: () => mm,
	skillRows: () => bd,
	skillTiles: () => dm,
	skillTrendRows: () => nh,
	snagFacets: () => dh,
	snagList: () => ch,
	sortRows: () => Cd,
	sourceItem: () => nm,
	sourcesYaml: () => rm,
	splitFrontmatter: () => Ed,
	splitLines: () => Td,
	tierCounts: () => mp,
	tiersOf: () => xd,
	toolLoadsSkill: () => ad,
	toolName: () => id,
	toolSubline: () => uf,
	toolsReaching: () => cd,
	trackCells: () => Ef,
	trendNames: () => Cm,
	trendsForModel: () => vm,
	trustChecks: () => wf,
	tryText: () => ip,
	uiYaml: () => sm,
	verdictCounts: () => xf,
	verdictKind: () => pf,
	weekLabel: () => Sm,
	whenText: () => df,
	yamlScalar: () => em
}), vu = [
	"DUPLICATE",
	"FORK",
	"PARSE",
	"UNREADABLE"
], yu = {
	name: "Name",
	findings: "Findings first",
	copies: "Most copies",
	size: "Largest body",
	tools: "Most agent tools"
}, bu = new Set([...vu, "none"]);
function xu(e, t) {
	return typeof e == "object" && e && Object.hasOwn(e, t) ? e[t] : void 0;
}
function Su(e, t) {
	return e < t ? -1 : +(e > t);
}
var Cu = [
	"overview",
	"copies",
	"text",
	"evals",
	"files"
], wu = {
	overview: "Overview",
	copies: "Copies",
	text: "SKILL.md",
	evals: "Evals",
	files: "Files"
};
function Tu() {
	return {
		q: "",
		source: "",
		finding: "",
		tier: "",
		sort: "name",
		page: 1
	};
}
function Eu(e) {
	let t = Tu();
	t.q = e.get("q") || "";
	let n = e.get("source") || "";
	t.source = /^[1-9][0-9]{0,5}$/.test(n) ? n : "";
	let r = e.get("finding") || "";
	t.finding = bu.has(r) ? r : "", t.tier = e.get("tier") || "";
	let i = e.get("sort") || "name";
	t.sort = Object.hasOwn(yu, i) ? i : "name";
	let a = Number.parseInt(e.get("page") || "1", 10);
	return t.page = Number.isFinite(a) && a >= 1 ? a : 1, t;
}
function ed(e) {
	let t = {
		...Tu(),
		...e || {}
	}, n = new URLSearchParams();
	return t.q && n.set("q", t.q), t.source && n.set("source", String(t.source)), t.finding && n.set("finding", t.finding), t.tier && n.set("tier", t.tier), t.sort && t.sort !== "name" && n.set("sort", t.sort), t.page && Number(t.page) > 1 && n.set("page", String(t.page)), n.toString();
}
function td(e) {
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
		query: Eu(new URLSearchParams(n))
	};
	if (a === "skill" && o.length === 1 && o[0] !== "") return {
		view: "skill",
		name: o[0]
	};
	if (a === "skill" && o.length === 2 && o[0] !== "" && Cu.includes(o[1])) return o[1] === "overview" ? {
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
			weeks: gm.some(([e]) => e === t) ? t : 12
		};
		return r !== null && _m.test(r) && (i.model = r), i;
	}
	if (a === "improve" && o.length === 0) return { view: "improve" };
	if (a === "snags" && o.length === 0) {
		let e = new URLSearchParams(n), t = { view: "snags" }, r = e.get("skill"), i = e.get("agent");
		return r && (t.skill = r), i && oh.test(i) && (t.agent = i), t;
	}
	if (a === "evals" && o.length === 0) {
		let e = new URLSearchParams(n).get("show") || "all";
		return {
			view: "evals",
			show: vf.has(e) ? e : "all"
		};
	}
	if (a === "settings" && o.length === 0) return {
		view: "settings",
		section: Ep[0][0]
	};
	if (a === "settings" && o.length === 1 && Ep.some(([e]) => e === o[0])) return {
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
function nd(e) {
	let t = encodeURIComponent;
	switch (e && e.view) {
		case "skills": {
			let t = ed(e.query);
			return t ? `#/skills?${t}` : "#/skills";
		}
		case "skill": return e.tab && e.tab !== "overview" && Cu.includes(e.tab) ? `#/skill/${t(e.name)}/${e.tab}` : `#/skill/${t(e.name)}`;
		case "diff": return `#/skill/${t(e.name)}/diff/${t(String(e.variant).replace(/^sha256:/, ""))}`;
		case "improve": return "#/improve";
		case "snags": {
			let t = new URLSearchParams();
			typeof e.skill == "string" && e.skill && t.set("skill", e.skill), typeof e.agent == "string" && oh.test(e.agent) && t.set("agent", e.agent);
			let n = t.toString();
			return n ? `#/snags?${n}` : "#/snags";
		}
		case "tools": return "#/tools";
		case "sources": return "#/sources";
		case "scorecard": return "#/scorecard";
		case "trends": {
			let t = new URLSearchParams();
			e.weeks && e.weeks !== 12 && gm.some(([t]) => t === e.weeks) && t.set("weeks", String(e.weeks)), typeof e.model == "string" && _m.test(e.model) && t.set("model", e.model);
			let n = t.toString();
			return n ? `#/trends?${n}` : "#/trends";
		}
		case "evals": return e.show && e.show !== "all" && vf.has(e.show) ? `#/evals?show=${e.show}` : "#/evals";
		case "settings": return e.section && e.section !== Ep[0][0] ? `#/settings/${t(e.section)}` : "#/settings";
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
function rd(e) {
	return {
		catalog: e,
		instances: new Map(e.instances.map((e) => [e.id, e])),
		skills: new Map(e.skills.map((e) => [e.name, e])),
		tools: new Map(e.agent_tools.map((e) => [e.id, e])),
		sources: new Map(e.sources.map((e) => [e.index, e]))
	};
}
function id(e, t) {
	let n = e.tools.get(t);
	return n ? n.name : t;
}
function ad(e, t) {
	return !t || e.agent_tools.includes(t);
}
function od(e, t) {
	return (e.reached_by || []).some((e) => e.agent_tool === t);
}
function sd(e, t) {
	return (e.reached_by || []).some((e) => e.agent_tool === t && e.loaded);
}
function cd(e) {
	return [...new Set((e.reached_by || []).map((e) => e.agent_tool))];
}
function ld(e, t) {
	let n = e.catalog.findings;
	return t ? n.filter((n) => {
		if (n.kind === "DUPLICATE") return n.agent_tool === t;
		if (n.kind === "FORK") {
			let r = e.skills.get(n.name);
			return !!r && r.agent_tools.includes(t);
		}
		return n.kind !== "PARSE" || (n.instances || []).some((n) => {
			let r = e.instances.get(n);
			return !!r && od(r, t);
		});
	}) : n.slice();
}
function ud(e) {
	let t = vu.indexOf(e);
	return t < 0 ? vu.length : t;
}
function dd(e) {
	return e.slice().sort((e, t) => ud(e.kind) - ud(t.kind));
}
function fd(e, t) {
	let n = e.catalog.skills.filter((e) => ad(e, t)), r = new Map(vu.map((e) => [e, 0]));
	for (let n of ld(e, t)) r.has(n.kind) && r.set(n.kind, r.get(n.kind) + 1);
	let i = t ? e.catalog.instances.filter((e) => sd(e, t)).length : e.catalog.summary.instances;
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
function pd(e, t, n) {
	return !t || e.some(([e]) => e === t) ? e : [...e, [t, `${t} (${n})`]];
}
function md(e, t, n = `${t}s`) {
	return `${e} ${e === 1 ? t : n}`;
}
function hd(e, t) {
	let n = (t.paths || []).slice();
	if (t.kind === "HURTS") {
		let r = t.agent_tools.map((t) => id(e, t)).join(", ");
		return {
			finding: t,
			title: `${t.name} makes answers worse`,
			action: `${t.message}. Take it out of the folders ${r} ${t.agent_tools.length === 1 ? "loads" : "load"}, or improve it and test the new version.`,
			where: n
		};
	}
	if (t.kind === "DUPLICATE") {
		let r = id(e, t.agent_tool);
		return {
			finding: t,
			title: `${r} reads ${md(n.length, "copy", "copies")} of ${t.name}`,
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
function gd(e) {
	if (typeof e != "string") return null;
	let t = (e) => `'${e.replace(/'/g, "'\\''")}'`;
	return e === "~" ? "~" : e.startsWith("~/") ? `~/${t(e.slice(2))}` : e.startsWith("/") ? t(e) : null;
}
function _d(e) {
	let t = (e.paths || []).map(gd);
	if (!t.length || t.some((e) => e === null)) return null;
	if (e.kind === "HURTS") {
		let n = ["mkdir -p ~/skills-set-aside"];
		return t.forEach((r, i) => n.push(`mv ${r} ~/skills-set-aside/${gd(`~/${e.name}${t.length > 1 ? `-${i + 1}` : ""}`).slice(2)}`)), {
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
function vd(e, t, n = null) {
	let r = bp(e, t, n)[0] || dd(ld(e, t))[0];
	return r ? hd(e, r) : null;
}
function yd(e, t) {
	let n = 0;
	for (let r of t.instances) {
		let t = e.instances.get(r);
		t && (n = Math.max(n, cd(t).length));
	}
	return n >= 2 ? n : 0;
}
function bd(e, t) {
	let n = new Map();
	for (let r of ld(e, t)) {
		if (!r.name) continue;
		let e = n.get(r.name) || [];
		e.includes(r.kind) || e.push(r.kind), n.set(r.name, e);
	}
	return e.catalog.skills.filter((e) => ad(e, t)).map((t) => {
		let r = t.instances.map((t) => e.instances.get(t)).filter(Boolean), i = function(e, t) {
			let n = t.instances.map((t) => e.instances.get(t)).filter(Boolean);
			return n.find((e) => e.variant === t.reference_variant) || n[0] || null;
		}(e, t), a = r.flatMap((e) => (e.sources || []).filter((e) => e.in_layout));
		return {
			name: t.name,
			description: i ? i.description : "",
			findings: (n.get(t.name) || []).sort((e, t) => ud(e) - ud(t)),
			shared: yd(e, t),
			tools: t.agent_tools.slice(),
			copies: t.instances.length,
			variants: t.variants.length,
			sources: [...new Set(a.map((e) => e.source))].sort((e, t) => e - t),
			tiers: [...new Set(a.map((e) => e.tier).filter((e) => typeof e == "string" && e))].sort(),
			bodyTokens: i ? i.body_tokens_estimate : 0
		};
	});
}
function xd(e) {
	return [...new Set(e.flatMap((e) => e.tiers))].sort();
}
function Sd(e, t) {
	let n = {
		...Tu(),
		...t || {}
	}, r = n.q.trim().toLowerCase(), i = n.source ? Number(n.source) : 0;
	return e.filter((e) => (!r || e.name.toLowerCase().includes(r) || (e.description || "").toLowerCase().includes(r)) && (!i || e.sources.includes(i)) && (!n.tier || e.tiers.includes(n.tier)) && (!n.finding || (n.finding === "none" ? e.findings.length === 0 : e.findings.includes(n.finding))));
}
function Cd(e, t) {
	let n = (e, t) => Su(e.name, t.name), r = {
		name: n,
		findings: (e, t) => t.findings.length - e.findings.length || (e.findings.length ? ud(e.findings[0]) - ud(t.findings[0]) : 0) || n(e, t),
		copies: (e, t) => t.copies - e.copies || n(e, t),
		size: (e, t) => t.bodyTokens - e.bodyTokens || n(e, t),
		tools: (e, t) => t.tools.length - e.tools.length || n(e, t)
	};
	return e.slice().sort(r[Object.hasOwn(r, t) ? t : "name"]);
}
function wd(e, t, n = 200) {
	let r = Math.max(1, Math.ceil(e.length / n)), i = Math.min(Math.max(1, Number(t) || 1), r);
	return {
		items: e.slice((i - 1) * n, i * n),
		page: i,
		pages: r,
		total: e.length
	};
}
function Td(e) {
	let t = String(e).split("\n");
	return t.length > 0 && t[t.length - 1] === "" && t.pop(), t.map((e) => e.endsWith("\r") ? e.slice(0, -1) : e);
}
function Ed(e) {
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
function ef(e) {
	return Math.ceil(Math.max(0, Number(e) || 0) / 4);
}
function tf(e) {
	return typeof e == "string" ? e : Array.isArray(e) && e.every((e) => typeof e == "string") ? e.join(", ") : JSON.stringify(e);
}
function nf(e) {
	return (e || []).map((e, t) => {
		let n = "ctx";
		return t < 2 && (e.startsWith("--- ") || e.startsWith("+++ ")) ? n = "meta" : e.startsWith("@@") ? n = "hunk" : e.startsWith("+") ? n = "add" : e.startsWith("-") ? n = "del" : e.startsWith("\\") && (n = "meta"), {
			kind: n,
			text: e
		};
	});
}
function rf(e) {
	let t = 0, n = 0;
	for (let r of nf(e.lines)) r.kind === "add" ? t += 1 : r.kind === "del" && (n += 1);
	return {
		adds: t,
		dels: n
	};
}
function af(e) {
	return typeof e == "string" && /^(texts\/[0-9a-f]{64}\.txt|diffs\/[0-9a-f]{32}\.json)$/.test(e) ? e : null;
}
function of(e) {
	let t = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(String(e || ""));
	return t ? `${t[1]} ${t[2]} UTC` : String(e || "");
}
function sf(e, t = Date.now()) {
	let n = Date.parse(String(e || ""));
	if (!Number.isFinite(n)) return "";
	let r = Math.round((Number(t) - n) / 1e3);
	if (r < 0) return of(e);
	if (r < 60) return "just now";
	if (r < 3600) return `${Math.floor(r / 60)} min ago`;
	if (r < 86400) return `${Math.floor(r / 3600)} h ago`;
	let i = Math.floor(r / 86400);
	return i === 1 ? "yesterday" : i < 7 ? `${i} days ago` : of(e);
}
function cf(e) {
	let t = String(e || "").toLowerCase().replace(/^\[|\]$/g, "");
	return t === "localhost" || t === "::1" || /^127(\.\d{1,3}){3}$/.test(t);
}
function lf(e) {
	return !!e && e.protocol === "http:" && !cf(e.hostname);
}
function uf(e, t, n) {
	let r = e.catalog.skills.filter((e) => ad(e, t)).length, i = n && n.sources && n.sources.by_tool ? xu(n.sources.by_tool, t) : void 0;
	return typeof i == "number" && i > 0 ? `${md(r, "skill")} · usage recorded` : md(r, "skill");
}
function df(e, t = new Date(), { locale: n = void 0, timeZone: r = void 0 } = {}) {
	let i = of(e), a = new Date(String(e || ""));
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
	}).format(a) : l < 60 ? "just now" : l < 3600 ? `${md(Math.floor(l / 60), "minute")} ago` : u === 0 ? `today, ${s}` : u === 1 ? `yesterday, ${s}` : u < 7 ? `${md(u, "day")} ago` : new Intl.DateTimeFormat(n, {
		...o,
		dateStyle: "medium"
	}).format(a), {
		text: d,
		exact: i
	};
}
var ff = .1;
function pf(e) {
	return e === "helps" || e === "better" ? "helps" : e === "hurts" || e === "worse" ? "hurts" : e === "no detectable effect" ? "none" : "noverdict";
}
function mf(e) {
	let t = String(e || "");
	return t === "accept" ? "helps" : t.startsWith("reject") ? "hurts" : "noverdict";
}
function hf(e) {
	let t = e && e.measures;
	return t && Array.isArray(t.evals) ? t.evals : null;
}
function gf(e, t, n) {
	return (hf(e) || []).find((e) => e.skill === t && e.id === n) || null;
}
var _f = [
	["all", "All"],
	["helps", "Helps"],
	["hurts", "Hurts"],
	["noverdict", "No verdict"],
	["new", "New versions"]
], vf = new Set(_f.map(([e]) => e));
function yf(e, t) {
	let n = e || [];
	return t === "new" ? n.filter((e) => e.kind === "new-version") : t === "helps" || t === "hurts" || t === "noverdict" ? n.filter((e) => e.kind !== "new-version" && bf(e).kind === t) : n.slice();
}
function bf(e) {
	if (e.kind === "new-version") {
		let t = e.result.decision || "";
		return {
			kind: mf(t),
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
		kind: pf(t),
		word: t || "no verdict",
		why: ""
	};
}
function xf(e, t) {
	let n = new Map([
		["helps", 0],
		["hurts", 0],
		["none", 0],
		["noverdict", 0],
		["unmeasured", 0]
	]);
	for (let r of t) {
		let t = e ? xu(e.skills, r) : null, i = t ? t.with_without : null, a = i ? i.verdict === "not loaded" || !i.reportable ? "noverdict" : pf(i.verdict) : "unmeasured";
		n.set(a, n.get(a) + 1);
	}
	return Object.fromEntries(n);
}
function Sf(e) {
	let t = null;
	for (let n of e) typeof n == "number" && (t = (t || 0) + n);
	return t;
}
function Cf(e) {
	if (!e || typeof e.pairs != "number" || typeof e.agree != "number" || !e.pairs) return null;
	let t = (e) => `${Math.round(e * 100)}%`, n = `agreed with ${e.labeler === "model" ? `${e.labeler_model || "a model"} (a model, not a person)` : "a person"} on ${e.agree} of ${md(e.pairs, "pair")}`;
	return typeof e.rate == "number" && (n += ` (${t(e.rate)}` + (Array.isArray(e.interval) ? `, 95% interval ${t(e.interval[0])} to ${t(e.interval[1])})` : ")")), typeof e.opposite == "number" && typeof e.both_picked == "number" && (n += `; picked the other answer on ${e.opposite} of ${e.both_picked} where both picked one`), e.enough || (n += "; too few pairs to lean on"), n;
}
function wf(e) {
	let t = [], n = (e, n, r) => t.push({
		state: e,
		label: n,
		detail: r
	}), r = e.kind === "new-version" ? e.comparisons.candidate_vs_current : e.comparisons.vs_without, i = e.method.k, a = r ? r.prompts : null, o = e.method.min_prompts || 20;
	typeof a == "number" && typeof i == "number" ? n(a >= o && i >= 3 ? "ok" : "fail", "Enough data", `${md(a, "prompt")}, k = ${i} (needs ${o} and 3)`) : n("unchecked", "Enough data", "not recorded");
	let s = Object.entries(e.arms || {}), c = s.map(([e, t]) => {
		let n = typeof t.attempts == "number";
		return typeof t.activated_attempts == "number" && n ? `${e} ${t.activated_attempts} of ${md(t.attempts, "attempt")}` : n ? `${e}: ${md(t.attempts, "attempt")}, loads not recorded` : `${e} not recorded`;
	}).join(" · ");
	if (e.kind === "new-version") n(s.length > 0 && s.every(([, e]) => (e.activated_attempts || 0) > 0) ? "ok" : "fail", "Both versions loaded the skill", c || "not recorded");
	else {
		let t = (e.arms || {}).with;
		n(t && (t.activated_attempts || 0) > 0 ? "ok" : "fail", "Skill loaded", c || "not recorded");
	}
	let l = e.judge_check;
	l && l.passed !== null && l.passed !== void 0 ? n(l.passed ? "ok" : "fail", "Judge canaries", typeof l.canary_wins == "number" && typeof l.pairs == "number" ? `preferred ${l.canary_wins} of ${md(l.pairs, "canary pair")}` : "passed or failed, counts not recorded") : n("unchecked", "Judge canaries", "not recorded"), r && typeof r.swap_agreement == "number" ? n("info", "Swap agreement", `${Math.round(r.swap_agreement * 100)}% of pairs judged the same in both orders`) : n("unchecked", "Swap agreement", "not recorded");
	let u = Sf(s.map(([, e]) => e.spec_leaks));
	n(u === null ? "unchecked" : u === 0 ? "ok" : "fail", "Spec leaks", u === null ? "not recorded" : md(u, "attempt"));
	let d = Sf(s.map(([, e]) => e.infra_errors)), f = Sf(s.map(([, e]) => e.attempts)), p = Math.max(0, ...s.map(([, e]) => function(e, t) {
		return typeof e == "number" && typeof t == "number" && t > 0 ? e / t : null;
	}(e.infra_errors, e.attempts) || 0));
	if (n(d === null ? "unchecked" : p <= .1 ? "ok" : "fail", "Infrastructure errors", d === null ? "not recorded" : `${d} of ${md(f, "attempt")} (limit ${Math.round(ff * 100)}% of an arm)`), r && r.sign_flip_p) {
		let e = Math.min(r.sign_flip_p[0], r.sign_flip_p[1]);
		n("info", "Sign-flip test", `one-sided p = ${e < .001 ? "below 0.001" : e.toFixed(3)}`);
	} else n("unchecked", "Sign-flip test", "not recorded");
	r && typeof r.length_controlled == "number" ? n("info", "Length-controlled win rate", `${Math.round(r.length_controlled * 100)}%`) : n("unchecked", "Length-controlled win rate", "not recorded");
	let m = Sf(s.map(([, e]) => e.no_answer));
	n("info", "No answer, counted as lost", m === null ? "not recorded" : md(m, "attempt")), n(e.method.sandbox ? "info" : "unchecked", "Sandbox", e.method.sandbox === "container" ? "container: the agent saw a staged copy of the task files" : e.method.sandbox === "host" ? "host: the user's whole file system, with caliper's cheat check alone" : "not recorded"), n(e.method.home ? e.method.home === "scratch" ? "ok" : "fail" : "unchecked", "Home", e.method.home === "scratch" ? "scratch: none of the user's settings, memory or history reached the run" : e.method.home === "user" ? "the user's own: their settings and history could reach the agent and grader" : "not recorded");
	let h = Cf(e.judge_labels);
	return n(e.judge_labels ? e.judge_labels.enough ? "info" : "fail" : "unchecked", "Judge against labels", h || "this judge (model and prompt) has not been checked: skill-hall judge-check"), r && r.verdict_note && n("info", "Verdict withdrawn", r.verdict_note), t;
}
function Tf(e) {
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
function Ef(e, t, n = 50) {
	let r = (e) => Math.min(n - 1, Math.max(0, Math.floor(e * n))), i = Array.isArray(e) && e.length === 2 && e.every((e) => typeof e == "number");
	return {
		lo: i ? r(e[0]) : -1,
		hi: i ? r(e[1]) : -1,
		at: typeof t == "number" ? r(t) : -1
	};
}
function ep(e) {
	return typeof e == "number" ? `${Math.round(e * 100)}%` : "-";
}
function tp(e) {
	return e ? `${Math.round(e[0] * 100)} to ${Math.round(e[1] * 100)}%` : "-";
}
function np(e) {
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
function rp(e) {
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
	a && n("info", "Judge gain", _p(a) + (a.verdict ? `: ${a.verdict}` : ": no verdict recorded"));
	let o = e.cost || {}, s = (e) => typeof e == "number" ? `${e.toFixed(2)}x` : "-";
	n(o.flag ? "fail" : "info", "Cost against the version in use", `tokens ${s(o.tokens_ratio)}, time ${s(o.wall_ratio)} (flagged above 2x)`);
	let c = e.held_out || {};
	return n(c.ran ? c.passed ? "ok" : "fail" : "info", "Held-out spec", c.ran ? `${c.passed ? "passed" : "failed"}, use ${c.use} of ${c.budget}` : `not run${typeof e.try == "number" ? `; ${ip(e.try, e.method.max_dev_tries ?? 3)}` : ""}`), e.candidate_folder && n("info", "Candidate folder", `sha256 ${e.candidate_folder}...`), t;
}
function ip(e, t) {
	return e > t ? `try ${e}, past the limit of ${t}: confirm on held-out prompts` : `try ${e} of ${t} on this spec`;
}
function ap(e) {
	let t = String(e);
	return /^[A-Za-z0-9_./:=@%+,-]+$/.test(t) ? t : `'${t.replace(/'/g, "'\\''")}'`;
}
function op(e, t) {
	let n = e || {}, r = Array.isArray(t) && t.length ? t : ["skill-hall", "COMMAND"], i = [...r, n.spec || "SPEC"];
	n.skill && i.push("--skill", n.skill);
	let a = Number.parseInt(n.k, 10);
	Number.isFinite(a) && a !== 3 && i.push("--k", String(a));
	let o = fp(n);
	return o && i.push("--judge-model", o), n.candidate ? (i.push("--candidate", n.candidateMd || "SKILL.md"), n.heldOut && i.push("--held-out", n.heldOut)) : n.noPlacebo && i.push("--no-placebo"), n.container && i.push("--container", n.container), i.map((e, t) => t < r.length ? e : ap(e)).join(" ");
}
function q(e, t) {
	let n = `skill-hall lint ${t || "SKILL"}`;
	if (!e) return `not run yet: ${n}`;
	let r = e.passed ? `passes ${e.validator}` : `${md(e.problems, "problem")} (${e.validator})${e.first ? `: ${e.first}` : ""}`;
	return e.current ? r : `${r}, for an earlier version: ${n} again`;
}
function sp(e, t = (e) => e) {
	if (!e) return null;
	let n = Object.entries(e.not_recorded || {}).filter(([, e]) => e > 0).map(([e, n]) => `${t(e)} ${n}`).join(", "), r = n ? `not recorded for ${n}` : "";
	if (!e.runs) return r ? `${r[0].toUpperCase()}${r.slice(1)}: skill-hall records reads from Claude Code only` : null;
	let i = (e.files || []).map(([e, t]) => `${e} in ${t}`), a = e.files_total > i.length ? `, and ${md(e.files_total - i.length, "more file")}` : "", o = i.length ? `: ${i.join(", ")}${a}` : ": no file in the skill's folder";
	return `${md(e.runs, "run")} listed ${e.runs === 1 ? "its" : "their"} reads${o}${r ? `; ${r}` : ""}`;
}
function cp(e, t) {
	let n = `skill-hall scan ${t || "SKILL"}`;
	if (!e) return `not run yet: ${n}`;
	let r = (e.ran || []).join(", ") || "no scanner", i = e.findings ? `${md(e.findings, "finding")} (${r})${e.first ? `: ${e.first}` : ""}` : `nothing found by ${r}`, a = (e.not_run || []).length ? `; not run: ${e.not_run.join(", ")}` : "";
	return e.current ? `${i}${a}` : `${i}${a}, for an earlier version: ${n} again`;
}
var lp = "claude-opus-5-5", up = [
	["calibrated", `${lp} (calibrated, recommended)`],
	["other", "Another model (name it)"],
	["sonnet", "sonnet (Claude Code alias)"],
	["opus", "opus (Claude Code alias)"],
	["haiku", "haiku (Claude Code alias)"],
	["default", "Claude Code's default model"]
], dp = "MODEL";
function fp(e) {
	let t = e || {};
	return t.judgePick === void 0 ? t.judge || "" : t.judgePick === "calibrated" ? "" : t.judgePick === "other" ? t.judge || "MODEL" : up.some(([e]) => e === t.judgePick) ? t.judgePick : "";
}
function pp(e, t = null) {
	let n = [], r = Number.parseInt(e.k, 10);
	return (!Number.isFinite(r) || r < 3) && n.push("k under 3: the result will not be reportable."), e.judgePick === "other" && !e.judge ? n.push(`Name the judge model: ${dp} in the command is a placeholder for a model other than the agent's.`) : fp(e) === "default" && n.push("Claude Code's default model may be the agent's own, and the judge was calibrated on another: pick the calibrated judge unless you mean to test this one."), e.skill && Array.isArray(t) && !t.includes(e.skill) && n.push(`No skill named ${e.skill} in this catalog: check the name, or the spec's own skill list.`), e.container || n.push("No container: the agent can reach your whole home folder, and only caliper's cheat check guards the spec."), e.spec || n.push("No spec named: write the path of the caliper spec file."), n;
}
function mp(e) {
	let t = new Map();
	for (let n of e.catalog.skills) {
		let r = new Set();
		for (let t of n.instances) {
			let n = e.instances.get(t);
			for (let e of n && n.sources || []) e.in_layout && typeof e.tier == "string" && e.tier && r.add(e.tier);
		}
		for (let e of r) t.set(e, (t.get(e) || 0) + 1);
	}
	return [...t.entries()].sort((e, t) => Su(e[0], t[0]));
}
var hp = {
	helps: "helps",
	hurts: "hurts",
	none: "no effect",
	noverdict: "no verdict",
	untested: "no test"
};
function gp(e) {
	if (!e) return {
		kind: "untested",
		word: hp.untested
	};
	if (e.verdict === "not loaded" || e.reportable !== !0) return {
		kind: "noverdict",
		word: hp.noverdict
	};
	let t = pf(e.verdict);
	return {
		kind: t,
		word: hp[t]
	};
}
function _p(e) {
	if (!e) return "";
	let t = typeof e.win_rate == "number", n = Array.isArray(e.interval) && e.interval.length === 2, r = typeof e.prompts == "number";
	return !t && !n && !r ? "no numbers recorded" : [
		t ? `${ep(e.win_rate)} win` : "no win rate",
		n ? tp(e.interval) : null,
		r ? md(e.prompts, "prompt") : "prompts not recorded"
	].filter(Boolean).join(" · ");
}
var vp = [
	["all", "All"],
	["hurts", "Hurts"],
	["untested", "No test"]
];
function yp(e, t = "all") {
	let n = (e) => +(e.help.kind === "hurts"), r = (e) => e.with_without && typeof e.with_without.win_rate == "number" ? e.with_without.win_rate : 1;
	return e.map((e) => ({
		...e,
		help: gp(e.with_without)
	})).filter((e) => t === "hurts" ? e.help.kind === "hurts" : t !== "untested" || e.help.kind === "untested").sort((e, t) => n(t) - n(e) || (n(e) ? r(e) - r(t) : 0) || (t.runs || 0) - (e.runs || 0) || (t.cost_usd || 0) - (e.cost_usd || 0) || Su(e.name, t.name));
}
function bp(e, t, n) {
	if (!n) return [];
	let r = [];
	for (let i of e.catalog.skills) {
		let a = t ? i.agent_tools.filter((e) => e === t) : i.agent_tools.slice();
		if (a.length === 0) continue;
		let o = (xu(n.skills, i.name) || {}).with_without;
		if (gp(o).kind !== "hurts") continue;
		let s = i.instances.map((t) => e.instances.get(t)).filter((e) => e && a.some((t) => sd(e, t))).map((e) => e.path), c = pf(o.vs_placebo) === "hurts" ? ", and against the placebo too" : "";
		r.push({
			kind: "HURTS",
			name: i.name,
			agent_tools: a,
			paths: s,
			cell: o,
			message: `Answers were worse with ${i.name} in its with/without test (${_p(o)})${c}`
		});
	}
	let i = (e) => typeof e.cell.win_rate == "number" ? e.cell.win_rate : 1;
	return r.sort((e, t) => i(e) - i(t) || Su(e.name, t.name));
}
function xp(e, t) {
	return (hf(e) || []).find((e) => e.skill === t && e.kind !== "new-version") || null;
}
function Sp(e) {
	return e && e.skills === 0 ? "nothing to check" : e.check === "pass" ? "all clear" : e.check === "fail" ? "needs attention" : e.check;
}
var Cp = "sources:\n  - ~/team-skills/skills";
function wp(e) {
	let t = new Set(), n = [], r = (e, r) => {
		t.has(e) || (t.add(e), n.push({
			path: e,
			what: r
		}));
	};
	for (let t of e.sources) r(t.path, t.exists === !1 ? "not on this machine" : t.skills ? md(t.skills, "skill") : "empty");
	for (let t of e.agent_tools) for (let e of t.folders || []) r(e.path, e.exists ? "empty" : "not on this machine");
	let i = e.config || {};
	return {
		folders: n,
		config: {
			path: i.path,
			what: i.found ? e.sources.length === 0 ? "no sources listed" : `${md(e.sources.length, "source")} listed` : "no configuration file yet"
		}
	};
}
async function Tp(e, { clipboard: t, legacy: n }) {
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
var Ep = [
	["sources", "Sources"],
	["ignore", "Ignore list"],
	["forks", "Known forks"],
	["agents", "Agent tool folders"],
	["access", "Page access"],
	["other", "Usage and checks"]
];
function em(e) {
	let t = String(e);
	return /^[A-Za-z0-9_~./@+-][A-Za-z0-9_~./@+ -]*$/.test(t) && !/ $/.test(t) && !/^(true|false|yes|no|y|n|on|off|null|~)$/i.test(t) && !/^[-+]?(\d[\d_]*\.?[\d_]*|\.\d+)(e[-+]?\d+)?$/i.test(t) && !/^(0[xob]|[-+]?\.(inf|nan)$|\d{4}-\d\d-\d\d)/i.test(t) ? t : JSON.stringify(t);
}
function tm(e, t) {
	return t.length === 0 ? `${e}: []` : [`${e}:`, ...t].join("\n");
}
function nm(e) {
	return e.layout && e.layout !== "flat" ? `  - path: ${em(e.path)}
    layout: ${em(e.layout)}` : `  - ${em(e.path)}`;
}
function rm(e, t = -1) {
	return tm("sources", (e || []).filter((e, n) => n !== t).map(nm));
}
function im(e, t = -1) {
	return tm("ignore", (e || []).filter((e, n) => n !== t).map((e) => `  - ${em(e)}`));
}
function am(e, t = -1) {
	return tm("known_forks", (e || []).filter((e, n) => n !== t).map((e) => `  - path: ${em(e.path)}
    reason: ${em(e.reason)}`));
}
function om(e, t) {
	let n = ["agents:", `  ${e}:`];
	return t.enabled === !1 && n.push("    enabled: false"), Array.isArray(t.folders) && n.push(t.folders.length ? "    folders:" : "    folders: []", ...t.folders.map((e) => `      - ${em(e)}`)), n.length === 2 ? `agents:
  ${e}: {}` : n.join("\n");
}
function sm(e) {
	let t = e && e.host ? `
  host: ${em(e.host)}` : "", n = e && e.port !== null && e.port !== void 0 ? `
  port: ${String(e.port)}` : "";
	return t || n ? `ui:${t}${n}` : "ui: {}";
}
var cm = new Set([
	"ui.host",
	"ui.port",
	"usage.window_days"
]), lm = [
	30,
	60,
	90,
	180
];
function um(e, t) {
	return cm.has(e) ? t == null || t === "" ? `skill-hall config unset ${e}` : `skill-hall config set ${e} ${ap(t)}` : null;
}
function dm(e, t, n) {
	let r = n ? {
		key: "size",
		label: "Size",
		value: n.not_counted ? "-" : `~${n.body_tokens_estimate} tokens`,
		sub: n.not_counted ? "not counted: a link out of the skill's folder" : `body, an estimate; ${md(n.files, "file")}`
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
	let i = xu(e.skills, t) || null, a = gp(i ? i.with_without : null), o = i ? i.with_without : null, s = e.sources && typeof e.sources.usage_events == "number" ? e.sources.usage_events : null, c = i && typeof i.runs == "number" && s !== 0 ? i.runs : null, l = i && typeof i.cost_usd == "number" ? i.cost_usd : null;
	return {
		measured: !0,
		tiles: [
			{
				key: "help",
				label: "Does it help?",
				kind: a.kind,
				word: a.word,
				value: o ? ep(o.win_rate) : "-",
				sub: o ? `${tp(o.interval)} · ${typeof o.prompts == "number" ? md(o.prompts, "prompt") : "- prompts"}` : "no with/without test yet"
			},
			{
				key: "runs",
				label: `Runs, ${e.days} days`,
				value: c === null ? "-" : String(c),
				sub: c === null ? "no usage recorded" : i.last_used ? `last ${of(i.last_used)}` : "not used"
			},
			{
				key: "cost",
				label: "Cost",
				value: fm(l),
				sub: l === null ? "not measured" : `${fm(i.cost_per_run_usd)} a run, ${e.days} days`
			},
			r
		]
	};
}
function fm(e) {
	return typeof e == "number" ? "$" + (e >= .01 || e === 0 ? e.toFixed(2) : e.toFixed(4)) : "-";
}
function pm(e, t) {
	let n = t ? np(t.comparisons && t.comparisons.vs_without) : null;
	return n && n.rows.length ? `Answers were worse with this skill in ${n.tally.lost} of ${md(n.rows.length, "prompt")}: the blind judge preferred the answer without it (${_p(e)}).` : `Answers were worse with this skill: the blind judge preferred the answer without it (${_p(e)}).`;
}
function mm(e, t, n, r) {
	return [...bp(e, t, n).filter((e) => e.name === r), ...dd(ld(e, t).filter((e) => e.name === r))];
}
function hm(e) {
	return `known_forks:
  - path: ${/^[~/A-Za-z0-9._@+-][A-Za-z0-9._@+/~-]*$/.test(String(e)) ? String(e) : JSON.stringify(String(e))}
    reason: why this copy is meant to differ`;
}
var gm = [
	[4, "4 weeks"],
	[12, "12 weeks"],
	[26, "26 weeks"]
], _m = /^[A-Za-z0-9.\-_:@/[\]]{1,100}$/;
function vm(e, t) {
	let n = ((e || {}).models || {}).by_model || {}, r = t ? xu(n, t) : null;
	return r ? {
		...e,
		runs: r.runs || {},
		other_runs: r.other_runs || []
	} : null;
}
function ym(e) {
	let t = (e || {}).models || {}, n = Object.values(t.by_model || {}).reduce((e, t) => e + (t.total || 0), 0), r = Object.entries(t.no_model || {}).filter(([, e]) => e > 0).sort((e, t) => t[1] - e[1] || Su(e[0], t[0]));
	return {
		known: n,
		unknown: r.reduce((e, [, t]) => e + t, 0),
		tools: r
	};
}
var bm = [
	["helps", "helps"],
	["none", "no detectable effect"],
	["hurts", "hurts"],
	["noverdict", "no verdict"],
	["untested", "not tested"]
];
function xm(e, t) {
	return Array.isArray(e) ? e.slice(-t) : [];
}
function Sm(e, t) {
	let n = String(e || "").replace(/^\d{4}-/, "");
	return e === t ? `${n} so far` : n;
}
function Cm(e, t) {
	return new Set([...e.skills.values()].filter((e) => ad(e, t)).map((e) => e.name));
}
function wm(e, t, n, r) {
	let i = [
		"helps",
		"none",
		"hurts",
		"noverdict",
		"untested",
		"total"
	], a = xm(e.weeks, r).map((e) => ({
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
		let e = t ? xu(t.skills, i) : null, s = gp(e ? e.with_without : null).kind, c = xm(o, r);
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
function Tm(e, t, n) {
	let r = (e.weeks || []).length;
	if (r < 2 * n) return null;
	let i = 0;
	for (let [a, o] of Object.entries(e.runs || {})) if (t.has(a)) for (let e of o.slice(r - 2 * n, r - n)) i += typeof e == "number" ? e : 0;
	return i;
}
function Em(e, t, n = 40) {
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
var eh = [
	[0, "none"],
	[1, "1"],
	[2, "2 to 4"],
	[5, "5 to 9"],
	[10, "10 to 19"],
	[20, "20 or more"]
];
function th(e) {
	let t = 0;
	return eh.forEach(([n], r) => {
		e >= n && (t = r);
	}), e > 0 ? t : 0;
}
function nh(e, t, n) {
	let r = [];
	for (let [i, a] of Object.entries(e.runs || {})) {
		if (!t.has(i)) continue;
		let e = xm(a, n), o = e.reduce((e, t) => e + t, 0), s = xm(a, 4).reduce((e, t) => e + t, 0), c = a.length >= 8 ? a.slice(-8, -4).reduce((e, t) => e + t, 0) : null, l = 0;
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
	return r.filter((e) => e.total > 0 || e.recent > 0 || e.before > 0).sort((e, t) => t.total - e.total || Su(e.name, t.name));
}
function rh(e) {
	return e.before === null || e.before === 0 ? null : Math.round((e.recent - e.before) / e.before * 100);
}
function ih(e, t = 4) {
	return {
		rising: e.filter((e) => e.recent > 0 && (e.before === 0 || (rh(e) ?? 0) > 0)).sort((e, t) => (t.before === 0 ? 1e400 : rh(t)) - (e.before === 0 ? 1e400 : rh(e)) || t.recent - e.recent).slice(0, t),
		fading: e.filter((e) => e.before > 0 && e.recent < e.before).sort((e, t) => rh(e) - rh(t) || t.before - e.before).slice(0, t)
	};
}
function ah(e) {
	return typeof e == "number" ? e < 1e4 ? `${(e / 1e3).toFixed(1)} s` : e < 12e4 ? `${Math.round(e / 1e3)} s` : `${Math.round(e / 6e4)} min` : "-";
}
var oh = /^[a-z0-9][a-z0-9-]{0,40}$/, sh = "unknown";
function ch(e) {
	return e && Array.isArray(e.snags) ? e.snags.filter((e) => e && typeof e.skill == "string") : [];
}
function lh(e) {
	return typeof e.tool == "string" && e.tool ? e.tool : sh;
}
function uh(e, { skill: t = "", agent: n = "" } = {}) {
	return e.filter((e) => (!t || e.skill === t) && (!n || lh(e) === n));
}
function dh(e) {
	let t = (t) => {
		let n = new Map();
		for (let r of e) n.set(t(r), (n.get(t(r)) || 0) + 1);
		return [...n.entries()].sort((e, t) => t[1] - e[1] || Su(e[0], t[0]));
	};
	return {
		skills: t((e) => e.skill),
		agents: t(lh)
	};
}
function fh(e) {
	let t = new Map();
	for (let n of e) t.has(n.skill) || t.set(n.skill, []), t.get(n.skill).push(n);
	let n = (e) => e.reduce((e, t) => String(t.ts) > e ? String(t.ts) : e, "");
	return [...t.entries()].map(([e, t]) => ({
		skill: e,
		snags: [...t].sort((e, t) => Su(String(t.ts), String(e.ts)))
	})).sort((e, t) => Su(n(t.snags), n(e.snags)) || Su(e.skill, t.skill));
}
// src/app/core.tsx
var J = _u, ph = v.createContext(null);
function Y() {
	let e = v.useContext(ph);
	if (!e) throw Error("outside the app");
	return e;
}
function mh(e) {
	let t = J.formatRoute(e);
	if (typeof t != "string" || !t.startsWith("#/")) throw Error("not a route of this page");
	return t;
}
function X({ to: e, className: t, children: n, label: r, log: i, current: a }) {
	return S.jsx("a", {
		href: mh(e),
		className: t ?? "sh-link",
		"aria-label": r,
		"aria-current": a ? "page" : void 0,
		onClick: () => K(i ?? "link.open", { to: mh(e) }),
		children: n
	});
}
var hh = {
	hurts: "negative",
	helps: "positive",
	none: "neutral",
	noverdict: "caution",
	untested: "pending",
	ok: "positive"
}, gh = (e) => hh[e] || "neutral";
function _h({ kind: e, word: t, size: n = "sm", className: r }) {
	return S.jsx("span", {
		"data-verdict": e,
		className: "inline-flex shrink-0",
		children: S.jsx(hs, {
			tone: gh(e),
			label: t,
			size: n,
			icon: e === "ok" ? ut : void 0,
			className: r
		})
	});
}
var vh = {
	DUPLICATE: "Duplicate",
	FORK: "Fork",
	PARSE: "Parse error",
	UNREADABLE: "Unreadable",
	HURTS: "Hurts"
}, yh = {
	HURTS: "bg-hurts-bg text-hurts",
	DUPLICATE: "bg-dup-bg text-dup",
	FORK: "bg-fork-bg text-fork",
	PARSE: "bg-caution-bg text-caution",
	UNREADABLE: "bg-hurts-bg text-hurts"
};
function bh({ kind: e }) {
	return S.jsxs("span", {
		"data-finding": e,
		className: H("inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide", yh[e] || "bg-muted text-muted-foreground"),
		children: [e === "HURTS" && S.jsx(ei, {
			className: "size-3",
			"aria-hidden": !0
		}), vh[e] || e]
	});
}
function xh({ children: e, className: t }) {
	return S.jsx("span", {
		className: H("inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground", t),
		children: e
	});
}
function Sh({ iso: e }) {
	let { text: t, exact: n } = J.whenText(e, new Date());
	return S.jsx("time", {
		dateTime: e || void 0,
		title: n || void 0,
		children: t
	});
}
function Ch({ interval: e, rate: t, kind: n, noise: r, className: i }) {
	return S.jsx(gu, {
		value: t,
		low: e ? e[0] : null,
		high: e ? e[1] : null,
		band: r,
		tone: gh(n),
		decorative: !0,
		className: H("w-full", i)
	});
}
function wh({ text: e, label: t, name: n = "command" }) {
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
	return S.jsxs("div", {
		className: "group relative min-w-0",
		children: [
			S.jsx("pre", {
				ref: (e) => {
					s = e;
				},
				tabIndex: 0,
				"aria-label": t,
				"data-snippet": n,
				className: "sh-pre pr-20",
				children: e
			}),
			S.jsxs("button", {
				type: "button",
				onClick: async () => {
					let t = await J.copyText(e, {
						clipboard: navigator.clipboard,
						legacy: () => (c(), document.execCommand("copy"))
					});
					K("copy", {
						what: n,
						copied: t === "copied"
					}), t === "copied" ? (o(""), i("Copied")) : (c(), o("Selected. Press Ctrl+C (Cmd+C on a Mac)."));
				},
				"data-copy": "button",
				className: "absolute right-2 top-2 inline-flex h-7 items-center gap-1 rounded-full bg-card px-2.5 text-xs font-medium shadow-sm ring-1 ring-border hover:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				children: [r === "Copied" ? S.jsx(ut, {
					className: "size-3.5 text-helps",
					"aria-hidden": !0
				}) : S.jsx(rn, {
					className: "size-3.5",
					"aria-hidden": !0
				}), r]
			}),
			S.jsx("span", {
				className: "sr-only",
				role: "status",
				"aria-live": "polite",
				children: r === "Copied" ? "Copied." : ""
			}),
			a && S.jsx("p", {
				className: "mt-1 text-xs text-muted-foreground",
				"data-copy": "hint",
				children: a
			})
		]
	});
}
function Th({ title: e, eyebrow: t, actions: n, children: r, className: i, id: a, tone: o }) {
	return S.jsxs("section", {
		"aria-labelledby": a,
		className: H("sh-card wb-enter min-w-0 p-5", o === "hurts" && "ring-1 ring-hurts/40", i),
		children: [(e || t || n) && S.jsxs("header", {
			className: "mb-4 flex flex-wrap items-start gap-3",
			children: [S.jsxs("div", {
				className: "min-w-0 flex-1",
				children: [t && S.jsx("p", {
					className: "sh-mono-label mb-1",
					children: t
				}), e && S.jsx("h2", {
					id: a,
					tabIndex: -1,
					className: "font-display text-lg font-bold tracking-tight",
					children: e
				})]
			}), n]
		}), r]
	});
}
function Eh({ rows: e }) {
	return S.jsx("dl", {
		className: "grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-[minmax(9rem,max-content)_1fr]",
		children: e.filter(Boolean).map((e, t) => {
			let [n, r] = e;
			return S.jsxs("div", {
				className: "contents",
				children: [S.jsx("dt", {
					className: "font-mono text-xs text-muted-foreground sm:pt-0.5",
					children: n
				}), S.jsx("dd", {
					className: "min-w-0 break-words",
					children: r
				})]
			}, t);
		})
	});
}
function Z({ children: e, className: t }) {
	return S.jsx("p", {
		className: H("text-sm text-muted-foreground", t),
		children: e
	});
}
function eg({ paths: e }) {
	let [t, n] = v.useState(!1);
	if (!e || e.length === 0) return null;
	let r = t || e.length <= 4 ? e : e.slice(0, 3);
	return S.jsxs("ul", {
		className: "mt-2 space-y-1",
		children: [r.map((e) => S.jsx("li", { children: S.jsx("code", {
			className: "sh-code",
			children: e
		}) }, e)), r.length < e.length && S.jsx("li", { children: S.jsxs("button", {
			type: "button",
			className: "text-xs font-medium text-primary hover:underline",
			onClick: () => {
				K("paths.more", { n: e.length }), n(!0);
			},
			children: [e.length - 3, " more"]
		}) })]
	});
}
var tg = "This page was made without the local measures (a published site leaves them out). Run skill-hall ui on this machine to see them.";
function ng({ name: e, value: t, options: n, onChange: r, label: i }) {
	return S.jsx("div", {
		role: "group",
		"aria-label": i,
		className: "inline-flex max-w-full flex-wrap gap-1 rounded-full bg-muted p-1",
		children: n.map(([n, i]) => S.jsx("button", {
			type: "button",
			"aria-pressed": n === t,
			"data-filter": String(n),
			onClick: () => {
				K(`${e}.choose`, { value: n }), r(n);
			},
			className: H("inline-flex h-8 items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", n === t && "bg-card text-foreground shadow-sm"),
			children: i
		}, String(n)))
	});
}
function rg({ value: e, options: t, label: n }) {
	return S.jsx("nav", {
		"aria-label": n,
		className: "inline-flex max-w-full flex-wrap gap-1 rounded-full bg-muted p-1",
		children: t.map(([t, n, r]) => S.jsx("a", {
			href: mh(r),
			"aria-current": t === e ? "page" : void 0,
			"data-filter": t,
			onClick: () => K("tab.open", { to: mh(r) }),
			className: H("inline-flex h-8 items-center rounded-full px-3 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", t === e && "bg-card text-foreground shadow-sm"),
			children: n
		}, t))
	});
}
// node_modules/@base-ui/react/use-render/useRender.mjs
function ig(e) {
	return El(e.defaultTagName ?? "div", e, e);
}
// src/hooks/use-mobile.ts
var ag = 768;
function og() {
	let [e, t] = v.useState(void 0);
	return v.useEffect(() => {
		let e = window.matchMedia("(max-width: 767px)"), n = () => {
			t(window.innerWidth < ag);
		};
		return e.addEventListener("change", n), t(window.innerWidth < ag), () => e.removeEventListener("change", n);
	}, []), !!e;
}
// node_modules/@base-ui/react/field/control/FieldControlDataAttributes.mjs
var sg = "data-valid", cg = "data-invalid", lg = {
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
}, ug = {
	disabled: !1,
	valid: null,
	touched: !1,
	dirty: !1,
	filled: !1,
	focused: !1
}, dg = { valid(e) {
	return e === null ? null : e ? { [sg]: "" } : { [cg]: "" };
} }, fg = {
	invalid: void 0,
	name: void 0,
	validityData: {
		state: lg,
		errors: [],
		error: "",
		value: "",
		initialValue: null
	},
	setValidityData: Cl,
	disabled: void 0,
	setTouched: Cl,
	setDirty: Cl,
	setFilled: Cl,
	setFocused: Cl,
	focusOwnerRef: { current: void 0 },
	validationMode: "onSubmit",
	shouldValidateOnChange: () => !1,
	state: ug,
	registerFieldControl: Cl,
	validation: {
		getValidationProps: (e, t = G) => t,
		inputRef: { current: null },
		registeredInputs: new Map(),
		registerInput: Cl,
		getInputControl: () => null,
		commit: async () => {},
		change: Cl
	}
}, pg = v.createContext(fg);
function mg(e = !0) {
	let t = v.useContext(pg);
	if (t.setValidityData === Cl && !e) throw Error(ll(28));
	return t;
}
// node_modules/@base-ui/react/internals/form-context/FormContext.mjs
var hg = v.createContext({
	elementRef: { current: null },
	formRef: { current: { fields: new Map() } },
	errors: {},
	clearErrors: Cl,
	validationMode: "onSubmit",
	submitCountRef: { current: 0 }
});
function gg() {
	return v.useContext(hg);
}
// node_modules/@base-ui/utils/useForcedRerendering.mjs
function _g() {
	let [, e] = v.useState({});
	return v.useCallback(() => {
		e({});
	}, []);
}
// node_modules/@base-ui/utils/useId.mjs
var vg = 0;
function yg(e, t = "mui") {
	let n = v.useRef(void 0), r = _g(), i = e ?? n.current;
	return v.useEffect(() => {
		n.current ?? (vg += 1, n.current = `${t}-${vg}`, e ?? r());
	}, [
		e,
		t,
		r
	]), i;
}
var bg = mc.useId;
function xg(e, t) {
	if (bg !== void 0) {
		let n = bg();
		return e ?? (t ? `${t}-${n}` : n);
	}
	return yg(e, t);
}
// node_modules/@base-ui/react/internals/useBaseUiId.mjs
function Sg(e) {
	return xg(e, "base-ui");
}
// node_modules/@base-ui/react/internals/labelable-provider/LabelableContext.mjs
var Cg = v.createContext({
	controlId: void 0,
	registerControlId: Cl,
	resetControlId: Cl,
	labelId: void 0,
	setLabelId: Cl,
	messageIds: [],
	setMessageIds: Cl,
	getDescriptionProps: (e) => e
});
function wg() {
	return v.useContext(Cg);
}
// node_modules/@base-ui/react/internals/labelable-provider/useAriaLabelledBy.mjs
function Tg(e, t, n, r = !0, i, a) {
	let [o, s] = v.useState(), c = Sg(i ? `${i}-label` : void 0), l = !!a?.trim(), u = e ?? (l ? void 0 : t) ?? o;
	return W(() => {
		let i = e || t || l || !r ? void 0 : function(e, t) {
			let n = Eg(e);
			if (n) return !n.id && t && (n.id = t), n.id || void 0;
		}(n.current, c);
		o !== i && s(i);
	}), u;
}
function Eg(e) {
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
function e_(e = {}) {
	let { id: t, enabled: n = !0 } = e, { controlId: r, registerControlId: i, resetControlId: a } = wg(), o = Sg(), s = gc(() => Symbol()), c = v.useRef(!1), l = v.useRef(!1), u = U(() => {
		c.current && i !== Cl && (c.current = !1, i(s.current, void 0));
	});
	return W(() => {
		if (!n || i === Cl) {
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
	]), W(() => u, [u]), (n ? r : void 0) ?? t ?? o;
}
var { userAgent: t_, platform: n_, maxTouchPoints: r_ } = typeof navigator > "u" ? {
	userAgent: "",
	platform: "",
	maxTouchPoints: 0
} : {
	userAgent: navigator.userAgent,
	platform: navigator.platform ?? "",
	maxTouchPoints: navigator.maxTouchPoints ?? 0
}, i_ = t_.toLowerCase(), a_ = n_.toLowerCase(), o_ = /^i(os$|p)/.test(a_) || a_ === "macintel" && r_ > 1, s_ = "android", c_ = a_ === s_ || i_.includes(s_), l_ = !o_ && a_.startsWith("mac");
a_.startsWith("win"), !c_ && /^(linux|chrome os)/.test(a_);
var u_ = l_ || o_, d_ = typeof CSS < "u" && !!CSS.supports?.("-webkit-backdrop-filter:none");
!d_ && i_.includes("firefox"), !d_ && i_.includes("chrom");
// node_modules/@base-ui/utils/platform/screen-reader.mjs
var f_ = u_, p_ = /jsdom|happydom/.test(i_);
// node_modules/@base-ui/utils/shadowDom.mjs
function m_(e) {
	let t = e.activeElement;
	for (; t?.shadowRoot?.activeElement != null;) t = t.shadowRoot.activeElement;
	return t;
}
function Q(e, t) {
	if (!e || !t) return !1;
	let n = t.getRootNode?.();
	if (e.contains(t)) return !0;
	if (n && Cs(n)) {
		let n = t;
		for (; n;) {
			if (e === n) return !0;
			n = n.parentNode || n.host;
		}
	}
	return !1;
}
function h_(e, t) {
	let n = e;
	for (; n;) {
		if (xs(n) && n.matches(t)) return n;
		n = n.assignedSlot ?? n.parentNode ?? (Cs(n) ? n.host : null);
	}
	return null;
}
function g_(e) {
	return "composedPath" in e ? e.composedPath()[0] ?? e.target : e.target;
}
var __ = "input:not([type='hidden']):not([disabled]),[contenteditable]:not([contenteditable='false']),textarea:not([disabled])", v_ = "data-starting-style", y_ = { [v_]: "" }, b_ = { "data-ending-style": "" }, x_ = { transitionStatus(e) {
	return e === "starting" ? y_ : e === "ending" ? b_ : null;
} }, S_ = "data-popup-open", C_ = { [S_]: "" }, w_ = {
	[S_]: "",
	"data-pressed": ""
}, T_ = { "data-open": "" }, E_ = { "data-closed": "" }, e1 = { "data-anchor-hidden": "" }, t1 = { open(e) {
	return e ? C_ : null;
} }, n1 = { open(e) {
	return e ? w_ : null;
} }, r1 = {
	open(e) {
		return e ? T_ : E_;
	},
	anchorHidden(e) {
		return e ? e1 : null;
	}
}, i1 = {
	...r1,
	...x_
}, a1 = "data-trigger-disabled";
// node_modules/@base-ui/react/floating-ui-react/utils/element.mjs
function o1(e, t) {
	if (!xs(e)) return !1;
	let n = e;
	if (t.hasElement(n)) return !n.hasAttribute(a1);
	for (let [, e] of t.entries()) if (Q(e, n)) return !e.hasAttribute(a1);
	return !1;
}
function s1(e, t) {
	if (t == null) return !1;
	if ("composedPath" in e) return e.composedPath().includes(t);
	let n = e;
	return n.target != null && t.contains(n.target);
}
function c1(e) {
	return Ss(e) && e.matches("input:not([type='hidden']):not([disabled]),[contenteditable]:not([contenteditable='false']),textarea:not([disabled])");
}
function l1(e) {
	return e ? e.getAttribute("role") === "combobox" && c1(e) : !1;
}
function u1(e) {
	if (!e || p_) return !0;
	try {
		return e.matches(":focus-visible");
	} catch {
		return !0;
	}
}
function d1(e) {
	return e ? e.hasAttribute("data-base-ui-focusable") ? e : e.querySelector("[data-base-ui-focusable]") || e : null;
}
// node_modules/@base-ui/react/floating-ui-react/utils/nodes.mjs
function f1(e, t, n = !0) {
	return e.filter((e) => e.parentId === t).flatMap((t) => [...!n || t.context?.open ? [t] : [], ...f1(e, t.id, n)]);
}
function p1(e, t) {
	let n = [], r = e.find((e) => e.id === t)?.parentId;
	for (; r;) {
		let t = e.find((e) => e.id === r);
		r = t?.parentId, t && (n = n.concat(t));
	}
	return n;
}
function m1(e) {
	return e.pointerType === "" && e.isTrusted ? !0 : c_ && e.pointerType ? e.type === "click" && e.buttons === 1 : e.detail === 0 && !e.pointerType;
}
function h1(e) {
	return p_ ? !1 : !c_ && e.width === 0 && e.height === 0 || e.type === "pointerdown" && e.width === 1 && e.height === 1 && e.pressure === 0 && e.detail === 0 && e.pointerType === "mouse" && (c_ || e.buttons === 0) || e.width < 1 && e.height < 1 && e.pressure === 0 && e.detail === 0 && e.pointerType === "touch";
}
function g1(e, t) {
	let n = ["mouse", "pen"];
	return t || n.push("", void 0), n.includes(e);
}
function _1(e) {
	let t = e.type;
	return t === "click" || t === "mousedown" || t === "keydown" || t === "keyup";
}
// node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
var v1 = Math.min, y1 = Math.max, b1 = Math.round, x1 = Math.floor, S1 = (e) => ({
	x: e,
	y: e
}), C1 = {
	left: "right",
	right: "left",
	bottom: "top",
	top: "bottom"
};
function w1(e, t, n) {
	return y1(e, v1(t, n));
}
function T1(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function E1(e) {
	return e.split("-")[0];
}
function e0(e) {
	return e.split("-")[1];
}
function t0(e) {
	return e === "x" ? "y" : "x";
}
function n0(e) {
	return e === "y" ? "height" : "width";
}
function r0(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function i0(e) {
	return t0(r0(e));
}
function a0(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
var o0 = ["left", "right"], s0 = ["right", "left"], c0 = ["top", "bottom"], l0 = ["bottom", "top"];
function u0(e, t, n) {
	switch (e) {
		case "top":
		case "bottom": return n ? t ? s0 : o0 : t ? o0 : s0;
		case "left":
		case "right": return t ? c0 : l0;
		default: return [];
	}
}
function d0(e) {
	let t = E1(e);
	return C1[t] + e.slice(t.length);
}
function f0(e) {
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
function p0(e) {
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
function m0(e, t = e ? cc(e) : null) {
	return !e || !e.isConnected || !t || t.visibility === "hidden" || t.visibility === "collapse" ? !1 : typeof e.checkVisibility == "function" ? e.checkVisibility() : t.display !== "none" && t.display !== "contents";
}
// node_modules/@base-ui/react/floating-ui-react/utils/tabbable.mjs
var h0 = "a[href],button,input,select,textarea,summary,details,iframe,object,embed,[tabindex],[contenteditable]:not([contenteditable=\"false\"]),audio[controls],video[controls]";
function g0(e) {
	let t = e.assignedSlot;
	if (t) return t;
	if (e.parentElement) return e.parentElement;
	let n = e.getRootNode();
	return Cs(n) ? n.host : null;
}
function _0(e) {
	for (let t of Array.from(e.children)) if (_s(t) === "summary") return t;
	return null;
}
function v0(e, t) {
	let n = _0(t);
	return !!n && (e === n || Q(n, e));
}
function y0(e) {
	let t = e ? _s(e) : "";
	return e != null && e.matches(h0) && (t !== "summary" || e.parentElement != null && _s(e.parentElement) === "details" && _0(e.parentElement) === e) && (t !== "details" || _0(e) == null) && (t !== "input" || e.type !== "hidden");
}
function b0(e) {
	if (!y0(e) || !e.isConnected || e.matches(":disabled")) return !1;
	for (let t = e; t; t = g0(t)) {
		let n = t !== e, r = _s(t) === "slot";
		if (t.hasAttribute("inert") || n && _s(t) === "details" && !t.open && !v0(e, t) || t.hasAttribute("hidden") || !r && !x0(t, n)) return !1;
	}
	return !0;
}
function x0(e, t) {
	let n = cc(e);
	return t ? n.display !== "none" : m0(e, n);
}
function S0(e) {
	let t = e.tabIndex;
	if (t < 0) {
		let t = _s(e);
		if (t === "details" || t === "audio" || t === "video" || Ss(e) && e.isContentEditable) return 0;
	}
	return t;
}
function C0(e) {
	if (_s(e) !== "input") return null;
	let t = e;
	return t.type === "radio" && t.name !== "" ? t : null;
}
function w0(e, t) {
	let n = C0(e);
	if (!n) return !0;
	let r = t.find((e) => {
		let t = C0(e);
		return t?.name === n.name && t.form === n.form && t.checked;
	});
	return r ? r === n : t.find((e) => {
		let t = C0(e);
		return t?.name === n.name && t.form === n.form;
	}) === n;
}
function T0(e) {
	if (Ss(e) && _s(e) === "slot") {
		let t = e.assignedElements({ flatten: !0 });
		if (t.length > 0) return t;
	}
	return Ss(e) && e.shadowRoot ? Array.from(e.shadowRoot.children) : Array.from(e.children);
}
function E0(e, t) {
	T0(e).forEach((e) => {
		y0(e) && t.push(e), E0(e, t);
	});
}
function ev(e, t, n) {
	T0(e).forEach((e) => {
		Ss(e) && e.matches(t) && n.push(e), ev(e, t, n);
	});
}
function tv(e) {
	return b0(e) && S0(e) >= 0;
}
function nv(e) {
	let t = [];
	return E0(e, t), t.filter(b0);
}
function rv(e) {
	let t = nv(e);
	return t.filter((e) => S0(e) >= 0 && w0(e, t));
}
function iv(e, t) {
	let n = rv(e), r = n.length;
	if (r === 0) return;
	let i = m_(pl(e)), a = n.indexOf(i);
	return n[a === -1 ? t === 1 ? 0 : r - 1 : a + t];
}
function av(e) {
	return iv(pl(e).body, 1) || e;
}
function ov(e) {
	return iv(pl(e).body, -1) || e;
}
function sv(e, t, n) {
	if (!e) return null;
	let r = [];
	E0(pl(e).body, r);
	let i = r.indexOf(e);
	if (i === -1) return null;
	let a = r.filter(b0);
	for (let e = 1; e < r.length; e += 1) {
		let o = r[(i + t * e + r.length) % r.length];
		if (!Q(n, o) && tv(o) && w0(o, a)) return o;
	}
	return r[i];
}
function cv(e, t) {
	let n = t || e.currentTarget, r = e.relatedTarget;
	return !r || !Q(n, r);
}
function lv(e) {
	let t = [];
	ev(e, "[data-tabindex]", t), t.forEach((e) => {
		let t = e.dataset.tabindex;
		delete e.dataset.tabindex, t ? e.setAttribute("tabindex", t) : e.removeAttribute("tabindex");
	});
}
// node_modules/@base-ui/utils/useOnMount.mjs
function uv(e) {
	v.useEffect(e, wl);
}
// node_modules/@base-ui/utils/useTimeout.mjs
var dv = 0, fv = class e {
	static create() {
		return new e();
	}
	currentId = dv;
	start(e, t) {
		this.clear(), this.currentId = setTimeout(() => {
			this.currentId = dv, t();
		}, e);
	}
	isStarted() {
		return this.currentId !== dv;
	}
	clear = () => {
		this.currentId !== dv && (clearTimeout(this.currentId), this.currentId = dv);
	};
	disposeEffect = () => this.clear;
};
function pv() {
	let e = gc(fv.create).current;
	return uv(e.disposeEffect), e;
}
// node_modules/@base-ui/utils/useAnimationFrame.mjs
var mv = null;
globalThis.requestAnimationFrame;
var hv = new class {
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
}(), gv = class e {
	static create() {
		return new e();
	}
	static request(e) {
		return hv.request(e);
	}
	static cancel(e) {
		return hv.cancel(e);
	}
	currentId = mv;
	request(e) {
		this.cancel(), this.currentId = hv.request(() => {
			this.currentId = mv, e();
		});
	}
	cancel = () => {
		this.currentId !== mv && (hv.cancel(this.currentId), this.currentId = mv);
	};
	disposeEffect = () => this.cancel;
};
function _v() {
	let e = gc(gv.create).current;
	return uv(e.disposeEffect), e;
}
// node_modules/@base-ui/react/utils/resolveRef.mjs
function vv(e) {
	return e == null ? e : "current" in e ? e.current : e;
}
// node_modules/@base-ui/react/utils/getFiniteAnimations.mjs
function yv(e, t) {
	return e.getAnimations(t).filter((e) => {
		let t = e.effect?.getTiming();
		return t?.duration !== 1e400 && t?.iterations !== 1e400;
	});
}
// node_modules/@base-ui/react/internals/useAnimationsFinished.mjs
var bv = l(h(), 1), xv = null;
function Sv(e) {
	if (!xv) {
		let e = [];
		xv = e, queueMicrotask(() => {
			xv = null, bv.flushSync(() => {
				for (let t of e) t();
			});
		});
	}
	xv.push(e);
}
function Cv(e, t = !1, n = !1) {
	let r = _v();
	return U((i, a = null) => {
		r.cancel();
		let o = vv(e);
		if (o == null) return;
		let s = o, c = () => {
			n ? Sv(() => {
				a?.aborted || i();
			}) : bv.flushSync(i);
		};
		if (typeof s.getAnimations != "function" || globalThis.BASE_UI_ANIMATIONS_DISABLED) {
			i();
			return;
		}
		function l() {
			Promise.all(yv(s).map((e) => e.finished.then(Cl))).then(() => {
				a?.aborted || c();
			}, () => {
				a?.aborted || (yv(s).some((e) => e.pending || e.playState !== "finished") ? l() : c());
			});
		}
		if (t) {
			let e = v_;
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
function wv(e) {
	let { enabled: t = !0, open: n, ref: r, batch: i = !1, onComplete: a } = e, o = U(a), s = Cv(r, n, i);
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
function Tv(e, t = !1, n = !1, r = !1) {
	let [i, a] = v.useState(e && t ? "idle" : void 0), [o, s] = v.useState(e && !r);
	return e && !o && (s(!0), a("starting")), !e && o && i !== "ending" && !n && a("ending"), !e && !o && i === "ending" && a(void 0), W(() => {
		if (!e && o && i !== "ending" && n) {
			let e = gv.request(() => {
				a("ending");
			});
			return () => {
				gv.cancel(e);
			};
		}
	}, [
		e,
		o,
		i,
		n
	]), W(() => {
		if (!e || t || i === void 0) return;
		let n = gv.request(() => {
			a(void 0);
		});
		return () => {
			gv.cancel(n);
		};
	}, [
		t,
		e,
		i
	]), W(() => {
		if (!e || !t) return;
		e && o && i !== "idle" && a("starting");
		let n = gv.request(() => {
			a("idle");
		});
		return () => {
			gv.cancel(n);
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
function Ev(e, t, n) {
	let { setFocused: r, focusOwnerRef: i } = mg(), a = U((t) => {
		(t ? !e : i.current === a) && (i.current = t && a, n?.(t), r(t));
	});
	return W(() => {
		let e = t.current;
		return e?.getRootNode()?.activeElement === e && a(!0), () => a(!1);
	}, [
		e,
		t,
		a
	]), a;
}
// node_modules/@base-ui/react/internals/field-register-control/useRegisterFieldControl.mjs
function ey(e, t, n, r, i = !0, a) {
	let { registerFieldControl: o } = mg(), s = gc(() => Symbol());
	W(() => {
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
	]), W(() => {
		let e = s.current;
		return () => {
			o(e, void 0);
		};
	}, [o, s]);
}
// node_modules/@base-ui/react/internals/useValueChanged.mjs
function ty(e, t) {
	let n = v.useRef(e), r = U(t);
	W(() => {
		n.current !== e && r(n.current), n.current = e;
	}, [e, r]);
}
// node_modules/@base-ui/react/internals/createBaseUIEventDetails.mjs
function ny(e, t, n, r) {
	let i = !1, a = !1, o = r ?? G;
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
var ry = "none", iy = "trigger-press", ay = "trigger-hover", oy = "trigger-focus", sy = "outside-press", cy = "close-press", ly = "focus-out", uy = "escape-key", dy = "disabled", fy = "imperative-action", py = v.forwardRef(function(e, t) {
	let { render: n, className: r, id: i, name: a, value: o, disabled: s = !1, onValueChange: c, defaultValue: l, autoFocus: u = !1, style: d, ...f } = e, { state: p, name: m, disabled: h, setTouched: g, setDirty: _, validityData: y, setFilled: b, validationMode: x, validation: S } = mg(), { clearErrors: C, elementRef: w, submitCountRef: T } = gg(), E = h || s, D = m ?? a, O = {
		...p,
		disabled: E
	}, { labelId: k } = wg(), A = e_({ id: i }), j = o !== void 0, M = o == null ? void 0 : String(o), N = U(() => S.inputRef.current?.value);
	ey(S.inputRef, A, M, N, !E, a), W(() => {
		let e = M ?? S.inputRef.current?.value;
		e !== void 0 && b(e !== "");
	}, [
		M,
		l,
		S.inputRef,
		b
	]), ty(M, () => {
		M !== void 0 && (C(D), _(M !== (y.initialValue ?? "")), S.change(M));
	});
	let P = v.useRef(null), ee = Ev(E, P), F = pv();
	return El("input", e, {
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
					let t = e.currentTarget.value, n = ny(ry, e.nativeEvent);
					c?.(t, n), j || (_(t !== (y.initialValue ?? "")), b(t !== ""), !e.nativeEvent.defaultPrevented && !n.isCanceled && (C(D), S.change(t)));
				},
				onFocus() {
					ee(!0);
				},
				onBlur(e) {
					if (g(!0), ee(!1), x === "onBlur") {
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
		stateAttributesMapping: dg
	});
}), my = v.forwardRef(function(e, t) {
	return S.jsx(py, {
		ref: t,
		...e
	});
});
// src/components/ui/input.tsx
function hy({ className: e, type: t, ...n }) {
	return S.jsx(my, {
		type: t,
		"data-slot": "input",
		className: H("dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 h-8 rounded-lg border bg-transparent px-2.5 py-1 text-base transition-colors file:h-6 file:text-sm file:font-medium focus-visible:ring-3 aria-invalid:ring-3 md:text-sm w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50", e),
		...n
	});
}
// node_modules/@base-ui/react/dialog/root/DialogRootContext.mjs
var gy = v.createContext(void 0);
function _y(e) {
	let t = v.useContext(gy);
	if (!e && t === void 0) throw Error(ll(27));
	return t;
}
// node_modules/@base-ui/react/dialog/backdrop/DialogBackdrop.mjs
var vy = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, forceRender: a = !1, ...o } = e, s = _y(), c = s.useState("open"), l = s.useState("nested"), u = s.useState("mounted");
	return El("div", e, {
		state: {
			open: c,
			transitionStatus: s.useState("transitionStatus")
		},
		ref: [s.context.backdropRef, t],
		stateAttributesMapping: i1,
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
}), yy = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, disabled: a = !1, nativeButton: o = !0, ...s } = e, c = _y(), l = c.useState("open"), { getButtonProps: u, buttonRef: d } = hl({
		disabled: a,
		native: o
	});
	return El("button", e, {
		state: { disabled: a },
		ref: [t, d],
		props: [
			{ onClick: function(e) {
				l && c.setOpen(!1, ny(cy, e.nativeEvent));
			} },
			s,
			u
		]
	});
}), by = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, id: a, ...o } = e, s = _y(), c = Sg(a);
	return s.useSyncedValueWithCleanup("descriptionElementId", c), El("p", e, {
		ref: t,
		props: [{ id: c }, o]
	});
});
function xy(e, t, n) {
	let r = function(e, t) {
		return t != null && !g1(t) ? 0 : typeof e == "function" ? e() : e;
	}(e, n);
	return typeof r == "number" ? r : r?.[t];
}
function Sy(e) {
	return typeof e == "function" ? e() : e;
}
function Cy(e, t) {
	return t || e === "click" || e === "mousedown";
}
// node_modules/@base-ui/react/floating-ui-react/components/FloatingDelayGroup.mjs
var wy = v.createContext({
	hasProvider: !1,
	timeoutMs: 0,
	delayRef: { current: 0 },
	initialDelayRef: { current: 0 },
	timeout: new fv(),
	currentIdRef: { current: null },
	currentContextRef: { current: null }
});
function Ty(e, t = { open: !1 }) {
	let { open: n } = t, r = e.useState("floatingId"), { currentIdRef: i, delayRef: a, timeoutMs: o, initialDelayRef: s, currentContextRef: c, hasProvider: l, timeout: u } = v.useContext(wy), [d, f] = v.useState(!1), p = v.useRef(n);
	return W(() => {
		p.current = n;
	}, [n]), W(() => {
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
	]), W(() => {
		if (!n) return;
		let t = c.current, o = i.current;
		u.clear(), c.current = {
			onOpenChange: e.setOpen,
			setIsInstantPhase: f
		}, i.current = r, a.current = {
			open: 0,
			close: xy(s.current, "close")
		}, o !== null && o !== r ? (f(!0), t?.setIsInstantPhase(!0), t?.onOpenChange(!1, ny(ry))) : (f(!1), t?.setIsInstantPhase(!1));
	}, [
		n,
		r,
		e,
		i,
		a,
		s,
		c,
		u
	]), W(() => () => {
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
function $(e, t, n, r) {
	return e.addEventListener(t, n, r), () => {
		e.removeEventListener(t, n, r);
	};
}
// node_modules/@base-ui/utils/mergeCleanups.mjs
function Ey(...e) {
	return () => {
		for (let t = 0; t < e.length; t += 1) {
			let n = e[t];
			n && n();
		}
	};
}
// node_modules/@base-ui/utils/useValueAsRef.mjs
function e2(e) {
	let t = gc(t2, e).current;
	return t.next = e, W(t.effect), t;
}
function t2(e) {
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
var n2 = {
	clipPath: "inset(50%)",
	overflow: "hidden",
	whiteSpace: "nowrap",
	border: 0,
	padding: 0,
	width: 1,
	height: 1,
	margin: -1
}, r2 = {
	...n2,
	position: "fixed",
	margin: 0,
	top: 0,
	left: 0
}, i2 = {
	...n2,
	position: "absolute"
}, a2 = v.forwardRef(function(e, t) {
	let [n, r] = v.useState();
	W(() => {
		f_ && d_ && r("button");
	}, []);
	let i = {
		tabIndex: 0,
		role: n
	};
	return S.jsx("span", {
		...e,
		ref: t,
		style: r2,
		"aria-hidden": !n || void 0,
		...i,
		"data-base-ui-focus-guard": ""
	});
});
// node_modules/@base-ui/react/floating-ui-react/utils/createAttribute.mjs
function o2(e) {
	return `data-base-ui-${e}`;
}
// node_modules/@base-ui/react/floating-ui-react/utils/enqueueFocus.mjs
var s2 = 0;
function c2(e, t = {}) {
	let { preventScroll: n = !1, sync: r = !1, shouldFocus: i } = t;
	cancelAnimationFrame(s2);
	function a() {
		(!i || i()) && e?.focus({ preventScroll: n });
	}
	if (r) return a(), Cl;
	let o = requestAnimationFrame(a);
	return s2 = o, () => {
		s2 === o && (cancelAnimationFrame(o), s2 = 0);
	};
}
// node_modules/@base-ui/react/floating-ui-react/utils/markOthers.mjs
var l2 = "data-base-ui-inert", u2 = new WeakMap(), d2 = new WeakSet(), f2 = new WeakMap(), p2 = 0;
function m2(e) {
	return e ? Cs(e) ? e.host : m2(e.parentNode) : null;
}
var h2 = (e, t) => t.map((t) => {
	if (e.contains(t)) return t;
	let n = m2(t);
	return e.contains(n) ? n : null;
}).filter((e) => e != null), g2 = (e) => {
	let t = new Set();
	return e.forEach((e) => {
		let n = e;
		for (; n && !t.has(n);) t.add(n), n = n.parentNode;
	}), t;
}, _2 = (e, t, n) => {
	let r = [], i = (e) => {
		e && !n.has(e) && Array.from(e.children).forEach((e) => {
			_s(e) !== "script" && (t.has(e) ? i(e) : r.push(e));
		});
	};
	return i(e), r;
};
function v2(e, t, n, { mark: r = !0 }) {
	let i = h2(t, e), a = r ? _2(t, g2(i), new Set(i)) : [], o = [], s = [];
	if (n) {
		let e = h2(t, Array.from(t.querySelectorAll("[aria-live]"))), n = i.concat(e);
		_2(t, g2(n), new Set(n)).forEach((e) => {
			let t = e.getAttribute("aria-hidden"), n = t !== null && t !== "false", r = (u2.get(e) || 0) + 1;
			u2.set(e, r), o.push(e), r === 1 && n && d2.add(e), n || e.setAttribute("aria-hidden", "true");
		});
	}
	return r && a.forEach((e) => {
		let t = (f2.get(e) || 0) + 1;
		f2.set(e, t), s.push(e), t === 1 && e.setAttribute(l2, "");
	}), p2 += 1, () => {
		o.forEach((e) => {
			let t = (u2.get(e) || 0) - 1;
			u2.set(e, t), t || (d2.has(e) || e.removeAttribute("aria-hidden"), d2.delete(e));
		}), r && s.forEach((e) => {
			let t = (f2.get(e) || 0) - 1;
			f2.set(e, t), t || e.removeAttribute(l2);
		}), --p2 || (u2 = new WeakMap(), d2 = new WeakSet(), f2 = new WeakMap());
	};
}
function y2(e, t = {}) {
	let { ariaHidden: n = !1, mark: r = !0 } = t;
	return v2(e, pl(e[0]).body, n, { mark: r });
}
// node_modules/@base-ui/react/internals/constants.mjs
var b2 = { style: { transition: "none" } }, x2 = "data-base-ui-click-trigger", S2 = { fallbackAxisSide: "end" }, C2 = {
	clipPath: "inset(50%)",
	position: "fixed",
	top: 0,
	left: 0
}, w2 = v.createContext(null), T2 = () => v.useContext(w2), E2 = o2("portal");
function e4(e = {}) {
	let { ref: t, container: n, componentProps: r = G, elementProps: i } = e, a = xg(), o = T2()?.portalNode, [s, c] = v.useState(null), [l, u] = v.useState(null), d = U((e) => {
		e !== null && u(e);
	}), f = v.useRef(null);
	W(() => {
		if (n === null) {
			f.current && (f.current = null, u(null), c(null));
			return;
		}
		let e = (n && (bs(n) ? n : n.current)) ?? o ?? document.body;
		e == null ? f.current && (f.current = null, u(null), c(null)) : f.current !== e && (f.current = e, u(null), c(e));
	}, [n, o]);
	let p = El("div", r, {
		ref: [t, d],
		props: [{
			id: a,
			[E2]: ""
		}, i]
	}), m = s && p ? bv.createPortal(p, s) : null;
	return {
		node: l,
		nodeId: v.isValidElement(p) ? p.props.id : void 0,
		subtree: m
	};
}
var t4 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, children: a, container: o, portalOwnerRole: s, ...c } = e, { node: l, nodeId: u, subtree: d } = e4({
		container: o,
		ref: t,
		componentProps: e,
		elementProps: c
	}), f = v.useRef(null), p = v.useRef(null), m = v.useRef(null), h = v.useRef(null), [g, _] = v.useState(null), y = v.useRef(!1), b = g?.modal, x = g?.open, C = !!g && !g.modal && g.open && !!l;
	v.useEffect(() => {
		if (!l || b) return;
		function e(e) {
			l && e.relatedTarget && cv(e) && (e.type === "focusin" ? y.current &&= (lv(l), !1) : (function(e) {
				rv(e).forEach((e) => {
					e.dataset.tabindex = e.getAttribute("tabindex") || "", e.setAttribute("tabindex", "-1");
				});
			}(l), y.current = !0));
		}
		return Ey($(l, "focusin", e, !0), $(l, "focusout", e, !0));
	}, [l, b]), W(() => {
		l && x === !0 && y.current && (lv(l), y.current = !1);
	}, [x, l]);
	let w = v.useMemo(() => ({
		beforeOutsideRef: f,
		afterOutsideRef: p,
		beforeInsideRef: m,
		afterInsideRef: h,
		portalNode: l,
		setFocusManagerState: _
	}), [l]);
	return S.jsxs(v.Fragment, { children: [d, S.jsxs(w2.Provider, {
		value: w,
		children: [
			C && l && S.jsx(a2, {
				"data-type": "outside",
				ref: f,
				onFocus: (e) => {
					cv(e, l) ? m.current?.focus() : ov(g ? g.domReference : null)?.focus();
				}
			}),
			C && l && S.jsx("span", {
				role: s,
				"aria-owns": u,
				style: C2
			}),
			l && bv.createPortal(a, l),
			C && l && S.jsx(a2, {
				"data-type": "outside",
				ref: p,
				onFocus: (e) => {
					cv(e, l) ? h.current?.focus() : (av(g ? g.domReference : null)?.focus(), g?.closeOnFocusOut && g?.onOpenChange(!1, ny("focus-out", e.nativeEvent)));
				}
			})
		]
	})] });
});
// node_modules/@base-ui/react/floating-ui-react/utils/createEventEmitter.mjs
function n4() {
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
var r4 = class {
	nodesRef = { current: [] };
	events = n4();
	addNode(e) {
		this.nodesRef.current.push(e);
	}
	removeNode(e) {
		let t = this.nodesRef.current.findIndex((t) => t === e);
		t !== -1 && this.nodesRef.current.splice(t, 1);
	}
}, i4 = v.createContext(null), a4 = v.createContext(null), o4 = () => v.useContext(i4)?.id || null, s4 = (e) => {
	let t = v.useContext(a4);
	return e ?? t;
};
function c4(e) {
	let t = xg(), n = s4(e), r = o4();
	return W(() => {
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
function l4(e) {
	let { children: t, id: n } = e, r = o4();
	return S.jsx(i4.Provider, {
		value: v.useMemo(() => ({
			id: n,
			parentId: r
		}), [n, r]),
		children: t
	});
}
function u4(e) {
	let { children: t, externalTree: n } = e, r = gc(() => n ?? new r4()).current;
	return S.jsx(a4.Provider, {
		value: r,
		children: t
	});
}
// node_modules/@base-ui/react/floating-ui-react/components/FloatingFocusManager.mjs
function d4(e, t) {
	let n = vs(g_(e));
	return e instanceof n.KeyboardEvent ? "keyboard" : e instanceof n.FocusEvent ? t || "keyboard" : "pointerType" in e ? e.pointerType || (m1(e) ? "keyboard" : t || "mouse") : "touches" in e ? "touch" : e instanceof n.MouseEvent ? t || (e.detail === 0 ? "keyboard" : "mouse") : "";
}
var f4 = 20, p4 = [];
function m4() {
	p4 = p4.filter((e) => e.deref()?.isConnected);
}
function h4(e) {
	m4(), e && _s(e) !== "body" && (p4.push(new WeakRef(e)), p4.length > f4 && (p4 = p4.slice(-20)));
}
function g4() {
	return m4(), p4[p4.length - 1]?.deref();
}
function _4(e) {
	if (e.hasAttribute("tabindex") && !e.hasAttribute("data-tabindex") || !e.getAttribute("role")?.includes("dialog")) return;
	let t = nv(e).filter((e) => {
		let t = e.getAttribute("data-tabindex") || "";
		return tv(e) || e.hasAttribute("data-tabindex") && !t.startsWith("-");
	}), n = e.getAttribute("tabindex");
	t.length === 0 ? n !== "0" && (e.setAttribute("tabindex", "0"), e.setAttribute("data-tabindex", "0")) : (n !== "-1" || e.hasAttribute("data-tabindex") && e.getAttribute("data-tabindex") !== "-1") && (e.setAttribute("tabindex", "-1"), e.setAttribute("data-tabindex", "-1"));
}
function v4(e) {
	let { context: t, children: n, disabled: r = !1, initialFocus: i = !0, returnFocus: a = !0, explicitReturnFocus: o, restoreFocus: s = !1, modal: c = !0, closeOnFocusOut: l = !0, openInteractionType: u = "", nextFocusableElement: d, previousFocusableElement: f, beforeContentFocusGuardRef: p, externalTree: m, getInsideElements: h } = e, g = t.useState("open"), _ = t.useState("domReferenceElement"), y = t.useState("floatingElement"), { events: b, dataRef: x } = t.context, C = U(() => x.current.floatingContext?.nodeId), w = i === !1, T = l1(_) && w, E = e2(i), D = e2(a), O = e2(o), k = e2(u), A = e2(g), j = s4(m), M = T2(), N = v.useRef(!1), P = v.useRef(!1), ee = v.useRef(!1), F = v.useRef(null), te = v.useRef(""), ne = v.useRef(""), re = v.useRef(null), ie = v.useRef(null), ae = _l(re, p, M?.beforeInsideRef), oe = _l(ie, M?.afterInsideRef), se = pv(), ce = pv(), le = _v(), ue = M != null, I = d1(y), de = U((e = I) => e ? rv(e) : []), fe = U(() => h?.().filter((e) => e != null) ?? []);
	v.useEffect(() => r || !c ? void 0 : $(pl(I), "keydown", function(e) {
		e.key === "Tab" && Q(I, m_(pl(I))) && de().length === 0 && !T && function(e) {
			e.preventDefault(), e.stopPropagation();
		}(e);
	}), [
		r,
		I,
		c,
		T,
		de
	]), v.useEffect(() => {
		if (r || !g) return;
		let e = pl(I);
		function t() {
			ee.current = !1;
		}
		return Ey($(e, "pointerdown", function(e) {
			let t = g_(e), n = fe(), r = Q(y, t) || Q(_, t) || Q(M?.portalNode, t) || n.some((e) => e === t || Q(e, t));
			ee.current = !r, ne.current = e.pointerType || "keyboard", h_(t, "[data-base-ui-click-trigger]") && (P.current = !0, ce.start(0, () => {
				P.current = !1;
			}));
		}, !0), $(e, "pointerup", t, !0), $(e, "pointercancel", t, !0), $(e, "keydown", function() {
			ne.current = "keyboard";
		}, !0), t);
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
		let e = pl(I);
		function n(n) {
			let r = n.relatedTarget, i = n.currentTarget, a = g_(n);
			c && r == null && a != null && Q(y, a) && h4(a), queueMicrotask(() => {
				let o = C(), l = t.context.triggerElements, u = fe(), p = r?.hasAttribute(o2("focus-guard")) && [
					re.current,
					ie.current,
					M?.beforeInsideRef.current,
					M?.afterInsideRef.current,
					M?.beforeOutsideRef.current,
					M?.afterOutsideRef.current,
					vv(f),
					vv(d)
				].includes(r), m = !(Q(_, r) || Q(y, r) || Q(r, y) || Q(M?.portalNode, r) || u.some((e) => e === r || Q(e, r)) || l.hasMatchingElement((e) => Q(e, r)) || p || j && (f1(j.nodesRef.current, o).find((e) => Q(e.context?.elements.floating, r) || Q(e.context?.elements.domReference, r)) || p1(j.nodesRef.current, o).find((e) => [e.context?.elements.floating, d1(e.context?.elements.floating)].includes(r) || e.context?.elements.domReference === r)));
				if (i === _ && I && _4(I), s && i !== _ && !m0(a) && m_(e) === e.body) {
					if (Ss(I) && (I.focus(), s === "popup")) {
						le.request(() => {
							I.focus();
						});
						return;
					}
					let e = de(), t = F.current, n = (t && e.includes(t) ? t : null) || e[e.length - 1] || I;
					Ss(n) && n.focus();
				}
				x.current.insideReactTree ? x.current.insideReactTree = !1 : (T || !c) && r && m && !P.current && (T || r !== g4()) && (N.current = !0, t.setOpen(!1, ny(ly, n)));
			});
		}
		let i = Ss(_) ? _ : null;
		if (y || i) return Ey(i && $(i, "focusout", n), i && $(i, "pointerdown", function() {
			P.current = !0, ce.start(0, () => {
				P.current = !1;
			});
		}), y && $(y, "focusin", function(e) {
			let t = g_(e);
			tv(t) && (F.current = t);
		}), y && $(y, "focusout", n), y && M && $(y, "focusout", function() {
			ee.current || (x.current.insideReactTree = !0, se.start(0, () => {
				x.current.insideReactTree = !1;
			}));
		}, !0));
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
		x,
		se,
		ce,
		le,
		d,
		f,
		fe
	]), v.useEffect(() => {
		if (r || !y || !g) return;
		let e = Array.from(M?.portalNode?.querySelectorAll(`[${o2("portal")}]`) || []), t = (j ? p1(j.nodesRef.current, C()) : []).find((e) => l1(e.context?.elements.domReference || null))?.context?.elements.domReference, n = y2([
			y,
			...e,
			re.current,
			ie.current,
			M?.beforeOutsideRef.current,
			M?.afterOutsideRef.current,
			...fe(),
			t,
			vv(f),
			vv(d),
			T ? _ : null
		].filter((e) => e != null), {
			ariaHidden: c || T,
			mark: !1
		}), i = y2([y, ...e].filter((e) => e != null));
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
	]), W(() => {
		if (!g || r || !Ss(I)) return;
		te.current = "", ne.current = "";
		let e = pl(I), t = m_(e);
		queueMicrotask(() => {
			let n = E.current, r = typeof n == "function" ? n(k.current || "") : n;
			if (r === void 0 || r === !1 || Q(I, t)) return;
			let i = null, a = () => (i ??= de(I))[0] || I, o;
			o = r === !0 || r === null ? a() : vv(r), o ||= a();
			let s = Q(I, m_(e)), c = x.current.openEvent, l = c?.type === "mousedown" && m1(c);
			c2(o, {
				sync: l,
				preventScroll: o === I,
				shouldFocus() {
					if (!A.current) return !1;
					if (s) return !0;
					let t = m_(e);
					return !(t !== o && Q(I, t));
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
		x
	]);
	let L = v.useRef(null);
	W(() => {
		if (r || !I) {
			L.current = null;
			return;
		}
		L.current &&= (L.current.cancelled = !0, null);
		let e = pl(I), t = m_(e), n = k.current == null;
		h4(t);
		function i(e) {
			if (e.open || (te.current = d4(e.nativeEvent, ne.current)), (e.reason === "focus-out" && e.triggerElement?.hasAttribute(o2("focus-guard")) || e.reason === "trigger-hover" && e.nativeEvent.type === "mouseleave") && (N.current = !0), e.reason === "outside-press") {
				if (e.nested) N.current = !1;
				else if (m1(e.nativeEvent) || h1(e.nativeEvent)) N.current = !1;
				else {
					let e = !1;
					pl(I).createElement("div").focus({ get preventScroll() {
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
			let a = _?.isConnected ? _ : null, o = t?.isConnected && _s(t) !== "body" ? t : null, s = n ? o || a : a || o;
			return s ||= g4() || null, typeof i == "boolean" ? s : vv(i) || s || null;
		}
		return () => {
			b.off("openchange", i);
			let t = m_(e), n = fe(), r = Q(y, t) || n.some((e) => e === t || Q(e, t)) || j && f1(j.nodesRef.current, C(), !1).some((e) => Q(e.context?.elements.floating, t)), o = D.current, s = te.current, c = a(s), l = { cancelled: !1 };
			L.current = l, queueMicrotask(() => {
				var n;
				L.current === l && (L.current = null);
				let i = (n = c) ? tv(n) ? n : rv(n)[0] || n : null, a = O.current ?? typeof o != "boolean";
				if (!l.cancelled && o && !N.current && Ss(i) && (a || i === t || t === e.body || r)) {
					let e = { preventScroll: !0 };
					s === "keyboard" && (e.focusVisible = !0), i.focus(e);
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
	]), W(() => {
		if (!d_ || g || !y) return;
		let e = m_(pl(y));
		Ss(e) && c1(e) && Q(y, e) && e.blur();
	}, [g, y]), W(() => {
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
	]), W(() => {
		if (!r && I) return _4(I), () => {
			queueMicrotask(m4);
		};
	}, [r, I]);
	let pe = !r && (!c || !T) && (ue || c);
	return S.jsxs(v.Fragment, { children: [
		pe && S.jsx(a2, {
			"data-type": "inside",
			ref: ae,
			onFocus: (e) => {
				if (c) {
					let e = de();
					c2(e[e.length - 1]);
				} else M?.portalNode && (N.current = !1, cv(e, M.portalNode) ? av(_)?.focus() : vv(f ?? M.beforeOutsideRef)?.focus());
			}
		}),
		n,
		pe && S.jsx(a2, {
			"data-type": "inside",
			ref: oe,
			onFocus: (e) => {
				c ? c2(de()[0]) : M?.portalNode && (l && (N.current = !0), cv(e, M.portalNode) ? ov(_)?.focus() : vv(d ?? M.afterOutsideRef)?.focus());
			}
		})
	] });
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useClick.mjs
function y4(e, t = {}) {
	let { enabled: n = !0, event: r = "click", toggle: i = !0, ignoreMouse: a = !1, stickIfOpen: o = !0, touchOpenDelay: s = 0, reason: c = iy } = t, l = e.context.dataRef, u = v.useRef(void 0), d = _v(), f = pv(), p = v.useMemo(() => {
		function t(t, n, r, i) {
			let a = ny(c, n, r);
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
				u.current = g1(e.pointerType, !0) && h1(e.nativeEvent) ? "virtual" : e.pointerType;
			},
			onMouseDown(i) {
				let o = u.current, s = i.nativeEvent, c = e.select("open");
				if (i.button !== 0 || r === "click" || g1(o, !0) && a) return;
				let l = n(c, i.currentTarget, (e) => e === "click" || e === "mousedown"), f = g_(s), p = c1(f);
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
				r === "mousedown" && o ? u.current = void 0 : g1(o, !0) && a || t(n(e.select("open"), i.currentTarget, (e) => e === "click" || e === "mousedown" || e === "keydown" || e === "keyup"), i.nativeEvent, i.currentTarget, o);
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
	return v.useMemo(() => n ? { reference: p } : G, [n, p]);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useClientPoint.mjs
function b4(e, t) {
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
function x4(e) {
	return e != null && e.clientX != null;
}
function S4(e, t = {}) {
	let { enabled: n = !0, axis: r = "both" } = t, i = e.useState("open"), a = e.useState("floatingElement"), o = e.useState("domReferenceElement"), s = e.context.dataRef, c = v.useRef(!1), l = v.useRef(null), [u, d] = v.useState(), [f, p] = v.useState([]), m = U((t) => {
		e.set("positionReference", t);
	}), h = U((t, n, i) => {
		c.current || (!s.current.openEvent || x4(s.current.openEvent)) && e.set("positionReference", b4(i ?? o, {
			x: t,
			y: n,
			axis: r,
			dataRef: s,
			pointerType: u
		}));
	}), g = U((e) => {
		i ? l.current || (h(e.clientX, e.clientY, e.currentTarget), p([])) : h(e.clientX, e.clientY, e.currentTarget);
	}), _ = g1(u) ? a : i;
	v.useEffect(() => {
		if (!n) {
			m(o);
			return;
		}
		if (!_) return;
		function e() {
			l.current?.(), l.current = null;
		}
		let t = vs(a);
		return !s.current.openEvent || x4(s.current.openEvent) ? l.current = $(t, "mousemove", function(t) {
			let n = g_(t);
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
function C4() {
	return !1;
}
function w4(e, t = {}) {
	var n;
	let { enabled: r = !0, escapeKey: i = !0, outsidePress: a = !0, outsidePressEvent: o = "sloppy", referencePress: s = C4, bubbles: c, externalTree: l } = t, u = e.useState("open"), d = e.useState("floatingElement"), { dataRef: f, events: p } = e.context, m = s4(l), h = U(typeof a == "function" ? a : () => !1), g = typeof a == "function" ? h : a, _ = g !== !1, y = U(() => o), { escapeKey: b, outsidePress: x } = (n = c, {
		escapeKey: typeof n == "boolean" ? n : n?.escapeKey ?? !1,
		outsidePress: typeof n == "boolean" ? n : n?.outsidePress ?? !0
	}), S = v.useRef(!1), C = v.useRef(!1), w = v.useRef(!1), T = v.useRef(!1), E = v.useRef(!1), D = v.useRef(""), O = v.useRef(null), k = pv(), A = pv(), j = pv(), M = U(() => {
		A.clear(), f.current.insideReactTree = !1;
	}), N = U((e) => {
		let t = f.current.floatingContext?.nodeId;
		return (m ? f1(m.nodesRef.current, t) : []).some((t) => t.context?.open && !t.context.dataRef.current[e]);
	}), P = U((t) => s1(t, e.select("floatingElement")) || s1(t, e.select("domReferenceElement"))), ee = U((t) => {
		s() && e.setOpen(!1, ny(iy, t.nativeEvent));
	}), F = U((t) => {
		if (!u || !r || !i || t.key !== "Escape") return;
		let n = function(e) {
			return "nativeEvent" in e;
		}(t) ? t.nativeEvent : t;
		if (E.current || n.isComposing || !b && N("__escapeKeyBubbles")) return;
		let a = ny(uy, n);
		e.setOpen(!1, a), a.isCanceled || t.preventDefault(), !b && !a.isPropagationAllowed && t.stopPropagation();
	}), te = U(() => {
		f.current.insideReactTree = !0, A.start(0, M);
	}), ne = U((t) => {
		if (!u || !r || t.button !== 0) return;
		let n = g_(t.nativeEvent);
		Q(e.select("floatingElement"), n) && (S.current || (S.current = !0, C.current = !1));
	}), re = U((e) => {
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
		let t = new fv(), n = pl(d);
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
			let t = f.current.floatingContext?.nodeId, n = m && f1(m.nodesRef.current, t).some((t) => s1(e, t.context?.elements.floating));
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
			let r = g_(n), i = `[${o2("inert")}]`, a = xs(r) ? r.getRootNode() : null, o = Array.from((Cs(a) ? a : pl(e.select("floatingElement"))).querySelectorAll(i)), l = e.context.triggerElements;
			if (r && (l.hasElement(r) || l.hasMatchingElement((e) => Q(e, r)))) return;
			let u = xs(r) ? r : null;
			for (; u && !sc(u);) {
				let e = uc(u);
				if (sc(e) || !xs(e)) break;
				u = e;
			}
			if (!(o.length && xs(r) && !r.matches("html,body") && !Q(r, e.select("floatingElement")) && o.every((e) => !Q(u, e)))) {
				if (Ss(r) && !("touches" in n)) {
					let e = sc(r), t = cc(r), i = /auto|scroll/, a = e || i.test(t.overflowX), o = e || i.test(t.overflowY), s = a && r.clientWidth > 0 && r.scrollWidth > r.clientWidth, c = o && r.clientHeight > 0 && r.scrollHeight > r.clientHeight, l = t.direction === "rtl", u = c && (l ? n.offsetX <= r.offsetWidth - r.clientWidth : n.offsetX > r.clientWidth), d = s && n.offsetY > r.clientHeight;
					if (u || d) return;
				}
				if (!c(n)) {
					if (s() === "intentional") {
						if (n.detail !== 0 && !m1(n) && !T.current) return;
						if (w.current) {
							t.clear(), w.current = !1;
							return;
						}
					}
					typeof g == "function" && !g(n) || N("__outsidePressBubbles") || (e.setOpen(!1, ny(sy, n)), M());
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
			let n = g_(e);
			if (!n) return;
			let r = $(n, e.type, () => {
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
		function ee(e) {
			if (s() !== "sloppy" || !O.current || P(e)) return;
			let t = e.touches[0];
			if (!t) return;
			let n = Math.abs(t.clientX - O.current.startX), r = Math.abs(t.clientY - O.current.startY), i = Math.sqrt(n * n + r * r);
			i > 5 && (O.current.dismissOnTouchEnd = !0), i > 10 && (l(e), k.clear(), O.current = null);
		}
		function te(e) {
			s() === "sloppy" && O.current && !P(e) && (O.current.dismissOnTouchEnd && l(e), k.clear(), O.current = null);
		}
		let ne = Ey(i && Ey($(n, "keydown", F), $(n, "compositionstart", function() {
			j.clear(), E.current = !0;
		}), $(n, "compositionend", function() {
			E.current = !0, j.start(d_ ? 5 : 0, () => {
				E.current = !1;
			});
		})), _ && Ey($(n, "click", v, !0), $(n, "pointerdown", v, !0), $(n, "pointerup", A, !0), $(n, "pointercancel", A, !0), $(n, "mousedown", v, !0), $(n, "mouseup", A, !0), $(n, "touchstart", function(e) {
			D.current = "touch", h(e, p);
		}, {
			capture: !0,
			passive: !0
		}), $(n, "touchmove", function(e) {
			h(e, ee);
		}, {
			capture: !0,
			passive: !0
		}), $(n, "touchend", function(e) {
			h(e, te);
		}, {
			capture: !0,
			passive: !0
		})));
		return () => {
			ne(), t.clear(), o(), w.current = !1;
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
		F,
		M,
		y,
		N,
		P,
		m,
		e,
		k,
		j
	]);
	let ie = v.useMemo(() => ({
		onKeyDown: F,
		onPointerDown: ee,
		onClick: ee
	}), [F, ee]), ae = v.useMemo(() => ({
		onKeyDown: F,
		onPointerDown: re,
		onMouseDown: re,
		onClickCapture: te,
		onMouseDownCapture(e) {
			te(), ne(e);
		},
		onPointerDownCapture(e) {
			te(), ne(e);
		},
		onMouseUpCapture: te,
		onTouchEndCapture: te,
		onTouchMoveCapture: te
	}), [
		F,
		te,
		ne,
		re
	]);
	return v.useMemo(() => r ? {
		reference: ie,
		floating: ae,
		trigger: ie
	} : {}, [
		r,
		ie,
		ae
	]);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useSyncedFloatingRootContext.mjs
function T4(e) {
	let { popupStore: t, treatPopupAsFloatingElement: n = !1, floatingRootContext: r, floatingId: i, nested: a, onOpenChange: o } = e, s = t.useState("open"), c = t.useState("activeTriggerElement"), l = t.useState(n ? "popupElement" : "positionerElement"), u = o;
	return t.useSyncedValue("floatingId", i), W(() => {
		let e = {
			open: s,
			floatingId: i,
			referenceElement: c,
			floatingElement: l
		};
		xs(c) && (e.domReferenceElement = c), r.state.positionReference === r.state.referenceElement && (e.positionReference = c), r.update(e);
	}, [
		s,
		i,
		c,
		l,
		r
	]), r.context.onOpenChange = u, r.context.nested = a, r;
}
// node_modules/@base-ui/react/internals/useUnmountAfterClose.mjs
function E4(e) {
	let { open: t, ref: n, preventUnmountOnClose: r, setPreventUnmountOnClose: i, onUnmount: a, animateInitialOpen: o } = e, s = U(i), { mounted: c, setMounted: l, transitionStatus: u } = Tv(t, !1, !1, o), d = !t && r;
	W(() => {
		t && s(!1);
	}, [t, s]);
	let f = v.useRef(c), p = v.useRef(!1), m = _g(), h = () => {
		f.current = !1, l(!1), a();
	};
	W(() => {
		f.current = c, p.current && (p.current = !1, !t && c && h());
	});
	let g = U(() => {
		f.current && (t ? (p.current = !0, m()) : h());
	});
	return wv({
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
var e3 = {
	tabIndex: -1,
	"data-base-ui-focusable": ""
};
function t3(e) {
	return (t) => t !== "touch" || e.current;
}
function n3(e, t = !1) {
	let n = xg(), r = o4() != null, i = gc(() => e(n, r)).current;
	return T4({
		popupStore: i,
		treatPopupAsFloatingElement: t,
		floatingRootContext: i.state.floatingRootContext,
		floatingId: n,
		nested: r,
		onOpenChange: i.setOpen
	}), i;
}
function r3({ handle: e, store: t }) {
	return W(() => e.attachStore(t), [e, t]), null;
}
function i3(e) {
	let t = e.context.triggerElements.size;
	e.select("open") && e.state.triggerCount !== t && e.set("triggerCount", t);
}
function a3(e, t) {
	let n = v.useRef(null);
	return U((r) => {
		let i = n.current;
		if (i !== null) {
			if (i.element === r && i.store === t && i.id === e) return;
			n.current = null;
			let a = i.store;
			a.context.triggerElements.getById(i.id) === i.element && (a.context.triggerElements.delete(i.id), i3(a));
		}
		r !== null && e !== void 0 && (n.current = {
			store: t,
			id: e,
			element: r
		}, t.context.triggerElements.add(e, r), i3(t));
	});
}
function o3(e, t, n, r = !1) {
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
function s3(e) {
	let t = !1;
	return e.preventUnmountOnClose = () => {
		t = !0;
	}, () => t;
}
function c3(e, t, n, r = {}) {
	let i = n.reason, a = i === ay, o = t && i === "trigger-focus", s = !t && (i === "trigger-press" || i === "escape-key"), c = s3(n);
	if (e.context.onOpenChange?.(t, n), n.isCanceled) return;
	r.onBeforeDispatch?.(), e.state.floatingRootContext.dispatchOpenChange(t, n);
	let l = () => {
		let i = o3(e.state, t, n.trigger, c()), l = {
			...r.extraState,
			...i
		};
		o ? l.instantType = "focus" : s ? l.instantType = "dismiss" : a && (l.instantType = void 0), e.update(l);
	};
	a ? bv.flushSync(l) : l();
}
function l3(e, t, n, r) {
	let i = n.useState("isMountedByTrigger", e), a = a3(e, n), o = U((t) => {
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
	}), s = U((e) => {
		a(e), e && o(e);
	});
	return W(() => (s(t.current), () => s(null)), [
		s,
		t,
		n,
		e
	]), W(() => {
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
function u3(e, t = {}) {
	let { closeOnActiveTriggerUnmount: n = !1 } = t, r = v.useRef(null), i = e.useState("open");
	W(() => {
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
				let t = ny(ry);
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
function d3(e, t, n, r) {
	let { mounted: i, transitionStatus: a, forceUnmount: o } = E4({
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
	return gc(() => (t.set("mounted", i), null)), t.useSyncedValues({
		mounted: i,
		transitionStatus: a
	}), {
		forceUnmount: o,
		transitionStatus: a
	};
}
function f3(e, t) {
	e.useSyncedValues(t), W(() => () => {
		e.update({
			activeTriggerProps: G,
			inactiveTriggerProps: G,
			popupProps: G
		});
	}, [e]);
}
function p3(e, t) {
	W(() => {
		!t && e.state.openMethod !== null && e.set("openMethod", null);
	}, [t, e]), W(() => () => {
		e.state.openMethod !== null && e.set("openMethod", null);
	}, [e]);
}
// node_modules/@base-ui/react/utils/popups/popupTriggerMap.mjs
var m3 = class {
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
}, h3 = o(((e) => {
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
})), g3 = o(((e, t) => {
	t.exports = h3();
})), _3 = o(((e) => {
	var t = d(), n = g3(), r = typeof Object.is == "function" ? Object.is : function(e, t) {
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
})), v3 = o(((e, t) => {
	t.exports = _3();
})), y3 = [], b3 = void 0;
function x3(e) {
	let t = (t, n) => {
		let r = gc(C3).current, i;
		try {
			b3 = r;
			for (let e of y3) e.before(r);
			i = e(t, n);
			for (let e of y3) e.after(r);
			r.didInitialize = !0;
		} finally {
			b3 = void 0;
		}
		return i;
	};
	return t.displayName = e.displayName || e.name, t;
}
function S3(e) {
	return v.forwardRef(x3(e));
}
function C3() {
	return { didInitialize: !1 };
}
// node_modules/@base-ui/utils/store/useStore.mjs
var w3 = g3(), T3 = v3(), E3 = xl(19) ? function(e, t, n, r, i) {
	let a = b3;
	if (!a) return function(e, t, n, r, i) {
		let a = v.useCallback(() => t(e.getSnapshot(), n, r, i), [
			e,
			t,
			n,
			r,
			i
		]);
		return (0, w3.useSyncExternalStore)(e.subscribe, a, a);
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
	return T3.useSyncExternalStoreWithSelector(e.subscribe, e.getSnapshot, e.getSnapshot, (e) => t(e, n, r, i));
};
function e6(e, t, n, r, i) {
	return E3(e, t, n, r, i);
}
y3.push({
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
		}), (0, w3.useSyncExternalStore)(e.subscribe, e.getSnapshot, e.getSnapshot));
	}
});
// node_modules/@base-ui/utils/store/Store.mjs
var t6 = class {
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
		return e6(this, e, t, n, r);
	}
}, n6 = class extends t6 {
	constructor(e, t = {}, n) {
		super(e), this.context = t, this.selectors = n;
	}
	useSyncedValue(e, t) {
		v.useDebugValue(e);
		let n = this;
		W(() => {
			n.state[e] !== t && n.set(e, t);
		}, [
			n,
			e,
			t
		]);
	}
	useSyncedValueWithCleanup(e, t) {
		let n = this;
		W(() => (n.state[e] !== t && n.set(e, t), () => {
			n.set(e, void 0);
		}), [
			n,
			e,
			t
		]);
	}
	useSyncedValues(e) {
		let t = this;
		W(() => {
			t.update(e);
		}, [t, ...Object.values(e)]);
	}
	useControlledProp(e, t) {
		v.useDebugValue(e);
		let n = this, r = t !== void 0;
		W(() => {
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
		return v.useDebugValue(e), e6(this, this.selectors[e], t, n, r);
	}
	useContextCallback(e, t) {
		v.useDebugValue(e);
		let n = U(t ?? Cl);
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
}, r6 = {
	open: (e) => e.open,
	transitionStatus: (e) => e.transitionStatus,
	domReferenceElement: (e) => e.domReferenceElement,
	referenceElement: (e) => e.positionReference ?? e.referenceElement,
	floatingElement: (e) => e.floatingElement,
	floatingId: (e) => e.floatingId
}, i6 = class extends n6 {
	constructor(e) {
		let { syncOnly: t, nested: n, onOpenChange: r, triggerElements: i, ...a } = e;
		super({
			...a,
			positionReference: a.referenceElement,
			domReferenceElement: a.referenceElement
		}, {
			onOpenChange: r,
			dataRef: { current: {} },
			events: n4(),
			nested: n,
			triggerElements: i
		}, r6), this.syncOnly = t;
	}
	syncOpenEvent = (e, t) => {
		(!e || !this.state.open || t != null && _1(t)) && (this.context.dataRef.current.openEvent = e ? t : void 0);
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
function a6(e, t, n = !1) {
	return {
		open: !1,
		openProp: void 0,
		mounted: !1,
		transitionStatus: void 0,
		floatingRootContext: new i6({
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
		activeTriggerProps: G,
		inactiveTriggerProps: G,
		popupProps: G
	};
}
var o6 = (e) => e.triggerIdProp ?? e.activeTriggerId, s6 = (e) => e.openProp ?? e.open, c6 = (e) => (e.popupElement?.id ?? e.floatingId) || void 0;
function l6(e, t) {
	return t !== void 0 && s6(e) && o6(e) === t;
}
var u6 = {
	open: s6,
	mounted: (e) => e.mounted,
	transitionStatus: (e) => s6(e) && !e.mounted ? "starting" : e.transitionStatus,
	floatingRootContext: (e) => e.floatingRootContext,
	triggerCount: (e) => e.triggerCount,
	preventUnmountingOnClose: (e) => e.preventUnmountingOnClose,
	payload: (e) => e.payload,
	activeTriggerId: o6,
	activeTriggerElement: (e) => e.mounted ? e.activeTriggerElement : null,
	popupId: c6,
	isTriggerActive: (e, t) => t !== void 0 && o6(e) === t,
	isOpenedByTrigger: (e, t) => l6(e, t),
	isMountedByTrigger: (e, t) => t !== void 0 && o6(e) === t && e.mounted,
	triggerProps: (e, t) => t ? e.activeTriggerProps : e.inactiveTriggerProps,
	triggerPopupId: (e, t) => function(e, t) {
		return l6(e, t) ? !0 : t !== void 0 && s6(e) && o6(e) == null && !e.openedWithoutTrigger && e.triggerCount === 1;
	}(e, t) ? c6(e) : void 0,
	popupProps: (e) => e.popupProps,
	popupElement: (e) => e.popupElement,
	positionerElement: (e) => e.positionerElement
};
// node_modules/@base-ui/react/utils/popups/usePopupHandleStore.mjs
function d6(e) {
	let t = v.useCallback((t) => e === void 0 ? Cl : e.subscribeStore(t), [e]), n = v.useCallback(() => e === void 0 ? void 0 : e.store, [e]);
	return (0, w3.useSyncExternalStore)(t, n, () => e?.serverStore);
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useFocus.mjs
var f6 = l_ && d_;
function p6(e, t = {}) {
	let { enabled: n = !0, delay: r } = t, { events: i, dataRef: a } = e.context, o = v.useRef(!1), s = v.useRef(null), c = v.useRef(!0), l = pv();
	v.useEffect(() => {
		let t = e.select("domReferenceElement");
		if (!n) return;
		let r = vs(t);
		return Ey($(r, "blur", function() {
			let t = e.select("domReferenceElement");
			!e.select("open") && Ss(t) && t === m_(pl(t)) && (o.current = !0, s.current = t);
		}), f6 && $(r, "keydown", function() {
			c.current = !0;
		}, !0), f6 && $(r, "pointerdown", function() {
			c.current = !1;
		}, !0));
	}, [e, n]), v.useEffect(() => {
		if (!n) return;
		function t(t) {
			if (t.reason === "trigger-press" || t.reason === "escape-key") {
				let t = e.select("domReferenceElement");
				xs(t) && (s.current = t, o.current = !0);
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
				let a = g_(n.nativeEvent);
				if (xs(a)) {
					if (f6 && !n.relatedTarget) {
						if (!c.current && !c1(a)) return;
					} else if (!u1(a)) return;
				}
				let u = o1(n.relatedTarget, e.context.triggerElements), { nativeEvent: d, currentTarget: f } = n;
				e.select("open") && u || !r ? e.setOpen(!0, ny(oy, d, f)) : l.start(r, () => {
					o.current || e.setOpen(!0, ny(oy, d, f));
				});
			},
			onBlur(n) {
				t();
				let r = n.relatedTarget, i = n.nativeEvent, o = xs(r) && r.hasAttribute(o2("focus-guard")) && r.getAttribute("data-type") === "outside";
				l.start(0, () => {
					let t = e.select("domReferenceElement"), n = m_(pl(t));
					!r && n === t || Q(a.current.floatingContext?.refs.floating.current, n) || Q(t, n) || o || o1(r ?? n, e.context.triggerElements) || e.setOpen(!1, ny(oy, i));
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
var m6 = class e {
	pointerType = void 0;
	interactedInside = !1;
	handler = void 0;
	blockMouseMove = !0;
	performedPointerEventsMutation = !1;
	pointerEventsScopeElement = null;
	pointerEventsReferenceElement = null;
	pointerEventsFloatingElement = null;
	restTimeoutPending = !1;
	openChangeTimeout = new fv();
	restTimeout = new fv();
	handleCloseOptions = void 0;
	static create() {
		return new e();
	}
	dispose = () => {
		this.openChangeTimeout.clear(), this.restTimeout.clear();
	};
	disposeEffect = () => this.dispose;
}, h6 = new WeakMap();
function g6(e) {
	if (!e.performedPointerEventsMutation) return;
	let t = e.pointerEventsScopeElement;
	t && h6.get(t) === e && (e.pointerEventsScopeElement?.style.removeProperty("pointer-events"), e.pointerEventsReferenceElement?.style.removeProperty("pointer-events"), e.pointerEventsFloatingElement?.style.removeProperty("pointer-events"), h6.delete(t)), e.performedPointerEventsMutation = !1, e.pointerEventsScopeElement = null, e.pointerEventsReferenceElement = null, e.pointerEventsFloatingElement = null;
}
function _6(e, t) {
	let { scopeElement: n, referenceElement: r, floatingElement: i } = t, a = h6.get(n);
	a && a !== e && g6(a), g6(e), e.performedPointerEventsMutation = !0, e.pointerEventsScopeElement = n, e.pointerEventsReferenceElement = r, e.pointerEventsFloatingElement = i, h6.set(n, e), n.style.pointerEvents = "none", r.style.pointerEvents = "auto", i.style.pointerEvents = "auto";
}
function v6(e) {
	let t = e.context.dataRef.current, n = gc(() => t.hoverInteractionState ?? m6.create()).current;
	return t.hoverInteractionState ||= n, uv(t.hoverInteractionState.disposeEffect), t.hoverInteractionState;
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useHoverFloatingInteraction.mjs
function y6(e, t = {}) {
	let { enabled: n = !0, closeDelay: r = 0, nodeId: i } = t, a = e.useState("open"), o = e.useState("floatingElement"), s = e.useState("domReferenceElement"), { dataRef: c } = e.context, l = s4(), u = o4(), d = v6(e), f = pv(), p = U(() => Cy(c.current.openEvent?.type, d.interactedInside)), m = U(() => {
		var e = c.current.openEvent?.type;
		return e?.includes("mouse") && e !== "mousedown";
	}), h = U(() => {
		g6(d);
	});
	W(() => {
		a || (d.pointerType = void 0, d.restTimeoutPending = !1, d.interactedInside = !1, h());
	}, [
		a,
		d,
		h
	]), v.useEffect(() => h, [h]), W(() => {
		if (n && a && d.handleCloseOptions?.blockPointerEvents && m() && xs(s) && o) {
			let e = s, t = o, n = pl(o), r = l?.nodesRef.current.find((e) => e.id === u)?.context?.elements.floating;
			r && (r.style.pointerEvents = "");
			let i = d.pointerEventsScopeElement === t ? null : d.pointerEventsScopeElement, a = r === t ? null : r, c = d.handleCloseOptions?.getScope?.() ?? i ?? a ?? h_(e, "[data-rootownerid]") ?? n.body;
			return _6(d, {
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
			return !!(l && u && f1(l.nodesRef.current, u).length > 0);
		}
		function a(n) {
			l && u && !t() && f.start(0, () => {
				l.events.off("floating.closed", a), e.setOpen(!1, ny(ay, n)), l.events.emit("floating.closed", n);
			});
		}
		let s = o;
		return Ey(s && $(s, "mouseenter", function() {
			d.openChangeTimeout.clear(), f.clear(), l?.events.off("floating.closed", a), h();
		}), s && $(s, "mouseleave", function(n) {
			if (t() && l) {
				l.events.on("floating.closed", a);
				return;
			}
			if (o1(n.relatedTarget, e.context.triggerElements)) return;
			let o = c.current.floatingContext?.nodeId ?? i, s = n.relatedTarget;
			l && o && xs(s) && f1(l.nodesRef.current, o, !1).some((e) => Q(e.context?.elements.floating, s)) || (d.handler ? d.handler(n) : (h(), m() && !p() && function(t) {
				let n = xy(r, "close", d.pointerType), i = () => {
					e.setOpen(!1, ny(ay, t)), l?.events.emit("floating.closed", t);
				};
				n ? d.openChangeTimeout.start(n, i) : (d.openChangeTimeout.clear(), i());
			}(n)));
		}), s && $(s, "pointerdown", function(e) {
			let t = g_(e);
			(function(e) {
				return h_(e, `button,a[href],[role="button"],select,[tabindex]:not([tabindex="-1"]),${__}`) != null;
			})(t) ? d.interactedInside = h_(t, "[aria-haspopup]") != null : d.interactedInside = !1;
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
var b6 = { current: null };
function x6(e, t = {}) {
	let { enabled: n = !0, delay: r = 0, handleClose: i = null, mouseOnly: a = !1, restMs: o = 0, move: s = !0, triggerElementRef: c = b6, externalTree: l, isActiveTrigger: u = !0, getHandleCloseContext: d, isClosing: f, shouldOpen: p, guardStaleOpen: m = !1 } = t, { dataRef: h, events: g } = e.context, _ = s4(l), y = v6(e), b = v.useRef(!1), x = e2(i), S = e2(r), C = e2(o), w = e2(n), T = e2(p), E = e2(f), D = U(() => Cy(h.current.openEvent?.type, y.interactedInside)), O = U(() => T.current?.() !== !1), k = U((t, n, r) => {
		let i = e.context.triggerElements;
		if (i.hasElement(n)) return !t || !Q(t, n);
		if (!xs(r)) return !1;
		let a = r;
		return i.hasMatchingElement((e) => Q(e, a)) && (!t || !Q(t, a));
	}), A = U(() => {
		y.handler &&= (pl(e.select("domReferenceElement")).removeEventListener("mousemove", y.handler), void 0);
	}), j = U(() => {
		g6(y);
	});
	return u && (y.handleCloseOptions = i?.__options), v.useEffect(() => A, [A]), v.useEffect(() => {
		if (!n) return;
		function e(e) {
			e.open ? b.current = !1 : (b.current = e.reason === ay, A(), y.openChangeTimeout.clear(), y.restTimeout.clear(), y.blockMouseMove = !0, y.restTimeoutPending = !1);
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
			let r = xy(S.current, "close", y.pointerType);
			r ? y.openChangeTimeout.start(r, () => {
				e.setOpen(!1, ny(ay, t)), _?.events.emit("floating.closed", t);
			}) : n && (y.openChangeTimeout.clear(), e.setOpen(!1, ny(ay, t)), _?.events.emit("floating.closed", t));
		}
		let r = c.current ?? (u ? e.select("domReferenceElement") : null);
		if (!xs(r)) return;
		function i(t) {
			if (y.openChangeTimeout.clear(), y.blockMouseMove = !1, a && !g1(y.pointerType)) return;
			let n = Sy(C.current), r = xy(S.current, "open", y.pointerType), i = g_(t), o = t.currentTarget ?? null, s = e.select("domReferenceElement"), c = o;
			if (xs(i) && !e.context.triggerElements.hasElement(i)) {
				for (let t of e.context.triggerElements.elements()) if (Q(t, i)) {
					c = t;
					break;
				}
			}
			xs(o) && xs(s) && !e.context.triggerElements.hasElement(o) && Q(o, s) && (c = s);
			let l = c != null && k(s, c, i), u = e.select("open"), d = E.current?.() ?? e.select("transitionStatus") === "ending", f = !u && d && b.current, p = !l && xs(c) && xs(s) && Q(s, c) && f, m = n > 0 && !r, h = l && (u || f) || p, g = !u || l;
			h ? O() && e.setOpen(!0, ny(ay, t, c)) : m || (r ? y.openChangeTimeout.start(r, () => {
				g && O() && e.setOpen(!0, ny(ay, t, c));
			}) : g && O() && e.setOpen(!0, ny(ay, t, c)));
		}
		function o(n) {
			if (D()) {
				j();
				return;
			}
			A();
			let r = pl(e.select("domReferenceElement"));
			y.restTimeout.clear(), y.restTimeoutPending = !1;
			let i = h.current.floatingContext ?? d?.();
			if (!o1(n.relatedTarget, e.context.triggerElements)) {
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
		let l = m ? $(r, "mouseout", function(e) {
			Q(r, e.relatedTarget) || (y.openChangeTimeout.clear(), y.restTimeout.clear(), y.restTimeoutPending = !1);
		}) : void 0;
		return s ? Ey($(r, "mousemove", i, { once: !0 }), $(r, "mouseenter", i), $(r, "mouseleave", o), l) : Ey($(r, "mouseenter", i), $(r, "mouseleave", o), l);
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
				if (a && !g1(y.pointerType)) return;
				if (o && s && y.handleCloseOptions?.blockPointerEvents) {
					let t = e.select("floatingElement");
					if (t) {
						let e = y.handleCloseOptions?.getScope?.() ?? r.ownerDocument.body;
						_6(y, {
							scopeElement: e,
							referenceElement: r,
							floatingElement: t
						});
					}
				}
				let c = Sy(C.current);
				if (o && !s || c === 0 || !s && y.restTimeoutPending && t.movementX ** 2 + t.movementY ** 2 < 2) return;
				y.restTimeout.clear();
				function l() {
					if (y.restTimeoutPending = !1, D()) return;
					let t = e.select("open");
					!y.blockMouseMove && (!t || s) && O() && e.setOpen(!0, ny(ay, n, r));
				}
				y.pointerType === "touch" ? bv.flushSync(() => {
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
var S6 = .1, C6 = S6 * S6, w6 = .5;
function T6(e, t, n, r, i, a) {
	return r >= t != a >= t && e <= (i - n) * (t - r) / (a - r) + n;
}
function E6(e, t, n, r, i, a, o, s, c, l) {
	let u = !1;
	return T6(e, t, n, r, i, a) && (u = !u), T6(e, t, i, a, o, s) && (u = !u), T6(e, t, o, s, c, l) && (u = !u), T6(e, t, c, l, n, r) && (u = !u), u;
}
function eb(e, t, n, r, i, a) {
	return e >= Math.min(n, i) && e <= Math.max(n, i) && t >= Math.min(r, a) && t <= Math.max(r, a);
}
function tb(e = {}) {
	let { blockPointerEvents: t = !1 } = e, n = new fv(), r = ({ x: e, y: t, placement: r, elements: i, onClose: a, nodeId: o, tree: s }) => {
		let c = r?.split("-")[0], l = !1, u = null, d = null, f = typeof performance < "u" ? performance.now() : 0;
		function p(e, t) {
			let n = performance.now(), r = n - f;
			if (u === null || d === null || r === 0) return u = e, d = t, f = n, !1;
			let i = e - u, a = t - d, o = i * i + a * a, s = r * r * C6;
			return u = e, d = t, f = n, o < s;
		}
		return function(r) {
			n.clear();
			let u = i.domReference, d = i.floating;
			if (!u || !d || c == null || e == null || t == null) return;
			let { clientX: f, clientY: m } = r, h = g_(r), g = r.type === "mouseleave", _ = Q(d, h), v = Q(u, h);
			if (_ && (l = !0, !g)) return;
			if (v && (l = !1, !g)) {
				l = !0;
				return;
			}
			if (g && xs(r.relatedTarget) && Q(d, r.relatedTarget)) return;
			function y() {
				return !!(s && f1(s.nodesRef.current, o).length > 0);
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
					j = eb(f, m, D, x.top + 1, O, S.bottom - 1);
					break;
				case "bottom":
					j = eb(f, m, D, S.top + 1, O, x.bottom - 1);
					break;
				case "left":
					j = eb(f, m, S.right - 1, A, x.left + 1, k);
					break;
				case "right": j = eb(f, m, x.right - 1, A, S.left + 1, k);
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
					let n = T ? w6 / 2 : w6 * 4, r = T || C ? e + n : e - n, i = T ? e - n : C ? e + n : e - n, a = t + w6 + 1, o = C || T ? S.bottom - w6 : S.top, s = C ? T ? S.bottom - w6 : S.top : S.bottom - w6;
					M = E6(f, m, r, a, i, a, S.left, o, S.right, s);
					break;
				}
				case "bottom": {
					let n = T ? w6 / 2 : w6 * 4, r = T || C ? e + n : e - n, i = T ? e - n : C ? e + n : e - n, a = t - w6, o = C || T ? S.top + w6 : S.bottom, s = C ? T ? S.top + w6 : S.bottom : S.top + w6;
					M = E6(f, m, r, a, i, a, S.left, o, S.right, s);
					break;
				}
				case "left": {
					let n = E ? w6 / 2 : w6 * 4, r = E || w ? t + n : t - n, i = E ? t - n : w ? t + n : t - n, a = e + w6 + 1, o = w || E ? S.right - w6 : S.left, s = w ? E ? S.right - w6 : S.left : S.right - w6;
					M = E6(f, m, o, S.top, s, S.bottom, a, r, a, i);
					break;
				}
				case "right": {
					let n = E ? w6 / 2 : w6 * 4, r = E || w ? t + n : t - n, i = E ? t - n : w ? t + n : t - n, a = e - w6, o = w || E ? S.left + w6 : S.right, s = w ? E ? S.left + w6 : S.right : S.left + w6;
					M = E6(f, m, a, r, a, i, o, S.top, s, S.bottom);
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
function nb(e, t, n) {
	let { reference: r, floating: i } = e, a = r0(t), o = i0(t), s = n0(o), c = E1(t), l = a === "y", u = r.x + r.width / 2 - i.width / 2, d = r.y + r.height / 2 - i.height / 2, f = r[s] / 2 - i[s] / 2, p;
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
	let m = e0(t);
	return m && (p[o] += f * (m === "end" ? 1 : -1) * (n && l ? -1 : 1)), p;
}
async function rb(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = T1(t, e), p = f0(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = p0(await i.getClippingRect({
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
	}, y = p0(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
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
var ib = 50, ab = async (e, t, n) => {
	let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
		...o,
		detectOverflow: rb
	}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
		reference: e,
		floating: t,
		strategy: i
	}), { x: u, y: d } = nb(l, r, c), f = r, p = 0, m = {};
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
		}, x && p < ib && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}) : x.rects), {x: u, y: d} = nb(l, f, c)), n = -1);
	}
	return {
		x: u,
		y: d,
		placement: f,
		strategy: i,
		middlewareData: m
	};
}, ob = function(e) {
	return e === void 0 && (e = {}), {
		name: "flip",
		options: e,
		async fn(t) {
			var n, r, i;
			let { placement: a, middlewareData: o, rects: s, initialPlacement: c, platform: l, elements: u } = t, { mainAxis: d = !0, crossAxis: f = !0, fallbackPlacements: p, fallbackStrategy: m = "bestFit", fallbackAxisSideDirection: h = "none", flipAlignment: g = !0, ..._ } = T1(e, t);
			if ((i = o.arrow) != null && i.alignmentOffset) return {};
			let v = E1(a), y = r0(c), b = E1(c) === c, x = await (l.isRTL == null ? void 0 : l.isRTL(u.floating)), S = p || (b || !g ? [d0(c)] : (n = c, r = d0(n), [
				a0(n),
				r,
				a0(r)
			])), C = h !== "none";
			!p && C && S.push(...function(e, t, n, r) {
				let i = e0(e), a = u0(E1(e), n === "start", r);
				return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(a0)))), a;
			}(c, g, h, x));
			let w = [c, ...S], T = await l.detectOverflow(t, _), E = [], D = o.flip?.overflows || [];
			if (d && E.push(T[v]), f) {
				let e = function(e, t, n) {
					n === void 0 && (n = !1);
					let r = e0(e), i = i0(e), a = n0(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
					return t.reference[a] > t.floating[a] && (o = d0(o)), [o, d0(o)];
				}(a, s, x);
				E.push(T[e[0]], T[e[1]]);
			}
			if (D = [...D, {
				placement: a,
				overflows: E
			}], !E.every((e) => e <= 0)) {
				let e = (o.flip?.index || 0) + 1, t = w[e];
				if (t && (f !== "alignment" || y === r0(t) || D.every((e) => r0(e.placement) !== y || e.overflows[0] > 0))) return {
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
								let t = r0(e.placement);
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
}, sb = new Set(["left", "top"]);
async function cb(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = E1(n), s = e0(n), c = r0(n) === "y", l = sb.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = T1(t, e), { mainAxis: f, crossAxis: p, alignmentAxis: m } = typeof d == "number" ? {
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
var lb = function(e) {
	return e === void 0 && (e = 0), {
		name: "offset",
		options: e,
		async fn(t) {
			var n;
			let { x: r, y: i, placement: a, middlewareData: o } = t, s = await cb(t, e);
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
}, ub = function(e) {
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
			} }, ...l } = T1(e, t), u = {
				x: n,
				y: r
			}, d = await a.detectOverflow(t, l), f = r0(i), p = t0(f), m = u[p], h = u[f], g = (e, t) => w1(t + d[e === "y" ? "top" : "left"], t, t - d[e === "y" ? "bottom" : "right"]);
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
}, db = function(e) {
	return e === void 0 && (e = {}), {
		options: e,
		fn(t) {
			let { x: n, y: r, placement: i, rects: a, middlewareData: o } = t, { offset: s = 0, mainAxis: c = !0, crossAxis: l = !0 } = T1(e, t), u = {
				x: n,
				y: r
			}, d = r0(i), f = t0(d), p = u[f], m = u[d], h = T1(s, t), g = typeof h == "number" ? {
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
				let e = f === "y" ? "width" : "height", t = sb.has(E1(i)), n = a.reference[d] - a.floating[e] + (t && o.offset?.[d] || 0) + (t ? 0 : g.crossAxis), r = a.reference[d] + a.reference[e] + (t ? 0 : o.offset?.[d] || 0) - (t ? g.crossAxis : 0);
				m < n ? m = n : m > r && (m = r);
			}
			return {
				[f]: p,
				[d]: m
			};
		}
	};
}, fb = function(e) {
	return e === void 0 && (e = {}), {
		name: "size",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = T1(e, t), c = await i.detectOverflow(t, s), l = E1(n), u = e0(n), d = r0(n) === "y", { width: f, height: p } = r.floating, m, h;
			l === "top" || l === "bottom" ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
			let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = v1(p - c[m], g), y = v1(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
			b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * y1(c.left, c.right) : S = p - 2 * y1(c.top, c.bottom)), await o({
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
function pb(e) {
	let t = cc(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = Ss(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = b1(n) !== a || b1(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function mb(e) {
	return xs(e) ? e : e.contextElement;
}
function hb(e) {
	let t = mb(e);
	if (!Ss(t)) return S1(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = pb(t), o = (a ? b1(n.width) : n.width) / r, s = (a ? b1(n.height) : n.height) / i;
	return o && Number.isFinite(o) || (o = 1), s && Number.isFinite(s) || (s = 1), {
		x: o,
		y: s
	};
}
var gb = S1(0);
function _b(e) {
	let t = vs(e);
	return !oc() || !t.visualViewport ? gb : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function vb(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = mb(e), o = S1(1);
	t && (r ? xs(r) && (o = hb(r)) : o = hb(e));
	let s = function(e, t, n) {
		return t === void 0 && (t = !1), !!n && t && n === vs(e);
	}(a, n, r) ? _b(a) : S1(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = vs(a), t = xs(r) ? vs(r) : r, n = e, i = pc(n);
		for (; i && t !== n;) {
			let e = hb(i), t = i.getBoundingClientRect(), r = cc(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = vs(i), i = pc(n);
		}
	}
	return p0({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function yb(e, t) {
	let n = lc(e).scrollLeft;
	return t ? t.left + n : vb(ys(e)).left + n;
}
function bb(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - yb(e, n),
		y: n.top + t.scrollTop
	};
}
function xb(e) {
	let t = lc(e), n = e.ownerDocument.body, r = y1(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = y1(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + yb(e), o = -t.scrollTop;
	return cc(n).direction === "rtl" && (a += y1(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
var Sb = 25;
function Cb(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = vs(e), a = ys(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !oc() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	if (yb(a) <= 0) {
		let e = a.ownerDocument, t = e.body, n = getComputedStyle(t), r = e.compatMode === "CSS1Compat" && parseFloat(n.marginLeft) + parseFloat(n.marginRight) || 0, i = Math.abs(a.clientWidth - t.clientWidth - r), o = getComputedStyle(a).scrollbarGutter === "stable both-edges" ? i / 2 : i;
		o <= Sb && (s -= o);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function wb(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = Cb(e, n, t);
	else if (t === "document") r = xb(ys(e));
	else if (xs(t)) r = function(e, t) {
		let n = vb(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = hb(e);
		return {
			width: e.clientWidth * a.x,
			height: e.clientHeight * a.y,
			x: i * a.x,
			y: r * a.y
		};
	}(t, n);
	else {
		let n = _b(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return p0(r);
}
function Tb(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = fc(e, [], !1).filter((e) => xs(e) && _s(e) !== "body"), i = null, a = cc(e).position === "fixed", o = a ? uc(e) : e;
	for (; xs(o) && !sc(o);) {
		let e = cc(o), t = ic(o), n = i ? i.position : a ? "fixed" : "";
		!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, o = uc(o);
	}
	return t.set(e, r), r;
}
function Eb(e, t, n) {
	let r = Ss(t), i = ys(t), a = n === "fixed", o = vb(e, !0, a, t), s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = S1(0);
	if ((r || !a) && ((_s(t) !== "body" || ws(i)) && (s = lc(t)), r)) {
		let e = vb(t, !0, a, t);
		c.x = e.x + t.clientLeft, c.y = e.y + t.clientTop;
	}
	!r && i && (c.x = yb(i));
	let l = i && !r && !a ? bb(i, s) : S1(0);
	return {
		x: o.left + s.scrollLeft - c.x - l.x,
		y: o.top + s.scrollTop - c.y - l.y,
		width: o.width,
		height: o.height
	};
}
function e8(e) {
	return cc(e).position === "static";
}
function t8(e, t) {
	if (!Ss(e) || cc(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return ys(e) === n && (n = n.ownerDocument.body), n;
}
function n8(e, t) {
	let n = vs(e);
	if (Es(e)) return n;
	if (!Ss(e)) {
		let t = uc(e);
		for (; t && !sc(t);) {
			if (xs(t) && !e8(t)) return t;
			t = uc(t);
		}
		return n;
	}
	let r = t8(e, t);
	for (; r && Ts(r) && e8(r);) r = t8(r, t);
	return r && sc(r) && e8(r) && !ic(r) ? n : r || ac(e) || n;
}
var r8 = {
	convertOffsetParentRelativeRectToViewportRelativeRect: function(e) {
		let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = ys(r), s = t ? Es(t.floating) : !1;
		if (r === o || s && a) return n;
		let c = {
			scrollLeft: 0,
			scrollTop: 0
		}, l = S1(1), u = S1(0), d = Ss(r);
		if ((d || !a) && ((_s(r) !== "body" || ws(o)) && (c = lc(r)), d)) {
			let e = vb(r);
			l = hb(r), u.x = e.x + r.clientLeft, u.y = e.y + r.clientTop;
		}
		let f = o && !d && !a ? bb(o, c) : S1(0);
		return {
			width: n.width * l.x,
			height: n.height * l.y,
			x: n.x * l.x - c.scrollLeft * l.x + u.x + f.x,
			y: n.y * l.y - c.scrollTop * l.y + u.y + f.y
		};
	},
	getDocumentElement: ys,
	getClippingRect: function(e) {
		let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? Es(t) ? [] : Tb(t, this._c) : [].concat(n), r], o = wb(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
		for (let e = 1; e < a.length; e++) {
			let n = wb(t, a[e], i);
			s = y1(n.top, s), c = v1(n.right, c), l = v1(n.bottom, l), u = y1(n.left, u);
		}
		return {
			width: c - u,
			height: l - s,
			x: u,
			y: s
		};
	},
	getOffsetParent: n8,
	getElementRects: async function(e) {
		let t = this.getOffsetParent || n8, n = await (0, this.getDimensions)(e.floating);
		return {
			reference: Eb(e.reference, await t(e.floating), e.strategy),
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
		let { width: t, height: n } = pb(e);
		return {
			width: t,
			height: n
		};
	},
	getScale: hb,
	isElement: xs,
	isRTL: function(e) {
		return cc(e).direction === "rtl";
	}
};
function i8(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function a8(e, t, n) {
	let r = null, i, a = ys(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = x1(d), h = x1(a.clientWidth - (u + f)), g = x1(a.clientHeight - (d + p)), _ = x1(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: y1(0, v1(1, c)) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!i8(l, e.getBoundingClientRect())) return s();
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
	let c = vs(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function o8(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = mb(e), u = i || a ? [...l ? fc(l) : [], ...t ? fc(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? a8(l, n, a) : null, f = -1, p = null;
	o && (p = new ResizeObserver((e) => {
		let [r] = e;
		r && r.target === l && p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		})), n();
	}), l && !c && p.observe(l), t && p.observe(t));
	let m, h = c ? vb(e) : null;
	c && g();
	function g() {
		let t = vb(e);
		h && !i8(h, t) && n(), h = t, m = requestAnimationFrame(g);
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && cancelAnimationFrame(m);
	};
}
var s8 = lb, c8 = ub, l8 = ob, u8 = fb, d8 = db, f8 = (e, t, n) => {
	let r = new Map(), i = n ?? {}, a = {
		...r8,
		...i.platform,
		_c: r
	};
	return ab(e, t, {
		...i,
		platform: a
	});
}, p8 = typeof document < "u" ? v.useLayoutEffect : function() {};
function m8(e, t) {
	if (e === t) return !0;
	if (typeof e != typeof t) return !1;
	if (typeof e == "function" && e.toString() === t.toString()) return !0;
	let n, r, i;
	if (e && t && typeof e == "object") {
		if (Array.isArray(e)) {
			if ((n = e.length) !== t.length) return !1;
			for (r = n; r-- !== 0;) if (!m8(e[r], t[r])) return !1;
			return !0;
		}
		if (i = Object.keys(e), (n = i.length) !== Object.keys(t).length) return !1;
		for (r = n; r-- !== 0;) if (!{}.hasOwnProperty.call(t, i[r])) return !1;
		for (r = n; r-- !== 0;) {
			let n = i[r];
			if (!(n === "_owner" && e.$$typeof) && !m8(e[n], t[n])) return !1;
		}
		return !0;
	}
	return e !== e && t !== t;
}
function h8(e) {
	return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function g8(e, t) {
	let n = h8(e);
	return Math.round(t * n) / n;
}
function _8(e) {
	let t = v.useRef(e);
	return p8(() => {
		t.current = e;
	}), t;
}
function v8(e) {
	e === void 0 && (e = {});
	let { placement: t = "bottom", strategy: n = "absolute", middleware: r = [], platform: i, elements: { reference: a, floating: o } = {}, transform: s = !0, whileElementsMounted: c, open: l } = e, [u, d] = v.useState({
		x: 0,
		y: 0,
		strategy: n,
		placement: t,
		middlewareData: {},
		isPositioned: !1
	}), [f, p] = v.useState(r);
	m8(f, r) || p(r);
	let [m, h] = v.useState(null), [g, _] = v.useState(null), y = v.useCallback((e) => {
		e !== C.current && (C.current = e, h(e));
	}, []), b = v.useCallback((e) => {
		e !== w.current && (w.current = e, _(e));
	}, []), x = a || m, S = o || g, C = v.useRef(null), w = v.useRef(null), T = v.useRef(u), E = c != null, D = _8(c), O = _8(i), k = _8(l), A = v.useCallback(() => {
		if (!C.current || !w.current) return;
		let e = {
			placement: t,
			strategy: n,
			middleware: f
		};
		O.current && (e.platform = O.current), f8(C.current, w.current, e).then((e) => {
			let t = {
				...e,
				isPositioned: k.current !== !1
			};
			j.current && !m8(T.current, t) && (T.current = t, bv.flushSync(() => {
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
	p8(() => {
		l === !1 && T.current.isPositioned && (T.current.isPositioned = !1, d((e) => ({
			...e,
			isPositioned: !1
		})));
	}, [l]);
	let j = v.useRef(!1);
	p8(() => (j.current = !0, () => {
		j.current = !1;
	}), []), p8(() => {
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
		let t = g8(N.floating, u.x), r = g8(N.floating, u.y);
		return s ? {
			...e,
			transform: "translate(" + t + "px, " + r + "px)",
			...h8(N.floating) >= 1.5 && { willChange: "transform" }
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
var y8 = (e, t) => {
	let n = s8(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, b8 = (e, t) => {
	let n = c8(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, x8 = (e, t) => ({
	fn: d8(e).fn,
	options: [e, t]
}), S8 = (e, t) => {
	let n = l8(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, C8 = (e, t) => {
	let n = u8(e);
	return {
		name: n.name,
		fn: n.fn,
		options: [e, t]
	};
}, w8 = v.createContext(void 0);
function T8() {
	let e = v.useContext(w8);
	if (e === void 0) throw Error(ll(26));
	return e;
}
var E8 = new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End"
]), ex = "--nested-dialogs", tx = "data-nested-dialog-open", nx = {
	...r1,
	...x_,
	nestedDialogOpen(e) {
		return e ? { [tx]: "" } : null;
	}
}, rx = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, finalFocus: a, initialFocus: o, ...s } = e, c = _y(), l = c.useState("descriptionElementId"), u = c.useState("disablePointerDismissal"), d = c.useState("floatingRootContext"), f = c.useState("popupProps"), p = c.useState("modal"), m = c.useState("mounted"), h = c.useState("nested"), g = c.useState("nestedOpenDialogCount"), _ = c.useState("open"), v = c.useState("openMethod"), y = c.useState("titleElementId"), b = c.useState("transitionStatus"), x = c.useState("role"), C = d.useState("floatingId");
	T8(), wv({
		open: _,
		ref: c.context.popupRef,
		onComplete() {
			_ && c.context.onOpenChangeComplete?.(!0);
		}
	});
	let w = o === void 0 ? t3(c.context.popupRef) : o, T = g > 0, E = c.useStateSetter("popupElement"), D = El("div", e, {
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
				role: x,
				...e3,
				hidden: !m,
				onKeyDown(e) {
					E8.has(e.key) && e.stopPropagation();
				},
				style: { [ex]: g }
			},
			s
		],
		ref: [
			t,
			c.context.popupRef,
			E
		],
		stateAttributesMapping: nx
	});
	return S.jsx(v4, {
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
function ix(e) {
	return xl(19) ? e : e ? "true" : void 0;
}
// node_modules/@base-ui/react/utils/InternalBackdrop.mjs
var ax = v.forwardRef(function(e, t) {
	let { cutout: n, ...r } = e, i;
	if (n) {
		let e = n.getBoundingClientRect();
		i = `polygon(0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,${e.left}px ${e.top}px,${e.left}px ${e.bottom}px,${e.right}px ${e.bottom}px,${e.right}px ${e.top}px,${e.left}px ${e.top}px)`;
	}
	return S.jsx("div", {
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
}), ox = v.forwardRef(function(e, t) {
	let { keepMounted: n = !1, ...r } = e, i = _y(), a = i.useState("mounted"), o = i.useState("modal"), s = i.useState("open");
	return a || n ? S.jsx(w8.Provider, {
		value: n,
		children: S.jsxs(t4, {
			ref: t,
			...r,
			children: [a && o === !0 && S.jsx(ax, {
				ref: i.context.internalBackdropRef,
				inert: ix(!s)
			}), e.children]
		})
	}) : null;
}), sx = {}, cx = {}, lx = "";
function ux(e, t) {
	return ws(e) ? e : t;
}
function dx(e, t, n) {
	return /hidden|clip/.test(e.getComputedStyle(ux(t, n)).overflowY);
}
function fx(e) {
	if (typeof document > "u") return !1;
	let t = pl(e);
	return vs(t).innerWidth - t.documentElement.clientWidth > 0;
}
function px(e) {
	if (!(typeof CSS < "u" && CSS.supports && CSS.supports("scrollbar-gutter", "stable")) || typeof document > "u") return !1;
	let t = pl(e), n = t.documentElement, r = ux(n, t.body), i = r.style.overflowY, a = n.style.scrollbarGutter;
	n.style.scrollbarGutter = "stable", r.style.overflowY = "scroll";
	let o = r.offsetWidth;
	r.style.overflowY = "hidden";
	let s = r.offsetWidth;
	return r.style.overflowY = i, n.style.scrollbarGutter = a, o === s;
}
function mx(e) {
	let t = pl(e), n = ux(t.documentElement, t.body), r = {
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
function hx(e) {
	let t = pl(e), n = t.documentElement, r = t.body, i = vs(n), a = 0, o = 0, s = !1, c = gv.create();
	if (d_ && (i.visualViewport?.scale ?? 1) !== 1) return () => {};
	function l() {
		let t = i.getComputedStyle(n), c = i.getComputedStyle(r), l = (t.scrollbarGutter || "").includes("both-edges") ? "stable both-edges" : "stable";
		a = n.scrollTop, o = n.scrollLeft, sx = {
			scrollbarGutter: n.style.scrollbarGutter,
			overflowY: n.style.overflowY,
			overflowX: n.style.overflowX
		}, lx = n.style.scrollBehavior, cx = {
			position: r.style.position,
			height: r.style.height,
			width: r.style.width,
			boxSizing: r.style.boxSizing,
			overflowY: r.style.overflowY,
			overflowX: r.style.overflowX,
			scrollBehavior: r.style.scrollBehavior
		};
		let u = n.scrollHeight > n.clientHeight, d = n.scrollWidth > n.clientWidth, f = t.overflowY === "scroll" || c.overflowY === "scroll", p = t.overflowX === "scroll" || c.overflowX === "scroll", m = Math.max(0, i.innerWidth - r.clientWidth), h = Math.max(0, i.innerHeight - r.clientHeight), g = parseFloat(c.marginTop) + parseFloat(c.marginBottom), _ = parseFloat(c.marginLeft) + parseFloat(c.marginRight), v = ux(n, r);
		(s = px(e)) ? (n.style.scrollbarGutter = l, v.style.overflowY = "hidden", v.style.overflowX = "hidden") : (Object.assign(n.style, {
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
		Object.assign(n.style, sx), Object.assign(r.style, cx), s || (n.scrollTop = a, n.scrollLeft = o, n.removeAttribute("data-base-ui-scroll-locked"), n.style.scrollBehavior = lx);
	}
	l();
	let d = $(i, "resize", function() {
		u(), c.request(l);
	});
	return () => {
		c.cancel(), u(), typeof i.removeEventListener == "function" && d();
	};
}
var gx = new class {
	lockCount = 0;
	restore = null;
	timeoutLock = fv.create();
	timeoutUnlock = fv.create();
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
		let t = pl(e), n = t.documentElement, r = t.body, i = vs(n);
		if (dx(i, n, r)) {
			let t = new i.MutationObserver(() => {
				dx(i, n, r) || (t.disconnect(), this.restore = null, this.lock(e));
			}), a = { attributes: !0 };
			t.observe(n, a), t.observe(r, a), this.restore = () => t.disconnect();
			return;
		}
		let a = o_ || !fx(e);
		this.restore = a ? mx(e) : hx(e);
	}
}();
function _x(e = !0, t = null) {
	W(() => {
		if (e) return gx.acquire(t);
	}, [e, t]);
}
// node_modules/@base-ui/react/dialog/root/useDialogRoot.mjs
function vx({ store: e, parentContext: t, isDrawer: n }) {
	let r = e.useState("open"), i = e.useState("mounted"), a = e.useState("disablePointerDismissal"), o = e.useState("modal"), s = e.useState("popupElement"), c = e.useState("floatingRootContext"), [l, u] = v.useState(0), [d, f] = v.useState(0), p = l === 0, m = w4(c, {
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
			let n = g_(t);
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
	return _x(r && o === !0, s), e.useContextCallback("onNestedDialogOpen", (t, n) => {
		(e.select("open") || e.select("mounted")) && (u(t), f(n));
	}), W(() => {
		!r && !i && (u(0), f(0));
	}, [r, i]), W(() => (t?.onNestedDialogOpen && r && t.onNestedDialogOpen(l + 1, d + +!!n), () => {
		t?.onNestedDialogOpen && r && t.onNestedDialogOpen(0, 0);
	}), [
		n,
		r,
		l,
		d,
		t
	]), f3(e, {
		activeTriggerProps: m.reference,
		inactiveTriggerProps: m.trigger,
		popupProps: m.floating,
		nestedOpenDialogCount: l,
		nestedOpenDrawerCount: d
	}), null;
}
// node_modules/@base-ui/react/dialog/store/DialogStore.mjs
var yx = {
	...u6,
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
}, bx = class extends n6 {
	constructor(e, t, n) {
		let r = new m3(), i = xx(e, r, t, n);
		super(i, Sx(r), yx);
	}
	setOpen = (e, t) => {
		t.preventUnmountOnClose = () => {
			this.set("preventUnmountingOnClose", !0);
		}, !e && t.trigger == null && this.state.activeTriggerId != null && (t.trigger = this.state.activeTriggerElement ?? void 0), this.context.onOpenChange?.(e, t), t.isCanceled || (this.state.floatingRootContext.dispatchOpenChange(e, t), this.update(o3(this.state, e, t.trigger)));
	};
};
function xx(e, t, n, r = !1) {
	return {
		...a6(t, n, r),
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
function Sx(e) {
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
function Cx(e, t) {
	let { children: n, open: r, defaultOpen: i = !1, onOpenChange: a, onOpenChangeComplete: o, disablePointerDismissal: s = !1, modal: c = !0, actionsRef: l, handle: u, triggerId: d, defaultTriggerId: f = null } = t, p = e === "drawer", m = e === "alert-dialog", h = m ? !0 : c, g = m || s, _ = m ? "alertdialog" : "dialog", y = _y(!0), b = {
		modal: h,
		disablePointerDismissal: g,
		nested: y != null,
		role: _
	}, x = n3((e, t) => new bx({
		open: i,
		openProp: r,
		activeTriggerId: f,
		triggerIdProp: d,
		...b
	}, e, t), !0);
	x.useControlledProp("openProp", r), x.useControlledProp("triggerIdProp", d), x.useSyncedValues(b), x.useContextCallback("onOpenChange", a), x.useContextCallback("onOpenChangeComplete", o);
	let C = x.useState("open"), w = x.useState("mounted"), T = x.useState("payload");
	p3(x, C), u3(x);
	let { forceUnmount: E } = d3(C, x);
	v.useImperativeHandle(l, () => ({
		unmount: E,
		close: () => x.setOpen(!1, ny(fy))
	}), [E, x]);
	let D = C || w || u != null;
	return S.jsxs(gy.Provider, {
		value: x,
		children: [
			u && S.jsx(r3, {
				handle: u,
				store: x
			}),
			D && S.jsx(vx, {
				store: x,
				parentContext: y?.context,
				isDrawer: p
			}),
			typeof n == "function" ? n({ payload: T }) : n
		]
	});
}
// node_modules/@base-ui/react/dialog/root/DialogRoot.mjs
var wx = x3(function(e) {
	return Cx("dialog", e);
}), Tx = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, id: a, ...o } = e, s = _y(), c = Sg(a);
	return s.useSyncedValueWithCleanup("titleElementId", c), El("h2", e, {
		ref: t,
		props: [{ id: c }, o]
	});
});
// node_modules/@base-ui/utils/useEnhancedClickHandler.mjs
function Ex(e) {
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
// src/components/ui/sheet.tsx
function e5({ ...e }) {
	return S.jsx(wx, {
		"data-slot": "sheet",
		...e
	});
}
function t5({ ...e }) {
	return S.jsx(ox, {
		"data-slot": "sheet-portal",
		...e
	});
}
function n5({ className: e, ...t }) {
	return S.jsx(vy, {
		"data-slot": "sheet-overlay",
		className: H("bg-black/10 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 z-50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0", e),
		...t
	});
}
function r5({ className: e, children: t, side: n = "right", showCloseButton: r = !0, ...i }) {
	return S.jsxs(t5, { children: [S.jsx(n5, {}), S.jsxs(rx, {
		"data-slot": "sheet-content",
		"data-side": n,
		className: H("bg-popover text-popover-foreground fixed z-50 flex flex-col gap-4 bg-clip-padding text-sm shadow-lg transition duration-200 ease-in-out data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem]", e),
		...i,
		children: [t, r && S.jsxs(yy, {
			"data-slot": "sheet-close",
			render: S.jsx(lu, {
				variant: "ghost",
				className: "absolute top-3 right-3",
				size: "icon-sm"
			}),
			children: [S.jsx(ii, {}), S.jsx("span", {
				className: "sr-only",
				children: "Close"
			})]
		})]
	})] });
}
function i5({ className: e, ...t }) {
	return S.jsx("div", {
		"data-slot": "sheet-header",
		className: H("gap-0.5 p-4 flex flex-col", e),
		...t
	});
}
function a5({ className: e, ...t }) {
	return S.jsx(Tx, {
		"data-slot": "sheet-title",
		className: H("text-foreground text-base font-medium ", e),
		...t
	});
}
function o5({ className: e, ...t }) {
	return S.jsx(by, {
		"data-slot": "sheet-description",
		className: H("text-muted-foreground text-sm", e),
		...t
	});
}
// node_modules/@base-ui/react/tooltip/root/TooltipRootContext.mjs
var s5 = v.createContext(void 0);
function c5(e) {
	let t = v.useContext(s5);
	if (t === void 0 && !e) throw Error(ll(72));
	return t;
}
// node_modules/@base-ui/react/tooltip/store/TooltipStore.mjs
var l5 = {
	...u6,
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
}, u5 = class extends n6 {
	constructor(e, t, n) {
		let r = new m3();
		super(d5(e, r, t, n), f5(r), l5);
	}
	setOpen = (e, t) => {
		c3(this, e, t, { extraState: { openChangeReason: t.reason } });
	};
	cancelPendingOpen(e) {
		this.state.floatingRootContext.dispatchOpenChange(!1, ny(iy, e));
	}
};
function d5(e, t, n, r = !1) {
	return {
		...a6(t, n, r),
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
function f5(e) {
	return {
		popupRef: v.createRef(),
		onOpenChange: void 0,
		onOpenChangeComplete: void 0,
		triggerElements: e
	};
}
// node_modules/@base-ui/react/tooltip/root/TooltipRoot.mjs
var p5 = x3(function(e) {
	let { disabled: t = !1, defaultOpen: n = !1, open: r, disableHoverablePopup: i = !1, trackCursorAxis: a = "none", actionsRef: o, onOpenChange: s, onOpenChangeComplete: c, handle: l, triggerId: u, defaultTriggerId: d = null, children: f } = e, p = n3((e, t) => new u5({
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
	}), u3(p, { closeOnActiveTriggerUnmount: !0 });
	let { forceUnmount: b, transitionStatus: x } = d3(h, p), C = p.useState("isInstantPhase"), w = p.useState("instantType"), T = p.useState("lastOpenChangeReason"), E = v.useRef(null);
	W(() => {
		m && t && p.setOpen(!1, ny(dy));
	}, [
		m,
		t,
		p
	]), W(() => {
		x === "ending" && T === "none" || x !== "ending" && C ? (w !== "delay" && (E.current = w), p.set("instantType", "delay")) : E.current !== null && (p.set("instantType", E.current), E.current = null);
	}, [
		x,
		C,
		T,
		w,
		p
	]), W(() => {
		h && (g ?? p.set("payload", void 0));
	}, [
		p,
		g,
		h
	]), v.useImperativeHandle(o, () => ({
		unmount: b,
		close: () => p.setOpen(!1, ny(fy))
	}), [b, p]);
	let D = h || _ || !t && a !== "none";
	return S.jsxs(s5.Provider, {
		value: p,
		children: [
			l && S.jsx(r3, {
				handle: l,
				store: p
			}),
			D && S.jsx(m5, {
				store: p,
				disabled: t,
				trackCursorAxis: a
			}),
			typeof f == "function" ? f({ payload: y }) : f
		]
	});
});
function m5({ store: e, disabled: t, trackCursorAxis: n }) {
	let r = e.useState("floatingRootContext"), i = w4(r, {
		enabled: !t,
		referencePress: () => e.select("closeOnClick")
	}), a = S4(r, {
		enabled: !t && n !== "none",
		axis: n === "none" ? void 0 : n
	}), o = v.useMemo(() => Cc(a.reference, i.reference), [a.reference, i.reference]);
	return f3(e, {
		activeTriggerProps: o,
		inactiveTriggerProps: o,
		popupProps: i.floating ?? G
	}), null;
}
// node_modules/@base-ui/react/tooltip/provider/TooltipProviderContext.mjs
var h5 = v.createContext(void 0), g5 = "data-base-ui-tooltip-trigger";
function _5(e) {
	let t = g_(e);
	return xs(t) ? t : null;
}
var v5 = S3(function(e, t) {
	let { render: n, className: r, style: i, handle: a, payload: o, disabled: s, delay: c, closeOnClick: l = !0, closeDelay: u, id: d, ...f } = e, p = c5(!0), m = d6(a) ?? p;
	if (!m) throw Error(ll(82));
	let h = Sg(d), g = m.useState("isTriggerActive", h), _ = m.useState("isOpenedByTrigger", h), y = m.useState("floatingRootContext"), b = v.useRef(null), x = u ?? 0, { registerTrigger: S, isMountedByThisTrigger: C } = l3(h, b, m, {
		payload: o,
		closeOnClick: l,
		closeDelay: x
	}), w = v.useContext(h5), { activeIdRef: T, delayRef: E, isInstantPhase: D, hasProvider: O } = Ty(y, { open: _ }), k = v6(y);
	m.useSyncedValue("isInstantPhase", D);
	let A = m.useState("disabled"), j = s ?? A, M = e2(j), N = m.useState("trackCursorAxis"), P = m.useState("disableHoverablePopup"), ee = v.useRef(!1), F = pv(), te = v.useRef(void 0);
	function ne() {
		return O && T.current != null ? 0 : c ?? w ?? 600;
	}
	function re(e) {
		let t = b.current;
		if (!t || !e) return !1;
		let n = h_(e, `[${g5}]`);
		return n !== null && n !== t && Q(t, n);
	}
	let ie = x6(y, {
		enabled: !j,
		mouseOnly: !0,
		move: !1,
		handleClose: !P && N !== "both" ? tb() : null,
		restMs: ne,
		delay() {
			return u == null && O ? { close: xy(E.current, "close") } : { close: x };
		},
		triggerElementRef: b,
		isActiveTrigger: g,
		isClosing: () => m.select("transitionStatus") === "ending",
		shouldOpen() {
			return !ee.current;
		}
	}), ae = p6(y, { enabled: !j }).reference, oe = (e) => {
		let t = ee.current, n = _5(e), r = function(e) {
			let t = re(e);
			return ee.current = t, t && (k.openChangeTimeout.clear(), k.restTimeout.clear(), k.restTimeoutPending = !1, F.clear()), t;
		}(n), i = b.current, a = i && n && Q(i, n);
		if (r && m.select("open") && m.select("lastOpenChangeReason") === "trigger-hover") m.setOpen(!1, ny(ay, e));
		else if (t && !r && a && !M.current && !m.select("open") && i && g1(te.current)) {
			let t = () => {
				ee.current || M.current || m.select("open") || m.setOpen(!0, ny(ay, e, i));
			}, n = ne();
			n === 0 ? (F.clear(), t()) : F.start(n, t);
		}
	}, se = m.useState("appliedTriggerProps", C || N !== "none");
	return El("button", e, {
		state: { open: _ },
		ref: [
			t,
			S,
			b
		],
		props: [
			ie,
			ae,
			se,
			{
				onMouseOver(e) {
					oe(e.nativeEvent);
				},
				onFocus(e) {
					re(_5(e.nativeEvent)) && e.preventBaseUIHandler();
				},
				onMouseLeave() {
					ee.current = !1, F.clear(), te.current = void 0;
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
				[a1]: j ? "" : void 0,
				[g5]: j ? void 0 : ""
			},
			f
		],
		stateAttributesMapping: t1
	});
}), y5 = v.createContext(void 0);
function b5() {
	let e = v.useContext(y5);
	if (e === void 0) throw Error(ll(70));
	return e;
}
// node_modules/@base-ui/react/utils/FloatingPortalLite.mjs
var x5 = v.forwardRef(function(e, t) {
	let { children: n, container: r, className: i, render: a, style: o, ...s } = e, { node: c, subtree: l } = e4({
		container: r,
		ref: t,
		componentProps: e,
		elementProps: s
	});
	return !l && !c ? null : S.jsxs(v.Fragment, { children: [l, c && bv.createPortal(n, c)] });
}), S5 = v.forwardRef(function(e, t) {
	let { keepMounted: n = !1, ...r } = e;
	return c5().useState("mounted") || n ? S.jsx(y5.Provider, {
		value: n,
		children: S.jsx(x5, {
			ref: t,
			...r
		})
	}) : null;
}), C5 = v.createContext(void 0);
function w5() {
	let e = v.useContext(C5);
	if (e === void 0) throw Error(ll(71));
	return e;
}
// node_modules/@base-ui/react/floating-ui-react/hooks/useFloating.mjs
function T5(e) {
	let { nodeId: t, externalTree: n, rootContext: r } = e, i = r.useState("referenceElement"), a = r.useState("floatingElement"), o = r.useState("domReferenceElement"), s = r.useState("open"), c = r.useState("floatingId"), [l, u] = v.useState(null), d = v.useRef(null), f = s4(n), p = v.useMemo(() => ({
		reference: i,
		floating: a,
		domReference: o
	}), [
		i,
		a,
		o
	]), m = v8({
		...e,
		elements: {
			...p,
			...l && { reference: l }
		}
	}), h = v.useCallback((e) => {
		let t = xs(e) ? {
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
	return W(() => {
		o && (d.current = o);
	}, [o]), W(() => {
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
var E5 = v.createContext(void 0), e7 = (e) => ({
	name: "arrow",
	options: e,
	async fn(t) {
		let { x: n, y: r, placement: i, rects: a, platform: o, elements: s, middlewareData: c } = t, { element: l, padding: u = 0 } = T1(e, t) || {};
		if (l == null) return {};
		let d = f0(u), f = {
			x: n,
			y: r
		}, p = i0(i), m = n0(p), h = await o.getDimensions(l), g = p === "y", _ = g ? "top" : "left", v = g ? "bottom" : "right", y = g ? "clientHeight" : "clientWidth", b = a.reference[m] + a.reference[p] - f[p] - a.floating[m], x = f[p] - a.reference[p], S = s.floating[y] || a.floating[m], C = b / 2 - x / 2, w = S / 2 - h[m] / 2 - 1, T = Math.min(d[_], w), E = Math.min(d[v], w), D = T, O = S - h[m] - E, k = S / 2 - h[m] / 2 + C, A = w1(D, k, O), j = !c.arrow && e0(i) != null && k !== A && a.reference[m] / 2 - (k < D ? T : E) - h[m] / 2 < 0, M = j ? k < D ? k - D : k - O : 0;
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
}), t7 = (e, t) => {
	let { name: n, fn: r } = e7(e);
	return {
		name: n,
		fn: r,
		options: [e, t]
	};
}, n7 = {
	name: "hide",
	async fn(e) {
		let { width: t, height: n, x: r, y: i } = e.rects.reference, a = t === 0 && n === 0 && r === 0 && i === 0, o = await e.platform.detectOverflow(e, { elementContext: "reference" });
		return { data: { referenceHidden: o.top - n >= 0 || o.right - t >= 0 || o.bottom - n >= 0 || o.left - t >= 0 || a } };
	}
}, r7 = {
	sideX: "left",
	sideY: "top"
}, i7 = "--anchor-width", a7 = "--anchor-height", o7 = "--transform-origin", s7 = "--available-width", c7 = "--available-height";
function l7(e, t, n) {
	let r = e === "inline-start" || e === "inline-end";
	return {
		top: "top",
		right: r ? n ? "inline-start" : "inline-end" : "right",
		bottom: "bottom",
		left: r ? n ? "inline-end" : "inline-start" : "left"
	}[t];
}
function u7(e, t, n) {
	let { rects: r, placement: i } = e;
	return {
		side: l7(t, E1(i), n),
		align: e0(i) || "center",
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
function d7(e) {
	return f7(e, T5);
}
function f7(e, t) {
	let { anchor: n, positionMethod: r = "absolute", side: i = "bottom", sideOffset: a = 0, align: o = "center", alignOffset: s = 0, collisionBoundary: c, collisionPadding: l = 5, sticky: u = !1, arrowPadding: d = 5, disableAnchorTracking: f = !1, inline: p, keepMounted: m = !1, floatingRootContext: h, mounted: g, collisionAvoidance: _, shift: y, nodeId: b, adaptiveOrigin: x, lazyFlip: S = !1, externalTree: C } = e, w = _.side || "flip", T = _.align || "flip", E = _.fallbackAxisSide || "end", D = y?.crossAxis ?? !1, O = y?.rootBoundary, k = typeof n == "function" ? n : void 0, A = U(k), j = k ? A : n, M = e2(n), N = e2(g), P = (v.useContext(E5)?.direction ?? "ltr") === "rtl", [ee, F] = v.useState(null);
	!g && ee !== null && F(null);
	let te = S === "placement", ne = ee ? E1(ee) : null, re = ee && te ? e0(ee) || "center" : null, ie = ne || {
		top: "top",
		right: "right",
		bottom: "bottom",
		left: "left",
		"inline-end": P ? "left" : "right",
		"inline-start": P ? "right" : "left"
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
	}, fe = v.useRef(null), L = e2(a), pe = e2(s), me = typeof a == "function" ? 0 : a, he = typeof s == "function" ? 0 : s, ge = [];
	p && ge.push(p), ge.push(y8((e) => {
		let t = u7(e, i, P), n = typeof L.current == "function" ? L.current(t) : L.current, r = typeof pe.current == "function" ? pe.current(t) : pe.current;
		return {
			mainAxis: n,
			crossAxis: r,
			alignmentAxis: r
		};
	}, [
		me,
		he,
		P,
		i
	]));
	let _e = T === "none" && w !== "shift", R = !_e && (u || D || w === "shift"), ve = w === "none" ? null : S8({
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
	}), ye = _e ? null : b8({
		...de,
		rootBoundary: O,
		mainAxis: T !== "none",
		crossAxis: R,
		limiter: u || D ? void 0 : x8((e) => {
			if (!fe.current) return {};
			let { width: t, height: n } = fe.current.getBoundingClientRect(), r = r0(E1(e.placement)), i = r === "y" ? t : n, a = r === "y" ? se.left + se.right : se.top + se.bottom;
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
	w === "shift" || T === "shift" || ae === "center" ? ge.push(ye, ve) : ge.push(ve, ye), ge.push(C8({
		...de,
		apply({ elements: { floating: e }, availableWidth: t, availableHeight: n, rects: r }) {
			if (!N.current) return;
			let i = e.style;
			i.setProperty(s7, `${t}px`), i.setProperty(c7, `${n}px`);
			let a = vs(e).devicePixelRatio || 1, { x: o, y: s, width: c, height: l } = r.reference, u = (Math.round((o + c) * a) - Math.round(o * a)) / a, d = (Math.round((s + l) * a) - Math.round(s * a)) / a;
			i.setProperty(i7, `${u}px`), i.setProperty(a7, `${d}px`);
		}
	}), t7((e) => ({
		element: fe.current || pl(e.elements.floating).createElement("div"),
		padding: fe.current ? d : 0
	}), [d]), {
		name: "transformOrigin",
		fn(e) {
			let { elements: { floating: t }, middlewareData: n, placement: r, platform: o, rects: s, y: c } = e, l = E1(r), u = e0(r), d = r0(l) === "y", f = fe.current, p = typeof a == "function" ? a(u7(e, i, P)) : a, m;
			m = !f && u && Math.abs(d ? n.shift?.x || 0 : n.shift?.y || 0) <= 1 ? u === "start" === (d && o.isRTL?.(t) === !0) ? "100%" : "0%" : `${(d ? n.arrow?.x || 0 : n.arrow?.y || 0) + (d ? f?.clientWidth || 0 : f?.clientHeight || 0) / 2}px`;
			let h = l === "top" || l === "left" ? `calc(100% + ${p}px)` : `${-p}px`;
			return R && d && Math.abs(n.shift?.y || 0) > p && (h = `${s.reference.y + s.reference.height / 2 - c}px`), t.style.setProperty(o7, d ? `${m} ${h}` : `${h} ${m}`), {};
		}
	}, n7, x), W(() => {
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
	}), [f]), { refs: xe, elements: Se, x: Ce, y: we, middlewareData: Te, update: Ee, placement: et, context: tt, isPositioned: nt, floatingStyles: rt } = t({
		rootContext: h,
		open: m ? g : void 0,
		placement: oe,
		middleware: ge,
		strategy: r,
		whileElementsMounted: m ? void 0 : (...e) => o8(...e, be),
		nodeId: b,
		externalTree: C
	}), { sideX: it, sideY: at } = Te.adaptiveOrigin || r7, ot = nt ? r : "fixed", st = v.useMemo(() => {
		let e;
		return e = nt ? x ? {
			position: ot,
			[it]: Ce,
			[at]: we
		} : {
			...rt,
			position: ot
		} : {
			position: ot,
			top: 0,
			left: 0
		}, e[s7] = "100vw", e[c7] = "100vh", nt || (e.opacity = 0), e;
	}, [
		x,
		ot,
		it,
		Ce,
		at,
		we,
		rt,
		nt
	]), ct = v.useRef(null);
	W(() => {
		if (!g) return;
		let e = M.current, t = typeof e == "function" ? e() : e, n = (p7(t) ? t.current : t) || null;
		n !== ct.current && (xe.setPositionReference(n), ct.current = n);
	}, [
		g,
		xe,
		j,
		M
	]), v.useEffect(() => {
		if (!g) return;
		let e = M.current;
		typeof e != "function" && p7(e) && e.current !== ct.current && (xe.setPositionReference(e.current), ct.current = e.current);
	}, [
		g,
		xe,
		j,
		M
	]), v.useEffect(() => {
		if (m && g && Se.reference && Se.floating) return o8(Se.reference, Se.floating, Ee, be);
	}, [
		m,
		g,
		Se,
		Ee,
		be
	]);
	let lt = E1(et), ut = l7(i, lt, P), dt = e0(et) || "center", ft = !!Te.hide?.referenceHidden;
	W(() => {
		S && g && nt && (lt !== ie || te && dt !== ae) && F(et);
	}, [
		S,
		te,
		g,
		nt,
		et,
		lt,
		dt,
		ie,
		ae
	]);
	let pt = v.useMemo(() => ({
		position: "absolute",
		top: Te.arrow?.y,
		left: Te.arrow?.x
	}), [Te.arrow]), mt = Te.arrow?.centerOffset !== 0;
	return v.useMemo(() => ({
		positionerStyles: st,
		arrowStyles: pt,
		arrowRef: fe,
		arrowUncentered: mt,
		side: ut,
		align: dt,
		physicalSide: lt,
		anchorHidden: ft,
		refs: xe,
		context: tt,
		isPositioned: nt,
		update: Ee
	}), [
		st,
		pt,
		fe,
		mt,
		ut,
		dt,
		lt,
		ft,
		xe,
		tt,
		nt,
		Ee
	]);
}
function p7(e) {
	return e != null && "current" in e;
}
// node_modules/@base-ui/react/internals/getDisabledMountTransitionStyles.mjs
function m7(e) {
	return e === "starting" ? b2 : G;
}
// node_modules/@base-ui/react/utils/usePositioner.mjs
function h7(e, t, { styles: n, transitionStatus: r, props: i, refs: a, hidden: o, inert: s = !1 }) {
	let c = { ...n };
	return s && (c.pointerEvents = "none"), El("div", e, {
		state: t,
		ref: a,
		props: [
			{
				role: "presentation",
				hidden: o,
				style: c
			},
			m7(r),
			i
		],
		stateAttributesMapping: r1
	});
}
// node_modules/@base-ui/react/tooltip/positioner/TooltipPositioner.mjs
var g7 = v.forwardRef(function(e, t) {
	let { render: n, className: r, anchor: i, positionMethod: a = "absolute", side: o = "top", align: s = "center", sideOffset: c = 0, alignOffset: l = 0, collisionBoundary: u = "clipping-ancestors", collisionPadding: d = 5, arrowPadding: f = 5, sticky: p = !1, disableAnchorTracking: m = !1, collisionAvoidance: h = S2, style: g, ..._ } = e, y = c5(), b = b5(), x = y.useState("open"), C = y.useState("mounted"), w = y.useState("trackCursorAxis"), T = y.useState("disableHoverablePopup"), E = y.useState("floatingRootContext"), D = y.useState("instantType"), O = y.useState("transitionStatus"), k = d7({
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
	}), A = h7(e, v.useMemo(() => ({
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
		hidden: !C,
		inert: !x || w === "both" || T
	});
	return S.jsx(C5.Provider, {
		value: k,
		children: A
	});
}), _7 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e, o = c5(), { side: s, align: c } = w5(), l = o.useState("open"), u = o.useState("instantType"), d = o.useState("transitionStatus"), f = o.useState("popupProps"), p = o.useState("floatingRootContext"), m = o.useState("disabled"), h = o.useState("closeDelay");
	wv({
		open: l,
		ref: o.context.popupRef,
		onComplete() {
			l && o.context.onOpenChangeComplete?.(!0);
		}
	}), y6(p, {
		enabled: !m,
		closeDelay: h
	});
	let g = o.useStateSetter("popupElement");
	return El("div", e, {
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
			e3,
			f,
			m7(d),
			a
		],
		stateAttributesMapping: i1
	});
}), v7 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e, o = c5(), { arrowRef: s, side: c, align: l, arrowUncentered: u, arrowStyles: d } = w5();
	return El("div", e, {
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
		stateAttributesMapping: r1
	});
});
// src/components/ui/tooltip.tsx
function y7({ ...e }) {
	return S.jsx(p5, {
		"data-slot": "tooltip",
		...e
	});
}
function b7({ ...e }) {
	return S.jsx(v5, {
		"data-slot": "tooltip-trigger",
		...e
	});
}
function x7({ className: e, side: t = "top", sideOffset: n = 4, align: r = "center", alignOffset: i = 0, children: a, ...o }) {
	return S.jsx(S5, { children: S.jsx(g7, {
		align: r,
		alignOffset: i,
		side: t,
		sideOffset: n,
		className: "isolate z-50",
		children: S.jsxs(_7, {
			"data-slot": "tooltip-content",
			className: H("data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 w-fit max-w-xs origin-(--transform-origin) bg-foreground text-background", e),
			...o,
			children: [a, S.jsx(v7, { className: "size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 z-50 bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5" })]
		})
	}) });
}
// src/components/ui/sidebar.tsx
var S7 = "sidebar_state", C7 = 604800, w7 = "16rem", T7 = "18rem", E7 = "3rem", e9 = "b", t9 = v.createContext(null);
function n9() {
	let e = v.useContext(t9);
	if (!e) throw Error("useSidebar must be used within a SidebarProvider.");
	return e;
}
function r9({ defaultOpen: e = !0, open: t, onOpenChange: n, className: r, style: i, children: a, ...o }) {
	let s = og(), [c, l] = v.useState(!1), [u, d] = v.useState(e), f = t ?? u, p = v.useCallback((e) => {
		let t = typeof e == "function" ? e(f) : e;
		n ? n(t) : d(t), document.cookie = `${S7}=${t}; path=/; max-age=${C7}`;
	}, [n, f]), m = v.useCallback(() => s ? l((e) => !e) : p((e) => !e), [
		s,
		p,
		l
	]);
	v.useEffect(() => {
		let e = (e) => {
			e.key === e9 && (e.metaKey || e.ctrlKey) && (e.preventDefault(), m());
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
	return S.jsx(t9.Provider, {
		value: g,
		children: S.jsx("div", {
			"data-slot": "sidebar-wrapper",
			style: {
				"--sidebar-width": w7,
				"--sidebar-width-icon": E7,
				...i
			},
			className: H("group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar", r),
			...o,
			children: a
		})
	});
}
function i9({ side: e = "left", variant: t = "sidebar", collapsible: n = "offcanvas", className: r, children: i, dir: a, ...o }) {
	let { isMobile: s, state: c, openMobile: l, setOpenMobile: u } = n9();
	return n === "none" ? S.jsx("div", {
		"data-slot": "sidebar",
		className: H("flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground", r),
		...o,
		children: i
	}) : s ? S.jsx(e5, {
		open: l,
		onOpenChange: u,
		...o,
		children: S.jsxs(r5, {
			dir: a,
			"data-sidebar": "sidebar",
			"data-slot": "sidebar",
			"data-mobile": "true",
			className: "w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden",
			style: { "--sidebar-width": T7 },
			side: e,
			children: [S.jsxs(i5, {
				className: "sr-only",
				children: [S.jsx(a5, { children: "Sidebar" }), S.jsx(o5, { children: "Displays the mobile sidebar." })]
			}), S.jsx("div", {
				className: "flex h-full w-full flex-col",
				children: i
			})]
		})
	}) : S.jsxs("div", {
		className: "group peer hidden text-sidebar-foreground md:block",
		"data-state": c,
		"data-collapsible": c === "collapsed" ? n : "",
		"data-variant": t,
		"data-side": e,
		"data-slot": "sidebar",
		children: [S.jsx("div", {
			"data-slot": "sidebar-gap",
			className: H("transition-[width] duration-200 ease-linear relative w-(--sidebar-width) bg-transparent", "group-data-[collapsible=offcanvas]:w-0", "group-data-[side=right]:rotate-180", t === "floating" || t === "inset" ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)")
		}), S.jsx("div", {
			"data-slot": "sidebar-container",
			"data-side": e,
			className: H("fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)] md:flex", t === "floating" || t === "inset" ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l", r),
			...o,
			children: S.jsx("div", {
				"data-sidebar": "sidebar",
				"data-slot": "sidebar-inner",
				className: "bg-sidebar group-data-[variant=floating]:ring-sidebar-border group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:shadow-sm group-data-[variant=floating]:ring-1 flex size-full flex-col",
				children: i
			})
		})]
	});
}
function a9({ className: e, onClick: t, ...n }) {
	let { toggleSidebar: r } = n9();
	return S.jsxs(lu, {
		"data-sidebar": "trigger",
		"data-slot": "sidebar-trigger",
		variant: "ghost",
		size: "icon-sm",
		className: H("", e),
		onClick: (e) => {
			t?.(e), r();
		},
		...n,
		children: [S.jsx(ar, { className: "" }), S.jsx("span", {
			className: "sr-only",
			children: "Toggle Sidebar"
		})]
	});
}
function o9({ className: e, ...t }) {
	return S.jsx("main", {
		"data-slot": "sidebar-inset",
		className: H("bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2 relative flex w-full flex-1 flex-col", e),
		...t
	});
}
function s9({ className: e, ...t }) {
	return S.jsx("div", {
		"data-slot": "sidebar-header",
		"data-sidebar": "header",
		className: H("gap-2 p-2 flex flex-col", e),
		...t
	});
}
function c9({ className: e, ...t }) {
	return S.jsx("div", {
		"data-slot": "sidebar-footer",
		"data-sidebar": "footer",
		className: H("gap-2 p-2 flex flex-col", e),
		...t
	});
}
function l9({ className: e, ...t }) {
	return S.jsx("div", {
		"data-slot": "sidebar-content",
		"data-sidebar": "content",
		className: H("no-scrollbar gap-0 flex min-h-0 flex-1 flex-col overflow-auto group-data-[collapsible=icon]:overflow-hidden", e),
		...t
	});
}
function u9({ className: e, ...t }) {
	return S.jsx("div", {
		"data-slot": "sidebar-group",
		"data-sidebar": "group",
		className: H("p-2 relative flex w-full min-w-0 flex-col", e),
		...t
	});
}
function d9({ className: e, render: t, ...n }) {
	return ig({
		defaultTagName: "div",
		props: Cc({ className: H("text-sidebar-foreground/70 ring-sidebar-ring h-8 rounded-md px-2 text-xs font-medium transition-[margin,opacity] duration-200 ease-linear group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0 focus-visible:ring-2 [&>svg]:size-4 flex shrink-0 items-center outline-hidden [&>svg]:shrink-0", e) }, n),
		render: t,
		state: {
			slot: "sidebar-group-label",
			sidebar: "group-label"
		}
	});
}
function f9({ className: e, ...t }) {
	return S.jsx("ul", {
		"data-slot": "sidebar-menu",
		"data-sidebar": "menu",
		className: H("gap-0 flex w-full min-w-0 flex-col", e),
		...t
	});
}
function p9({ className: e, ...t }) {
	return S.jsx("li", {
		"data-slot": "sidebar-menu-item",
		"data-sidebar": "menu-item",
		className: H("group/menu-item relative", e),
		...t
	});
}
var m9 = su("ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground gap-2 rounded-md p-2 text-left text-sm transition-[width,height,padding] group-has-data-[sidebar=menu-action]/menu-item:pr-8 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! focus-visible:ring-2 data-active:font-medium peer/menu-button group/menu-button flex w-full items-center overflow-hidden outline-hidden disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate", {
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
function h9({ render: e, isActive: t = !1, variant: n = "default", size: r = "default", tooltip: i, className: a, ...o }) {
	let { isMobile: s, state: c } = n9(), l = ig({
		defaultTagName: "button",
		props: Cc({ className: H(m9({
			variant: n,
			size: r
		}), a) }, o),
		render: i ? S.jsx(b7, { render: e }) : e,
		state: {
			slot: "sidebar-menu-button",
			sidebar: "menu-button",
			size: r,
			active: t
		}
	});
	return i ? (typeof i == "string" && (i = { children: i }), S.jsxs(y7, { children: [l, S.jsx(x7, {
		side: "right",
		align: "center",
		hidden: c !== "collapsed" || s,
		...i
	})] })) : l;
}
function g9({ className: e, ...t }) {
	return S.jsx("div", {
		"data-slot": "sidebar-menu-badge",
		"data-sidebar": "menu-badge",
		className: H("text-sidebar-foreground peer-hover/menu-button:text-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent-foreground pointer-events-none absolute right-1 flex h-5 min-w-5 rounded-md px-1 text-xs font-medium peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 flex items-center justify-center tabular-nums select-none group-data-[collapsible=icon]:hidden", e),
		...t
	});
}
// node_modules/@base-ui/utils/useControlled.mjs
function _9({ controlled: e, default: t, name: n, state: r = "value" }) {
	let { current: i } = v.useRef(e !== void 0), [a, o] = v.useState(() => t);
	return [i && e !== void 0 ? e : a, v.useCallback((e) => {
		i || o(e);
	}, [])];
}
// node_modules/@base-ui/react/switch/root/SwitchRootContext.mjs
var v9 = v.createContext(void 0);
function y9() {
	let e = v.useContext(v9);
	if (e === void 0) throw Error(ll(63));
	return e;
}
// node_modules/@base-ui/react/switch/root/SwitchRootDataAttributes.mjs
var b9 = "data-checked", x9 = "data-unchecked", S9 = {
	...dg,
	checked(e) {
		return e ? { [b9]: "" } : { [x9]: "" };
	}
}, C9 = v.forwardRef(function(e, t) {
	let { checked: n, className: r, defaultChecked: i, "aria-labelledby": a, form: o, id: s, inputRef: c, name: l, nativeButton: u = !1, onCheckedChange: d, readOnly: f = !1, required: p = !1, disabled: m = !1, render: h, uncheckedValue: g, value: _, style: y, ...b } = e, { clearErrors: x } = gg(), { state: C, setTouched: w, setDirty: T, validityData: E, setFilled: D, validationMode: O, disabled: k, name: A, validation: j } = mg(), { labelId: M } = wg(), N = k || m, P = A ?? l, ee = v.useRef(null), F = _l(ee, c, j.inputRef), te = v.useRef(null), ne = Ev(N, te), re = Sg(), ie = e_({ id: s }), ae = u ? void 0 : ie, [oe, se] = _9({
		controlled: n,
		default: !!i,
		name: "Switch",
		state: "checked"
	});
	ey(te, re, oe, void 0, !N, l), W(() => {
		D(oe);
	}, [oe, D]), ty(oe, () => {
		x(P), T(oe !== E.initialValue), j.change(oe);
	});
	let { getButtonProps: ce, buttonRef: le } = hl({
		disabled: N,
		native: u
	}), ue = Tg(a, M, ee, !u, ae, b["aria-label"]), I = {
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
			let e = ee.current;
			e && !N && (w(!0), ne(!1), O === "onBlur" && j.commit(e.checked));
		},
		onClick(e) {
			if (f || N) return;
			e.preventDefault();
			let t = ee.current;
			t && ml(t, e);
		}
	}, de = {
		...j.getValidationProps(N),
		checked: oe,
		disabled: N,
		form: o,
		id: ae,
		name: P,
		required: p,
		style: P ? i2 : r2,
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
			let t = e.currentTarget.checked, n = ny(ry, e.nativeEvent);
			d?.(t, n), n.isCanceled || se(t);
		},
		onClick(e) {
			e.stopPropagation();
		},
		onFocus() {
			te.current?.focus();
		},
		..._ === void 0 ? G : { value: _ }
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
	]), L = El("span", e, {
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
		stateAttributesMapping: S9
	});
	return S.jsxs(v9.Provider, {
		value: fe,
		children: [
			L,
			!oe && P && g !== void 0 && S.jsx("input", {
				type: "hidden",
				form: o,
				name: P,
				value: g,
				disabled: N
			}),
			S.jsx("input", {
				...de,
				suppressHydrationWarning: !0
			})
		]
	});
}), w9 = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e;
	return El("span", e, {
		state: y9(),
		ref: t,
		stateAttributesMapping: S9,
		props: a
	});
});
// src/components/ui/switch.tsx
function T9({ className: e, size: t = "default", ...n }) {
	return S.jsx(C9, {
		"data-slot": "switch",
		"data-size": t,
		className: H("data-checked:bg-primary data-unchecked:bg-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 dark:data-unchecked:bg-input/80 shrink-0 rounded-full border border-transparent focus-visible:ring-3 aria-invalid:ring-3 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:border-transparent data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] peer group/switch relative inline-flex items-center transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-disabled:cursor-not-allowed data-disabled:opacity-50", e),
		...n,
		children: S.jsx(w9, {
			"data-slot": "switch-thumb",
			className: "bg-background dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground rounded-full group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 pointer-events-none block ring-0 transition-transform"
		})
	});
}
// src/components/workbench/theme-toggle.tsx
var E9 = "wb-theme", eS = "relative after:absolute after:-inset-1 after:content-['']";
function tS() {
	try {
		let e = localStorage.getItem(E9);
		if (e) return e === "dark";
	} catch {}
	return typeof window < "u" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}
function nS() {
	typeof document < "u" && document.documentElement.classList.toggle("dark", tS());
}
function rS() {
	let [e, t] = v.useState(tS);
	return v.useEffect(() => {
		document.documentElement.classList.toggle("dark", e);
	}, [e]), S.jsxs("label", {
		className: "flex items-center gap-2 text-sm text-muted-foreground",
		children: [
			S.jsx(rr, {
				className: "size-4",
				"aria-hidden": !0
			}),
			S.jsx("span", {
				className: "sr-only",
				children: "Dark mode"
			}),
			S.jsx(T9, {
				className: eS,
				checked: e,
				onCheckedChange: (e) => {
					t(e);
					try {
						localStorage.setItem(E9, e ? "dark" : "light");
					} catch {}
					K("theme.toggle", { dark: e });
				}
			})
		]
	});
}
// src/components/workbench/app-shell.tsx
function iS({ className: e }) {
	return S.jsx(a9, {
		className: H("-ml-1.5 size-8 shrink-0 md:hidden", e),
		"aria-label": "Open navigation",
		onClick: () => K("nav.toggle")
	});
}
function aS({ brand: e, status: t, groups: n, active: r, onNavigate: i, actions: a, nav: o, footer: s, header: c, aside: l, trigger: u = "shell", children: d }) {
	return v.useEffect(nS, []), S.jsxs(r9, { children: [S.jsxs(i9, {
		className: "border-r-0",
		children: [
			S.jsxs(s9, {
				className: "px-4 pb-2 pt-5",
				children: [S.jsxs("div", {
					className: "flex items-center gap-2.5",
					children: [S.jsx("span", {
						className: "wb-glow grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground",
						children: S.jsx(yr, { className: "size-4" })
					}), S.jsxs("div", {
						className: "leading-tight",
						children: [S.jsx("div", {
							className: "font-display text-lg font-bold tracking-tight",
							children: e
						}), t && S.jsx("div", {
							className: "text-xs text-muted-foreground",
							children: t
						})]
					})]
				}), a && !o && S.jsx("div", {
					className: "flex gap-2 pt-4",
					children: a
				})]
			}),
			S.jsx(l9, {
				className: "px-1",
				children: o ?? n.map((e) => S.jsxs(u9, { children: [S.jsx(d9, {
					className: "text-xs font-medium",
					children: e.label
				}), S.jsx(f9, { children: e.items.map(({ id: e, label: t, icon: n, count: a }) => S.jsxs(p9, { children: [S.jsxs(h9, {
					isActive: e === r,
					onClick: () => {
						K("nav.open", { id: e }), i?.(e);
					},
					className: "h-9 text-muted-foreground hover:text-foreground data-[active=true]:bg-background data-[active=true]:font-medium data-[active=true]:text-foreground data-[active=true]:shadow-sm",
					children: [
						S.jsx(n, { className: H(e === r && "text-primary") }),
						" ",
						S.jsx("span", { children: t })
					]
				}), a !== void 0 && S.jsx(g9, {
					className: "text-xs font-normal tabular-nums text-muted-foreground",
					children: a
				})] }, e)) })] }, e.label))
			}),
			s && S.jsx(c9, {
				className: "p-3",
				children: s
			})
		]
	}), S.jsx(o9, {
		className: "wb-wash min-w-0",
		children: S.jsxs("div", {
			className: "flex-1 px-4 pb-8 md:px-8",
			children: [
				u === "shell" && S.jsx("div", {
					className: "pt-3 md:hidden",
					children: S.jsx(iS, {})
				}),
				c,
				S.jsxs("div", {
					className: H("grid grid-cols-1 gap-6 pt-4", l && "xl:grid-cols-[minmax(0,1fr)_360px]"),
					children: [S.jsx("div", {
						className: "min-w-0 space-y-6",
						children: d
					}), l && S.jsx("div", {
						className: "min-w-0",
						children: l
					})]
				})
			]
		})
	})] });
}
// src/components/workbench/page-header.tsx
function oS({ crumbs: e = [], title: t, actions: n, lead: r }) {
	return S.jsxs("header", {
		className: "flex flex-wrap items-center gap-x-3 gap-y-3 pb-2 pt-4 md:pt-6",
		children: [S.jsxs("div", {
			className: "min-w-0 flex-1 md:flex-none",
			children: [(r || e.length > 0) && S.jsxs("div", {
				className: "flex min-w-0 items-center gap-1",
				children: [r, e.length > 0 && S.jsx("nav", {
					"aria-label": "Breadcrumb",
					className: "flex min-w-0 items-center gap-1 text-[13px] text-muted-foreground",
					children: e.map((e, t) => S.jsxs(v.Fragment, { children: [t > 0 && S.jsx(mt, {
						className: "size-3 shrink-0 opacity-60",
						"aria-hidden": !0
					}), S.jsx("span", {
						className: "truncate",
						children: e
					})] }, e))
				})]
			}), S.jsx("h1", {
				className: "text-balance font-display text-2xl font-semibold tracking-tight",
				children: t
			})]
		}), n && S.jsx("div", {
			className: "flex w-full items-center gap-3 md:ml-auto md:w-auto",
			children: n
		})]
	});
}
// node_modules/cmdk/dist/chunk-NZJY6EH4.mjs
var sS = 1, cS = .9, lS = .8, uS = .17, dS = .1, fS = .999, pS = .9999, mS = .99, hS = /[\\\/_+.#"@\[\(\{&]/, gS = /[\\\/_+.#"@\[\(\{&]/g, _S = /[\s-]/, vS = /[\s-]/g;
function yS(e, t, n, r, i, a, o) {
	if (a === t.length) return i === e.length ? sS : mS;
	var s = `${i},${a}`;
	if (o[s] !== void 0) return o[s];
	for (var c = r.charAt(a), l = n.indexOf(c, i), u = 0, d, f, p, m; l >= 0;) (d = yS(e, t, n, r, l + 1, a + 1, o)) > u && (l === i ? d *= sS : hS.test(e.charAt(l - 1)) ? (d *= lS, (p = e.slice(i, l - 1).match(gS)) && i > 0 && (d *= fS ** +p.length)) : _S.test(e.charAt(l - 1)) ? (d *= cS, (m = e.slice(i, l - 1).match(vS)) && i > 0 && (d *= fS ** +m.length)) : (d *= uS, i > 0 && (d *= fS ** +(l - i))), e.charAt(l) !== t.charAt(a) && (d *= pS)), (d < dS && n.charAt(l - 1) === r.charAt(a + 1) || r.charAt(a + 1) === r.charAt(a) && n.charAt(l - 1) !== r.charAt(a)) && (f = yS(e, t, n, r, l + 1, a + 2, o)) * dS > d && (d = f * dS), d > u && (u = d), l = n.indexOf(c, l + 1);
	return o[s] = u, u;
}
function bS(e) {
	return e.toLowerCase().replace(vS, " ");
}
// node_modules/@radix-ui/utils/dist/can-use-dom.mjs
var xS = !!(typeof window < "u" && window.document && window.document.createElement), SS = Object.defineProperty, CS = (e, t) => SS(e, "name", {
	value: t,
	configurable: !0
});
function wS(e, t, { checkForDefaultPrevented: n = !0 } = {}) {
	return CS(function(r) {
		if (e?.(r), n === !1 || !r || !r.defaultPrevented) return t?.(r);
	}, "handleEvent");
}
CS(wS, "composeEventHandlers"), CS(function(e) {
	if (!xS) throw Error("Cannot access window outside of the DOM");
	return e?.ownerDocument?.defaultView ?? window;
}, "getOwnerWindow");
function TS(e) {
	if (!xS) throw Error("Cannot access document outside of the DOM");
	return e?.ownerDocument ?? document;
}
CS(TS, "getOwnerDocument");
function ES(e, t = !1) {
	let { activeElement: n } = TS(e);
	if (!n?.nodeName) return null;
	if (eC(n) && n.contentDocument) return ES(n.contentDocument.body, t);
	if (t) {
		let e = n.getAttribute("aria-activedescendant");
		if (e) {
			let t = TS(n).getElementById(e);
			if (t) return t;
		}
	}
	return n;
}
CS(ES, "getActiveElement");
function eC(e) {
	return e.tagName === "IFRAME";
}
CS(eC, "isFrame");
// node_modules/@radix-ui/react-compose-refs/dist/index.mjs
var tC = Object.defineProperty, nC = (e, t) => tC(e, "name", {
	value: t,
	configurable: !0
});
function rC(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
nC(rC, "setRef");
function iC(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = rC(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : rC(e[t], null);
			}
		};
	};
}
nC(iC, "composeRefs");
function aC(...e) {
	return v.useCallback(iC(...e), e);
}
nC(aC, "useComposedRefs");
// node_modules/@radix-ui/react-context/dist/index.mjs
var oC = Object.defineProperty, sC = (e, t) => oC(e, "name", {
	value: t,
	configurable: !0
});
sC(function(e, t) {
	let n = v.createContext(t);
	n.displayName = e + "Context";
	let r = sC((e) => {
		let { children: t, ...r } = e, i = v.useMemo(() => r, Object.values(r));
		return S.jsx(n.Provider, {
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
	return sC(i, "useContext"), [r, i];
}, "createContext");
function cC(e, t = []) {
	let n = [];
	function r(t, r) {
		let i = v.createContext(r);
		i.displayName = t + "Context";
		let a = n.length;
		n = [...n, r];
		let o = sC((t) => {
			let { scope: n, children: r, ...o } = t, s = n?.[e]?.[a] || i, c = v.useMemo(() => o, Object.values(o));
			return S.jsx(s.Provider, {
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
		return sC(s, "useContext"), [o, s];
	}
	sC(r, "createContext");
	let i = sC(() => {
		let t = n.map((e) => v.createContext(e));
		return sC(function(n) {
			let r = n?.[e] || t;
			return v.useMemo(() => ({ [`__scope${e}`]: {
				...n,
				[e]: r
			} }), [n, r]);
		}, "useScope");
	}, "createScope");
	return i.scopeName = e, [r, lC(i, ...t)];
}
sC(cC, "createContextScope");
function lC(...e) {
	let t = e[0];
	if (e.length === 1) return t;
	let n = sC(() => {
		let n = e.map((e) => ({
			useScope: e(),
			scopeName: e.scopeName
		}));
		return sC(function(e) {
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
sC(lC, "composeContextScopes");
// node_modules/@radix-ui/react-use-layout-effect/dist/index.mjs
var uC = globalThis?.document ? v.useLayoutEffect : () => {}, dC = Object.defineProperty, fC = (e, t) => dC(e, "name", {
	value: t,
	configurable: !0
}), pC = v.useId || (() => void 0), mC = 0;
function hC(e) {
	let [t, n] = v.useState(pC());
	return uC(() => {
		e || n((e) => e ?? String(mC++));
	}, [e]), e || (t ? `radix-${t}` : "");
}
fC(hC, "useId");
// node_modules/@radix-ui/react-use-effect-event/dist/index.mjs
var gC = Object.defineProperty, _C = (e, t) => gC(e, "name", {
	value: t,
	configurable: !0
}), vC = v.useEffectEvent, yC = v.useInsertionEffect;
function bC(e) {
	if (typeof vC == "function") return vC(e);
	let t = v.useRef(() => {
		throw Error("Cannot call an event handler while rendering.");
	});
	return typeof yC == "function" ? yC(() => {
		t.current = e;
	}) : uC(() => {
		t.current = e;
	}), v.useMemo(() => ((...e) => t.current?.(...e)), []);
}
_C(bC, "useEffectEvent");
// node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
var xC = Object.defineProperty, SC = (e, t) => xC(e, "name", {
	value: t,
	configurable: !0
}), CC = v.useInsertionEffect || uC;
function wC({ prop: e, defaultProp: t, onChange: n = SC(() => {}, "onChange"), caller: r }) {
	let [i, a, o] = TC({
		defaultProp: t,
		onChange: n
	}), s = e !== void 0;
	return [s ? e : i, v.useCallback((t) => {
		if (s) {
			let n = EC(t) ? t(e) : t;
			n !== e && o.current?.(n);
		} else a(t);
	}, [
		s,
		e,
		a,
		o
	])];
}
SC(wC, "useControllableState");
function TC({ defaultProp: e, onChange: t }) {
	let [n, r] = v.useState(e), i = v.useRef(n), a = v.useRef(t);
	return CC(() => {
		a.current = t;
	}, [t]), v.useEffect(() => {
		i.current !== n && (a.current?.(n), i.current = n);
	}, [n, i]), [
		n,
		r,
		a
	];
}
SC(TC, "useUncontrolledState");
function EC(e) {
	return typeof e == "function";
}
SC(EC, "isFunction");
var ew = Symbol("RADIX:SYNC_STATE");
SC(function(e, t, n, r) {
	let { prop: i, defaultProp: a, onChange: o, caller: s } = t, c = i !== void 0, l = bC(o), u = [{
		...n,
		state: a
	}];
	r && u.push(r);
	let [d, f] = v.useReducer((t, n) => {
		if (n.type === ew) return {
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
			type: ew,
			state: i
		});
	}, [
		i,
		d.state,
		c
	]), [h, f];
}, "useControllableStateReducer");
// node_modules/@radix-ui/utils/dist/type-checking.mjs
var tw = Object.defineProperty, nw = (e, t) => tw(e, "name", {
	value: t,
	configurable: !0
});
nw(function(e) {
	return !(!e || {}.toString.call(e) !== "[object Function]");
}, "isFunction");
function rw(e) {
	return typeof e == "object" && !!e && "then" in e;
}
nw(rw, "isPromiseLike");
// node_modules/@radix-ui/utils/dist/react.mjs
var iw = Object.defineProperty, aw = (e, t) => iw(e, "name", {
	value: t,
	configurable: !0
}), ow = v.use, sw = Symbol.for("react.lazy");
function cw(e) {
	return typeof e == "object" && !!e && "$$typeof" in e && e.$$typeof === sw && "_payload" in e && rw(e._payload);
}
aw(cw, "isLazyComponent");
function lw(e) {
	let t = e;
	for (; cw(t) && typeof ow == "function";) t = ow(t._payload);
	return t;
}
aw(lw, "useUnwrappedLazy");
// node_modules/@radix-ui/react-slot/dist/index.mjs
var uw = Object.defineProperty, dw = (e, t) => uw(e, "name", {
	value: t,
	configurable: !0
}), fw = v.use;
function pw(e) {
	let t = v.forwardRef((t, n) => {
		let { children: r, ...i } = t, a = null, o = !1, s = [];
		r = lw(r), v.Children.forEach(r, (e) => {
			if (vw(e)) {
				o = !0;
				let t = e, n = "child" in t.props ? t.props.child : t.props.children;
				for (; cw(n) && typeof fw == "function";) n = fw(n._payload);
				a = hw(t, n), s.push(a?.props?.children);
			} else s.push(e);
		}), a ? a = v.cloneElement(a, void 0, s) : !o && v.Children.count(r) === 1 && v.isValidElement(r) && (a = r);
		let c = a ? _w(a) : void 0, l = aC(n, c);
		if (!a) {
			if (r || r === 0) throw Error(o ? xw(e) : bw(e));
			return r;
		}
		let u = gw(i, a.props ?? {});
		return a.type !== v.Fragment && (u.ref = n ? l : c), v.cloneElement(a, u);
	});
	return t.displayName = `${e}.Slot`, t;
}
dw(pw, "createSlot");
var mw = Symbol.for("radix.slottable");
dw(function(e) {
	let t = dw((e) => "child" in e ? e.children(e.child) : e.children, "Slottable");
	return t.displayName = `${e}.Slottable`, t.__radixId = mw, t;
}, "createSlottable");
var hw = dw((e, t) => "child" in e.props ? v.isValidElement(t) ? v.cloneElement(t, void 0, e.props.children(t.props.children)) : null : v.isValidElement(t) ? t : null, "getSlottableElementFromSlottable");
function gw(e, t) {
	let n = { ...t };
	for (let r in t) {
		let i = e[r], a = t[r];
		/^on[A-Z]/.test(r) ? i && a ? n[r] = (...e) => {
			let t = a(...e);
			return i(...e), t;
		} : i && (n[r] = i) : r === "style" ? n[r] = {
			...i,
			...a
		} : r === "className" ? n[r] = [i, a].filter(Boolean).join(" ") : r === "aria-describedby" && (n[r] = yw(a, i));
	}
	return {
		...e,
		...n
	};
}
dw(gw, "mergeProps");
function _w(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
dw(_w, "getElementRef");
function vw(e) {
	return v.isValidElement(e) && typeof e.type == "function" && "__radixId" in e.type && e.type.__radixId === mw;
}
dw(vw, "isSlottable");
function yw(...e) {
	let t = new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
dw(yw, "concatAriaDescribedby");
var bw = dw((e) => `${e} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), xw = dw((e) => `${e} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), Sw = Object.defineProperty, Cw = (e, t) => Sw(e, "name", {
	value: t,
	configurable: !0
}), ww = [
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
	let n = pw(`Primitive.${t}`), r = v.forwardRef((e, r) => {
		let { asChild: i, ...a } = e, o = i ? n : t;
		return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), S.jsx(o, {
			...a,
			ref: r
		});
	});
	return r.displayName = `Primitive.${t}`, {
		...e,
		[t]: r
	};
}, {});
function Tw(e, t) {
	e && bv.flushSync(() => e.dispatchEvent(t));
}
Cw(Tw, "dispatchDiscreteCustomEvent");
// node_modules/@radix-ui/react-use-callback-ref/dist/index.mjs
var Ew = Object.defineProperty, eT = (e, t) => Ew(e, "name", {
	value: t,
	configurable: !0
}), tT = v.useInsertionEffect;
function nT(e) {
	let t = v.useRef(e);
	return typeof tT == "function" ? tT(() => {
		t.current = e;
	}) : uC(() => {
		t.current = e;
	}), v.useMemo(() => ((...e) => t.current?.(...e)), []);
}
eT(nT, "useCallbackRef");
// node_modules/@radix-ui/react-dismissable-layer/dist/index.mjs
var rT = Object.defineProperty, iT = (e, t) => rT(e, "name", {
	value: t,
	configurable: !0
}), aT = "dismissableLayer.update", oT = "dismissableLayer.pointerDownOutside", sT = "dismissableLayer.focusOutside", cT, lT = v.createContext({
	layers: new Set(),
	layersWithOutsidePointerEventsDisabled: new Set(),
	branches: new Set(),
	dismissableSurfaces: new Set()
}), uT = v.forwardRef(iT(function(e, t) {
	let { disableOutsidePointerEvents: n = !1, deferPointerDownOutside: r = !1, onEscapeKeyDown: i, onPointerDownOutside: a, onFocusOutside: o, onInteractOutside: s, onDismiss: c, ...l } = e, u = v.useContext(lT), [d, f] = v.useState(null), p = d?.ownerDocument ?? globalThis?.document, [, m] = v.useState({}), h = aC(t, f), g = Array.from(u.layers), [_] = [...u.layersWithOutsidePointerEventsDisabled].slice(-1), y = _ ? g.indexOf(_) : -1, b = d ? g.indexOf(d) : -1, x = u.layersWithOutsidePointerEventsDisabled.size > 0 || n, C = b >= y, w = v.useRef(!1), T = mT((e) => {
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
	}), E = hT((e) => {
		if (r && w.current) return;
		let t = e.target;
		[...u.branches].some((e) => e.contains(t)) || (o?.(e), s?.(e), e.defaultPrevented || c?.());
	}, p), D = d ? b === g.length - 1 : !1, O = nT((e) => {
		e.key === "Escape" && (e.isComposing || e.keyCode === 229 || (i?.(e), !e.defaultPrevented && c && (e.preventDefault(), c())));
	});
	return v.useEffect(() => {
		if (D) return p.addEventListener("keydown", O, { capture: !0 }), () => p.removeEventListener("keydown", O, { capture: !0 });
	}, [
		p,
		D,
		O
	]), v.useEffect(() => {
		if (d) return n && (u.layersWithOutsidePointerEventsDisabled.size === 0 && (cT = p.body.style.pointerEvents, p.body.style.pointerEvents = "none"), u.layersWithOutsidePointerEventsDisabled.add(d)), u.layers.add(d), gT(), () => {
			n && (u.layersWithOutsidePointerEventsDisabled.delete(d), u.layersWithOutsidePointerEventsDisabled.size === 0 && (p.body.style.pointerEvents = cT));
		};
	}, [
		d,
		p,
		n,
		u
	]), v.useEffect(() => () => {
		d && (u.layers.delete(d), u.layersWithOutsidePointerEventsDisabled.delete(d), gT());
	}, [d, u]), v.useEffect(() => {
		let e = iT(() => m({}), "handleUpdate");
		return document.addEventListener(aT, e), () => document.removeEventListener(aT, e);
	}, []), S.jsx(ww.div, {
		...l,
		ref: h,
		style: {
			pointerEvents: x ? C ? "auto" : "none" : void 0,
			...e.style
		},
		onFocusCapture: wS(e.onFocusCapture, E.onFocusCapture),
		onBlurCapture: wS(e.onBlurCapture, E.onBlurCapture),
		onPointerDownCapture: wS(e.onPointerDownCapture, T.onPointerDownCapture)
	});
}, "DismissableLayer")), dT = iT(() => {}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function fT() {
	let e = v.useContext(lT), [t, n] = v.useState(null);
	return v.useEffect(() => {
		if (t) return e.dismissableSurfaces.add(t), t.addEventListener("click", dT), () => {
			e.dismissableSurfaces.delete(t), t.removeEventListener("click", dT);
		};
	}, [t, e.dismissableSurfaces]), n;
}
iT(fT, "useDismissableLayerSurface");
var pT = iT(() => !0, "IS_TRUE");
function mT(e, t) {
	let { ownerDocument: n = globalThis?.document, deferPointerDownOutside: r = !1, isDeferredPointerDownOutsideRef: i, dismissableSurfaces: a, shouldHandlePointerDownOutside: o = pT } = t, s = nT(e), c = v.useRef(!1), l = v.useRef(!1), u = v.useRef(new Map()), d = v.useRef((e) => {});
	return v.useEffect(() => {
		let e = !0, t = new Set();
		function f() {
			l.current = !1, i.current = !1, u.current.clear();
		}
		iT(f, "resetOutsideInteraction");
		function p() {
			return Array.from(u.current.values()).some(Boolean);
		}
		iT(p, "isOutsideInteractionIntercepted");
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
		iT(m, "handleInteractionCapture");
		function h(e) {
			l.current && u.current.set(e.type, !1);
		}
		iT(h, "handleInteractionBubble");
		let g = iT((t) => {
			if (t.target && !c.current) {
				let a = function() {
					n.removeEventListener("click", d.current);
					let e = p();
					f(), e || _T(oT, s, m, { discrete: !0 });
				};
				if (iT(a, "handleAndDispatchPointerDownOutsideEvent"), !o(t.target)) {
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
	]), { onPointerDownCapture: iT(() => c.current = !0, "onPointerDownCapture") };
}
iT(mT, "usePointerDownOutside");
function hT(e, t = globalThis?.document) {
	let n = nT(e), r = v.useRef(!1);
	return v.useEffect(() => {
		let e = iT((e) => {
			e.target && !r.current && _T(sT, n, { originalEvent: e }, { discrete: !1 });
		}, "handleFocus");
		return t.addEventListener("focusin", e), () => t.removeEventListener("focusin", e);
	}, [t, n]), {
		onFocusCapture: iT(() => r.current = !0, "onFocusCapture"),
		onBlurCapture: iT(() => r.current = !1, "onBlurCapture")
	};
}
iT(hT, "useFocusOutside");
function gT() {
	let e = new CustomEvent(aT);
	document.dispatchEvent(e);
}
iT(gT, "dispatchUpdate");
function _T(e, t, n, { discrete: r }) {
	let i = n.originalEvent.target, a = new CustomEvent(e, {
		bubbles: !1,
		cancelable: !0,
		detail: n
	});
	t && i.addEventListener(e, t, { once: !0 }), r ? Tw(i, a) : i.dispatchEvent(a);
}
iT(_T, "handleAndDispatchCustomEvent");
// node_modules/@radix-ui/react-focus-scope/dist/index.mjs
var vT = Object.defineProperty, yT = (e, t) => vT(e, "name", {
	value: t,
	configurable: !0
}), bT = "focusScope.autoFocusOnMount", xT = "focusScope.autoFocusOnUnmount", ST = {
	bubbles: !1,
	cancelable: !0
}, CT = v.forwardRef(yT(function(e, t) {
	let { loop: n = !1, trapped: r = !1, branches: i, onMountAutoFocus: a, onUnmountAutoFocus: o, ...s } = e, [c, l] = v.useState(null), u = nT(a), d = nT(o), f = v.useRef(null), p = aC(t, l), m = v.useRef(i);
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
			h(t) ? f.current = t : oE(f.current, { select: !0 });
		}
		yT(e, "handleFocusIn");
		function t(e) {
			if (g.paused || !c) return;
			let t = e.relatedTarget;
			t !== null && (h(t) || oE(f.current, { select: !0 }));
		}
		yT(t, "handleFocusOut");
		function n(e) {
			if (document.activeElement === document.body && !h(f.current)) {
				for (let t of e) if (t.removedNodes.length > 0) {
					oE(c);
					return;
				}
			}
		}
		yT(n, "handleMutations"), document.addEventListener("focusin", e), document.addEventListener("focusout", t);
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
			sE.add(g);
			let e = document.activeElement;
			if (!c.contains(e)) {
				let t = new CustomEvent(bT, ST);
				c.addEventListener(bT, u), c.dispatchEvent(t), t.defaultPrevented || (eE(uE(nE(c)), { select: !0 }), document.activeElement === e && oE(c));
			}
			return () => {
				c.removeEventListener(bT, u);
				let t = c.ownerDocument, n = CustomEvent;
				setTimeout(() => {
					let r = new n(xT, ST);
					c.addEventListener(xT, d), c.dispatchEvent(r), r.defaultPrevented || oE(e ?? t.body, { select: !0 }), c.removeEventListener(xT, d), sE.remove(g);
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
			let t = e.currentTarget, [r, a] = tE(t);
			r && a ? !e.shiftKey && i === a ? (e.preventDefault(), n && oE(r, { select: !0 })) : e.shiftKey && i === r && (e.preventDefault(), n && oE(a, { select: !0 })) : i === t && e.preventDefault();
		}
	}, [
		n,
		r,
		g.paused
	]);
	return S.jsx(ww.div, {
		tabIndex: -1,
		...s,
		ref: p,
		onKeyDown: _
	});
}, "FocusScope")), wT = v.createContext(null);
function TT({ registry: e, children: t }) {
	return e ? S.jsx(wT.Provider, {
		value: e,
		children: t
	}) : t;
}
yT(TT, "FocusScopeBranchProvider");
function ET() {
	let [e, t] = v.useState([]);
	return {
		nodes: e,
		registry: v.useMemo(() => ({
			add: yT((e) => t((t) => t.includes(e) ? t : [...t, e]), "add"),
			remove: yT((e) => t((t) => t.filter((t) => t !== e)), "remove")
		}), [])
	};
}
yT(ET, "useFocusScopeBranchRegistry"), yT(function(e) {
	let t = v.useContext(wT);
	v.useEffect(() => {
		if (e && t) return t.add(e), () => t.remove(e);
	}, [e, t]);
}, "useFocusScopeBranch");
function eE(e, { select: t = !1 } = {}) {
	let n = document.activeElement;
	for (let r of e) if (oE(r, { select: t }), document.activeElement !== n) return;
}
yT(eE, "focusFirst");
function tE(e) {
	let t = nE(e);
	return [rE(t, e), rE(t.reverse(), e)];
}
yT(tE, "getTabbableEdges");
function nE(e) {
	let t = [], n = e.ownerDocument.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: yT((e) => {
		let t = e.tagName === "INPUT" && e.type === "hidden";
		return e.disabled || e.hidden || t ? NodeFilter.FILTER_SKIP : e.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	}, "acceptNode") });
	for (; n.nextNode();) t.push(n.currentNode);
	return t;
}
yT(nE, "getTabbableCandidates");
function rE(e, t) {
	let n = typeof t.checkVisibility == "function" && t.checkVisibility({ checkVisibilityCSS: !0 });
	for (let r of e) if (!(n ? !r.checkVisibility({ checkVisibilityCSS: !0 }) : iE(r, { upTo: t }))) return r;
}
yT(rE, "findVisible");
function iE(e, { upTo: t }) {
	if (getComputedStyle(e).visibility === "hidden") return !0;
	for (; e;) {
		if (t !== void 0 && e === t) return !1;
		if (getComputedStyle(e).display === "none") return !0;
		e = e.parentElement;
	}
	return !1;
}
yT(iE, "isHidden");
function aE(e) {
	return e.tagName === "INPUT" && typeof e.select == "function";
}
yT(aE, "isSelectableInput");
function oE(e, { select: t = !1 } = {}) {
	if (e && e.focus) {
		let n = (e.ownerDocument ?? document).activeElement;
		e.focus({ preventScroll: !0 }), e !== n && aE(e) && t && e.select();
	}
}
yT(oE, "focus");
var sE = cE();
function cE() {
	let e = [];
	return {
		add(t) {
			let n = e[0];
			t !== n && n?.pause(), e = lE(e, t), e.unshift(t);
		},
		remove(t) {
			e = lE(e, t), e[0]?.resume();
		}
	};
}
yT(cE, "createFocusScopesStack");
function lE(e, t) {
	let n = [...e], r = n.indexOf(t);
	return r !== -1 && n.splice(r, 1), n;
}
yT(lE, "arrayRemove");
function uE(e) {
	return e.filter((e) => e.tagName !== "A");
}
yT(uE, "removeLinks");
// node_modules/@radix-ui/react-portal/dist/index.mjs
var dE = Object.defineProperty, fE = v.forwardRef(((e, t) => dE(e, "name", {
	value: t,
	configurable: !0
}))(function(e, t) {
	let { container: n, ...r } = e, [i, a] = v.useState(!1);
	uC(() => a(!0), []);
	let o = n || i && globalThis?.document?.body;
	return o ? bv.createPortal(S.jsx(ww.div, {
		...r,
		ref: t
	}), o) : null;
}, "Portal")), pE = Object.defineProperty, mE = (e, t) => pE(e, "name", {
	value: t,
	configurable: !0
});
function hE(e, t) {
	return v.useReducer((e, n) => t[e][n] ?? e, e);
}
mE(hE, "useStateMachine");
var gE = mE((e) => {
	let { present: t, children: n } = e, r = _E(t), i = typeof n == "function" ? n({ present: r.isPresent }) : v.Children.only(n), a = yE(r.ref, xE(i));
	return typeof n == "function" || r.isPresent ? v.cloneElement(i, { ref: a }) : null;
}, "Presence");
function _E(e) {
	let [t, n] = v.useState(), r = v.useRef(null), i = v.useRef(e), a = v.useRef("none"), o = v.useRef(void 0), [s, c] = hE(e ? "mounted" : "unmounted", {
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
		s === "mounted" ? (a.current = o.current ?? bE(r.current), o.current = void 0) : a.current = "none";
	}, [s]), uC(() => {
		let t = r.current, n = i.current;
		if (n !== e) {
			let r = a.current, s = bE(t);
			e ? (o.current = s, c("MOUNT")) : s === "none" || t?.display === "none" ? c("UNMOUNT") : c(n && r !== s ? "ANIMATION_OUT" : "UNMOUNT"), i.current = e;
		}
	}, [e, c]), uC(() => {
		if (t) {
			let e, n = t.ownerDocument.defaultView ?? window, o = mE((a) => {
				let o = bE(r.current).includes(CSS.escape(a.animationName));
				if (a.target === t && o && (c("ANIMATION_END"), !i.current)) {
					let r = t.style.animationFillMode;
					t.style.animationFillMode = "forwards", e = n.setTimeout(() => {
						t.style.animationFillMode === "forwards" && (t.style.animationFillMode = r);
					});
				}
			}, "handleAnimationEnd"), s = mE((e) => {
				e.target === t && (a.current = bE(r.current));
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
				r.current = t, o.current = bE(t);
			} else r.current = null;
			n(e);
		}, [])
	};
}
mE(_E, "usePresence");
function vE(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
mE(vE, "setRef");
function yE(...e) {
	let t = v.useRef(e);
	return t.current = e, v.useCallback((e) => {
		let n = t.current, r = !1, i = n.map((t) => {
			let n = vE(t, e);
			return !r && typeof n == "function" && (r = !0), n;
		});
		if (r) return () => {
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				typeof t == "function" ? t() : vE(n[e], null);
			}
		};
	}, []);
}
mE(yE, "useStableComposedRefs");
function bE(e) {
	return e?.animationName || "none";
}
mE(bE, "getAnimationName");
function xE(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
mE(xE, "getElementRef");
// node_modules/@radix-ui/react-focus-guards/dist/index.mjs
var SE = Object.defineProperty, CE = (e, t) => SE(e, "name", {
	value: t,
	configurable: !0
}), wE = 0, TE = null;
CE(function(e) {
	return EE(), e.children;
}, "FocusGuards");
function EE() {
	v.useEffect(() => {
		TE ||= {
			start: eD(),
			end: eD()
		};
		let { start: e, end: t } = TE;
		return document.body.firstElementChild !== e && document.body.insertAdjacentElement("afterbegin", e), document.body.lastElementChild !== t && document.body.insertAdjacentElement("beforeend", t), wE++, () => {
			wE === 1 && (TE?.start.remove(), TE?.end.remove(), TE = null), wE = Math.max(0, wE - 1);
		};
	}, []);
}
CE(EE, "useFocusGuards");
function eD() {
	let e = document.createElement("span");
	return e.setAttribute("data-radix-focus-guard", ""), e.tabIndex = 0, e.style.outline = "none", e.style.opacity = "0", e.style.position = "fixed", e.style.pointerEvents = "none", e;
}
CE(eD, "createFocusGuard");
// node_modules/tslib/tslib.es6.mjs
var tD = function() {
	return (tD = Object.assign || function(e) {
		for (var t, n = 1, r = arguments.length; n < r; n++) for (var i in t = arguments[n]) Object.prototype.hasOwnProperty.call(t, i) && (e[i] = t[i]);
		return e;
	}).apply(this, arguments);
};
function nD(e, t) {
	var n = {};
	for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && t.indexOf(r) < 0 && (n[r] = e[r]);
	if (e != null && typeof Object.getOwnPropertySymbols == "function") for (var i = 0, r = Object.getOwnPropertySymbols(e); i < r.length; i++) t.indexOf(r[i]) < 0 && Object.prototype.propertyIsEnumerable.call(e, r[i]) && (n[r[i]] = e[r[i]]);
	return n;
}
function rD(e, t, n) {
	if (n || arguments.length === 2) for (var r = 0, i = t.length, a; r < i; r++) (a || !(r in t)) && (a ||= Array.prototype.slice.call(t, 0, r), a[r] = t[r]);
	return e.concat(a || Array.prototype.slice.call(t));
}
// node_modules/react-remove-scroll-bar/dist/es2015/constants.js
var iD = "right-scroll-bar-position", aD = "width-before-scroll-bar", oD = "with-scroll-bars-hidden", sD = "--removed-body-scroll-bar-size";
// node_modules/use-callback-ref/dist/es2015/assignRef.js
function cD(e, t) {
	return typeof e == "function" ? e(t) : e && (e.current = t), e;
}
// node_modules/use-callback-ref/dist/es2015/useRef.js
function lD(e, t) {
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
var uD = typeof window < "u" ? y.useLayoutEffect : y.useEffect, dD = new WeakMap();
function fD(e, t) {
	var n = lD(t || null, function(t) {
		return e.forEach(function(e) {
			return cD(e, t);
		});
	});
	return uD(function() {
		var t = dD.get(n);
		if (t) {
			var r = new Set(t), i = new Set(e), a = n.current;
			r.forEach(function(e) {
				i.has(e) || cD(e, null);
			}), i.forEach(function(e) {
				r.has(e) || cD(e, a);
			});
		}
		dD.set(n, e);
	}, [e]), n;
}
// node_modules/use-sidecar/dist/es2015/medium.js
function pD(e) {
	return e;
}
function mD(e, t) {
	t === void 0 && (t = pD);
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
var hD = function(e) {
	var t = e.sideCar, n = nD(e, ["sideCar"]);
	if (!t) throw Error("Sidecar: please provide `sideCar` property to import the right car");
	var r = t.read();
	if (!r) throw Error("Sidecar medium not found");
	return y.createElement(r, tD({}, n));
};
hD.isSideCarExport = !0;
// node_modules/react-remove-scroll/dist/es2015/medium.js
var gD = function(e) {
	e === void 0 && (e = {});
	var t = mD(null);
	return t.options = tD({
		async: !0,
		ssr: !1
	}, e), t;
}(), _D = function() {}, vD = y.forwardRef(function(e, t) {
	var n = y.useRef(null), r = y.useState({
		onScrollCapture: _D,
		onWheelCapture: _D,
		onTouchMoveCapture: _D
	}), i = r[0], a = r[1], o = e.forwardProps, s = e.children, c = e.className, l = e.removeScrollBar, u = e.enabled, d = e.shards, f = e.sideCar, p = e.noRelative, m = e.noIsolation, h = e.inert, g = e.allowPinchZoom, _ = e.as, v = _ === void 0 ? "div" : _, b = e.gapMode, x = nD(e, [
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
	]), S = f, C = fD([n, t]), w = tD(tD({}, x), i);
	return y.createElement(y.Fragment, null, u && y.createElement(S, {
		sideCar: gD,
		removeScrollBar: l,
		shards: d,
		noRelative: p,
		noIsolation: m,
		inert: h,
		setCallbacks: a,
		allowPinchZoom: !!g,
		lockRef: n,
		gapMode: b
	}), o ? y.cloneElement(y.Children.only(s), tD(tD({}, w), { ref: C })) : y.createElement(v, tD({}, w, {
		className: c,
		ref: C
	}), s));
});
vD.defaultProps = {
	enabled: !0,
	removeScrollBar: !0,
	inert: !1
}, vD.classNames = {
	fullWidth: aD,
	zeroRight: iD
};
var yD = function() {
	if (typeof __webpack_nonce__ < "u") return __webpack_nonce__;
};
// node_modules/react-style-singleton/dist/es2015/singleton.js
function bD() {
	if (!document) return null;
	var e = document.createElement("style");
	e.type = "text/css";
	var t = yD();
	return t && e.setAttribute("nonce", t), e;
}
var xD = function() {
	var e = 0, t = null;
	return {
		add: function(n) {
			e == 0 && (t = bD()) && (function(e, t) {
				e.styleSheet ? e.styleSheet.cssText = t : e.appendChild(document.createTextNode(t));
			}(t, n), function(e) {
				(document.head || document.getElementsByTagName("head")[0]).appendChild(e);
			}(t)), e++;
		},
		remove: function() {
			!--e && t && (t.parentNode && t.parentNode.removeChild(t), t = null);
		}
	};
}, SD = function() {
	var e = xD();
	return function(t, n) {
		y.useEffect(function() {
			return e.add(t), function() {
				e.remove();
			};
		}, [t && n]);
	};
}, CD = function() {
	var e = SD();
	return function(t) {
		return e(t.styles, t.dynamic), null;
	};
}, wD = {
	left: 0,
	top: 0,
	right: 0,
	gap: 0
}, TD = function(e) {
	return parseInt(e || "", 10) || 0;
}, ED = function(e) {
	var t = window.getComputedStyle(document.body), n = t[e === "padding" ? "paddingLeft" : "marginLeft"], r = t[e === "padding" ? "paddingTop" : "marginTop"], i = t[e === "padding" ? "paddingRight" : "marginRight"];
	return [
		TD(n),
		TD(r),
		TD(i)
	];
}, eO = function(e) {
	if (e === void 0 && (e = "margin"), typeof window > "u") return wD;
	var t = ED(e), n = document.documentElement.clientWidth, r = window.innerWidth;
	return {
		left: t[0],
		top: t[1],
		right: t[2],
		gap: Math.max(0, r - n + t[2] - t[0])
	};
}, tO = CD(), nO = "data-scroll-locked", rO = function(e, t, n, r) {
	var i = e.left, a = e.top, o = e.right, s = e.gap;
	return n === void 0 && (n = "margin"), `
  .${oD} {
   overflow: hidden ${r};
   padding-right: ${s}px ${r};
  }
  body[${nO}] {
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
  
  .${iD} {
    right: ${s}px ${r};
  }
  
  .${aD} {
    margin-right: ${s}px ${r};
  }
  
  .${iD} .${iD} {
    right: 0 ${r};
  }
  
  .${aD} .${aD} {
    margin-right: 0 ${r};
  }
  
  body[${nO}] {
    ${sD}: ${s}px;
  }
`;
}, iO = function() {
	var e = parseInt(document.body.getAttribute("data-scroll-locked") || "0", 10);
	return isFinite(e) ? e : 0;
}, aO = function() {
	y.useEffect(function() {
		return document.body.setAttribute(nO, (iO() + 1).toString()), function() {
			var e = iO() - 1;
			e <= 0 ? document.body.removeAttribute(nO) : document.body.setAttribute(nO, e.toString());
		};
	}, []);
}, oO = function(e) {
	var t = e.noRelative, n = e.noImportant, r = e.gapMode, i = r === void 0 ? "margin" : r;
	aO();
	var a = y.useMemo(function() {
		return eO(i);
	}, [i]);
	return y.createElement(tO, { styles: rO(a, !t, i, n ? "" : "!important") });
}, sO = !1;
if (typeof window < "u") try {
	var cO = Object.defineProperty({}, "passive", { get: function() {
		return sO = !0, !0;
	} });
	window.addEventListener("test", cO, cO), window.removeEventListener("test", cO, cO);
} catch {
	sO = !1;
}
var lO = sO ? { passive: !1 } : !1, uO = function(e) {
	return e.tagName === "TEXTAREA";
}, dO = function(e, t) {
	if (!(e instanceof Element)) return !1;
	var n = window.getComputedStyle(e);
	return n[t] !== "hidden" && !(n.overflowY === n.overflowX && !uO(e) && n[t] === "visible");
}, fO = function(e) {
	return dO(e, "overflowY");
}, pO = function(e) {
	return dO(e, "overflowX");
}, mO = function(e, t) {
	var n = t.ownerDocument, r = t;
	do {
		if (typeof ShadowRoot < "u" && r instanceof ShadowRoot && (r = r.host), _O(e, r)) {
			var i = vO(e, r);
			if (i[1] > i[2]) return !0;
		}
		r = r.parentNode;
	} while (r && r !== n.body);
	return !1;
}, hO = function(e) {
	return [
		e.scrollTop,
		e.scrollHeight,
		e.clientHeight
	];
}, gO = function(e) {
	return [
		e.scrollLeft,
		e.scrollWidth,
		e.clientWidth
	];
}, _O = function(e, t) {
	return e === "v" ? fO(t) : pO(t);
}, vO = function(e, t) {
	return e === "v" ? hO(t) : gO(t);
}, yO = function(e, t) {
	return e === "h" && t === "rtl" ? -1 : 1;
}, bO = function(e, t, n, r, i) {
	var a = yO(e, window.getComputedStyle(t).direction), o = a * r, s = n.target, c = t.contains(s), l = !1, u = o > 0, d = 0, f = 0;
	do {
		if (!s) break;
		var p = vO(e, s), m = p[0], h = p[1] - p[2] - a * m;
		(m || h) && _O(e, s) && (d += h, f += m);
		var g = s.parentNode;
		s = g && g.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? g.host : g;
	} while (!c && s !== document.body || c && (t.contains(s) || t === s));
	return (u && (i && Math.abs(d) < 1 || !i && o > d) || !u && (i && Math.abs(f) < 1 || !i && -o > f)) && (l = !0), l;
}, xO = function(e) {
	return "changedTouches" in e ? [e.changedTouches[0].clientX, e.changedTouches[0].clientY] : [0, 0];
}, SO = function(e) {
	return [e.deltaX, e.deltaY];
}, CO = function(e) {
	return e && "current" in e ? e.current : e;
}, wO = function(e, t) {
	return e[0] === t[0] && e[1] === t[1];
}, TO = function(e) {
	return `
  .block-interactivity-${e} {pointer-events: none;}
  .allow-interactivity-${e} {pointer-events: all;}
`;
}, EO = 0, ek = [], tk = function(e, t) {
	return e.useMedium(t), hD;
}(gD, function(e) {
	var t = y.useRef([]), n = y.useRef([0, 0]), r = y.useRef(), i = y.useState(EO++)[0], a = y.useState(CD)[0], o = y.useRef(e);
	y.useEffect(function() {
		o.current = e;
	}, [e]), y.useEffect(function() {
		if (e.inert) {
			document.body.classList.add(`block-interactivity-${i}`);
			var t = rD([e.lockRef.current], (e.shards || []).map(CO), !0).filter(Boolean);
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
		var i = xO(e), a = n.current, s = "deltaX" in e ? e.deltaX : a[0] - i[0], c = "deltaY" in e ? e.deltaY : a[1] - i[1], l, u = e.target, d = Math.abs(s) > Math.abs(c) ? "h" : "v";
		if ("touches" in e && d === "h" && u.type === "range") return !1;
		var f = window.getSelection(), p = f && f.anchorNode;
		if (p && (p === u || p.contains(u))) return !1;
		var m = mO(d, u);
		if (!m) return !0;
		if (m ? l = d : (l = d === "v" ? "h" : "v", m = mO(d, u)), !m) return !1;
		if (!r.current && "changedTouches" in e && (s || c) && (r.current = l), !l) return !0;
		var h = r.current || l;
		return bO(h, t, e, h === "h" ? s : c, !0);
	}, []), c = y.useCallback(function(e) {
		var n = e;
		if (ek.length && ek[ek.length - 1] === a) {
			var r = "deltaY" in n ? SO(n) : xO(n), i = t.current.filter(function(e) {
				return e.name === n.type && (e.target === n.target || n.target === e.shadowParent) && wO(e.delta, r);
			})[0];
			if (i && i.should) n.cancelable && n.preventDefault();
			else if (!i) {
				var c = (o.current.shards || []).map(CO).filter(Boolean).filter(function(e) {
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
		n.current = xO(e), r.current = void 0;
	}, []), d = y.useCallback(function(t) {
		l(t.type, SO(t), t.target, s(t, e.lockRef.current));
	}, []), f = y.useCallback(function(t) {
		l(t.type, xO(t), t.target, s(t, e.lockRef.current));
	}, []);
	y.useEffect(function() {
		return ek.push(a), e.setCallbacks({
			onScrollCapture: d,
			onWheelCapture: d,
			onTouchMoveCapture: f
		}), document.addEventListener("wheel", c, lO), document.addEventListener("touchmove", c, lO), document.addEventListener("touchstart", u, lO), function() {
			ek = ek.filter(function(e) {
				return e !== a;
			}), document.removeEventListener("wheel", c, lO), document.removeEventListener("touchmove", c, lO), document.removeEventListener("touchstart", u, lO);
		};
	}, []);
	var p = e.removeScrollBar, m = e.inert;
	return y.createElement(y.Fragment, null, m ? y.createElement(a, { styles: TO(i) }) : null, p ? y.createElement(oO, {
		noRelative: e.noRelative,
		gapMode: e.gapMode
	}) : null);
}), nk = y.forwardRef(function(e, t) {
	return y.createElement(vD, tD({}, e, {
		ref: t,
		sideCar: tk
	}));
});
nk.classNames = vD.classNames;
// node_modules/@radix-ui/utils/dist/aria-hidden.mjs
var rk = Object.defineProperty, ik = (e, t) => rk(e, "name", {
	value: t,
	configurable: !0
}), ak = new WeakMap(), ok = new WeakMap(), sk = 0, ck = new Map(), lk = new Set([
	"link",
	"meta",
	"noscript",
	"script",
	"style",
	"template"
]), uk = "[aria-live], [data-radix-aria-hidden-exclude]", dk = "radix-aria-hidden-exclude-mount", fk = "radix-aria-hidden-exclude-unmount";
ik(function(e) {
	e.dispatchEvent(new Event(dk, {
		bubbles: !0,
		composed: !0
	}));
}, "notifyExcludedElementMounted"), ik(function(e) {
	e.dispatchEvent(new Event(fk, {
		bubbles: !0,
		composed: !0
	}));
}, "notifyExcludedElementUnmounting");
function pk(e) {
	return e && (e.host || pk(e.parentNode));
}
ik(pk, "unwrapHost");
function mk(e, t) {
	let n = new Set();
	for (let r of t) if (e.contains(r)) n.add(r);
	else {
		let t = pk(r);
		t && e.contains(t) && n.add(t);
	}
	return n;
}
ik(mk, "correctTargets");
function hk(e, t, n, r) {
	let i = mk(t, e), a = ck.get(n) ?? new WeakMap();
	ck.set(n, a);
	let o = new Set(), s = new WeakSet(), c = new Set(i);
	for (let e of t.querySelectorAll(uk)) c.add(e);
	let l = new Set(), u = new Set(), d = !1;
	return f(t, c), sk++, t.addEventListener(dk, _), t.addEventListener(fk, v), () => {
		d = !0, t.removeEventListener(dk, _), t.removeEventListener(fk, v);
		for (let e of o) m(e);
		--sk || (ak = new WeakMap(), ok = new WeakMap(), ck.clear());
	};
	function f(e, t) {
		l = new Set(), u = new Set(c);
		for (let e of t) y(e);
		b(e), l.clear(), u.clear();
	}
	function p(e) {
		let t = e.getAttribute(r), i = r === "inert" ? t !== null : t !== null && t !== "false", s = (ak.get(e) || 0) + 1, c = (a.get(e) || 0) + 1;
		ak.set(e, s), a.set(e, c), o.add(e), s === 1 && i && ok.set(e, !0), c === 1 && e.setAttribute(n, "true"), i || e.setAttribute(r, "true");
	}
	function m(e) {
		let t = ak.get(e) - 1, i = a.get(e) - 1;
		ak.set(e, t), a.set(e, i), o.delete(e), t || (ok.has(e) || e.removeAttribute(r), ok.delete(e)), i || e.removeAttribute(n);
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
			for (let t of e.children) if (!lk.has(t.localName)) {
				if (l.has(t)) b(t);
				else try {
					p(t);
				} catch {}
			}
		}
	}
}
ik(hk, "applyAttributeToOthers");
function gk(e, t, n = "data-aria-hidden") {
	return hk(e, t, n, "aria-hidden");
}
ik(gk, "hideOthers");
function _k(e, t, n = "data-inert-ed") {
	return hk(e, t, n, "inert");
}
ik(_k, "inertOthers");
function vk() {
	return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
ik(vk, "supportsInert"), ik(function(e, t, n = "data-suppressed") {
	return (vk() ? _k : gk)(e, t, n);
}, "suppressOthers");
// node_modules/@radix-ui/react-dialog/dist/index.mjs
var yk = Object.defineProperty, bk = (e, t) => yk(e, "name", {
	value: t,
	configurable: !0
}), xk = "Dialog", [Sk, Ck] = cC(xk), [wk, Tk] = Sk(xk), Ek = bk((e) => {
	let { __scopeDialog: t, children: n, open: r, defaultOpen: i, onOpenChange: a, modal: o = !0 } = e, s = v.useRef(null), c = v.useRef(null), { nodes: l, registry: u } = ET(), [d, f] = wC({
		prop: r,
		defaultProp: i ?? !1,
		onChange: a,
		caller: xk
	}), p = hC(), m = hC(), [h, g] = v.useState(p), [_, y] = v.useState(m), [b, x] = v.useState(() => new Set()), [C, w] = v.useState(0);
	return S.jsx(wk, {
		scope: t,
		triggerRef: s,
		contentRef: c,
		contentId: _ || m,
		setContentId: y,
		titleId: h || p,
		setTitleId: g,
		descriptionIds: b,
		setDescriptionIds: x,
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
}, "Dialog"), eA = "DialogPortal", [tA, nA] = Sk(eA, { forceMount: void 0 }), rA = bk((e) => {
	let { __scopeDialog: t, forceMount: n, children: r, container: i } = e, a = Tk(eA, t);
	return S.jsx(tA, {
		scope: t,
		forceMount: n,
		children: v.Children.map(r, (e) => S.jsx(gE, {
			present: n || a.open,
			children: S.jsx(fE, {
				asChild: !0,
				container: i,
				children: e
			})
		}))
	});
}, "DialogPortal"), iA = "DialogOverlay", aA = v.forwardRef(bk(function(e, t) {
	let n = nA(iA, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = Tk(iA, e.__scopeDialog);
	return a.modal ? S.jsx(gE, {
		present: r || a.open,
		children: S.jsx(sA, {
			...i,
			ref: t
		})
	}) : null;
}, "DialogOverlay")), oA = pw("DialogOverlay.RemoveScroll"), sA = v.forwardRef(bk(function(e, t) {
	let { __scopeDialog: n, ...r } = e, i = Tk(iA, n), a = aC(t, fT());
	return S.jsx(nk, {
		as: oA,
		allowPinchZoom: !0,
		shards: v.useMemo(() => [i.contentRef, ...i.branchNodes.map((e) => ({ current: e }))], [i.contentRef, i.branchNodes]),
		children: S.jsx(ww.div, {
			"data-state": mA(i.open),
			...r,
			ref: a,
			style: {
				pointerEvents: "auto",
				...r.style
			}
		})
	});
}, "DialogOverlayImpl")), cA = "DialogContent", lA = v.forwardRef(bk(function(e, t) {
	let n = nA(cA, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = Tk(cA, e.__scopeDialog);
	return S.jsx(gE, {
		present: r || a.open,
		children: a.modal ? S.jsx(uA, {
			...i,
			ref: t
		}) : S.jsx(dA, {
			...i,
			ref: t
		})
	});
}, "DialogContent")), uA = v.forwardRef(bk(function(e, t) {
	let n = Tk(cA, e.__scopeDialog), r = v.useRef(null), i = aC(t, n.contentRef, r);
	return v.useEffect(() => {
		let e = r.current;
		if (e) {
			let t = e.ownerDocument;
			return gk(new Set([e]), t.body);
		}
	}, []), S.jsx(fA, {
		...e,
		ref: i,
		trapFocus: n.open,
		disableOutsidePointerEvents: n.open,
		onCloseAutoFocus: wS(e.onCloseAutoFocus, (e) => {
			e.preventDefault(), n.triggerRef.current?.focus();
		}),
		onPointerDownOutside: wS(e.onPointerDownOutside, (e) => {
			let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0;
			(t.button === 2 || n) && e.preventDefault();
		}),
		onFocusOutside: wS(e.onFocusOutside, (e) => e.preventDefault())
	});
}, "DialogContentModal")), dA = v.forwardRef(bk(function(e, t) {
	let n = Tk(cA, e.__scopeDialog), r = v.useRef(!1), i = v.useRef(!1);
	return S.jsx(fA, {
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
}, "DialogContentNonModal")), fA = v.forwardRef(bk(function(e, t) {
	let { __scopeDialog: n, trapFocus: r, onOpenAutoFocus: i, onCloseAutoFocus: a, "aria-describedby": o, children: s, id: c, ...l } = e, u = Tk(cA, n);
	EE();
	let { setContentId: d } = u;
	return uC(() => (d(hA(c) || void 0), () => d(void 0)), [c, d]), S.jsx(TT, {
		registry: u.branchRegistry,
		children: S.jsx(CT, {
			asChild: !0,
			loop: !0,
			trapped: r,
			branches: u.branchNodes,
			onMountAutoFocus: i,
			onUnmountAutoFocus: a,
			children: S.jsx(uT, {
				role: "dialog",
				id: u.contentId,
				"aria-labelledby": u.titlePresent ? u.titleId : void 0,
				"aria-describedby": u.descriptionPresent ? pA(o, ...u.descriptionIds) : o,
				"data-state": mA(u.open),
				...l,
				ref: t,
				deferPointerDownOutside: !0,
				onDismiss: () => u.onOpenChange(!1),
				children: s
			})
		})
	});
}, "DialogContentImpl"));
function pA(...e) {
	let t = new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
bk(pA, "concatAriaDescribedby");
function mA(e) {
	return e ? "open" : "closed";
}
bk(mA, "getState");
function hA(e) {
	return typeof e == "number" ? String(e) : e;
}
bk(hA, "toValidId");
// node_modules/cmdk/dist/index.mjs
var gA = "[cmdk-group=\"\"]", _A = "[cmdk-group-items=\"\"]", vA = "[cmdk-group-heading=\"\"]", yA = "[cmdk-item=\"\"]", bA = `${yA}:not([aria-disabled="true"])`, xA = "cmdk-item-select", SA = "data-value", CA = (e, t, n) => function(e, t, n) {
	return e = n && n.length > 0 ? `${e + " " + n.join(" ")}` : e, yS(e, t, bS(e), bS(t), 0, 0, {});
}(e, t, n), wA = v.createContext(void 0), TA = () => v.useContext(wA), EA = v.createContext(void 0), ej = () => v.useContext(EA), tj = v.createContext(void 0), nj = v.forwardRef((e, t) => {
	let n = gj(() => ({
		search: "",
		value: e.value ?? e.defaultValue ?? "",
		selectedItemId: void 0,
		filtered: {
			count: 0,
			items: new Map(),
			groups: new Set()
		}
	})), r = gj(() => new Set()), i = gj(() => new Map()), a = gj(() => new Map()), o = gj(() => new Set()), s = mj(e), { label: c, children: l, value: u, onValueChange: d, filter: f, shouldFilter: p, loop: m, disablePointerSelection: h = !1, vimBindings: g = !0, ..._ } = e, y = hC(), b = hC(), x = hC(), S = v.useRef(null), C = yj();
	hj(() => {
		if (u !== void 0) {
			let e = u.trim();
			n.current.value = e, w.emit();
		}
	}, [u]), hj(() => {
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
		let r = s.current?.filter ?? CA;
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
			let t = e.closest(_A);
			t ? t.appendChild(e.parentElement === t ? e : e.closest(`${_A} > *`)) : r.appendChild(e.parentElement === r ? e : e.closest(`${_A} > *`));
		}), t.sort((e, t) => t[1] - e[1]).forEach((e) => {
			let t = S.current?.querySelector(`${gA}[${SA}="${encodeURIComponent(e[0])}"]`);
			t?.parentElement.appendChild(t);
		});
	}
	function O() {
		let e = M().find((e) => e.getAttribute("aria-disabled") !== "true")?.getAttribute(SA);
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
		t && (t.parentElement?.firstChild === t && ((e = t.closest(gA)?.querySelector(vA)) == null || e.scrollIntoView({ block: "nearest" })), t.scrollIntoView({ block: "nearest" }));
	}
	function j() {
		return S.current?.querySelector(`${yA}[aria-selected="true"]`);
	}
	function M() {
		return Array.from(S.current?.querySelectorAll(bA) || []);
	}
	function N(e) {
		let t = M()[e];
		t && w.setState("value", t.getAttribute(SA));
	}
	function P(e) {
		var t;
		let n = j(), r = M(), i = r.findIndex((e) => e === n), a = r[i + e];
		(t = s.current) != null && t.loop && (a = i + e < 0 ? r[r.length - 1] : i + e === r.length ? r[0] : r[i + e]), a && w.setState("value", a.getAttribute(SA));
	}
	function ee(e) {
		let t = j()?.closest(gA), n;
		for (; t && !n;) t = e > 0 ? fj(t, gA) : pj(t, gA), n = t?.querySelector(bA);
		n ? w.setState("value", n.getAttribute(SA)) : P(e);
	}
	let F = () => N(M().length - 1), te = (e) => {
		e.preventDefault(), e.metaKey ? F() : e.altKey ? ee(1) : P(1);
	}, ne = (e) => {
		e.preventDefault(), e.metaKey ? N(0) : e.altKey ? ee(-1) : P(-1);
	};
	return v.createElement(ww.div, {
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
						let e = new Event(xA);
						t.dispatchEvent(e);
					}
				}
			}
		}
	}, v.createElement("label", {
		"cmdk-label": "",
		htmlFor: T.inputId,
		id: T.labelId,
		style: xj
	}, c), bj(e, (e) => v.createElement(EA.Provider, { value: w }, v.createElement(wA.Provider, { value: T }, e))));
}), rj = v.forwardRef((e, t) => {
	let n = hC(), r = v.useRef(null), i = v.useContext(tj), a = TA(), o = mj(e), s = o.current?.forceMount ?? i?.forceMount;
	hj(() => {
		if (!s) return a.item(n, i?.id);
	}, [s]);
	let c = vj(n, r, [
		e.value,
		e.children,
		r
	], e.keywords), l = ej(), u = _j((e) => e.value && e.value === c.current), d = _j((e) => s || a.filter() === !1 ? !0 : !e.search || e.filtered.items.get(n) > 0);
	v.useEffect(() => {
		let t = r.current;
		if (t && !e.disabled) return t.addEventListener(xA, f), () => t.removeEventListener(xA, f);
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
	return v.createElement(ww.div, {
		ref: iC(r, t),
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
}), ij = v.forwardRef((e, t) => {
	let { heading: n, children: r, forceMount: i, ...a } = e, o = hC(), s = v.useRef(null), c = v.useRef(null), l = hC(), u = TA(), d = _j((e) => i || u.filter() === !1 ? !0 : !e.search || e.filtered.groups.has(o));
	hj(() => u.group(o), []), vj(o, s, [
		e.value,
		e.heading,
		c
	]);
	let f = v.useMemo(() => ({
		id: o,
		forceMount: i
	}), [i]);
	return v.createElement(ww.div, {
		ref: iC(s, t),
		...a,
		"cmdk-group": "",
		role: "presentation",
		hidden: !d || void 0
	}, n && v.createElement("div", {
		ref: c,
		"cmdk-group-heading": "",
		"aria-hidden": !0,
		id: l
	}, n), bj(e, (e) => v.createElement("div", {
		"cmdk-group-items": "",
		role: "group",
		"aria-labelledby": n ? l : void 0
	}, v.createElement(tj.Provider, { value: f }, e))));
}), aj = v.forwardRef((e, t) => {
	let { alwaysRender: n, ...r } = e, i = v.useRef(null), a = _j((e) => !e.search);
	return !n && !a ? null : v.createElement(ww.div, {
		ref: iC(i, t),
		...r,
		"cmdk-separator": "",
		role: "separator"
	});
}), oj = v.forwardRef((e, t) => {
	let { onValueChange: n, ...r } = e, i = e.value != null, a = ej(), o = _j((e) => e.search), s = _j((e) => e.selectedItemId), c = TA();
	return v.useEffect(() => {
		e.value != null && a.setState("search", e.value);
	}, [e.value]), v.createElement(ww.input, {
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
}), sj = v.forwardRef((e, t) => {
	let { children: n, label: r = "Suggestions", ...i } = e, a = v.useRef(null), o = v.useRef(null), s = _j((e) => e.selectedItemId), c = TA();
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
	}, []), v.createElement(ww.div, {
		ref: iC(a, t),
		...i,
		"cmdk-list": "",
		role: "listbox",
		tabIndex: -1,
		"aria-activedescendant": s,
		"aria-label": r,
		id: c.listId
	}, bj(e, (e) => v.createElement("div", {
		ref: iC(o, c.listInnerRef),
		"cmdk-list-sizer": ""
	}, e)));
}), cj = v.forwardRef((e, t) => {
	let { open: n, onOpenChange: r, overlayClassName: i, contentClassName: a, container: o, ...s } = e;
	return v.createElement(Ek, {
		open: n,
		onOpenChange: r
	}, v.createElement(rA, { container: o }, v.createElement(aA, {
		"cmdk-overlay": "",
		className: i
	}), v.createElement(lA, {
		"aria-label": e.label,
		"cmdk-dialog": "",
		className: a
	}, v.createElement(nj, {
		ref: t,
		...s
	}))));
}), lj = v.forwardRef((e, t) => _j((e) => e.filtered.count === 0) ? v.createElement(ww.div, {
	ref: t,
	...e,
	"cmdk-empty": "",
	role: "presentation"
}) : null), uj = v.forwardRef((e, t) => {
	let { progress: n, children: r, label: i = "Loading...", ...a } = e;
	return v.createElement(ww.div, {
		ref: t,
		...a,
		"cmdk-loading": "",
		role: "progressbar",
		"aria-valuenow": n,
		"aria-valuemin": 0,
		"aria-valuemax": 100,
		"aria-label": i
	}, bj(e, (e) => v.createElement("div", { "aria-hidden": !0 }, e)));
}), dj = Object.assign(nj, {
	List: sj,
	Item: rj,
	Input: oj,
	Group: ij,
	Separator: aj,
	Dialog: cj,
	Empty: lj,
	Loading: uj
});
function fj(e, t) {
	let n = e.nextElementSibling;
	for (; n;) {
		if (n.matches(t)) return n;
		n = n.nextElementSibling;
	}
}
function pj(e, t) {
	let n = e.previousElementSibling;
	for (; n;) {
		if (n.matches(t)) return n;
		n = n.previousElementSibling;
	}
}
function mj(e) {
	let t = v.useRef(e);
	return hj(() => {
		t.current = e;
	}), t;
}
var hj = typeof window > "u" ? v.useEffect : v.useLayoutEffect;
function gj(e) {
	let t = v.useRef();
	return t.current === void 0 && (t.current = e()), t;
}
function _j(e) {
	let t = ej(), n = () => e(t.snapshot());
	return v.useSyncExternalStore(t.subscribe, n, n);
}
function vj(e, t, n, r = []) {
	let i = v.useRef(), a = TA();
	return hj(() => {
		var o;
		let s = (() => {
			for (let e of n) {
				if (typeof e == "string") return e.trim();
				if (typeof e == "object" && "current" in e) return e.current ? e.current.textContent?.trim() : i.current;
			}
		})(), c = r.map((e) => e.trim());
		a.value(e, s, c), (o = t.current) == null || o.setAttribute(SA, s), i.current = s;
	}), i;
}
var yj = () => {
	let [e, t] = v.useState(), n = gj(() => new Map());
	return hj(() => {
		n.current.forEach((e) => e()), n.current = new Map();
	}, [e]), (e, r) => {
		n.current.set(e, r), t({});
	};
};
function bj({ asChild: e, children: t }, n) {
	return e && v.isValidElement(t) ? v.cloneElement(function(e) {
		let t = e.type;
		return typeof t == "function" ? t(e.props) : "render" in t ? t.render(e.props) : e;
	}(t), { ref: t.ref }, n(t.props.children)) : n(t);
}
var xj = {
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
function Sj({ ...e }) {
	return S.jsx(wx, {
		"data-slot": "dialog",
		...e
	});
}
function Cj({ ...e }) {
	return S.jsx(ox, {
		"data-slot": "dialog-portal",
		...e
	});
}
function wj({ className: e, ...t }) {
	return S.jsx(vy, {
		"data-slot": "dialog-overlay",
		className: H("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 isolate z-50", e),
		...t
	});
}
function Tj({ className: e, children: t, showCloseButton: n = !0, ...r }) {
	return S.jsxs(Cj, { children: [S.jsx(wj, {}), S.jsxs(rx, {
		"data-slot": "dialog-content",
		className: H("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 ring-foreground/10 grid max-w-[calc(100%-2rem)] gap-4 rounded-xl p-4 text-sm ring-1 duration-100 sm:max-w-sm fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 outline-none", e),
		...r,
		children: [t, n && S.jsxs(yy, {
			"data-slot": "dialog-close",
			render: S.jsx(lu, {
				variant: "ghost",
				className: "absolute top-2 right-2",
				size: "icon-sm"
			}),
			children: [S.jsx(ii, {}), S.jsx("span", {
				className: "sr-only",
				children: "Close"
			})]
		})]
	})] });
}
function Ej({ className: e, ...t }) {
	return S.jsx("div", {
		"data-slot": "dialog-header",
		className: H("gap-2 flex flex-col", e),
		...t
	});
}
function eM({ className: e, showCloseButton: t = !1, children: n, ...r }) {
	return S.jsxs("div", {
		"data-slot": "dialog-footer",
		className: H("bg-muted/50 -mx-4 -mb-4 rounded-b-xl border-t p-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", e),
		...r,
		children: [n, t && S.jsx(yy, {
			render: S.jsx(lu, { variant: "outline" }),
			children: "Close"
		})]
	});
}
function tM({ className: e, ...t }) {
	return S.jsx(Tx, {
		"data-slot": "dialog-title",
		className: H("text-base leading-none font-medium ", e),
		...t
	});
}
function nM({ className: e, ...t }) {
	return S.jsx(by, {
		"data-slot": "dialog-description",
		className: H("text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3", e),
		...t
	});
}
// src/components/ui/input-group.tsx
function rM({ className: e, ...t }) {
	return S.jsx("div", {
		"data-slot": "input-group",
		role: "group",
		className: H("group/input-group border-input dark:bg-input/30 has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:border-ring has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-destructive/40 has-disabled:[&:not(:has([popover]_:disabled))]:bg-input/50 dark:has-disabled:[&:not(:has([popover]_:disabled))]:bg-input/80 h-8 rounded-lg border transition-colors in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:[&:not(:has([popover]_:disabled))]:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:ring-3 has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-3 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5 relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto", e),
		...t
	});
}
var iM = su("text-muted-foreground h-auto gap-2 py-1.5 text-sm font-medium group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4 flex cursor-text items-center justify-center select-none", {
	variants: { align: {
		"inline-start": "pl-2 has-[>button]:ml-[-0.3rem] has-[>kbd]:ml-[-0.15rem] order-first",
		"inline-end": "pr-2 has-[>button]:mr-[-0.3rem] has-[>kbd]:mr-[-0.15rem] order-last",
		"block-start": "px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2 order-first w-full justify-start",
		"block-end": "px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2 order-last w-full justify-start"
	} },
	defaultVariants: { align: "inline-start" }
});
function aM({ className: e, align: t = "inline-start", ...n }) {
	return S.jsx("div", {
		role: "group",
		"data-slot": "input-group-addon",
		"data-align": t,
		className: H(iM({ align: t }), e),
		onClick: (e) => {
			e.target.closest("button") || e.currentTarget.parentElement?.querySelector("input")?.focus();
		},
		...n
	});
}
// src/components/ui/command.tsx
function oM({ className: e, ...t }) {
	return S.jsx(dj, {
		"data-slot": "command",
		className: H("bg-popover text-popover-foreground rounded-xl! p-1 flex size-full flex-col overflow-hidden", e),
		...t
	});
}
function sM({ className: e, ...t }) {
	return S.jsx("div", {
		"data-slot": "command-input-wrapper",
		className: "p-1 pb-0",
		children: S.jsxs(rM, {
			className: "bg-input/30 border-input/30 h-8! rounded-lg! shadow-none! *:data-[slot=input-group-addon]:pl-2!",
			children: [S.jsx(dj.Input, {
				"data-slot": "command-input",
				className: H("w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50", e),
				...t
			}), S.jsx(aM, { children: S.jsx(pr, { className: "size-4 shrink-0 opacity-50" }) })]
		})
	});
}
function cM({ className: e, ...t }) {
	return S.jsx(dj.List, {
		"data-slot": "command-list",
		className: H("no-scrollbar max-h-72 scroll-py-1 outline-none overflow-x-hidden overflow-y-auto", e),
		...t
	});
}
function lM({ className: e, ...t }) {
	return S.jsx(dj.Empty, {
		"data-slot": "command-empty",
		className: H("py-6 text-center text-sm", e),
		...t
	});
}
function uM({ className: e, ...t }) {
	return S.jsx(dj.Group, {
		"data-slot": "command-group",
		className: H("text-foreground **:[[cmdk-group-heading]]:text-muted-foreground overflow-hidden p-1 **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium", e),
		...t
	});
}
function dM({ className: e, children: t, ...n }) {
	return S.jsxs(dj.Item, {
		"data-slot": "command-item",
		className: H("data-selected:bg-muted data-selected:text-foreground data-selected:*:[svg]:text-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! [&_svg:not([class*='size-'])]:size-4 group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", e),
		...n,
		children: [t, S.jsx(ut, { className: " ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" })]
	});
}
// node_modules/@base-ui/react/popover/root/PopoverRootContext.mjs
var fM = v.createContext(void 0);
function pM(e) {
	let t = v.useContext(fM);
	if (t === void 0 && !e) throw Error(ll(47));
	return t;
}
// node_modules/@base-ui/react/popover/store/PopoverStore.mjs
var mM = {
	...u6,
	disabled: (e) => e.disabled,
	instantType: (e) => e.instantType === "trigger-change" && !u6.open(e) ? void 0 : e.instantType,
	openMethod: (e) => e.openMethod,
	openChangeReason: (e) => e.openChangeReason,
	isPressOpenedByTrigger: (e, t) => e.openChangeReason === "trigger-press" && u6.isOpenedByTrigger(e, t),
	isTouchPressOpen: (e, t) => t && e.openMethod === "touch" && e.openChangeReason === "trigger-press",
	hasTriggerFocusGuards: (e, t) => u6.isOpenedByTrigger(e, t) && !e.focusManagerModal,
	modal: (e) => e.modal,
	titleElementId: (e) => e.titleElementId,
	descriptionElementId: (e) => e.descriptionElementId,
	openOnHover: (e) => e.openOnHover,
	closeDelay: (e) => e.closeDelay,
	adaptiveOrigin: (e) => e.adaptiveOrigin
}, hM = class extends n6 {
	constructor(e, t, n) {
		let r = new m3();
		super(gM(e, r, t, n), _M(r), mM);
	}
	setOpen = (e, t) => {
		let n = t.reason === ay, r = t.reason === "trigger-press" && t.event.detail === 0, i = !e && (t.reason === "escape-key" || t.reason == null), a = s3(t), o = this.select("activeTriggerId");
		if (!e && t.reason === "close-press" && t.trigger == null && o != null && (t.trigger = this.context.triggerElements.getById(o) ?? this.select("activeTriggerElement") ?? void 0), this.context.onOpenChange?.(e, t), t.isCanceled) return;
		this.state.floatingRootContext.dispatchOpenChange(e, t);
		let s = () => {
			let n = o3(this.state, e, t.trigger, a());
			n.openChangeReason = t.reason, this.update(n);
		}, c;
		n ? (this.context.stickIfOpen = !0, this.context.stickIfOpenTimeout.start(500, () => {
			this.context.stickIfOpen = !1;
		}), bv.flushSync(s)) : s(), r ? c = "click" : i ? c = "dismiss" : t.reason === "focus-out" && (c = "focus"), this.set("instantType", c);
	};
};
function gM(e, t, n, r = !1) {
	let i = {
		...a6(t, n, r),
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
function _M(e) {
	return {
		popupRef: v.createRef(),
		onOpenChange: void 0,
		onOpenChangeComplete: void 0,
		triggerFocusTargetRef: v.createRef(),
		beforeTriggerFocusGuardRef: v.createRef(),
		beforeContentFocusGuardRef: v.createRef(),
		stickIfOpenTimeout: new fv(),
		stickIfOpen: !0,
		triggerElements: e
	};
}
// node_modules/@base-ui/react/popover/root/PopoverRoot.mjs
var vM = x3(function({ props: e }) {
	let { children: t, open: n, defaultOpen: r = !1, onOpenChange: i, onOpenChangeComplete: a, modal: o = !1, handle: s, triggerId: c, defaultTriggerId: l = null } = e, u = function(e, t) {
		let n = n3((e, n) => new hM(t, e, n));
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
	u.useContextCallback("onOpenChange", i), u.useContextCallback("onOpenChangeComplete", a), p3(u, d), u3(u);
	let { forceUnmount: m } = d3(d, u, () => {
		u.context.stickIfOpen = !0, u.set("openChangeReason", null);
	});
	u.useSyncedValues({ modal: o }), v.useEffect(() => {
		d || u.context.stickIfOpenTimeout.clear();
	}, [u, d]), v.useImperativeHandle(e.actionsRef, () => ({
		unmount: m,
		close: () => u.setOpen(!1, ny(fy))
	}), [m, u]);
	let h = d || f || s != null;
	return S.jsxs(fM.Provider, {
		value: u,
		children: [
			s && S.jsx(r3, {
				handle: s,
				store: u
			}),
			h && S.jsx(bM, {
				store: u,
				modal: o
			}),
			typeof t == "function" ? t({ payload: p }) : t
		]
	});
});
function yM(e) {
	return pM(!0) ? S.jsx(vM, { props: e }) : S.jsx(u4, { children: S.jsx(vM, { props: e }) });
}
function bM({ store: e, modal: t }) {
	let n = w4(e.useState("floatingRootContext"), { outsidePressEvent: {
		mouse: t === "trap-focus" ? "sloppy" : "intentional",
		touch: "sloppy"
	} }), r = n.reference;
	return f3(e, {
		activeTriggerProps: r,
		inactiveTriggerProps: r,
		popupProps: n.floating
	}), null;
}
// node_modules/@base-ui/react/utils/popups/useTriggerFocusGuards.mjs
function xM(e, t) {
	function n(n, r, i) {
		let a = n.currentTarget;
		bv.flushSync(() => {
			e.setOpen(!1, ny(ly, n.nativeEvent, a));
		}), sv(a.isConnected ? a : t.current, r, i)?.focus();
	}
	return {
		handlePreFocusGuardFocus: function(t) {
			n(t, -1, e.select("positionerElement"));
		},
		handleFocusTargetFocus: function(t) {
			let r = e.select("positionerElement");
			r && cv(t, r) ? e.context.beforeContentFocusGuardRef.current?.focus() : n(t, 1, r);
		}
	};
}
// node_modules/@base-ui/react/popover/trigger/PopoverTrigger.mjs
var SM = S3(function(e, t) {
	let { render: n, className: r, style: i, disabled: a = !1, nativeButton: o = !0, handle: s, payload: c, openOnHover: l = !1, delay: u = 300, closeDelay: d = 0, id: f, ...p } = e, m = pM(!0), h = d6(s) ?? m;
	if (!h) throw Error(ll(74));
	let g = Sg(f), _ = h.useState("isTriggerActive", g), y = h.useState("floatingRootContext"), b = h.useState("isOpenedByTrigger", g), x = h.useState("triggerPopupId", g), C = v.useRef(null), { registerTrigger: w, isMountedByThisTrigger: T } = l3(g, C, h, {
		payload: c,
		disabled: a,
		openOnHover: l,
		closeDelay: d
	}), E = h.useState("isPressOpenedByTrigger", g), D = h.useState("isTouchPressOpen", l), O = h.useState("hasTriggerFocusGuards", g), k = x6(y, {
		enabled: !a && l && !D,
		mouseOnly: !0,
		move: !1,
		handleClose: tb(),
		restMs: u,
		delay: { close: d },
		triggerElementRef: C,
		isActiveTrigger: _,
		isClosing: () => h.select("transitionStatus") === "ending"
	}), A = y4(y, { stickIfOpen: U(() => h.context.stickIfOpen) }), j = function(e, t) {
		let { onClick: n, onPointerDown: r } = Ex(U((n, r) => {
			(typeof e == "function" ? e() : e) || t(r || (o_ ? "touch" : ""));
		}));
		return v.useMemo(() => ({
			onClick: n,
			onPointerDown: r
		}), [n, r]);
	}(() => h.select("open"), (e) => {
		h.set("openMethod", e);
	}), M = h.useState("triggerProps", T), { getButtonProps: N, buttonRef: P } = hl({
		disabled: a,
		native: o
	}), ee = { open(e) {
		return E ? n1.open(e) : t1.open(e);
	} }, { handlePreFocusGuardFocus: F, handleFocusTargetFocus: te } = xM(h, C), ne = El("button", e, {
		state: {
			disabled: a,
			open: b
		},
		ref: [
			P,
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
				[x2]: "",
				id: g,
				"aria-haspopup": "dialog",
				"aria-expanded": b,
				"aria-controls": x
			},
			p,
			N
		],
		stateAttributesMapping: ee
	}), re = S.jsx(v.Fragment, { children: ne }, g);
	return O ? S.jsxs(v.Fragment, { children: [
		S.jsx(a2, {
			ref: h.context.beforeTriggerFocusGuardRef,
			onFocus: F
		}),
		re,
		S.jsx(a2, {
			ref: h.context.triggerFocusTargetRef,
			onFocus: te
		})
	] }) : re;
}), CM = v.createContext(void 0);
function wM() {
	let e = v.useContext(CM);
	if (e === void 0) throw Error(ll(45));
	return e;
}
// node_modules/@base-ui/react/popover/portal/PopoverPortal.mjs
var TM = v.forwardRef(function(e, t) {
	let { keepMounted: n = !1, ...r } = e;
	return pM().useState("mounted") || n ? S.jsx(CM.Provider, {
		value: n,
		children: S.jsx(t4, {
			ref: t,
			...r
		})
	}) : null;
}), EM = v.createContext(void 0);
function eN() {
	let e = v.useContext(EM);
	if (!e) throw Error(ll(46));
	return e;
}
// node_modules/@base-ui/react/internals/useTriggerSwitchTransition.mjs
function tN(e) {
	let { store: t, domReference: n, positionerElement: r, open: i } = e, a = v.useRef(null), o = v.useRef(null), s = Cv(r);
	W(() => {
		i || (o.current?.abort(), o.current = null, t.state.instantType === "trigger-change" && t.set("instantType", void 0));
	}, [i, t]), W(() => {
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
var nN = 20;
function rN(e, t, n, r) {
	let [i, a] = v.useState(!1);
	W(() => {
		if (!e || !t || n == null) {
			a(!1);
			return;
		}
		let r = pl(n).documentElement.clientWidth, i = n.offsetWidth;
		a(r > 0 && i > 0 && i >= r - nN);
	}, [
		e,
		t,
		n
	]), _x(e && (!t || i), r);
}
// node_modules/@base-ui/react/popover/positioner/PopoverPositioner.mjs
var iN = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, anchor: a, positionMethod: o, side: s, align: c, sideOffset: l, alignOffset: u, collisionBoundary: d = "clipping-ancestors", collisionPadding: f, arrowPadding: p, sticky: m, disableAnchorTracking: h = !1, collisionAvoidance: g = S2, ..._ } = e, v = pM(), y = wM(), b = c4(), x = v.useState("floatingRootContext"), C = v.useState("mounted"), w = v.useState("open"), T = v.useState("openChangeReason"), E = v.useState("activeTriggerElement"), D = v.useState("modal"), O = v.useState("openMethod"), k = v.useState("positionerElement"), A = v.useState("instantType"), j = v.useState("transitionStatus"), M = d7({
		anchor: a,
		floatingRootContext: x,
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
	tN({
		store: v,
		domReference: x.useState("domReferenceElement"),
		positionerElement: k,
		open: w
	});
	let N = D === !0 && T !== "trigger-hover";
	rN(w && N, O === "touch", k, E);
	let P = v.useStateSetter("positionerElement"), ee = h7(e, {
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
		hidden: !C,
		inert: !w
	});
	return S.jsxs(EM.Provider, {
		value: M,
		children: [C && N && S.jsx(ax, {
			inert: ix(!w),
			cutout: E
		}), S.jsx(l4, {
			id: b,
			children: ee
		})]
	});
}), aN = v.createContext(void 0);
function oN(e) {
	let t = v.useContext(aN);
	if (t === void 0 && !e) throw Error(ll(69));
	return t;
}
// node_modules/@base-ui/react/utils/closePart.mjs
var sN = v.createContext(void 0), cN = v.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, initialFocus: a, finalFocus: o, ...s } = e, c = pM(), l = eN(), u = oN(!0) != null, { context: d, hasClosePart: f } = function() {
		let [e, t] = v.useState(0), n = U(() => (t((e) => e + 1), () => {
			t((e) => Math.max(0, e - 1));
		}));
		return {
			context: v.useMemo(() => ({ register: n }), [n]),
			hasClosePart: e > 0
		};
	}(), p = c.useState("open"), m = c.useState("openMethod"), h = c.useState("instantType"), g = c.useState("transitionStatus"), _ = c.useState("popupProps"), y = c.useState("titleElementId"), b = c.useState("descriptionElementId"), x = c.useState("modal"), C = c.useState("mounted"), w = c.useState("openChangeReason"), T = c.useState("activeTriggerElement"), E = c.useState("floatingRootContext"), D = E.useState("floatingId"), O = c.useState("disabled"), k = c.useState("openOnHover"), A = c.useState("closeDelay");
	wv({
		open: p,
		ref: c.context.popupRef,
		onComplete() {
			p && c.context.onOpenChangeComplete?.(!0);
		}
	}), y6(E, {
		enabled: k && !O,
		closeDelay: A
	});
	let j = a === void 0 ? t3(c.context.popupRef) : a, M = x !== !1 && f;
	c.useSyncedValue("focusManagerModal", M);
	let N = c.useStateSetter("popupElement"), P = El("div", e, {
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
				...e3,
				"aria-labelledby": y,
				"aria-describedby": b,
				onKeyDown(e) {
					u && E8.has(e.key) && e.stopPropagation();
				}
			},
			m7(g),
			s
		],
		stateAttributesMapping: i1
	});
	return S.jsx(v4, {
		context: E,
		openInteractionType: m,
		modal: M,
		disabled: !C || w === "trigger-hover",
		initialFocus: j,
		returnFocus: o,
		restoreFocus: "popup",
		getInsideElements: () => [c.context.beforeTriggerFocusGuardRef.current],
		previousFocusableElement: Ss(T) ? T : void 0,
		nextFocusableElement: c.context.triggerFocusTargetRef,
		beforeContentFocusGuardRef: c.context.beforeContentFocusGuardRef,
		children: S.jsx(sN.Provider, {
			value: d,
			children: P
		})
	});
});
// src/components/ui/popover.tsx
function lN({ ...e }) {
	return S.jsx(yM, {
		"data-slot": "popover",
		...e
	});
}
function uN({ ...e }) {
	return S.jsx(SM, {
		"data-slot": "popover-trigger",
		...e
	});
}
function dN({ className: e, align: t = "center", alignOffset: n = 0, side: r = "bottom", sideOffset: i = 4, ...a }) {
	return S.jsx(TM, { children: S.jsx(iN, {
		align: t,
		alignOffset: n,
		side: r,
		sideOffset: i,
		className: "isolate z-50",
		children: S.jsx(cN, {
			"data-slot": "popover-content",
			className: H("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 flex flex-col gap-2.5 rounded-lg p-2.5 text-sm shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 w-72 origin-(--transform-origin) outline-hidden", e),
			...a
		})
	}) });
}
// src/components/workbench/picker.tsx
function fN({ name: e, options: t, value: n, onChange: r, placeholder: i = "Choose", label: a, variant: o = "field", search: s, className: c }) {
	let [l, u] = v.useState(!1), d = t.find((e) => e.value === n), f = [...new Set(t.map((e) => e.group ?? ""))], p = s ?? t.length > 7;
	return S.jsxs(lN, {
		open: l,
		onOpenChange: u,
		children: [S.jsxs(uN, {
			"aria-label": typeof a == "string" && o !== "chip" ? `${a}: ${d?.label ?? i}` : void 0,
			className: H("inline-flex min-w-0 items-center gap-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", o === "chip" ? "h-8 rounded-full bg-muted px-3 hover:bg-accent" : "h-9 w-full max-w-md justify-between rounded-md border bg-background px-3 hover:bg-accent/50", c),
			children: [
				d?.icon && S.jsx(d.icon, { className: "size-4 shrink-0 text-muted-foreground" }),
				a && o === "chip" && S.jsxs(S.Fragment, { children: [S.jsx("span", {
					className: "text-muted-foreground",
					children: a
				}), " "] }),
				S.jsx("span", {
					className: H("truncate", !d && "text-muted-foreground"),
					children: d?.label ?? i
				}),
				S.jsx(gt, { className: "ml-auto size-3.5 shrink-0 opacity-50" })
			]
		}), S.jsx(dN, {
			align: "start",
			className: "w-72 p-0",
			children: S.jsxs(oM, { children: [p && S.jsx(sM, { placeholder: "Search" }), S.jsxs(cM, { children: [S.jsx(lM, { children: "No match." }), f.map((i) => S.jsx(uM, {
				heading: i || void 0,
				children: t.filter((e) => (e.group ?? "") === i).map((t) => S.jsxs(dM, {
					value: `${t.label} ${t.description ?? ""} ${(t.keywords ?? []).join(" ")}`,
					onSelect: () => {
						K(`pick.${e}`, { value: t.value }), r(t.value), u(!1);
					},
					className: "items-start gap-2 py-2",
					children: [
						t.icon ? S.jsx(t.icon, { className: "mt-0.5 size-4 shrink-0 text-muted-foreground" }) : null,
						S.jsxs("span", {
							className: "min-w-0 flex-1",
							children: [S.jsx("span", {
								className: "block truncate",
								children: t.label
							}), t.description && S.jsx("span", {
								className: "block truncate text-xs text-muted-foreground",
								children: t.description
							})]
						}),
						S.jsx(ut, { className: H("mt-0.5 size-4 shrink-0", t.value === n ? "opacity-100 text-primary" : "opacity-0") })
					]
				}, t.value))
			}, i || "all"))] })] })
		})]
	});
}
// src/components/workbench/sparkline.tsx
function pN({ data: e, className: t, label: n, series: r, format: i = String }) {
	if (e.length < 2) return null;
	let a = Math.max(...e), o = Math.min(...e), s = (e) => 34 - (e - o) / (a - o || 1) * 30, c = e.map((t, n) => `${n / (e.length - 1) * 120},${s(t)}`).join(" "), l = e[0], u = e[e.length - 1], d = n && `${n}: ${u > l ? "up" : u < l ? "down" : "flat"} from ${i(l)} to ${i(u)}, low ${i(o)}, high ${i(a)}`, f = r ? {
		stroke: `var(--chart-${r})`,
		fill: `var(--chart-${r})`
	} : void 0;
	return S.jsxs("svg", {
		viewBox: "0 0 120 36",
		preserveAspectRatio: "none",
		className: H("h-9 w-28", t),
		...d ? {
			role: "img",
			"aria-label": d
		} : { "aria-hidden": !0 },
		children: [S.jsx("polyline", {
			points: `0,36 ${c} 120,36`,
			className: H("stroke-none", !f && "fill-primary/10"),
			style: f && {
				fill: f.fill,
				fillOpacity: .12
			}
		}), S.jsx("polyline", {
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
function mN({ stat: e, className: t, style: n }) {
	let { label: r, value: i, detail: a, trend: o, delta: s, live: c, loading: l, error: u } = e, d = i == null || i === "";
	return S.jsxs("div", {
		className: H("wb-enter wb-lift wb-hover-lift min-w-0 rounded-2xl bg-card p-4 md:p-5", t),
		style: n,
		children: [
			S.jsxs("div", {
				className: "flex items-start justify-between",
				children: [S.jsx("div", {
					className: "text-sm font-medium text-muted-foreground",
					children: r
				}), c && S.jsxs(S.Fragment, { children: [S.jsx("span", {
					className: "wb-live size-2 rounded-full bg-primary",
					"aria-hidden": !0
				}), S.jsx("span", {
					className: "sr-only",
					children: "live"
				})] })]
			}),
			S.jsxs("div", {
				className: "mt-2 flex items-end justify-between gap-3",
				children: [l ? S.jsx(du, { label: `Loading ${r}` }) : S.jsx("div", {
					className: "wb-num shrink-0 whitespace-nowrap font-display text-3xl font-semibold leading-none tracking-tight md:text-4xl",
					"data-empty": d || u ? "" : void 0,
					children: d || u ? "—" : i
				}), o && !l && !u && S.jsx(pN, {
					data: o,
					className: "w-auto min-w-0 max-w-28 flex-1"
				})]
			}),
			u ? S.jsx("div", {
				role: "alert",
				className: "mt-3 text-sm text-destructive",
				children: u
			}) : (a || s !== void 0 || d) && !l && S.jsxs("div", {
				className: "mt-3 flex items-center gap-1 text-sm text-muted-foreground",
				children: [s !== void 0 && s !== 0 && (s > 0 ? S.jsx(nt, { className: "size-4 text-primary" }) : S.jsx(ye, { className: "size-4 text-muted-foreground" })), d && !a ? "No data yet" : a]
			})
		]
	});
}
function hN({ stats: e }) {
	return S.jsx("div", {
		className: H("grid grid-cols-2 gap-3 md:gap-4", e.length === 3 && "lg:grid-cols-3", e.length >= 4 && "lg:grid-cols-4"),
		children: e.map((e, t) => S.jsx(mN, {
			stat: e,
			style: { animationDelay: `${t * 70}ms` }
		}, String(e.label)))
	});
}
// src/components/workbench/copy.ts
async function gN(e) {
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
var _N = {
	danger: {
		badge: "bg-[var(--wb-s-red-bg,color-mix(in_oklab,var(--destructive),transparent_88%))] text-[var(--wb-s-red,var(--destructive))]",
		bar: "bg-[var(--wb-s-red,var(--destructive))]",
		icon: ei
	},
	warn: {
		badge: "bg-[var(--wb-s-amber-bg,var(--muted))] text-[var(--wb-s-amber,var(--foreground))]",
		bar: "bg-[var(--wb-s-amber,var(--foreground))]",
		icon: St
	},
	info: {
		badge: "bg-[var(--wb-s-blue-bg,var(--muted))] text-[var(--wb-s-blue,var(--foreground))]",
		bar: "bg-[var(--wb-s-blue,var(--primary))]",
		icon: vn
	},
	note: {
		badge: "bg-muted text-muted-foreground",
		bar: "bg-muted-foreground/50",
		icon: vn
	}
};
function vN(e, t = 60) {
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
function yN({ path: e }) {
	let [t, n] = v.useState(!1);
	return S.jsxs("li", {
		className: "flex min-w-0 items-center gap-1",
		children: [S.jsx("code", {
			title: e,
			className: "min-w-0 truncate rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs",
			children: vN(e)
		}), S.jsx(lu, {
			type: "button",
			variant: "ghost",
			size: "icon",
			className: "wb-press size-8 shrink-0 text-muted-foreground",
			onClick: () => {
				K("issue.copy-path", { path: e }), gN(e).then((e) => {
					e && (n(!0), setTimeout(() => n(!1), 1400));
				});
			},
			"aria-label": t ? "Copied" : `Copy ${e}`,
			children: t ? S.jsx(ut, { className: "size-3.5" }) : S.jsx(rn, { className: "size-3.5" })
		})]
	});
}
function bN({ issue: e, kind: t }) {
	let [n, r] = v.useState(!1), i = v.useId(), a = _N[t.tone], o = !!(e.why || e.fix || e.paths?.length || e.actions);
	return S.jsxs("li", {
		"data-kind": e.kind,
		"data-issue": e.id,
		className: "relative",
		children: [
			S.jsx("span", {
				"aria-hidden": !0,
				className: H("absolute inset-y-3 left-0 w-0.5 rounded-full", a.bar)
			}),
			S.jsxs("button", {
				type: "button",
				"aria-expanded": o ? n : void 0,
				"aria-controls": o ? i : void 0,
				disabled: !o,
				onClick: () => {
					K(n ? "issue.close" : "issue.open", {
						id: e.id,
						kind: e.kind
					}), r(!n);
				},
				className: "wb-press grid w-full grid-cols-[1fr_auto] items-start gap-x-3 gap-y-1 px-5 py-3 text-left transition-[background-color] duration-[var(--wb-dur,180ms)] hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:cursor-default disabled:hover:bg-transparent sm:grid-cols-[7.5rem_1fr_auto] sm:items-center",
				children: [
					S.jsxs("span", {
						className: H("inline-flex w-fit items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-semibold", a.badge),
						children: [S.jsx(a.icon, {
							className: "size-3",
							"aria-hidden": !0
						}), t.label]
					}),
					S.jsxs("span", {
						className: "col-span-2 row-start-2 min-w-0 sm:col-span-1 sm:row-start-auto",
						children: [S.jsx("span", {
							className: "text-pretty text-sm font-medium",
							children: e.title
						}), e.scope && S.jsx("span", {
							className: "ml-2 inline-flex whitespace-nowrap rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground",
							children: e.scope
						})]
					}),
					o ? S.jsx(ft, {
						"aria-hidden": !0,
						className: H("col-start-2 row-start-1 size-4 justify-self-end text-muted-foreground transition-transform duration-[var(--wb-dur,180ms)] sm:col-start-auto sm:row-start-auto", n && "rotate-180")
					}) : S.jsx("span", {})
				]
			}),
			o && n && S.jsxs("div", {
				id: i,
				className: "space-y-2 px-5 pb-4 text-sm sm:pl-[calc(7.5rem+2rem)]",
				children: [
					e.why && S.jsx("p", {
						className: "text-muted-foreground",
						children: e.why
					}),
					e.fix && S.jsxs("p", { children: [S.jsx("span", {
						className: "font-semibold",
						children: "What to do: "
					}), e.fix] }),
					e.paths && e.paths.length > 0 && S.jsx("ul", {
						"aria-label": "Where",
						className: "space-y-0.5",
						children: e.paths.map((e) => S.jsx(yN, { path: e }, e))
					}),
					e.actions && S.jsx("div", {
						className: "flex flex-wrap gap-x-4 gap-y-1 pt-1 text-sm",
						children: e.actions
					})
				]
			})
		]
	});
}
function xN({ title: e = "Needs attention", id: t, issues: n, kinds: r, limit: i = 6, empty: a, loading: o, error: s, onRetry: c, className: l }) {
	let [u, d] = v.useState(null), [f, p] = v.useState(!1), m = Object.keys(r), h = (e) => {
		let t = m.indexOf(e);
		return t < 0 ? m.length : t;
	}, g = n.map((e, t) => [e, t]).sort((e, t) => h(e[0].kind) - h(t[0].kind) || e[1] - t[1]).map(([e]) => e), _ = m.map((e) => [e, g.filter((t) => t.kind === e).length]).filter(([, e]) => e > 0), y = u !== null && _.some(([e]) => e === u) ? u : null, b = y ? g.filter((e) => e.kind === y) : g, x = f ? b : b.slice(0, i), C = {
		label: "Issue",
		tone: "note"
	}, w = (e, t, n) => S.jsxs("button", {
		type: "button",
		"aria-pressed": y === e,
		onClick: () => {
			K("issues.filter", { kind: e }), d(e), p(!1);
		},
		className: H("wb-press inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-[background-color,color] duration-[var(--wb-dur,180ms)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", y === e ? "border-foreground bg-foreground text-background" : "bg-card text-foreground hover:bg-muted"),
		children: [
			e && S.jsx("span", {
				"aria-hidden": !0,
				className: H("size-1.5 rounded-full", _N[(r[e] ?? C).tone].bar)
			}),
			t,
			" ",
			S.jsx("span", {
				className: "wb-num tabular-nums opacity-70",
				children: n
			})
		]
	}, e ?? "all");
	return S.jsxs("section", {
		"aria-labelledby": t,
		className: H("wb-enter rounded-2xl bg-card ring-1 ring-border", l),
		"data-state": o ? "loading" : s ? "error" : n.length ? "issues" : "clear",
		children: [S.jsxs("div", {
			className: "flex flex-wrap items-center gap-x-3 gap-y-2 px-5 pb-3 pt-4",
			children: [S.jsx("h2", {
				id: t,
				tabIndex: -1,
				className: "text-balance font-display text-xl font-bold tracking-tight focus:outline-none",
				children: e
			}), !o && !s && S.jsx("span", {
				className: "wb-num rounded-full bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums",
				"data-count": t,
				children: n.length
			})]
		}), s ? S.jsx(fu, {
			name: "issues",
			title: "Issues didn’t load",
			body: s,
			onRetry: c
		}) : o ? S.jsx(uu, {
			label: "Loading issues",
			rows: 3
		}) : n.length === 0 ? a ?? S.jsx(fs, {
			icon: S.jsx(ut, { className: "size-5" }),
			title: "Nothing needs attention",
			body: "Issues show up here as soon as a check finds one."
		}) : S.jsxs(S.Fragment, { children: [
			_.length > 1 && S.jsxs("div", {
				role: "group",
				"aria-label": "Show only",
				className: "flex flex-wrap gap-2 px-5 pb-3",
				children: [w(null, "All", n.length), _.map(([e, t]) => w(e, t === 1 ? (r[e] ?? C).label : (r[e] ?? C).plural ?? (r[e] ?? C).label, t))]
			}),
			S.jsx("ol", {
				className: "divide-y border-t",
				children: x.map((e) => S.jsx(bN, {
					issue: e,
					kind: r[e.kind] ?? C
				}, e.id))
			}),
			b.length > i && S.jsx("div", {
				className: "border-t px-5 py-2.5",
				children: S.jsx("button", {
					type: "button",
					onClick: () => {
						K("issues.more", {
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
function SN({ name: e = "folder", open: t, onOpenChange: n, title: r = "Add a folder", body: i, label: a = "Folder", placeholder: o = "~/path/to/folder", suggestions: s, optionLabel: c = "Read it as", addLabel: l = "Add", check: u, add: d, footnote: f }) {
	let p = v.useId(), m = v.useId(), [h, g] = v.useState(""), _ = v.useRef(""), [y, b] = v.useState({ at: "idle" }), [x, C] = v.useState(), [w, T] = v.useState(null), E = () => {
		_.current = "", g(""), b({ at: "idle" }), T(null), C(void 0), n(!1);
	}, D = async (t = h) => {
		let n = t.trim();
		if (!n) T("Type a folder first.");
		else {
			K(`${e}.check`, {}), T(null), b({ at: "checking" });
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
		K(`${e}.add`, { option: x }), T(null), b({ at: "adding" });
		try {
			await d(t, x), E();
		} catch (e) {
			b(n), T(e instanceof Error ? e.message : "The folder was not added.");
		}
	}, k = y.at === "checked" ? y.result : null, A = y.at === "checking" || y.at === "adding";
	return S.jsx(Sj, {
		open: t,
		onOpenChange: (e) => {
			A || (e ? n(!0) : E());
		},
		children: S.jsxs(Tj, {
			className: "sm:max-w-lg",
			children: [S.jsxs(Ej, { children: [S.jsxs(tM, {
				className: "flex items-center gap-2",
				children: [S.jsx(fn, {
					className: "size-4 text-muted-foreground",
					"aria-hidden": !0
				}), r]
			}), i && S.jsx(nM, { children: i })] }), S.jsxs("form", {
				className: "space-y-3",
				onSubmit: (e) => {
					e.preventDefault(), A || (k?.ok ? O() : D());
				},
				children: [
					S.jsx("label", {
						htmlFor: p,
						className: "block text-sm font-medium",
						children: a
					}),
					S.jsxs("div", {
						className: "flex gap-2",
						children: [S.jsx(hy, {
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
						}), S.jsxs(lu, {
							type: "button",
							variant: "outline",
							className: "wb-press shrink-0",
							disabled: A || !h.trim(),
							onClick: () => void D(),
							children: [y.at === "checking" ? S.jsx(Sn, {
								className: "size-4 animate-spin",
								"aria-hidden": !0
							}) : null, "Check"]
						})]
					}),
					S.jsxs("p", {
						id: m,
						className: "text-xs text-muted-foreground",
						children: [
							"Enter checks the folder. Nothing is written until you choose ",
							l,
							"."
						]
					}),
					s && s.length > 0 && y.at !== "checked" && S.jsxs("div", {
						className: "flex flex-wrap items-center gap-1.5 text-xs",
						children: [S.jsx("span", {
							className: "text-muted-foreground",
							children: "Found on this machine:"
						}), s.map((t) => S.jsx("button", {
							type: "button",
							onClick: () => {
								K(`${e}.suggestion`, {}), _.current = t, g(t), D(t);
							},
							className: "wb-press min-h-7 rounded-full bg-muted px-2.5 font-mono hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							children: t
						}, t))]
					}),
					S.jsxs("div", {
						"aria-live": "polite",
						children: [k && (k.ok ? S.jsxs("div", {
							className: "space-y-2 rounded-xl bg-muted/60 p-3 text-sm",
							"data-check": "ok",
							children: [
								S.jsxs("p", {
									className: "flex items-center gap-2 font-medium",
									children: [S.jsx(vt, {
										className: "size-4 shrink-0 text-[var(--wb-s-green,var(--primary))]",
										"aria-hidden": !0
									}), S.jsx("code", {
										className: "min-w-0 truncate font-mono text-xs",
										title: k.path,
										children: k.path ?? (y.at === "checked" ? y.path : "")
									})]
								}),
								k.facts && k.facts.length > 0 && S.jsx("ul", {
									className: "flex flex-wrap gap-x-3 gap-y-1 text-muted-foreground",
									children: k.facts.map((e, t) => S.jsx("li", { children: e }, t))
								}),
								k.sample && k.sample.length > 0 && S.jsxs("p", {
									className: "text-xs text-muted-foreground",
									children: ["e.g. ", S.jsx("span", {
										className: "font-mono",
										children: k.sample.join(", ")
									})]
								}),
								k.warning && S.jsxs("p", {
									className: "flex items-start gap-2 text-xs",
									children: [S.jsx(ei, {
										className: "mt-0.5 size-3.5 shrink-0 text-[var(--wb-s-amber,var(--foreground))]",
										"aria-hidden": !0
									}), k.warning]
								}),
								k.options && k.options.length > 1 && S.jsxs("div", {
									className: "space-y-1 pt-1",
									children: [S.jsx("span", {
										className: "block text-xs font-medium",
										children: c
									}), S.jsx(fN, {
										name: `${e}-option`,
										label: c,
										options: k.options,
										value: x,
										onChange: C
									})]
								})
							]
						}) : S.jsxs("p", {
							role: "alert",
							"data-check": "problem",
							className: "flex items-start gap-2 rounded-xl bg-[var(--wb-s-red-bg,var(--muted))] p-3 text-sm text-[var(--wb-s-red,var(--destructive))]",
							children: [S.jsx(ei, {
								className: "mt-0.5 size-4 shrink-0",
								"aria-hidden": !0
							}), S.jsx("span", { children: k.problem ?? "This folder cannot be added." })]
						})), w && S.jsx("p", {
							role: "alert",
							className: "text-sm text-[var(--wb-s-red,var(--destructive))]",
							children: w
						})]
					}),
					f && S.jsx("div", {
						className: H("border-t pt-3 text-xs text-muted-foreground"),
						children: f
					}),
					S.jsxs(eM, { children: [S.jsx(lu, {
						type: "button",
						variant: "outline",
						className: "wb-press",
						disabled: A,
						onClick: E,
						children: "Cancel"
					}), S.jsxs(lu, {
						type: "submit",
						className: "wb-press",
						children: [y.at === "adding" && S.jsx(Sn, {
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
var CN = [{
	value: "flat",
	label: "Flat",
	description: "<name>/SKILL.md"
}, {
	value: "tiers",
	label: "Tiers",
	description: "<tier>/<name>/SKILL.md"
}], wN = "skill-hall source add ~/your/skills";
function TN(e) {
	return e instanceof E && [
		404,
		405,
		503
	].includes(e.status) ? Error(`This copy of the page cannot change the configuration. On the machine, run: ${wN}`) : e instanceof Error ? e : Error("The folder could not be checked.");
}
function EN(e) {
	let t = e.layout === "tiers" ? e.tiers : e.flat, n = [`${J.countOf(t, "skill")} ${e.layout === "tiers" ? "in tiers" : ""}`.trim(), e.git ? "in a git repository" : "not in a git repository"], r = t === 0 ? "No SKILL.md found yet. It is added anyway and read on every scan." : e.overlaps.length ? `It overlaps the source ${e.overlaps.join(", ")}: copies in both are read twice.` : e.partial ? "A large folder: the count covers part of it." : void 0;
	return {
		ok: !0,
		path: e.path,
		facts: n,
		sample: e.sample,
		warning: r,
		options: CN,
		suggested: e.layout
	};
}
async function eP(e) {
	for (let t = 0; e && Number.isInteger(e.id) && t < 240; t += 1) {
		let t = await F(e.id).catch(() => null);
		if (!t || ie(t)) break;
		await new Promise((e) => {
			setTimeout(() => e(null), 500);
		});
	}
}
function tP({ variant: e = "default", label: t = "Add a source" }) {
	let [n, r] = v.useState(!1);
	return S.jsxs(S.Fragment, { children: [S.jsxs(lu, {
		type: "button",
		variant: e,
		className: "wb-press",
		"data-action": "add-source",
		onClick: () => r(!0),
		children: [
			S.jsx(fn, {
				className: "size-4",
				"aria-hidden": !0
			}),
			" ",
			t
		]
	}), S.jsx(SN, {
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
				throw TN(e);
			}
			return t.check ? EN(t.check) : {
				ok: !1,
				problem: t.problem ?? "This folder cannot be added."
			};
		},
		add: async (e, t) => {
			let n;
			try {
				n = await oe(e, t);
			} catch (e) {
				throw TN(e);
			}
			K("source.added", { path: n.added.path }), await eP(n.job), window.location.reload();
		},
		footnote: S.jsxs(S.Fragment, { children: ["Or from a terminal: ", S.jsx("code", {
			className: "font-mono",
			children: wN
		})] })
	})] });
}
// src/views/overview.tsx
var nP = [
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
function rP(e, t) {
	let n = e && e.trends;
	if (!n || !n.runs) return;
	let r = n.weeks.length, i = t.map((e) => J.own(n.runs, e)).filter(Array.isArray);
	return Array.from({ length: r }, (e, t) => i.reduce((e, n) => e + (n[t] || 0), 0)).slice(-12);
}
function iP({ hurting: e }) {
	let t = Y();
	return S.jsxs("section", {
		"aria-labelledby": "harm",
		"data-state": "hurts",
		className: "wb-enter overflow-hidden rounded-2xl bg-card ring-1 ring-hurts/40",
		children: [S.jsxs("div", {
			className: "flex flex-wrap items-center gap-3 bg-hurts-bg px-5 py-4 text-hurts",
			children: [
				S.jsx(ei, {
					className: "size-5 shrink-0",
					"aria-hidden": !0
				}),
				S.jsx("h2", {
					id: "harm",
					tabIndex: -1,
					className: "min-w-0 flex-1 basis-56 font-display text-lg font-bold tracking-tight",
					children: e.length === 1 ? "1 skill makes answers worse" : `${e.length} skills make answers worse`
				}),
				S.jsx("span", {
					className: "font-mono text-xs",
					children: "from their latest with/without tests"
				})
			]
		}), S.jsx("ul", {
			className: "divide-y",
			children: e.map((e) => {
				let n = J.latestHelpRecord(t.bundle, e.name);
				return S.jsxs("li", {
					className: "grid gap-3 px-5 py-4 md:grid-cols-[minmax(10rem,1fr)_minmax(10rem,16rem)_auto] md:items-center",
					"data-skill": e.name,
					children: [
						S.jsxs("div", {
							className: "min-w-0",
							children: [S.jsx(X, {
								to: {
									view: "skill",
									name: e.name
								},
								className: "font-semibold hover:underline",
								children: e.name
							}), S.jsxs("p", {
								className: "mt-0.5 text-xs text-muted-foreground",
								children: [J.helpNumbers(e.cell), e.agent_tools.length ? ` · loaded by ${e.agent_tools.map((e) => J.toolName(t.idx, e)).join(", ")}` : ""]
							})]
						}),
						S.jsx(Ch, {
							interval: e.cell.interval,
							rate: e.cell.win_rate,
							kind: "hurts"
						}),
						S.jsxs("div", {
							className: "flex flex-wrap gap-3 text-sm",
							children: [n && S.jsx(X, {
								to: {
									view: "result",
									name: e.name,
									id: n.id
								},
								children: "Open the result"
							}), S.jsx(X, {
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
function aP({ names: e, v: t }) {
	let n = Y().bundle.measures;
	if (!t) return S.jsx(Th, {
		title: "Does each skill help?",
		id: "helps",
		children: S.jsx(Z, { children: tg })
	});
	if (t.unmeasured === e.length) return S.jsx(Th, {
		title: "Does each skill help?",
		id: "helps",
		children: S.jsx("div", {
			"data-state": "no-tests",
			children: S.jsx(fs, {
				icon: S.jsx(un, { className: "size-5" }),
				title: "No skill tested yet",
				body: "A with/without test runs each prompt with the skill, without it and with a placebo, and a blind judge says which answers are better.",
				action: S.jsx(X, {
					to: { view: "setup" },
					children: "Set up the first test"
				})
			})
		})
	});
	let r = Math.max(1, e.length), i = (n.judge_checks || [])[0], a = J.labelsText(i), o = e.map((e) => ({
		name: e,
		ww: (J.own(n.skills, e) || {}).with_without
	})).filter((e) => e.ww && e.ww.reportable && e.ww.verdict !== "not loaded").sort((e, t) => +(J.verdictKind(t.ww.verdict) === "hurts") - (J.verdictKind(e.ww.verdict) === "hurts") || e.name.localeCompare(t.name));
	return S.jsxs(Th, {
		title: "Does each skill help?",
		id: "helps",
		eyebrow: `${e.length - t.unmeasured} of ${e.length} tested`,
		children: [
			S.jsx("div", {
				role: "img",
				"aria-label": nP.map(([e, n]) => `${t[e]} ${n}`).join(", "),
				className: "flex h-3 w-full overflow-hidden rounded-full bg-muted",
				children: nP.filter(([e]) => t[e] > 0).map(([e, , n]) => S.jsx("span", {
					className: H("h-full", n),
					style: { width: `${t[e] / r * 100}%` }
				}, e))
			}),
			S.jsx("ul", {
				className: "mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm",
				children: nP.map(([e, n, r]) => S.jsxs("li", {
					"data-verdict": e,
					className: "inline-flex items-center gap-1.5",
					children: [
						S.jsx("span", {
							"aria-hidden": !0,
							className: H("size-2.5 rounded-full", r)
						}),
						S.jsx("strong", {
							className: H("wb-num", e === "hurts" && t[e] > 0 && "text-hurts"),
							children: t[e]
						}),
						S.jsx("span", {
							className: "text-muted-foreground",
							children: n
						})
					]
				}, e))
			}),
			o.length > 0 && S.jsx("ul", {
				className: "mt-4 divide-y",
				children: o.slice(0, 6).map((e) => {
					let t = J.helpState(e.ww);
					return S.jsxs("li", {
						className: "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_9rem_auto]",
						children: [
							S.jsx(X, {
								to: {
									view: "skill",
									name: e.name
								},
								className: "truncate font-medium hover:underline",
								children: e.name
							}),
							S.jsx(Ch, {
								interval: e.ww.interval,
								rate: e.ww.win_rate,
								kind: J.verdictKind(e.ww.verdict),
								className: "hidden sm:block"
							}),
							S.jsx(_h, {
								kind: t.kind,
								word: t.word
							})
						]
					}, e.name);
				})
			}),
			S.jsx(Z, {
				className: "mt-4",
				children: S.jsx("span", {
					"data-judge": i ? "checked" : "unchecked",
					children: a ? `The judge (${i.judge_model || "Claude Code's default model"}) ${a}.` : "The judge has not been checked against a person's labels yet: skill-hall judge-check measures it."
				})
			})
		]
	});
}
function oP() {
	let e = Y(), t = J.nextStep(e.idx, e.tool, e.bundle.measures), n = e.bundle.measures ? J.skillRows(e.idx, e.tool).filter((t) => t.tiers.includes("always-on") && !(J.own(e.bundle.measures.skills, t.name) || {}).with_without) : [], r = e.tool ? J.toolName(e.idx, e.tool) : "", i;
	return i = !t && e.tool && J.counts(e.idx, e.tool).skills === 0 ? S.jsxs("p", {
		"data-state": "tool-empty",
		children: [
			r,
			" loads no skill on this machine. ",
			S.jsx(X, {
				to: { view: "tools" },
				children: "See the folders it reads"
			})
		]
	}) : t ? S.jsxs("div", {
		className: "space-y-2",
		children: [
			S.jsxs("p", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					S.jsx(bh, { kind: t.finding.kind }),
					" ",
					S.jsx("strong", {
						"data-step": "title",
						children: t.title
					})
				]
			}),
			S.jsx("p", {
				className: "text-sm",
				children: String(t.action)
			}),
			S.jsx(eg, { paths: t.where }),
			t.finding.name && e.idx.skills.has(t.finding.name) && S.jsx("p", {
				className: "pt-1 text-sm",
				children: S.jsxs(X, {
					to: {
						view: "skill",
						name: t.finding.name
					},
					children: ["Open ", t.finding.name]
				})
			})
		]
	}) : S.jsxs("p", {
		"data-state": "all-clear",
		className: "flex items-center gap-2 text-helps",
		children: [S.jsx(vt, {
			className: "size-4",
			"aria-hidden": !0
		}), e.tool ? `All clear for ${r}: no duplicate, fork, parse or reading problem.` : "All clear: no duplicate, fork, parse or reading problem."]
	}), S.jsxs(Th, {
		title: "Next step",
		id: "next-step",
		tone: t && t.finding.kind === "HURTS" ? "hurts" : void 0,
		children: [i, n.length > 0 && S.jsxs("div", {
			"data-step": "unproven",
			className: "mt-4 rounded-xl bg-caution-bg/60 p-3 text-sm",
			children: [S.jsxs("p", { children: [
				S.jsxs("strong", { children: [J.countOf(n.length, "always-on skill"), " with no with/without result"] }),
				" (about ",
				n.reduce((e, t) => e + t.bodyTokens, 0),
				" body tokens, an estimate). The tier rules ask for a result that shows benefit before a skill stays always-on."
			] }), S.jsx("ul", {
				className: "mt-2 space-y-1",
				children: n.slice(0, 5).map((e) => S.jsxs("li", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						S.jsx(X, {
							to: {
								view: "skill",
								name: e.name
							},
							children: e.name
						}),
						S.jsxs("span", {
							className: "text-xs text-muted-foreground",
							children: [
								"~",
								e.bodyTokens,
								" tokens"
							]
						}),
						S.jsx(X, {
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
function sP() {
	let e = Y(), t = J.evalRecords(e.bundle);
	return S.jsx(Th, {
		title: "Latest results",
		id: "latest",
		actions: S.jsxs(X, {
			to: { view: "evals" },
			className: "inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline",
			children: ["All evals ", S.jsx(Te, {
				className: "size-3.5",
				"aria-hidden": !0
			})]
		}),
		children: t ? t.length === 0 ? S.jsx(Z, { children: "No results yet: they show here once an evaluation runs." }) : S.jsx("ul", {
			className: "divide-y",
			children: t.slice(0, 5).map((e) => {
				let t = J.recordState(e);
				return S.jsxs("li", {
					className: "flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5",
					children: [
						S.jsx(_h, {
							kind: t.kind,
							word: t.word
						}),
						S.jsx(X, {
							to: {
								view: "result",
								name: e.skill,
								id: e.id
							},
							className: "min-w-0 truncate font-medium hover:underline",
							children: e.skill
						}),
						S.jsxs("span", {
							className: "ml-auto font-mono text-[11px] text-muted-foreground",
							children: [
								e.kind === "new-version" ? "new version" : "with/without",
								" · ",
								S.jsx(Sh, { iso: e.generated_at })
							]
						})
					]
				}, `${e.skill}/${e.id}`);
			})
		}) : S.jsx(Z, { children: tg })
	});
}
function cP() {
	let e = Y(), t = J.tierCounts(e.idx), n = Math.max(1, ...t.map(([, e]) => e));
	return S.jsx(Th, {
		title: "Tiers",
		id: "tiers",
		eyebrow: "always-on, core, domain, experimental, vendor",
		children: t.length === 0 ? S.jsx(Z, { children: "No source is laid out by tiers, so no skill has a tier." }) : S.jsx("ul", {
			className: "space-y-2",
			children: t.map(([e, t]) => S.jsxs("li", {
				className: "grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm",
				children: [
					S.jsx(X, {
						to: {
							view: "skills",
							query: {
								...J.emptyQuery(),
								tier: e
							}
						},
						className: "truncate font-medium hover:underline",
						children: e
					}),
					S.jsx("span", {
						className: "h-2 rounded-full bg-muted",
						children: S.jsx("span", {
							className: "block h-full rounded-full bg-foreground/70",
							style: { width: `${t / n * 100}%` }
						})
					}),
					S.jsx("span", {
						className: "wb-num text-right font-mono text-xs text-muted-foreground",
						children: t
					})
				]
			}, e))
		})
	});
}
var lP = {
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
}, uP = {
	HURTS: "makes answers worse",
	DUPLICATE: "duplicate",
	FORK: "fork",
	PARSE: "front matter unreadable",
	UNREADABLE: "unreadable"
};
function dP({ label: e, text: t }) {
	let [n, r] = v.useState(!1);
	return S.jsxs(lu, {
		type: "button",
		size: "sm",
		variant: "outline",
		className: "wb-press rounded-full",
		title: t,
		"data-fix": "copy",
		onClick: async () => {
			K("attention.copy-fix", { label: e }), await gN(t) && (r(!0), setTimeout(() => r(!1), 2e3));
		},
		children: [
			n ? S.jsx(ut, {
				className: "size-3.5",
				"aria-hidden": !0
			}) : S.jsx(rn, {
				className: "size-3.5",
				"aria-hidden": !0
			}),
			n ? "Copied" : e,
			S.jsx("span", {
				className: "sr-only",
				"aria-live": "polite",
				children: n ? "Copied to the clipboard" : ""
			})
		]
	});
}
function fP() {
	let e = Y(), t = [...J.hurtingSkills(e.idx, e.tool, e.bundle.measures), ...J.rankFindings(J.findingsFor(e.idx, e.tool))], n = new Map();
	for (let e of t) {
		let t = e.name || (e.paths || [])[0] || e.message;
		n.set(t, [...n.get(t) || [], e]);
	}
	let r = (e) => e.kind === "HURTS" ? e.agent_tools : e.agent_tool ? [e.agent_tool] : [], i = [...n.entries()].map(([t, n]) => {
		let i = n[0], a = n.map((t) => J.findingAdvice(e.idx, t)), o = i.name && e.idx.skills.has(i.name), s = n.some((e) => e.kind === "HURTS") ? J.latestHelpRecord(e.bundle, i.name) : null, c = [...new Set(n.flatMap(r))], l = n.map((e) => J.fixCommand(e)).filter(Boolean), u = n.length === 1;
		return {
			id: `${i.kind}-${t}`,
			kind: i.kind,
			title: u ? a[0].title : `${i.name}: ${J.countOf(n.length, "problem")} (${n.map((e) => uP[e.kind] || e.kind).join(", ")})`,
			scope: c.length > 2 ? `in ${c.length} agent tools` : c.length ? `in ${c.map((t) => J.toolName(e.idx, t)).join(", ")}` : void 0,
			why: u ? i.kind === "HURTS" ? void 0 : i.message : S.jsx("ul", {
				className: "list-disc space-y-1 pl-4",
				children: n.map((e, t) => S.jsx("li", { children: e.message }, t))
			}),
			fix: u ? i.kind === "PARSE" ? "Fix the front matter in the file below, then scan again." : a[0].action : S.jsx("ul", {
				className: "list-disc space-y-1 pl-4",
				children: a.map((e, t) => S.jsx("li", { children: String(e.action).replace(`${n[t].message}. `, "") }, t))
			}),
			paths: [...new Set(a.flatMap((e) => e.where))],
			actions: S.jsxs(S.Fragment, { children: [
				l.map((e, t) => S.jsx(dP, {
					label: e.label,
					text: e.text
				}, t)),
				o && S.jsxs(X, {
					to: {
						view: "skill",
						name: i.name
					},
					children: ["Open ", i.name]
				}),
				n.some((e) => e.kind === "DUPLICATE") && S.jsx(X, {
					to: { view: "tools" },
					children: "See the agent tools' folders"
				}),
				i.kind === "UNREADABLE" && S.jsx(X, {
					to: { view: "sources" },
					children: "See the sources"
				}),
				s && S.jsx(X, {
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
	return S.jsx("div", {
		"data-count-findings": t.length,
		children: S.jsx(xN, {
			id: "attention",
			title: "Needs attention",
			issues: i,
			kinds: lP,
			limit: 6,
			empty: S.jsx("p", {
				"data-state": "all-clear",
				className: "px-5 pb-5 text-sm text-helps",
				children: "Nothing needs attention."
			})
		})
	});
}
function pP() {
	let e = Y(), { folders: t, config: n } = J.searchedFolders(e.idx.catalog);
	return S.jsx(Th, {
		title: "No skills found yet",
		id: "first-run",
		children: S.jsxs("div", {
			"data-state": "no-skills",
			className: "space-y-3 text-sm",
			children: [
				S.jsxs("p", { children: [
					"skill-hall looked in ",
					J.countOf(t.length, "folder"),
					" and found no SKILL.md. Add the folder where your skills live; the scan then runs again."
				] }),
				S.jsxs("ul", {
					"aria-label": "Where the scan looked",
					className: "space-y-1",
					children: [t.map((e) => S.jsxs("li", { children: [
						S.jsx("code", {
							className: "sh-code",
							children: e.path
						}),
						" ",
						S.jsx("span", {
							className: "text-muted-foreground",
							children: e.what
						})
					] }, e.path)), S.jsxs("li", {
						"data-config": "line",
						children: [
							S.jsx("code", {
								className: "sh-code",
								children: n.path
							}),
							" ",
							S.jsx("span", {
								className: "text-muted-foreground",
								children: n.what
							})
						]
					})]
				}),
				S.jsx(tP, { label: "Add your skills folder" }),
				S.jsxs("p", { children: [
					"Or add to ",
					S.jsx("code", {
						className: "sh-code",
						children: n.path
					}),
					", with your own folder:"
				] }),
				S.jsx(wh, {
					text: J.SOURCE_SNIPPET,
					label: "The lines to add",
					name: "sources"
				})
			]
		})
	});
}
function mP() {
	let e = Y();
	if (e.idx.catalog.skills.length === 0) return S.jsx(hz, {
		title: "Overview",
		crumbs: ["skill-hall"],
		children: S.jsx(pP, {})
	});
	let t = e.bundle.measures, n = function(e) {
		return e.idx.catalog.skills.filter((t) => !e.tool || t.agent_tools.includes(e.tool)).map((e) => e.name);
	}(e), r = J.counts(e.idx, e.tool), i = t ? J.verdictCounts(t, n) : null, a = J.hurtingSkills(e.idx, e.tool, t), o = t ? n.reduce((e, n) => e + ((J.own(t.skills, n) || {}).runs || 0), 0) : null, s = i ? n.length - i.unmeasured : 0, c = [
		{
			label: "Hurts answers",
			value: S.jsx("span", {
				"data-strip": "hurts",
				className: H(i && i.hurts > 0 && "text-hurts"),
				children: i ? i.hurts : "-"
			}),
			detail: i ? i.hurts ? "worse with the skill than without" : "no tested skill hurts" : "no tests on a published copy"
		},
		{
			label: "Helps",
			value: S.jsx("span", {
				className: H(i && i.helps > 0 && "text-helps"),
				children: i ? i.helps : "-"
			}),
			detail: i ? `${s} of ${n.length} tested` : "-"
		},
		{
			label: "Skills",
			value: S.jsx("span", {
				"data-strip": "skills",
				children: r.skills
			}),
			detail: `${J.countOf(r.copies, "copy", "copies")} · ${J.countOf(r.variants, "variant")}`
		},
		t ? {
			label: `Runs, ${t.days} days`,
			value: o,
			detail: "from the usage hook",
			trend: rP(t, n)
		} : {
			label: "Copies",
			value: r.copies,
			detail: "in every folder read"
		}
	];
	return S.jsxs(hz, {
		title: "Overview",
		crumbs: ["skill-hall", e.tool ? J.toolName(e.idx, e.tool) : "all agent tools"],
		actions: S.jsx(bz, {}),
		lede: e.tool ? `What ${J.toolName(e.idx, e.tool)} loads, read from the folders it uses on this machine.` : "Every skill copy in the configured sources and in the folders each agent tool reads, and whether each one helps.",
		children: [
			a.length > 0 ? S.jsx(iP, { hurting: a }) : i && s > 0 ? S.jsxs("p", {
				"data-state": "no-harm",
				className: "wb-enter flex items-center gap-2 rounded-2xl bg-helps-bg px-5 py-3 text-sm font-medium text-helps",
				children: [
					S.jsx(vt, {
						className: "size-4",
						"aria-hidden": !0
					}),
					" No tested skill makes answers worse. ",
					i.unmeasured,
					" still have no test."
				]
			}) : null,
			S.jsx(hN, { stats: c }),
			S.jsx(fP, {}),
			S.jsxs("div", {
				className: "grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]",
				children: [S.jsx(aP, {
					names: n,
					v: i
				}), S.jsx(oP, {})]
			}),
			S.jsxs("div", {
				className: "grid gap-6 lg:grid-cols-2",
				children: [S.jsx(sP, {}), S.jsx(cP, {})]
			}),
			S.jsxs("details", {
				className: "sh-card group p-5",
				children: [S.jsxs("summary", {
					className: "flex cursor-pointer items-center gap-2 font-display font-bold",
					onClick: () => void 0,
					children: [S.jsx(bn, {
						className: "size-4 text-muted-foreground",
						"aria-hidden": !0
					}), " Catalog details"]
				}), S.jsx("dl", {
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
					].map(([e, t, n]) => S.jsxs("div", {
						className: "rounded-xl bg-muted/60 p-3",
						children: [S.jsx("dt", {
							className: "sh-mono-label",
							children: e
						}), S.jsx("dd", {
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
function hP({ className: e, ...t }) {
	return S.jsx("div", {
		"data-slot": "table-container",
		className: "relative w-full overflow-x-auto",
		children: S.jsx("table", {
			"data-slot": "table",
			className: H("w-full caption-bottom text-sm", e),
			...t
		})
	});
}
function gP({ className: e, ...t }) {
	return S.jsx("thead", {
		"data-slot": "table-header",
		className: H("[&_tr]:border-b", e),
		...t
	});
}
function _P({ className: e, ...t }) {
	return S.jsx("tbody", {
		"data-slot": "table-body",
		className: H("[&_tr:last-child]:border-0", e),
		...t
	});
}
function vP({ className: e, ...t }) {
	return S.jsx("tr", {
		"data-slot": "table-row",
		className: H("hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors has-aria-expanded:bg-muted/50", e),
		...t
	});
}
function yP({ className: e, ...t }) {
	return S.jsx("th", {
		"data-slot": "table-head",
		className: H("text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0", e),
		...t
	});
}
function bP({ className: e, ...t }) {
	return S.jsx("td", {
		"data-slot": "table-cell",
		className: H("p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0", e),
		...t
	});
}
// src/components/workbench/data-table.tsx
function xP({ name: e = "table", title: t, rows: n, columns: r, filterOn: i, onOpen: a, actions: o, loading: s, error: c, onRetry: l }) {
	let [u, d] = v.useState(""), [f, p] = v.useState(null), m = i ?? r.map((e) => e.key), h = v.useMemo(() => {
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
		K("table.sort", {
			table: e,
			key: t,
			dir: n
		}), p({
			key: t,
			dir: n
		});
	};
	return S.jsxs("section", {
		className: "wb-enter wb-lift overflow-hidden rounded-2xl bg-card",
		children: [
			S.jsxs("div", {
				className: "flex flex-wrap items-center gap-3 px-5 pb-3 pt-4",
				children: [
					t && S.jsx("h2", {
						className: "text-balance mr-auto font-display text-2xl font-bold tracking-tight",
						children: t
					}),
					S.jsxs("label", {
						className: "relative min-w-0 flex-1 sm:w-64 sm:flex-none",
						children: [
							S.jsx("span", {
								className: "sr-only",
								children: "Filter"
							}),
							S.jsx(pr, { className: "absolute left-3 top-2.5 size-4 text-muted-foreground" }),
							S.jsx(hy, {
								value: u,
								placeholder: "Filter",
								className: "h-9 rounded-full pl-9",
								onChange: (e) => d(e.target.value),
								onBlur: () => u && K("table.filter", {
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
			c ? S.jsx(fu, {
				name: e,
				body: c,
				onRetry: l
			}) : s ? S.jsx(uu, { label: `Loading ${typeof t == "string" ? t.toLowerCase() : "rows"}` }) : h.length === 0 ? S.jsx(fs, {
				title: u ? "No matches" : "Nothing yet",
				body: u ? `Nothing matches “${u}”. Clear the filter to see all ${n.length}.` : "Rows appear here as work happens."
			}) : S.jsxs(hP, { children: [S.jsx(gP, { children: S.jsx(vP, {
				className: "hover:bg-transparent",
				children: r.map((e) => S.jsx(yP, {
					"aria-sort": f?.key === e.key ? f.dir : e.sort ? "none" : void 0,
					className: H("h-9 text-xs font-medium text-muted-foreground", e.align === "right" && "text-right", e.wide && "hidden md:table-cell"),
					children: e.sort ? S.jsxs("button", {
						type: "button",
						onClick: () => g(e.key),
						className: "inline-flex min-h-6 items-center gap-1 rounded hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						children: [e.label, f?.key === e.key ? f.dir === "ascending" ? S.jsx(it, { className: "size-3" }) : S.jsx(xe, { className: "size-3" }) : S.jsx(et, { className: "size-3 opacity-50" })]
					}) : e.label
				}, e.key))
			}) }), S.jsx(_P, { children: h.map((t) => S.jsx(vP, {
				tabIndex: a ? 0 : void 0,
				onClick: a && (() => {
					K("table.open", {
						table: e,
						id: t.id
					}), a(t);
				}),
				onKeyDown: a && ((n) => {
					n.key === "Enter" && (K("table.open", {
						table: e,
						id: t.id
					}), a(t));
				}),
				className: H(a && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"),
				children: r.map((e) => S.jsx(bP, {
					className: H(e.mono && "font-mono text-xs text-muted-foreground", e.align === "right" && "wb-num text-right", e.wide && "hidden md:table-cell", e.prose && "min-w-64 whitespace-normal"),
					children: e.render ? e.render(t) : String(t[e.key] ?? "")
				}, e.key))
			}, t.id)) })] }),
			S.jsx("p", {
				className: "border-t px-5 py-2 text-xs tabular-nums text-muted-foreground",
				children: s || c ? "…" : `${h.length} of ${n.length}`
			})
		]
	});
}
// src/views/skills.tsx
var SP = [
	["all", "All"],
	["hurts", "Hurts"],
	["untested", "No test"],
	["problems", "Problems"],
	["unused", "Unused"]
], CP = {
	hurts: 0,
	noverdict: 1,
	none: 2,
	helps: 3,
	untested: 4
};
function wP() {
	let e = Y(), t = e.bundle.measures, n = !!t && !(t.sources && t.sources.usage_events === 0), r = {
		...J.emptyQuery(),
		...e.route.query || {}
	}, [i, a] = v.useState("all"), o = J.skillRows(e.idx, e.tool), s = J.filterRows(o, {
		...r,
		q: ""
	}), c = v.useMemo(() => s.map((n) => {
		let r = t && J.own(t.skills, n.name) || null, i = J.helpState(r ? r.with_without : null);
		return {
			id: n.name,
			name: n.name,
			description: n.description || "",
			verdict: i.word,
			rank: CP[i.kind] ?? 5,
			runs: r && typeof r.runs == "number" ? r.runs : 0,
			bodySize: n.bodyTokens,
			tools: n.tools.map((t) => J.toolName(e.idx, t)).join(", "),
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
			render: (e) => S.jsxs("div", {
				className: "min-w-0 max-w-[34rem] whitespace-normal",
				"data-skill": e.name,
				children: [S.jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						S.jsx(X, {
							to: {
								view: "skill",
								name: e.name
							},
							className: "font-semibold hover:underline",
							children: e.name
						}),
						e.raw.findings.map((e) => S.jsx(bh, { kind: e }, e)),
						e.raw.tiers.map((e) => S.jsx(xh, { children: e }, e))
					]
				}), S.jsx("p", {
					className: "mt-0.5 line-clamp-2 text-xs text-muted-foreground",
					children: e.description || "No description."
				})]
			})
		},
		{
			key: "rank",
			label: "Does it help",
			sort: !0,
			render: (e) => S.jsx(_h, {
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
			render: (t) => S.jsx("span", {
				className: "flex flex-wrap gap-1",
				children: e.catalog.agent_tools.map((e) => S.jsx("span", {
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
			render: (e) => {
				var t;
				return `~${(t = e.bodySize) >= 1e3 ? `${(t / 1e3).toFixed(t >= 1e4 ? 0 : 1)}k` : String(t)}`;
			}
		}
	], p = e.idx.catalog.sources, m = J.tiersOf(o), h = e.idx.skills.size === 0;
	return S.jsxs(hz, {
		title: "Skills",
		crumbs: ["skill-hall", "skills"],
		actions: S.jsx(bz, {}),
		lede: e.tool ? `Skills ${J.toolName(e.idx, e.tool)} loads, the ones that hurt first.` : "Every skill on this machine, the ones that hurt first. Pick an agent tool to see only what it loads.",
		children: [
			t && !h && !Object.values(t.skills || {}).some((e) => e && (e.runs > 0 || e.with_without)) && S.jsxs("p", {
				"data-state": "unmeasured",
				className: "rounded-xl bg-info-bg px-4 py-3 text-sm text-info",
				children: [
					S.jsx("strong", { children: "No skill has a recorded run or a test yet." }),
					" Runs appear once the usage hook is on (",
					S.jsx("code", {
						className: "sh-code",
						children: "skill-hall usage install claude-code"
					}),
					"); which skills help shows after a with/without test: ",
					S.jsx(X, {
						to: { view: "setup" },
						children: "set one up"
					}),
					"."
				]
			}),
			S.jsxs("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [S.jsx(ng, {
					name: "skills.view",
					label: "Show",
					value: i,
					onChange: a,
					options: SP.filter(([e]) => e !== "unused" || n).map(([e, t]) => [e, S.jsxs(S.Fragment, { children: [
						t,
						" ",
						S.jsx("span", {
							className: H("font-mono text-[11px]", e === "hurts" && l.hurts > 0 && "text-hurts"),
							children: l[e]
						})
					] })])
				}), S.jsxs("div", {
					className: "flex flex-wrap gap-2",
					role: "search",
					"aria-label": "Filter the skills",
					children: [
						p.length > 1 && S.jsx(fN, {
							name: "skills.source",
							label: S.jsx("span", { children: "Source " }),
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
						m.length > 0 && S.jsx(fN, {
							name: "skills.tier",
							label: S.jsx("span", { children: "Tier " }),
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
						S.jsx(fN, {
							name: "skills.problem",
							label: S.jsx("span", { children: "Problem " }),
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
			S.jsxs("p", {
				role: "status",
				"aria-live": "polite",
				"data-count": "skills-list",
				className: "sr-only",
				children: [
					u.length,
					" of ",
					J.countOf(o.length, "skill"),
					" shown"
				]
			}),
			o.length > 0 && u.length === 0 ? S.jsxs("div", {
				className: "sh-card p-10 text-center",
				"data-state": "no-match",
				children: [
					S.jsx(ot, {
						className: "mx-auto size-6 text-muted-foreground",
						"aria-hidden": !0
					}),
					S.jsx("p", {
						className: "mt-2 font-display font-bold",
						children: "No skill matches"
					}),
					S.jsx("p", {
						className: "mt-1 text-sm",
						children: S.jsx("button", {
							type: "button",
							className: "sh-link",
							onClick: () => {
								K("skills.clear"), a("all"), e.go({ view: "skills" });
							},
							children: "Clear search and filters"
						})
					})
				]
			}) : h ? S.jsxs("div", {
				className: "sh-card p-10 text-center",
				"data-state": "no-skills",
				children: [
					S.jsx(ot, {
						className: "mx-auto size-6 text-muted-foreground",
						"aria-hidden": !0
					}),
					S.jsx("p", {
						className: "mt-2 font-display font-bold",
						children: "No skills found yet"
					}),
					S.jsx("p", {
						className: "mx-auto mt-1 max-w-md text-sm text-muted-foreground",
						children: "skill-hall found no SKILL.md in the agent tools' folders. Add the folder where your skills live; the scan then runs again."
					}),
					S.jsx("div", {
						className: "mt-4 flex justify-center",
						children: S.jsx(tP, { label: "Add your skills folder" })
					})
				]
			}) : o.length === 0 ? S.jsxs("div", {
				className: "sh-card p-10 text-center",
				"data-state": "no-match",
				children: [
					S.jsx(ot, {
						className: "mx-auto size-6 text-muted-foreground",
						"aria-hidden": !0
					}),
					S.jsx("p", {
						className: "mt-2 font-display font-bold",
						children: "No skill here"
					}),
					S.jsx("p", {
						className: "text-sm text-muted-foreground",
						children: "Try another agent tool with the switch at the top."
					})
				]
			}) : S.jsx(xP, {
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
var TP = new Map();
function EP(e, t) {
	let n = J.bundlePath(e);
	return n ? (TP.has(n) || TP.set(n, fetch(n, {
		cache: "no-store",
		credentials: "same-origin",
		redirect: "error"
	}).then((e) => {
		if (!e.ok) throw Error(`${n}: HTTP ${e.status}`);
		return t(e);
	})), TP.get(n)) : Promise.reject(Error("not a file of this bundle"));
}
var eF = (e) => EP(e, (e) => e.text()), tF = (e) => EP(e, (e) => e.json()), nF = [
	["tried", "Tried"],
	["expected", "Expected"],
	["got", "Got"],
	["fix", "Suggested fix"]
], rF = new Set([
	"tried",
	"expected",
	"got"
]), iF = "skill-hall snag --print-skill";
function aF(e, t) {
	return t === J.SNAG_UNKNOWN_AGENT ? "Agent not recorded" : J.toolName(e, t);
}
function oF({ snag: e, showSkill: t = !1 }) {
	let n = Y();
	return S.jsxs("li", {
		"data-snag": e.id,
		className: "space-y-3 py-4 first:pt-0 last:pb-0",
		children: [
			S.jsxs("div", {
				className: "flex flex-wrap items-center gap-2 text-sm",
				children: [
					t && S.jsx(X, {
						to: {
							view: "skill",
							name: e.skill
						},
						className: "font-semibold hover:underline",
						children: e.skill
					}),
					S.jsx("span", {
						className: "text-muted-foreground",
						children: S.jsx(Sh, { iso: e.ts })
					}),
					S.jsx(xh, { children: aF(n.idx, e.tool || J.SNAG_UNKNOWN_AGENT) }),
					e.machine && S.jsxs(xh, { children: ["from ", e.machine] }),
					e.version && S.jsxs(xh, { children: ["SKILL.md ", e.version] })
				]
			}),
			S.jsx("dl", {
				className: "grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[minmax(7rem,max-content)_1fr]",
				children: nF.map(([t, n]) => {
					let r = typeof e[t] == "string" && e[t] ? e[t] : null;
					return !r && !rF.has(t) ? null : S.jsxs("div", {
						className: "contents",
						"data-field": t,
						children: [S.jsx("dt", {
							className: "font-mono text-xs text-muted-foreground sm:pt-0.5",
							children: n
						}), S.jsx("dd", {
							className: "min-w-0 break-words",
							children: r ?? S.jsx("span", {
								className: "text-muted-foreground",
								children: "left out (empty, or it looked like a secret)"
							})
						})]
					}, t);
				})
			}),
			typeof e.command == "string" && e.command && S.jsxs("div", {
				className: "space-y-1",
				children: [S.jsx("p", {
					className: "text-xs text-muted-foreground",
					children: "To make it a task in the skill's evaluations (its private spec), run:"
				}), S.jsx(wh, {
					name: "snag-task",
					label: `Turn this snag in ${e.skill} into an evaluation task`,
					text: e.command
				})]
			})
		]
	});
}
function sF() {
	let e = Y(), t = e.bundle.measures, n = e.route, r = J.snagList(t), i = typeof n.skill == "string" ? n.skill : "", a = typeof n.agent == "string" ? n.agent : "", o = J.filterSnags(r, {
		skill: i,
		agent: a
	}), s = J.groupSnags(o), c = J.snagFacets(r), l = (t) => e.go({
		view: "snags",
		skill: i,
		agent: a,
		...t
	}, "replace"), u = [{
		value: "",
		label: "All skills",
		description: J.countOf(r.length, "snag")
	}, ...c.skills.map(([e, t]) => ({
		value: e,
		label: e,
		description: J.countOf(t, "snag")
	}))], d = [{
		value: "",
		label: "All agent tools",
		description: J.countOf(r.length, "snag")
	}, ...c.agents.map(([t, n]) => ({
		value: t,
		label: aF(e.idx, t),
		description: J.countOf(n, "snag")
	}))];
	return S.jsxs(hz, {
		title: "Snags",
		crumbs: ["skill-hall", "snags"],
		lede: S.jsxs(S.Fragment, { children: ["What agents logged when a skill let them down: what they tried, what they expected, what they got and the fix they suggest. ", t ? `${J.countOf(t.snags_total || 0, "snag")} on record.` : ""] }),
		children: [
			!t && S.jsx(Z, { children: "This page was made without the local measures (a published site leaves them out). Run skill-hall ui on this machine to see them." }),
			t && r.length > 0 && S.jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				"data-filters": "snags",
				children: [
					S.jsx(fN, {
						name: "snag-skill",
						label: S.jsx("span", { children: "Skill " }),
						variant: "chip",
						options: u,
						value: i,
						onChange: (e) => l({ skill: e }),
						search: u.length > 8,
						className: "max-w-full"
					}),
					S.jsx(fN, {
						name: "snag-agent",
						label: S.jsx("span", { children: "Logged by " }),
						variant: "chip",
						options: d,
						value: a,
						onChange: (e) => l({ agent: e }),
						className: "max-w-full"
					}),
					(i || a) && S.jsx("button", {
						type: "button",
						className: "text-sm font-medium text-primary hover:underline",
						"data-clear": "snags",
						onClick: () => e.go({ view: "snags" }, "replace"),
						children: "Clear filters"
					})
				]
			}),
			t && s.length === 0 && S.jsxs("div", {
				"data-state": r.length ? "no-match" : "no-snags",
				children: [S.jsx(fs, {
					icon: S.jsx(En, { className: "size-5" }),
					title: r.length ? "No snag matches" : "No snag yet",
					body: r.length ? "No snag matches these filters." : "Give your agents the log-snag skill: when a skill's instructions are wrong or missing a step, they log a snag here."
				}), !r.length && S.jsx("div", {
					className: "mx-auto mt-4 max-w-xl",
					children: S.jsx(wh, {
						name: "log-snag",
						label: "Print the log-snag skill",
						text: "skill-hall snag --print-skill"
					})
				})]
			}),
			s.map((e) => S.jsx(Th, {
				id: `snags-${e.skill}`,
				eyebrow: J.countOf(e.snags.length, "snag"),
				title: S.jsx(X, {
					to: {
						view: "skill",
						name: e.skill
					},
					className: "hover:underline",
					children: e.skill
				}),
				children: S.jsx("ul", {
					className: "divide-y",
					"data-snags": e.skill,
					children: e.snags.map((e) => S.jsx(oF, { snag: e }, e.id))
				})
			}, e.skill)),
			t && r.length < (t.snags_total || 0) && S.jsxs(Z, { children: [
				"The newest ",
				r.length,
				" of ",
				t.snags_total,
				" are shown."
			] }),
			t && r.length > 0 && S.jsx(Z, {
				className: "text-xs",
				children: "Snags stay on this machine. A hub gets this machine's snags only after skill-hall config set hub.send_snags true."
			})
		]
	});
}
// src/views/skill.tsx
var cF = [
	["Usage", "skill-hall usage: the skill-use events an agent tool's hook writes"],
	["Files read", "the read hook (Claude Code): each file in the skill's own folder a run read"],
	["Cost", "skill-hall usage collect: the cost an agent tool reports while the skill is active"],
	["Does it help", "the with/without test: with the skill, without it and with a placebo, judged blind"],
	["Latest new version", "the new-version test (--candidate): the only gate that accepts a skill edit"],
	["Lint", "skill-hall lint: the Agent Skills reference validator, on the skill's reference copy"],
	["Scan", "skill-hall scan: Gitleaks, Bandit and Semgrep over the skill's folder"]
], lF = {
	user: "user skills",
	synced: "synced from claude.ai",
	plugin: "plugin",
	shared: "shared skills folder",
	global: "global skills",
	builtin: "built in"
};
function uF(e) {
	if (!e) return "not evaluated";
	let t = `${e.verdict}: ${J.helpNumbers(e)}`;
	return e.reportable || (t += " (below the minimum)"), e.vs_placebo && (t += `; against the placebo: ${e.vs_placebo}`), t;
}
function dF(e) {
	if (!e) return "none tested";
	let t = [e.decision];
	if (e.try && t.push(`try ${e.try}`), e.held_out && t.push(`held-out ${e.held_out.passed ? "passed" : "failed"} (use ${e.held_out.use} of ${e.held_out.budget})`), e.judge_check === !1 && t.push("judge check failed"), typeof e.pass_rate_change == "number") {
		let n = Math.round(e.pass_rate_change * 100);
		t.push(`pass rate ${n >= 0 ? "+" : ""}${n} points`);
	}
	return e.cost_flag && t.push("costs more than double"), t.join("; ");
}
function fF(e, t, n, r, i) {
	if (!t) return "not measured yet";
	switch (e) {
		case "Usage": return t.runs ? S.jsxs(S.Fragment, { children: [
			J.countOf(t.runs, "run"),
			" in ",
			J.countOf(t.sessions, "session"),
			" over ",
			J.countOf(n, "day"),
			"; last ",
			S.jsx(Sh, { iso: t.last_used })
		] }) : `no runs in the last ${J.countOf(n, "day")}`;
		case "Cost": return typeof t.cost_usd == "number" ? `${J.moneyText(t.cost_usd)} over ${J.countOf(n, "day")}, ${J.moneyText(t.cost_per_run_usd)} a run` : "not measured";
		case "Files read": return J.filesReadText(t.files_read, (e) => J.toolName(i, e)) || `no run ended in the last ${J.countOf(n, "day")}`;
		case "Does it help": return uF(t.with_without);
		case "Latest new version": return dF(t.new_version);
		case "Lint": return J.lintText(t.lint, r);
		case "Scan": return J.scanText(t.scan, r);
		default: return "not measured yet";
	}
}
function pF({ skill: e, f: t, insts: n }) {
	let r = Y(), i = e.name, a;
	if (t.kind === "HURTS") {
		let e = J.latestHelpRecord(r.bundle, i);
		return S.jsxs("div", {
			"data-callout": "hurts",
			className: "wb-enter rounded-2xl bg-hurts-bg p-5 text-hurts ring-1 ring-hurts/30",
			children: [
				S.jsxs("p", {
					className: "flex items-start gap-2 font-semibold",
					children: [
						S.jsx(ei, {
							className: "mt-0.5 size-4 shrink-0",
							"aria-hidden": !0
						}),
						J.hurtSentence(t.cell, e),
						J.verdictKind(t.cell.vs_placebo) === "hurts" ? " It lost against the placebo too." : ""
					]
				}),
				S.jsx("p", {
					className: "mt-2 text-sm text-foreground",
					children: "Take it out of the folders that load it, or improve it and test the new version."
				}),
				S.jsxs("p", {
					className: "mt-3 flex flex-wrap gap-4 text-sm",
					children: [
						e && S.jsx(X, {
							to: {
								view: "result",
								name: i,
								id: e.id
							},
							children: "Open the result"
						}),
						S.jsx(X, {
							to: {
								view: "setup",
								skill: i,
								candidate: !0
							},
							children: "Test a new version"
						}),
						S.jsx(X, {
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
		a = S.jsxs(S.Fragment, { children: [
			S.jsxs("p", { children: [
				S.jsxs("strong", { children: [
					J.toolName(r.idx, t.agent_tool),
					" lists ",
					i,
					" ",
					J.countOf((t.listed_as || t.paths || []).length, "time"),
					"."
				] }),
				" ",
				s ? S.jsxs(S.Fragment, { children: [
					"Keep the reference copy at ",
					S.jsx("code", {
						className: "sh-code",
						children: s
					}),
					" and remove or rename the others, or turn off the plugin that brings one in."
				] }) : "Decide which copy it should load, then remove or rename the others, or turn off the plugin that brings one in."
			] }),
			S.jsx(eg, { paths: t.paths }),
			S.jsx("p", {
				className: "mt-2 text-sm",
				children: S.jsx(X, {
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
		let e = (t.instances || []).map((e) => r.idx.instances.get(e)).filter(Boolean), n = e[0], o = n && J.own(J.own(r.bundle.diffs, i), n.variant);
		a = S.jsxs(S.Fragment, { children: [
			S.jsxs("p", { children: [
				S.jsxs("strong", { children: [
					J.countOf(e.length || 1, "copy", "copies"),
					" ",
					e.length === 1 ? "differs" : "differ",
					" from the reference."
				] }),
				" ",
				"Make it match the reference, or register it as a known fork with the reason it differs."
			] }),
			o && S.jsx("p", {
				className: "mt-2 text-sm",
				children: S.jsx(X, {
					to: {
						view: "diff",
						name: i,
						variant: n.variant
					},
					children: "Compare the copies"
				})
			}),
			e.map((e) => S.jsxs("details", {
				className: "mt-3",
				children: [
					S.jsx("summary", {
						className: "cursor-pointer text-sm font-medium",
						onClick: () => K("fork.register.open", { skill: i }),
						children: "Register as a known fork"
					}),
					S.jsx(Z, {
						className: "my-2",
						children: "Add these lines to the configuration file, with the real reason. skill-hall picks them up at the next scan."
					}),
					S.jsx(wh, {
						text: J.knownForkSnippet(e.path),
						label: "The lines to add to the configuration",
						name: "known-fork"
					})
				]
			}, e.id))
		] });
	} else a = t.kind === "PARSE" ? S.jsxs(S.Fragment, { children: [
		S.jsxs("p", { children: [
			S.jsx("strong", { children: "The front matter cannot be read." }),
			" ",
			t.message
		] }),
		S.jsx(eg, { paths: t.paths }),
		S.jsx("p", {
			className: "mt-2 text-sm",
			children: S.jsx(X, {
				to: {
					view: "skill",
					name: i,
					tab: "text"
				},
				children: "Open SKILL.md"
			})
		})
	] }) : S.jsx("p", { children: t.message });
	return S.jsxs("div", {
		"data-callout": t.kind.toLowerCase(),
		className: "sh-card wb-enter space-y-1 p-5 text-sm",
		children: [S.jsx("div", {
			className: "mb-2",
			children: S.jsx(bh, { kind: t.kind })
		}), a]
	});
}
function mF({ name: e, reference: t }) {
	let n = Y(), { tiles: r, measured: i } = J.skillTiles(n.bundle.measures, e, t);
	return S.jsxs("div", {
		className: "space-y-2",
		children: [S.jsx("div", {
			className: H("grid grid-cols-1 gap-4 sm:grid-cols-2", r.length > 2 && "xl:grid-cols-4"),
			children: r.map((t) => S.jsx("div", {
				"data-tile": t.key,
				className: "min-w-0",
				children: S.jsx(mN, {
					className: H("h-full", t.kind === "hurts" && "ring-1 ring-hurts/40"),
					stat: {
						label: t.label,
						value: S.jsx("span", {
							className: H("text-4xl", t.kind === "hurts" && "text-hurts", t.kind === "helps" && "text-helps"),
							children: t.value
						}),
						detail: S.jsxs("span", {
							className: "flex min-w-0 flex-wrap items-center gap-2",
							children: [t.kind && S.jsx(_h, {
								kind: t.kind,
								word: t.word
							}), t.key === "help" && t.kind === "untested" ? S.jsx(X, {
								to: {
									view: "setup",
									skill: e
								},
								children: "Set up its test"
							}) : S.jsx("span", {
								className: "min-w-0",
								children: t.sub
							})]
						})
					}
				})
			}, t.key))
		}), !i && S.jsx(Z, { children: S.jsx("span", {
			"data-state": "no-measures",
			children: "Use, cost and test results are measured on the machine that runs skill-hall ui; a published page leaves them out."
		}) })]
	});
}
function hF(e, t, n) {
	if (e.tool) {
		let t = J.toolName(e.idx, e.tool), r = n.filter((t) => J.loadedBy(t, e.tool));
		if (r.length === 0) return `${t} does not load this skill.`;
		let i = [...new Set(r.flatMap((t) => t.reached_by.filter((t) => t.agent_tool === e.tool).map((e) => e.listed_as)))];
		return `${t} loads ${r.length} of ${J.countOf(n.length, "copy", "copies")}, listed as ${i.join(", ")}.`;
	}
	return t.agent_tools.length === 0 ? "No agent tool loads this skill; it is listed because it sits in a source." : `Loaded by ${t.agent_tools.map((t) => J.toolName(e.idx, t)).join(", ")}.`;
}
function gF({ skill: e, insts: t, reference: n, more: r }) {
	let i = Y(), a = i.bundle.measures, o = a ? J.own(a.skills, e.name) : null, s = (e) => {
		let t = o && (e === "Does it help" ? o.with_without : e === "Latest new version" ? o.new_version : null);
		return t && t.evaluated_at ? t.evaluated_at : "";
	}, c = n && J.own(i.bundle.texts, n.id) || {};
	return S.jsxs("div", {
		className: "space-y-6",
		children: [
			S.jsx("p", {
				"data-shown": i.tool || "all",
				className: "text-sm",
				children: hF(i, e, t)
			}),
			r.length > 0 && S.jsxs("div", {
				className: "space-y-3",
				children: [S.jsx("h2", {
					className: "font-display text-lg font-bold",
					children: "Also to fix"
				}), r.map((n, r) => S.jsx(pF, {
					skill: e,
					f: n,
					insts: t
				}, r))]
			}),
			S.jsxs(Th, {
				title: "Measures",
				id: "measures",
				eyebrow: "what skill-hall recorded",
				children: [!a && S.jsx(Z, {
					className: "mb-3",
					children: "This page was made without the local measures (a published site leaves them out). Run skill-hall ui on this machine to see them."
				}), S.jsx("dl", {
					className: "divide-y",
					"data-measures": "",
					children: cF.map(([t, n]) => S.jsxs("div", {
						"data-measure": t,
						className: "grid gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]",
						children: [S.jsx("dt", {
							className: "text-sm font-medium",
							title: n,
							children: t
						}), S.jsxs("dd", {
							className: "min-w-0 text-sm",
							children: [a ? fF(t, o, a.days, e.name, i.idx) : S.jsx("span", {
								className: "text-muted-foreground",
								children: "not measured yet"
							}), s(t) && S.jsxs("span", {
								className: "block text-xs text-muted-foreground",
								children: ["Last run ", S.jsx(Sh, { iso: s(t) })]
							})]
						})]
					}, t))
				})]
			}),
			S.jsx(vF, { name: e.name }),
			n && S.jsxs(Th, {
				title: "Size",
				id: "size",
				eyebrow: "the reference copy",
				children: [S.jsx(Eh, { rows: [
					["SKILL.md", n.not_counted ? "not counted: a link out of the skill's folder" : `${J.countOf(c.lines || 0, "line")}, ${J.countOf(n.skill_md_bytes, "byte")}`],
					["Listing", `about ${n.listing_tokens_estimate} tokens (name and description), an estimate`],
					["Body", n.not_counted ? "not counted" : `about ${n.body_tokens_estimate} tokens, an estimate`],
					["Whole folder", `${J.countOf(n.files, "file")}, ${J.countOf(n.bytes, "byte")}, about ${J.estimateTokens(n.bytes)} tokens`]
				] }), S.jsx(Z, {
					className: "mt-3",
					children: i.idx.catalog.estimates
				})]
			})
		]
	});
}
var _F = 3;
function vF({ name: e }) {
	let t = Y().bundle.measures;
	if (!t) return null;
	let n = J.filterSnags(J.snagList(t), { skill: e }), r = J.own(t.skills, e), i = r && typeof r.snags == "number" ? r.snags : 0;
	return S.jsxs(Th, {
		title: "Snags",
		id: "skill-snags",
		eyebrow: "what agents logged when this skill let them down",
		actions: n.length > _F ? S.jsxs(X, {
			to: {
				view: "snags",
				skill: e
			},
			className: "text-sm font-medium text-primary hover:underline",
			children: ["All ", n.length]
		}) : void 0,
		children: [S.jsxs("p", {
			className: "mb-3 text-sm",
			"data-snag-count": i,
			children: [
				J.countOf(i, "snag"),
				" in the last ",
				J.countOf(t.days, "day"),
				n.length > i ? `, ${n.length} on record` : "",
				"."
			]
		}), n.length > 0 ? S.jsx("ul", {
			className: "divide-y",
			children: n.slice(0, _F).map((e) => S.jsx(oF, { snag: e }, e.id))
		}) : S.jsxs(Z, { children: [
			"None logged. Agents log one with the log-snag skill (",
			S.jsx("code", {
				className: "sh-code",
				children: iF
			}),
			" prints it)."
		] })]
	});
}
function yF({ skill: e, insts: t }) {
	let n = Y(), r = new Map(e.variants.map((e) => [e.variant, e])), i = new Map(e.variants.flatMap((e) => e.registered_forks.map((e) => [e.instance, e.reason])));
	return S.jsxs(Th, {
		title: `Copies (${t.length}) and variants (${e.variants.length})`,
		id: "copies",
		eyebrow: "the reference is the copy in the first source; the others are compared with it",
		children: [S.jsx("ul", {
			className: "divide-y",
			children: t.map((t) => {
				let a = r.get(t.variant), o = a && !a.reference ? J.own(J.own(n.bundle.diffs, e.name), t.variant) : null;
				return S.jsxs("li", {
					"data-instance": "",
					className: "space-y-2 py-4",
					children: [
						S.jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								S.jsx("span", {
									"data-role": a && a.reference ? "reference" : i.has(t.id) ? "registered" : "differs",
									children: a && a.reference ? S.jsx(xh, {
										className: "bg-info-bg text-info",
										children: "reference"
									}) : i.has(t.id) ? S.jsx(xh, {
										className: "bg-fork-bg text-fork",
										children: "registered fork"
									}) : S.jsx(xh, {
										className: "bg-dup-bg text-dup",
										children: "differs"
									})
								}),
								S.jsx("code", {
									className: "sh-code",
									children: t.path
								}),
								o && S.jsxs(X, {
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
						t.parse_error && S.jsxs("p", {
							className: "flex items-center gap-2 text-sm",
							children: [
								S.jsx(bh, { kind: "PARSE" }),
								" ",
								t.parse_error
							]
						}),
						S.jsxs("div", {
							className: "flex flex-wrap gap-1.5 text-xs text-muted-foreground",
							children: [t.reached_by.length ? t.reached_by.map((e, t) => S.jsxs(xh, {
								className: H(!e.loaded && "line-through"),
								children: [
									J.toolName(n.idx, e.agent_tool),
									" as ",
									e.listed_as,
									e.loaded ? "" : " (another copy wins)"
								]
							}, t)) : S.jsx("span", { children: "no agent tool" }), t.sources.map((e) => {
								let t = n.idx.sources.get(e.source);
								return S.jsxs(xh, { children: [
									"source ",
									e.source,
									t ? `: ${t.path}` : "",
									e.tier ? `, tier ${e.tier}` : ""
								] }, e.source);
							})]
						}),
						t.seen_at.filter((e) => e !== t.path).length > 0 && S.jsxs(Z, {
							className: "text-xs",
							children: ["Also reached at: ", t.seen_at.filter((e) => e !== t.path).join(", ")]
						})
					]
				}, t.id);
			})
		}), i.size > 0 && S.jsx("ul", {
			className: "mt-2 text-xs text-muted-foreground",
			children: [...i.values()].map((e, t) => S.jsxs("li", { children: ["Registered in known_forks: ", e] }, t))
		})]
	});
}
function bF({ insts: e, value: t, onChange: n }) {
	return e.length < 2 ? null : S.jsxs("label", {
		className: "flex flex-wrap items-center gap-2 text-sm",
		children: [S.jsx("span", {
			className: "text-muted-foreground",
			children: "Copy shown"
		}), S.jsx("select", {
			id: "copy-pick",
			value: t.id,
			className: "h-9 max-w-full rounded-full border bg-card px-3 text-sm",
			onChange: (t) => {
				K("skill.copy.pick", {}), n(e.find((e) => e.id === t.target.value) || e[0]);
			},
			children: e.map((e) => S.jsx("option", {
				value: e.id,
				children: e.path
			}, e.id))
		})]
	});
}
function xF({ inst: e }) {
	let t = Y(), n = J.own(t.bundle.texts, e.id), [r, i] = v.useState(null), [a, o] = v.useState("");
	v.useEffect(() => {
		if (i(null), o(""), !n || !n.file) return;
		let e = !0;
		return eF(n.file).then((t) => e && i(t), (t) => e && o(t.message)), () => {
			e = !1;
		};
	}, [n]);
	let s = Object.entries(e.frontmatter || {}), c = r === null ? [] : J.splitLines(r), l = r === null ? { end: -1 } : J.splitFrontmatter(c);
	return S.jsxs("div", {
		className: "space-y-6",
		children: [S.jsxs(Th, {
			title: "Front matter",
			id: "front",
			children: [e.parse_error && !e.withheld && S.jsxs("p", {
				className: "mb-2 flex items-center gap-2 text-sm",
				children: [S.jsx(bh, { kind: "PARSE" }), e.parse_error]
			}), e.withheld ? S.jsxs(Z, { children: [
				"Not shown: ",
				e.withheld,
				"."
			] }) : s.length ? S.jsx(Eh, { rows: s.map(([e, t]) => [S.jsx("code", { children: e }, e), S.jsx("span", {
				className: "whitespace-pre-wrap",
				children: J.formatValue(t)
			})]) }) : S.jsx(Z, { children: "No front matter could be read." })]
		}), S.jsx(Th, {
			title: "SKILL.md",
			id: "skill-md",
			eyebrow: e.path,
			children: !n || !n.file ? S.jsx(Z, { children: n && n.withheld ? `Not shown: ${n.withheld}.` : "The text could not be read." }) : a ? S.jsxs(Z, { children: ["The text could not be loaded: ", a] }) : r === null ? S.jsx(Z, { children: S.jsx("span", {
				role: "status",
				children: "Loading the text..."
			}) }) : S.jsxs(S.Fragment, { children: [S.jsxs(Z, {
				className: "mb-3",
				children: [
					J.countOf(c.length, "line"),
					"; the shaded lines are the front matter.",
					n.truncated ? ` Cut at ${t.bundle.caps.text_bytes} bytes; the file has ${n.bytes}.` : ""
				]
			}), S.jsx("pre", {
				tabIndex: 0,
				"aria-label": "SKILL.md, numbered",
				className: "max-h-[70vh] overflow-auto rounded-xl bg-muted/50 py-3 font-mono text-xs leading-relaxed",
				children: c.map((e, t) => S.jsxs("span", {
					"data-line": t <= l.end ? "fm" : "body",
					className: H("grid grid-cols-[3.5rem_1fr] pr-4", t <= l.end && "bg-info-bg/60"),
					children: [S.jsx("span", {
						"aria-hidden": !0,
						className: "select-none pr-3 text-right text-muted-foreground/70",
						children: t + 1
					}), S.jsx("span", {
						className: "whitespace-pre-wrap break-words",
						children: e || " "
					})]
				}, t))
			})] })
		})]
	});
}
function SF({ inst: e }) {
	let t = Y(), n = J.own(t.bundle.files, e.id) || {
		items: [],
		total: 0,
		truncated: !1,
		basis: null
	};
	return S.jsxs(Th, {
		title: `Files (${n.total})`,
		id: "files",
		eyebrow: e.path,
		children: [
			S.jsx(Z, {
				className: "mb-3",
				children: n.basis === "git" ? "The files git lists for this folder, which the variant hash covers." : "The files found by walking the folder, less the ignore list, which the variant hash covers."
			}),
			S.jsx("ul", {
				className: "divide-y font-mono text-xs",
				children: n.items.map((e) => S.jsxs("li", {
					className: "flex items-center gap-3 py-2",
					children: [
						S.jsx("span", {
							className: "min-w-0 flex-1 break-all",
							children: e.path
						}),
						e.link && S.jsx(xh, { children: "link" }),
						S.jsxs("span", {
							className: "wb-num text-muted-foreground",
							children: [e.bytes, " B"]
						})
					]
				}, e.path))
			}),
			n.truncated && S.jsxs(Z, {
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
function CF({ name: e }) {
	let t = Y(), n = J.evalRecords(t.bundle);
	if (!n) return S.jsx(Z, { children: tg });
	let r = n.filter((t) => t.skill === e);
	return S.jsx(Th, {
		title: "Evals",
		id: "skill-evals",
		actions: S.jsxs("div", {
			className: "flex flex-wrap gap-3 text-sm",
			children: [S.jsx(X, {
				to: {
					view: "setup",
					skill: e
				},
				children: "Set up a with/without test"
			}), S.jsx(X, {
				to: {
					view: "setup",
					skill: e,
					candidate: !0
				},
				children: "Test a new version"
			})]
		}),
		children: r.length === 0 ? S.jsx(Z, { children: "Nothing about this skill has been evaluated yet." }) : S.jsx("ul", {
			className: "divide-y",
			children: r.map((t) => {
				let n = J.recordState(t), r = t.kind === "new-version" ? t.comparisons.candidate_vs_current : t.comparisons.vs_without;
				return S.jsxs("li", {
					className: "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 py-3 sm:grid-cols-[auto_minmax(0,1fr)_12rem]",
					children: [
						S.jsx(_h, {
							kind: n.kind,
							word: n.word
						}),
						S.jsxs(X, {
							to: {
								view: "result",
								name: e,
								id: t.id
							},
							children: [
								t.kind === "new-version" ? "New version" : "With/without",
								", ",
								S.jsx(Sh, { iso: t.generated_at })
							]
						}),
						r && S.jsx(Ch, {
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
var wF = new Map();
function TF() {
	let e = Y(), t = e.idx.skills.get(e.route.name), n = t ? t.instances.map((t) => e.idx.instances.get(t)).filter(Boolean) : [], r = t ? n.find((e) => e.variant === t.reference_variant) || n[0] : null, i = t ? n.find((e) => e.id === wF.get(t.name)) || e.tool && n.find((t) => J.loadedBy(t, e.tool)) || r : null, [a, o] = v.useState(i);
	if (v.useEffect(() => o(i), [e.route.name]), !t) return S.jsx(hz, {
		title: "No skill by that name",
		crumbs: ["skill-hall", "skills"],
		children: S.jsxs("p", { children: [
			"This catalog has no skill named ",
			S.jsx("code", {
				className: "sh-code",
				children: e.route.name
			}),
			". ",
			S.jsx(X, {
				to: { view: "skills" },
				children: "Go to the skills"
			})
		] })
	});
	let s = J.SKILL_TABS.includes(e.route.tab) ? e.route.tab : "overview", c = J.skillActions(e.idx, e.tool, e.bundle.measures, t.name), l = J.sharedBy(e.idx, t), u = [...new Set(c.map((e) => e.kind))], d = e.bundle.measures, f = d ? (J.own(d.skills, t.name) || {}).with_without : null, p = J.helpState(f), m = (e) => {
		wF.set(t.name, e.id), o(e);
	}, h = r && r.withheld ? `No description shown: ${r.withheld}.` : r && r.description ? r.description : "No description.";
	return S.jsxs(hz, {
		tabTitle: s === "overview" ? t.name : `${t.name}: ${J.SKILL_TAB_LABELS[s]}`,
		crumbs: ["skills", t.name],
		title: S.jsxs("span", {
			className: "flex flex-wrap items-center gap-3 break-all",
			children: [
				S.jsx("span", {
					"data-name": "",
					children: t.name
				}),
				" ",
				d && S.jsx(_h, {
					kind: p.kind,
					word: p.word,
					size: "lg"
				})
			]
		}),
		actions: S.jsxs("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [S.jsxs(X, {
				to: {
					view: "setup",
					skill: t.name,
					candidate: p.kind === "hurts"
				},
				log: "evaluation.new",
				className: "wb-glow inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90",
				children: [
					S.jsx(un, {
						className: "size-4",
						"aria-hidden": !0
					}),
					" ",
					p.kind === "hurts" ? "Test a new version" : p.kind === "untested" ? "Set up its test" : "Test again"
				]
			}), S.jsxs(X, {
				to: { view: "improve" },
				className: "inline-flex h-9 items-center gap-1.5 rounded-full bg-muted px-4 text-sm font-medium hover:bg-accent",
				children: [S.jsx(ni, {
					className: "size-4",
					"aria-hidden": !0
				}), " Improve"]
			})]
		}),
		lede: S.jsx("span", {
			className: "line-clamp-3",
			children: h
		}),
		children: [
			S.jsx("p", {
				className: "-mt-2",
				children: S.jsxs(X, {
					to: { view: "skills" },
					className: "inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
					children: [S.jsx(Ce, {
						className: "size-3.5",
						"aria-hidden": !0
					}), "All skills"]
				})
			}),
			(u.length > 0 || l) && S.jsxs("div", {
				className: "flex flex-wrap gap-2",
				children: [u.map((e) => S.jsx(bh, { kind: e }, e)), l ? S.jsxs(xh, { children: [
					"shared by ",
					l,
					" agent tools"
				] }) : null]
			}),
			c.length > 0 && S.jsx(pF, {
				skill: t,
				f: c[0],
				insts: n
			}),
			S.jsx(mF, {
				name: t.name,
				reference: r
			}),
			f && Array.isArray(f.interval) && S.jsxs("div", {
				className: "sh-card grid items-center gap-3 p-5 sm:grid-cols-[10rem_minmax(0,1fr)_auto]",
				children: [
					S.jsx("span", {
						className: "sh-mono-label",
						children: "Blind win rate"
					}),
					S.jsx(Ch, {
						interval: f.interval,
						rate: f.win_rate,
						kind: J.verdictKind(f.verdict)
					}),
					S.jsx("span", {
						className: "font-mono text-xs text-muted-foreground",
						children: J.helpNumbers(f)
					})
				]
			}),
			S.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [S.jsx(rg, {
					label: "Parts of this skill's page",
					value: s,
					options: J.SKILL_TABS.map((e) => [
						e,
						J.SKILL_TAB_LABELS[e],
						{
							view: "skill",
							name: t.name,
							tab: e
						}
					])
				}), S.jsx(bz, {})]
			}),
			S.jsx("div", {
				id: "skill-panel",
				"data-tab": s,
				children: s === "copies" ? S.jsx(yF, {
					skill: t,
					insts: n
				}) : s === "text" ? S.jsxs("div", {
					className: "space-y-4",
					children: [S.jsx(bF, {
						insts: n,
						value: a || r,
						onChange: m
					}), S.jsx(xF, { inst: a || r })]
				}) : s === "files" ? S.jsxs("div", {
					className: "space-y-4",
					children: [S.jsx(bF, {
						insts: n,
						value: a || r,
						onChange: m
					}), S.jsx(SF, { inst: a || r })]
				}) : s === "evals" ? S.jsx(CF, { name: t.name }) : S.jsx(gF, {
					skill: t,
					insts: n,
					reference: r,
					more: c.slice(1)
				})
			})
		]
	});
}
var EF = {
	add: "bg-helps-bg/70",
	del: "bg-hurts-bg/70",
	hunk: "bg-info-bg/60 text-info",
	meta: "text-muted-foreground",
	ctx: ""
};
function eI(e, t, n) {
	let r = J.toolName(e.idx, e.tool);
	return t.instances.map((t) => e.idx.instances.get(t)).filter((e) => e && e.variant === n.variant).some((t) => J.loadedBy(t, e.tool)) ? `${r} loads this copy.` : `${r} loads another copy, not this one.`;
}
function tI() {
	let e = Y(), t = e.idx.skills.get(e.route.name), n = t && t.variants.find((t) => t.variant === e.route.variant), r = n && J.own(J.own(e.bundle.diffs, t.name), n.variant), [i, a] = v.useState(null), [o, s] = v.useState("");
	if (v.useEffect(() => {
		if (!r) return;
		let e = !0;
		return tF(r.file).then((t) => e && a(t), (t) => e && s(t.message)), () => {
			e = !1;
		};
	}, [r]), !r) return S.jsx(hz, {
		title: "No differences recorded",
		crumbs: ["skills", e.route.name || ""],
		children: S.jsxs("p", { children: ["This catalog has no differences for that copy. ", t && S.jsxs(X, {
			to: {
				view: "skill",
				name: t.name
			},
			children: ["Back to ", t.name]
		})] })
	});
	let c = i ? i.files.filter((e) => e.status !== "same") : [];
	return S.jsxs(hz, {
		title: `Differences in ${t.name}`,
		crumbs: [
			"skills",
			t.name,
			"diff"
		],
		children: [
			e.tool && S.jsx("p", {
				"data-shown": e.tool,
				className: "-mt-2 text-sm text-muted-foreground",
				children: eI(e, t, n)
			}),
			S.jsx("p", {
				className: "-mt-2",
				children: S.jsxs(X, {
					to: {
						view: "skill",
						name: t.name,
						tab: "copies"
					},
					className: "inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
					children: [
						S.jsx(Ce, {
							className: "size-3.5",
							"aria-hidden": !0
						}),
						"Back to ",
						t.name
					]
				})
			}),
			o ? S.jsxs(Z, { children: ["The differences could not be loaded: ", o] }) : i ? S.jsxs(S.Fragment, { children: [S.jsxs(Th, { children: [S.jsx(Eh, { rows: [["Reference", S.jsx("code", {
				className: "sh-code",
				children: i.reference.path
			})], ["This copy", S.jsx("code", {
				className: "sh-code",
				children: i.copy.path
			})]] }), S.jsxs("p", {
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
				let t = J.diffStats(e);
				return S.jsxs(Th, {
					title: S.jsx("span", {
						className: "break-all font-mono text-base",
						children: e.path
					}),
					actions: S.jsxs("span", {
						className: "flex items-center gap-2 font-mono text-xs",
						children: [S.jsx(xh, { children: e.status }), e.status !== "binary" && S.jsxs(S.Fragment, { children: [S.jsxs("span", {
							className: "text-helps",
							children: ["+", t.adds]
						}), S.jsxs("span", {
							className: "text-hurts",
							children: ["-", t.dels]
						})] })]
					}),
					children: [e.status === "binary" || e.lines.length === 0 && e.sizes ? S.jsxs(Z, { children: [
						"Binary, or too large or too long to compare line by line; sizes ",
						e.sizes?.[0] ?? "absent",
						" and ",
						e.sizes?.[1] ?? "absent",
						" bytes."
					] }) : S.jsx("pre", {
						tabIndex: 0,
						"aria-label": `Changes to ${e.path}`,
						className: "max-h-[70vh] overflow-auto rounded-xl bg-muted/40 py-2 font-mono text-xs leading-relaxed",
						children: J.diffRows(e.lines).map((e, t) => S.jsx("span", {
							"data-row": e.kind,
							className: H("block whitespace-pre-wrap break-words px-3", EF[e.kind] || ""),
							children: e.text || " "
						}, t))
					}), e.truncated && S.jsx(Z, {
						className: "mt-2",
						children: "The diff of this file is cut short."
					})]
				}, e.path);
			})] }) : S.jsx(Z, { children: S.jsx("span", {
				role: "status",
				children: "Loading the differences..."
			}) })
		]
	});
}
// src/views/evals.tsx
var nI = "This page was made without the local evaluation records (a published site leaves them out). Run skill-hall ui on this machine to see them.";
function rI({ current: e }) {
	return S.jsx(rg, {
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
function iI({ skill: e, candidate: t }) {
	return S.jsxs(X, {
		to: {
			view: "setup",
			skill: e || "",
			candidate: !!t
		},
		log: "evaluation.new",
		className: "wb-glow inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90",
		children: [S.jsx(lr, {
			className: "size-4",
			"aria-hidden": !0
		}), " New evaluation"]
	});
}
function aI() {
	let e = Y(), t = J.evalRecords(e.bundle), n = e.route.show || "all";
	if (!t) return S.jsxs(hz, {
		title: "Evals",
		crumbs: ["skill-hall", "evals"],
		children: [S.jsx(rI, { current: "evals" }), S.jsx(Z, { children: nI })]
	});
	let r = J.filterRecords(t, n), i = [["hurts", "Hurts"], ...J.EVAL_FILTERS.filter(([e]) => e !== "hurts")].map(([e, n]) => {
		let r = J.filterRecords(t, e).length;
		return [
			e,
			S.jsxs(S.Fragment, { children: [
				n,
				" ",
				S.jsx("span", {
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
	return i.sort((e, t) => e[0] === "all" ? -1 : t[0] === "all" ? 1 : e[0] === "hurts" ? -1 : +(t[0] === "hurts")), S.jsxs(hz, {
		title: "Evals",
		crumbs: ["skill-hall", "evals"],
		actions: S.jsx(iI, {}),
		lede: "Every result the evaluator recorded on this machine, newest first: with/without (does a skill help?) and new-version tests (is a candidate no worse than the version in use?).",
		children: [S.jsx("div", {
			className: "flex flex-wrap items-center gap-3",
			children: S.jsx(rI, { current: "evals" })
		}), t.length === 0 ? S.jsx("div", {
			className: "sh-card",
			"data-state": "no-evals",
			children: S.jsx(fs, {
				title: "No evaluations yet",
				body: "Set one up, run it, and its verdict shows here.",
				action: S.jsx(X, {
					to: { view: "setup" },
					children: "Set up the first evaluation"
				})
			})
		}) : S.jsxs(S.Fragment, { children: [
			S.jsx(rg, {
				label: "Show",
				value: n,
				options: i
			}),
			S.jsxs("p", {
				role: "status",
				"aria-live": "polite",
				"data-count": "evals-list",
				className: "sr-only",
				children: [
					r.length,
					" of ",
					J.countOf(t.length, "result"),
					" shown"
				]
			}),
			r.length === 0 ? S.jsx(Z, { children: S.jsxs("span", {
				"data-state": "filtered-empty",
				children: ["No result of this kind. ", S.jsx(X, {
					to: { view: "evals" },
					children: "Show all"
				})]
			}) }) : S.jsx("ul", {
				className: "sh-card divide-y overflow-hidden",
				"aria-label": "Eval records",
				children: r.map((e) => {
					let t = J.recordState(e);
					return S.jsxs("li", {
						"data-record": `${e.skill}/${e.id}`,
						className: H("grid gap-x-4 gap-y-2 px-5 py-4 md:grid-cols-[minmax(0,1.3fr)_minmax(9rem,1fr)_8rem_10rem] md:items-center", t.kind === "hurts" && "bg-hurts-bg/40"),
						children: [
							S.jsxs("div", {
								className: "flex min-w-0 flex-wrap items-center gap-2",
								children: [
									S.jsx(_h, {
										kind: t.kind,
										word: t.word
									}),
									S.jsx(X, {
										to: {
											view: "result",
											name: e.skill,
											id: e.id
										},
										className: "min-w-0 truncate font-semibold hover:underline",
										children: e.skill
									}),
									S.jsx(xh, { children: e.kind === "new-version" ? "new version" : "with/without" }),
									e.method.judge_current === !1 && S.jsx(xh, { children: S.jsx("span", {
										"data-fact": "older-judge",
										title: "judged with an older judge prompt: judge it again or run it again",
										children: "older judge"
									}) })
								]
							}),
							S.jsx("div", {
								className: "flex min-w-0 items-center gap-3",
								children: S.jsx(Ch, {
									interval: e.result.interval,
									rate: e.result.win_rate,
									kind: t.kind
								})
							}),
							S.jsx("span", {
								className: "font-mono text-xs text-muted-foreground",
								children: typeof e.result.win_rate == "number" ? `${J.pctText(e.result.win_rate)} · ${J.rangeText(e.result.interval)}` : "-"
							}),
							S.jsxs("span", {
								className: "font-mono text-xs text-muted-foreground md:text-right",
								children: [
									e.result.prompts ?? "-",
									" prompts · ",
									S.jsx(Sh, { iso: e.generated_at })
								]
							})
						]
					}, `${e.skill}/${e.id}`);
				})
			}),
			S.jsx(Z, { children: "Each track runs from 0 to 100%: the bar is the 95% interval of the win rate, the dot its value, the dashed line 50%." })
		] })]
	});
}
var oI = {
	ok: ut,
	fail: ii,
	info: vn,
	unchecked: Et
}, sI = {
	ok: "bg-helps-bg text-helps",
	fail: "bg-hurts-bg text-hurts",
	info: "bg-muted text-muted-foreground",
	unchecked: "bg-muted text-muted-foreground"
}, cI = {
	ok: "passed",
	fail: "failed",
	info: "for information",
	unchecked: "unchecked"
};
function lI({ checks: e, label: t }) {
	return S.jsx("ul", {
		"aria-label": t,
		className: "divide-y",
		children: e.map((e, t) => {
			let n = oI[e.state] || Et;
			return S.jsxs("li", {
				"data-state": e.state,
				className: "grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-3 py-2.5 sm:grid-cols-[1.75rem_13rem_minmax(0,1fr)]",
				children: [
					S.jsx("span", {
						className: H("grid size-6 place-items-center rounded-full", sI[e.state]),
						"aria-hidden": !0,
						children: S.jsx(n, { className: "size-3.5" })
					}),
					S.jsxs("span", {
						className: "text-sm font-medium",
						children: [S.jsxs("span", {
							className: "sr-only",
							children: [cI[e.state], ": "]
						}), e.label]
					}),
					S.jsx("span", {
						className: "col-start-2 text-sm text-muted-foreground sm:col-start-3",
						children: e.detail
					})
				]
			}, t);
		})
	});
}
var uI = {
	hurts: "bg-hurts-bg text-hurts ring-hurts/40",
	helps: "bg-helps-bg text-helps ring-helps/30",
	none: "bg-muted text-foreground ring-border",
	noverdict: "bg-caution-bg text-caution ring-caution/30"
};
function dI({ rec: e, sentence: t }) {
	let n = J.recordState(e);
	return S.jsxs("section", {
		"aria-labelledby": "verdict",
		"data-verdict": n.kind,
		className: H("wb-enter rounded-2xl p-6 ring-1", uI[n.kind] || uI.none),
		children: [
			S.jsx("p", {
				className: "sh-mono-label !text-current",
				children: "Verdict"
			}),
			S.jsx("h2", {
				id: "verdict",
				className: "mt-1 font-display text-3xl font-bold tracking-tight md:text-4xl",
				children: n.word
			}),
			S.jsx("p", {
				className: "mt-3 max-w-3xl text-[15px] text-foreground",
				children: t
			}),
			n.why && S.jsxs("p", {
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
function fI({ rec: e }) {
	let t = [];
	return (e.runner.model || e.runner.backend) && t.push(["agent", e.runner.model || e.runner.backend]), t.push(["k", String(e.method.k ?? "-")]), t.push(["judge", e.method.judge_model || "Claude Code's default model"]), e.runner.version && t.push(["caliper", e.runner.version]), t.push(["sandbox", e.method.sandbox || "not recorded"]), S.jsxs("div", {
		className: "flex flex-wrap items-center gap-2 text-xs",
		children: [
			S.jsxs(xh, { children: ["finished ", S.jsx(Sh, { iso: e.generated_at })] }),
			t.map(([e, t]) => S.jsxs(xh, { children: [
				e,
				" ",
				t
			] }, e)),
			e.method.judge_current === !1 && S.jsx(xh, { children: S.jsxs("span", {
				"data-fact": "older-judge",
				children: [
					"judged with an older judge prompt: judge its kept answers again with ",
					S.jsx("code", { children: "--rejudge" }),
					", or run it again"
				]
			}) }),
			e.method.answers_from && S.jsx(xh, { children: S.jsxs("span", {
				"data-fact": "answers-from",
				children: [
					"judged again: the answers of the run of ",
					S.jsx(Sh, { iso: e.method.answers_from }),
					"; no agent ran"
				]
			}) })
		]
	});
}
function pI({ rec: e }) {
	let { rows: t, noise: n } = J.intervalRows(e);
	return S.jsxs(Th, {
		title: "Blind win rate, with its 95% interval over prompts",
		id: "plot",
		children: [S.jsxs("div", {
			className: "space-y-4",
			children: [S.jsxs("div", {
				"aria-hidden": !0,
				className: "grid grid-cols-[7rem_minmax(0,1fr)] gap-3 sm:grid-cols-[9rem_minmax(0,1fr)_9rem]",
				children: [S.jsx("span", {}), S.jsxs("span", {
					className: "flex justify-between font-mono text-[10px] text-muted-foreground",
					children: [
						S.jsx("span", { children: "0%" }),
						S.jsx("span", { children: "25%" }),
						S.jsx("span", { children: "50%" }),
						S.jsx("span", { children: "75%" }),
						S.jsx("span", { children: "100%" })
					]
				})]
			}), t.map((e) => S.jsxs("div", {
				role: "img",
				"aria-label": `${e.label}: win rate ${J.pctText(e.rate)}, 95% interval ${J.rangeText(e.interval)}${e.verdict ? `, ${e.verdict}` : ""}`,
				className: "grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[9rem_minmax(0,1fr)_9rem]",
				children: [
					S.jsx("span", {
						className: "text-sm font-medium",
						children: e.label
					}),
					S.jsx(Ch, {
						interval: e.interval,
						rate: e.rate,
						kind: J.verdictKind(e.verdict),
						noise: n ? n.interval : null,
						className: "h-4"
					}),
					S.jsxs("span", {
						className: "col-start-2 font-mono text-xs text-muted-foreground sm:col-start-3",
						children: [
							J.pctText(e.rate),
							" · ",
							J.rangeText(e.interval)
						]
					})
				]
			}, e.key))]
		}), S.jsxs(Z, {
			className: "mt-4",
			children: [n ? `Shaded band: the noise between two runs of the same arm, ${J.rangeText(n.interval)}. ` : "No noise band was recorded. ", "Helps: lower bound above 50%. Hurts: upper bound below 50%. Otherwise no detectable effect."]
		})]
	});
}
function mI({ rec: e }) {
	let t = J.recordState(e);
	return S.jsxs(Th, {
		title: "Can this result be trusted?",
		id: "trust",
		actions: e.result.reportable ? S.jsx(_h, {
			kind: "ok",
			word: "reportable"
		}) : S.jsx(_h, {
			kind: "noverdict",
			word: "not reportable"
		}),
		children: [
			t.why && !e.result.reportable && S.jsx("p", {
				className: "mb-2 text-sm text-caution",
				children: t.why
			}),
			S.jsx(lI, {
				checks: J.trustChecks(e),
				label: "Checks behind this result"
			}),
			S.jsx(Z, {
				className: "mt-3",
				children: "Controls (the answer-key and never-loaded skills) are separate runs; this record does not say when they last passed."
			})
		]
	});
}
function hI({ rec: e, title: t, order: n }) {
	let r = n.filter((t) => J.own(e.arms, t)).map((t) => ({
		arm: t,
		...e.arms[t]
	})), i = (e, t) => typeof e == "number" && typeof t == "number" && t > 0 ? e / t : null, a = (e, t) => typeof e == "number" ? e.toFixed(t) : "-", o = [
		["Time per attempt", (e) => i(e.wall_seconds, e.attempts) === null ? "-" : `${a(i(e.wall_seconds, e.attempts), 1)} s`],
		["Tokens per attempt", (e) => i(e.tokens, e.attempts) === null ? "-" : String(Math.round(i(e.tokens, e.attempts)))],
		["Loaded skill", (e) => J.pctText(e.activation_rate)],
		["Success", (e) => J.pctText(e.success_rate)],
		["Tool calls", (e) => a(i(e.tool_calls, e.attempts), 1)],
		["Attempts", (e) => typeof e.attempts == "number" ? String(e.attempts) : "-"]
	];
	return S.jsxs(Th, {
		title: t,
		id: "arms",
		children: [S.jsx("div", {
			className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3",
			children: r.map((e) => S.jsxs("div", {
				className: "rounded-xl bg-muted/50 p-4",
				children: [S.jsx("p", {
					className: "font-display font-bold capitalize",
					children: e.arm
				}), S.jsx("dl", {
					className: "mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-sm",
					children: o.map(([t, n]) => S.jsxs("div", {
						className: "contents",
						children: [S.jsx("dt", {
							className: "text-xs text-muted-foreground",
							children: t
						}), S.jsx("dd", {
							className: "wb-num text-right font-mono text-xs",
							children: n(e)
						})]
					}, t))
				})]
			}, e.arm))
		}), S.jsx(Z, {
			className: "mt-3",
			children: "No money column: caliper does not record it. Success is caliper's own grading against each task's expect: line."
		})]
	});
}
var gI = {
	won: "bg-helps",
	lost: "bg-hurts",
	tied: "bg-muted-foreground/50",
	"-": "bg-muted"
};
function _I({ comparison: e, title: t }) {
	let { rows: n, byScore: r, tally: i } = J.promptRows(e);
	return n.length === 0 ? null : S.jsxs(Th, {
		title: t,
		id: "prompts",
		actions: S.jsxs("div", {
			className: "flex flex-wrap gap-1.5",
			children: [
				S.jsx(_h, {
					kind: "helps",
					word: `${i.won} won`
				}),
				S.jsx(_h, {
					kind: "none",
					word: `${i.tied} tied`
				}),
				S.jsx(_h, {
					kind: "hurts",
					word: `${i.lost} lost`
				})
			]
		}),
		children: [
			S.jsx("div", {
				role: "img",
				"data-strip": "prompts",
				"aria-label": `${J.countOf(n.length, "prompt")}, highest score first: ${i.won} won, ${i.tied} tied, ${i.lost} lost`,
				className: "flex flex-wrap gap-1.5",
				children: r.map((e) => S.jsx("span", {
					"data-result": e.result,
					title: `${e.label}: ${J.pctText(e.score)}, ${e.result === "-" ? "not scored" : e.result}`,
					className: H("size-4 rounded-sm", gI[e.result])
				}, e.label))
			}),
			S.jsxs("details", {
				className: "mt-4",
				"data-numbers": "",
				children: [S.jsx("summary", {
					className: "cursor-pointer text-sm font-medium",
					children: "Show the numbers"
				}), S.jsx("div", {
					className: "mt-2 max-h-80 overflow-auto",
					role: "region",
					tabIndex: 0,
					"aria-label": "Each prompt's score",
					children: S.jsxs("table", {
						className: "w-full font-mono text-xs",
						children: [S.jsx("thead", { children: S.jsxs("tr", { children: [
							S.jsx("th", {
								scope: "col",
								className: "border-b py-1 text-left font-medium text-muted-foreground",
								children: "Prompt"
							}),
							S.jsx("th", {
								scope: "col",
								className: "border-b py-1 text-right font-medium text-muted-foreground",
								children: "Score"
							}),
							S.jsx("th", {
								scope: "col",
								className: "border-b py-1 text-right font-medium text-muted-foreground",
								children: "Result"
							})
						] }) }), S.jsx("tbody", { children: n.map((e) => S.jsxs("tr", { children: [
							S.jsx("th", {
								scope: "row",
								className: "border-b py-1 text-left font-normal",
								children: e.label
							}),
							S.jsx("td", {
								className: "border-b py-1 text-right",
								children: J.pctText(e.score)
							}),
							S.jsx("td", {
								className: H("border-b py-1 text-right", e.result === "lost" && "text-hurts", e.result === "won" && "text-helps"),
								children: e.result === "-" ? "not scored" : e.result
							})
						] }, e.label)) })]
					})
				})]
			}),
			S.jsx(Z, {
				className: "mt-3",
				children: "The record keeps no prompt text or answer, so pairs cannot be shown side by side here."
			})
		]
	});
}
function vI() {
	let e = Y(), t = J.findRecord(e.bundle, e.route.name, e.route.id);
	if (!t) return S.jsx(hz, {
		title: "No such result",
		crumbs: ["evals"],
		children: S.jsxs("p", { children: [
			J.evalRecords(e.bundle) ? "This machine has no result recorded under that name." : nI,
			" ",
			S.jsx(X, {
				to: { view: "evals" },
				children: "Go to the evals"
			})
		] })
	});
	let n = t.kind === "new-version", r = n ? t.comparisons.candidate_vs_current : t.comparisons.vs_without, i = J.recordState(t), a;
	if (!r || typeof r.win_rate != "number") a = "No judged pair was recorded.";
	else if (n) a = `Against the version in use, the blind judge preferred the candidate's answer in ${J.pctText(r.win_rate)} of pairs (95% interval ${J.rangeText(r.interval)}, over ${J.countOf(r.prompts ?? 0, "prompt")}).`;
	else {
		let e = t.comparisons.vs_placebo;
		a = `With ${t.skill}, the blind judge preferred its answer in ${J.pctText(r.win_rate)} of pairs against no skill (95% interval ${J.rangeText(r.interval)}, over ${J.countOf(r.prompts ?? 0, "prompt")})` + (e ? ` and in ${J.pctText(e.win_rate)} against the placebo (${J.rangeText(e.interval)})` : "") + ".", i.word === "not loaded" ? a += " The agent never loaded the skill, so this is not a verdict on it." : i.word === "not reportable" && (a += " The run does not meet every condition for a reportable result.");
	}
	return S.jsxs(hz, {
		tabTitle: `${t.skill}: ${n ? "new version" : "with/without"}`,
		crumbs: [
			"evals",
			t.skill,
			t.id
		],
		title: n ? `${t.skill}: candidate against the version in use` : `Does ${t.skill} help?`,
		actions: S.jsx(iI, {
			skill: t.skill,
			candidate: i.kind === "hurts" || n
		}),
		children: [
			S.jsxs("p", {
				className: "-mt-2 flex flex-wrap gap-4 text-sm",
				children: [S.jsxs(X, {
					to: { view: "evals" },
					className: "inline-flex items-center gap-1 text-muted-foreground hover:text-foreground",
					children: [S.jsx(Ce, {
						className: "size-3.5",
						"aria-hidden": !0
					}), "Evals"]
				}), S.jsx(X, {
					to: {
						view: "skill",
						name: t.skill
					},
					className: "text-muted-foreground hover:text-foreground",
					children: t.skill
				})]
			}),
			S.jsx(fI, { rec: t }),
			S.jsx(dI, {
				rec: t,
				sentence: a
			}),
			n && S.jsxs(Th, {
				title: "What the gate checked",
				id: "gate",
				children: [S.jsx(lI, {
					checks: J.gateChecks(t),
					label: "The gate's checks"
				}), S.jsx(Z, {
					className: "mt-3",
					children: "Improvers only propose a new SKILL.md; the new-version test is the only thing that accepts one. The page shows the decision; it never changes a file."
				})]
			}),
			S.jsxs("div", {
				className: "grid gap-6 xl:grid-cols-2",
				children: [S.jsx(pI, { rec: t }), S.jsx(_I, {
					comparison: r,
					title: n ? "Prompts, candidate against the version in use" : "Prompts, against no skill"
				})]
			}),
			S.jsx(mI, { rec: t }),
			S.jsx(hI, {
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
function yI({ id: e, label: t, hint: n, children: r }) {
	return S.jsxs("div", {
		className: "grid gap-1.5",
		children: [
			S.jsx("label", {
				htmlFor: e,
				className: "text-sm font-medium",
				children: t
			}),
			r,
			n && S.jsx("p", {
				className: "text-xs text-muted-foreground",
				children: n
			})
		]
	});
}
var bI = "h-10 rounded-xl bg-background font-mono text-sm";
function xI(e) {
	let [t, n] = v.useState(e);
	return v.useEffect(() => {
		if (n(e), !e) return;
		let t = !0, r = 0, i = () => F(e.id).then((e) => {
			t && (n(e), ie(e) ? K("evaluation.job.end", {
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
function SI() {
	let e = Y(), t = e.route, n = e.idx.catalog.skills.map((e) => e.name), [r, i] = v.useState({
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
	})), o = v.useMemo(() => J.evalCommand(r, (e.bundle.commands || {}).evaluate), [r, e.bundle]), s = J.setupWarnings(r, n), [c, l] = v.useState(null), [u, d] = v.useState(""), f = xI(c), p = e.bundle.signin === !0 && !r.candidate, m = async () => {
		d("");
		let e = Number.parseInt(r.k, 10), t = J.judgeOf(r);
		K("evaluation.start", {
			skill: r.skill || null,
			k: e,
			placebo: !r.noPlacebo
		});
		try {
			l(await ee({
				spec: r.spec,
				skill: r.skill || void 0,
				k: Number.isFinite(e) ? e : void 0,
				judge_model: t && t !== J.JUDGE_PLACEHOLDER ? t : void 0,
				arms: r.noPlacebo ? ["with", "without"] : [
					"with",
					"without",
					"placebo"
				]
			}));
		} catch (e) {
			let t = e;
			d(t.message), t.job && l(t.job), K("evaluation.start.refused", { status: t.status ?? null });
		}
	}, h = (e, t, n, i) => S.jsxs("label", {
		className: H("flex cursor-pointer gap-3 rounded-2xl p-4 ring-1 ring-border transition-colors hover:bg-muted/50", r.candidate === e && "bg-primary/5 ring-2 ring-primary"),
		children: [S.jsx("input", {
			type: "radio",
			id: i,
			name: "question",
			className: "mt-1 accent-primary",
			checked: r.candidate === e,
			onChange: () => {
				K("evaluation.question", { candidate: e }), a("candidate", e);
			}
		}), S.jsxs("span", { children: [S.jsx("span", {
			className: "block font-semibold",
			children: t
		}), S.jsx("span", {
			className: "block text-sm text-muted-foreground",
			children: n
		})] })]
	});
	return S.jsxs(hz, {
		title: "New evaluation",
		crumbs: ["evals", "new"],
		lede: "Pick the question and the few settings; the command beside it runs the test. A with/without test can also start here, on this machine.",
		children: [t.skill && S.jsx("p", {
			className: "-mt-2",
			children: S.jsxs(X, {
				to: {
					view: "skill",
					name: t.skill
				},
				className: "inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
				children: [S.jsx(Ce, {
					className: "size-3.5",
					"aria-hidden": !0
				}), t.skill]
			})
		}), S.jsxs("div", {
			className: "grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]",
			children: [S.jsx(Th, {
				title: "Setup",
				id: "setup",
				children: S.jsxs("form", {
					className: "grid gap-5",
					onSubmit: (e) => e.preventDefault(),
					children: [
						S.jsxs("fieldset", {
							className: "grid gap-3 sm:grid-cols-2",
							"data-question": "",
							children: [
								S.jsx("legend", {
									className: "sr-only",
									children: "Question"
								}),
								h(!1, "Does it help?", "With the skill, without it and with a placebo, judged blind.", "s-q-help"),
								h(!0, "Is the new version no worse?", "A candidate SKILL.md against the version in use.", "s-q-candidate")
							]
						}),
						S.jsx(yI, {
							id: "s-spec",
							label: "Spec",
							hint: "the caliper spec file (YAML) whose tasks to run",
							children: S.jsx(hy, {
								id: "s-spec",
								className: bI,
								value: r.spec,
								autoComplete: "off",
								spellCheck: !1,
								onChange: (e) => a("spec", e.target.value.trim())
							})
						}),
						S.jsxs(yI, {
							id: "s-skill",
							label: "Skill",
							hint: `${J.countOf(n.length, "skill")} in the catalog; only needed when the spec declares more than one`,
							children: [S.jsx(hy, {
								id: "s-skill",
								className: bI,
								list: "s-skill-names",
								value: r.skill,
								autoComplete: "off",
								spellCheck: !1,
								placeholder: "Type to search the catalog",
								onChange: (e) => a("skill", e.target.value.trim())
							}), S.jsx("datalist", {
								id: "s-skill-names",
								children: n.map((e) => S.jsx("option", { value: e }, e))
							})]
						}),
						S.jsxs("div", {
							className: "grid gap-5 sm:grid-cols-2",
							children: [S.jsx(yI, {
								id: "s-k",
								label: "Repeats k",
								hint: "3 or more for a reportable result",
								children: S.jsx(hy, {
									id: "s-k",
									className: bI,
									inputMode: "numeric",
									value: r.k,
									onChange: (e) => a("k", e.target.value.trim())
								})
							}), S.jsx(yI, {
								id: "s-judge-pick",
								label: "Judge model",
								hint: "best a model other than the agent's; the calibrated one is the evaluator's default",
								children: S.jsx("select", {
									id: "s-judge-pick",
									value: r.judgePick,
									onChange: (e) => {
										K("evaluation.judge", { pick: e.target.value }), a("judgePick", e.target.value);
									},
									className: "h-10 w-full rounded-xl border bg-background px-3 text-sm",
									children: J.JUDGE_CHOICES.map(([e, t]) => S.jsx("option", {
										value: e,
										children: t
									}, e))
								})
							})]
						}),
						r.judgePick === "other" && S.jsx(yI, {
							id: "s-judge",
							label: "Judge model id",
							children: S.jsx(hy, {
								id: "s-judge",
								className: bI,
								value: r.judge,
								placeholder: "passed to claude --model",
								autoComplete: "off",
								spellCheck: !1,
								onChange: (e) => a("judge", e.target.value.trim())
							})
						}),
						S.jsx(yI, {
							id: "s-container",
							label: "Container image",
							hint: "keeps your home folder out of the agent's reach",
							children: S.jsx(hy, {
								id: "s-container",
								className: bI,
								value: r.container,
								autoComplete: "off",
								spellCheck: !1,
								onChange: (e) => a("container", e.target.value.trim())
							})
						}),
						r.candidate ? S.jsxs("div", {
							className: "grid gap-5 sm:grid-cols-2",
							children: [S.jsx(yI, {
								id: "s-candidate",
								label: "Candidate SKILL.md",
								hint: "the new version, beside its own folder",
								children: S.jsx(hy, {
									id: "s-candidate",
									className: bI,
									value: r.candidateMd,
									onChange: (e) => a("candidateMd", e.target.value.trim())
								})
							}), S.jsx(yI, {
								id: "s-heldout",
								label: "Held-out spec",
								hint: "needed after 3 tries on one spec",
								children: S.jsx(hy, {
									id: "s-heldout",
									className: bI,
									value: r.heldOut,
									onChange: (e) => a("heldOut", e.target.value.trim())
								})
							})]
						}) : S.jsxs("fieldset", {
							className: "grid gap-2",
							"data-arms": "",
							children: [
								S.jsx("legend", {
									className: "mb-1 text-sm font-medium",
									children: "Arms"
								}),
								S.jsxs("label", {
									className: "flex items-center gap-2 text-sm",
									children: [
										S.jsx("input", {
											id: "s-arm-with",
											type: "checkbox",
											checked: !0,
											disabled: !0,
											className: "accent-primary"
										}),
										" With the skill ",
										S.jsx("span", {
											className: "text-xs text-muted-foreground",
											children: "always run"
										})
									]
								}),
								S.jsxs("label", {
									className: "flex items-center gap-2 text-sm",
									children: [
										S.jsx("input", {
											id: "s-arm-without",
											type: "checkbox",
											checked: !0,
											disabled: !0,
											className: "accent-primary"
										}),
										" Without it ",
										S.jsx("span", {
											className: "text-xs text-muted-foreground",
											children: "always run"
										})
									]
								}),
								S.jsxs("label", {
									className: "flex items-start gap-2 text-sm",
									children: [S.jsx("input", {
										id: "s-arm-placebo",
										type: "checkbox",
										className: "mt-0.5 accent-primary",
										checked: !r.noPlacebo,
										onChange: (e) => {
											K("evaluation.placebo", { on: e.target.checked }), a("noPlacebo", !e.target.checked);
										}
									}), S.jsxs("span", { children: ["With a placebo ", S.jsx("span", {
										className: "block text-xs text-muted-foreground",
										children: "a skill of the same name that says nothing; shows whether any skill at all changes the answers"
									})] })]
								})
							]
						})
					]
				})
			}), S.jsxs("div", {
				className: "min-w-0 space-y-6",
				children: [
					S.jsxs(Th, {
						title: "Run it",
						id: "cmd",
						eyebrow: "in your terminal, or here",
						children: [
							S.jsx(wh, {
								text: o,
								label: "The command",
								name: "evaluate"
							}),
							s.length > 0 && S.jsx("ul", {
								className: "mt-4 space-y-1.5",
								"data-warnings": "",
								children: s.map((e) => S.jsxs("li", {
									className: "flex gap-2 text-sm text-caution",
									children: [S.jsx(ei, {
										className: "mt-0.5 size-4 shrink-0",
										"aria-hidden": !0
									}), e]
								}, e))
							}),
							p && S.jsxs("div", {
								className: "mt-5 flex flex-wrap items-center gap-3 border-t pt-4",
								children: [S.jsxs("button", {
									type: "button",
									onClick: m,
									disabled: !r.spec || !(!f || ie(f)),
									className: "wb-glow inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:shadow-none",
									children: [S.jsx(sr, {
										className: "size-4",
										"aria-hidden": !0
									}), " Run the with/without test here"]
								}), S.jsx("span", {
									className: "text-xs text-muted-foreground",
									children: "on this machine, with the settings above"
								})]
							}),
							u && S.jsx("p", {
								role: "alert",
								className: "mt-3 rounded-xl bg-hurts-bg p-3 text-sm text-hurts",
								children: u
							}),
							f && S.jsxs("div", {
								className: "mt-4 space-y-2 rounded-xl bg-muted/50 p-4",
								"data-job": f.state,
								"aria-live": "polite",
								children: [
									S.jsxs("div", {
										className: "flex items-center gap-3",
										children: [S.jsx(hs, { state: f.state === "done" ? "done" : f.state === "failed" ? "failed" : f.state === "queued" ? "queued" : "running" }), S.jsxs("span", {
											className: "font-mono text-xs text-muted-foreground",
											children: ["job ", f.id]
										})]
									}),
									f.state === "running" && S.jsx("div", {
										className: "h-1.5 overflow-hidden rounded-full bg-muted",
										children: S.jsx("div", { className: "wb-shimmer h-full w-full" })
									}),
									f.summary && S.jsx("p", {
										className: "text-sm",
										children: f.summary
									}),
									(f.log_tail || []).length > 0 && S.jsx("pre", {
										tabIndex: 0,
										"aria-label": "The run log",
										className: "sh-pre max-h-48",
										children: (f.log_tail || []).join("\n")
									}),
									ie(f) && f.state === "done" && S.jsx("button", {
										type: "button",
										className: "text-sm font-medium text-primary hover:underline",
										onClick: () => {
											K("page.reload", { after: "evaluation" }), window.location.reload();
										},
										children: "Read the new result"
									})
								]
							})
						]
					}),
					S.jsx(Th, {
						title: "What the run checks before it reports",
						id: "checks",
						children: S.jsxs("ul", {
							className: "list-disc space-y-1.5 pl-5 text-sm",
							children: [
								S.jsx("li", { children: "Refused if any arm loads your own customizations." }),
								S.jsx("li", { children: "Not loaded: if the agent never loads the skill, there is no verdict." }),
								S.jsx("li", { children: "Not reportable, with every reason: under 20 prompts, k under 3, over 10% infrastructure errors, an arm that read the spec." }),
								S.jsx("li", { children: "A judge that prefers any canary answer makes the result not reportable." }),
								S.jsx("li", { children: "Timeouts and empty answers lose their pair." })
							]
						})
					}),
					!p && e.bundle.signin !== !0 && S.jsx(Z, { children: "Start a test from the page only where skill-hall ui serves it; a published copy shows the command." })
				]
			})]
		})]
	});
}
// src/components/workbench/chart.tsx
var CI = [
	"",
	"7 4",
	"2 3",
	"10 3 2 3",
	"1 4"
], wI = [
	"circle",
	"square",
	"triangle",
	"diamond",
	"cross"
], TI = [
	null,
	45,
	-45,
	0,
	90
], EI = new Intl.NumberFormat(void 0, {
	notation: "compact",
	maximumFractionDigits: 1
}), eL = (e) => EI.format(e), tL = (e) => `var(--chart-${e % 5 + 1})`, nL = (e, t) => e?.tone === "danger" ? "var(--destructive)" : e?.tone === "muted" ? "var(--muted-foreground)" : tL(t);
function rL(e, t, n = 4) {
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
function iL(e = 640) {
	let t = v.useRef(null), [n, r] = v.useState(e);
	return v.useEffect(() => {
		let e = t.current;
		if (!e || typeof ResizeObserver > "u") return;
		let n = new ResizeObserver(([e]) => r(Math.max(160, Math.round(e.contentRect.width))));
		return n.observe(e), () => n.disconnect();
	}, []), [t, n];
}
function aL(e) {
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
var oL = ([e, t, n]) => [
	e,
	t,
	n
].map((e) => (e /= 255) <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4).reduce((e, t, n) => e + t * [
	.2126,
	.7152,
	.0722
][n], 0), sL = (e, t) => {
	let [n, r] = [oL(e), oL(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
};
function cL(e, t) {
	let [n, r] = v.useState([]), i = t.join("|");
	return v.useEffect(() => {
		let t = e.current;
		if (!t || typeof MutationObserver > "u") return;
		let n = () => {
			let e = null;
			for (let n = t; n && !e; n = n.parentElement) {
				let t = aL(getComputedStyle(n).backgroundColor);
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
				let r = aL(getComputedStyle(n).color);
				return r ? sL(r, e) < 3 : !1;
			});
			n.remove(), r((e) => e.join() === a.join() ? e : a);
		};
		n();
		let a = new MutationObserver(n);
		return a.observe(document.documentElement, { attributes: !0 }), () => a.disconnect();
	}, [e, i]), n;
}
function lL({ shape: e, x: t, y: n, r = 3.5, className: i, style: a }) {
	let o = {
		className: i,
		style: a,
		vectorEffect: "non-scaling-stroke"
	};
	return e === "circle" ? S.jsx("circle", {
		cx: t,
		cy: n,
		r,
		...o
	}) : e === "square" ? S.jsx("rect", {
		x: t - r,
		y: n - r,
		width: r * 2,
		height: r * 2,
		...o
	}) : e === "triangle" ? S.jsx("path", {
		d: `M${t},${n - r * 1.2}L${t + r * 1.1},${n + r * .8}L${t - r * 1.1},${n + r * .8}Z`,
		...o
	}) : e === "diamond" ? S.jsx("path", {
		d: `M${t},${n - r * 1.3}L${t + r * 1.3},${n}L${t},${n + r * 1.3}L${t - r * 1.3},${n}Z`,
		...o
	}) : S.jsx("path", {
		d: `M${t - r},${n - r}L${t + r},${n + r}M${t + r},${n - r}L${t - r},${n + r}`,
		...o,
		strokeWidth: 2
	});
}
function uL({ i: e, kind: t, weak: n, colour: r = tL(e) }) {
	return S.jsx("svg", {
		width: "26",
		height: "12",
		viewBox: "0 0 26 12",
		"aria-hidden": !0,
		className: "shrink-0 overflow-visible",
		children: t === "bar" || t === "stacked" ? S.jsxs(S.Fragment, { children: [
			S.jsx("rect", {
				x: "6",
				y: "1",
				width: "14",
				height: "10",
				rx: "2",
				style: { fill: r },
				className: H(n && "stroke-foreground")
			}),
			TI[e % 5] !== null && S.jsx("rect", {
				x: "6",
				y: "1",
				width: "14",
				height: "10",
				rx: "2",
				fill: `url(#wb-hatch-key-${e % 5})`
			}),
			S.jsx("defs", { children: S.jsx(dL, {
				id: `wb-hatch-key-${e % 5}`,
				angle: TI[e % 5]
			}) })
		] }) : S.jsxs(S.Fragment, { children: [
			n && S.jsx("line", {
				x1: "1",
				x2: "25",
				y1: "6",
				y2: "6",
				className: "stroke-foreground",
				strokeWidth: "4.5",
				strokeDasharray: CI[e % 5]
			}),
			S.jsx("line", {
				x1: "1",
				x2: "25",
				y1: "6",
				y2: "6",
				style: { stroke: r },
				strokeWidth: "2.5",
				strokeDasharray: CI[e % 5]
			}),
			S.jsx(lL, {
				shape: wI[e % 5],
				x: 13,
				y: 6,
				style: {
					fill: r,
					stroke: r
				},
				className: H(n && "stroke-foreground")
			})
		] })
	});
}
function dL({ id: e, angle: t }) {
	return t === null ? null : S.jsx("pattern", {
		id: e,
		width: "5",
		height: "5",
		patternUnits: "userSpaceOnUse",
		patternTransform: `rotate(${t})`,
		children: S.jsx("line", {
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
function fL({ series: e, kind: t, weak: n }) {
	return e.length < 2 ? null : S.jsx("ul", {
		className: "flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground",
		"aria-label": "Series",
		children: e.map((e, r) => S.jsxs("li", {
			className: "flex items-center gap-1.5",
			children: [S.jsx(uL, {
				i: r,
				kind: t,
				weak: n[r],
				colour: nL(e, r)
			}), e.label]
		}, e.key))
	});
}
function pL({ height: e, label: t }) {
	return S.jsxs("div", {
		role: "status",
		"aria-busy": "true",
		"aria-live": "polite",
		className: "flex items-end gap-2",
		style: { height: e },
		children: [S.jsxs("span", {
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
		].map((e, t) => S.jsx("span", {
			"aria-hidden": !0,
			className: "flex-1 animate-pulse rounded-md bg-muted",
			style: { height: `${e}%` }
		}, t))]
	});
}
function mL({ data: e, x: t, xLabel: n, series: r, format: i, caption: a }) {
	return S.jsx("div", {
		className: "max-h-80 overflow-auto rounded-xl border",
		children: S.jsxs("table", {
			className: "w-full text-sm",
			children: [
				S.jsx("caption", {
					className: "sr-only",
					children: a
				}),
				S.jsx("thead", {
					className: "sticky top-0 bg-card text-left text-muted-foreground",
					children: S.jsxs("tr", { children: [S.jsx("th", {
						scope: "col",
						className: "px-3 py-2 font-medium",
						children: n
					}), r.map((e) => S.jsx("th", {
						scope: "col",
						className: "px-3 py-2 text-right font-medium",
						children: e.label
					}, e.key))] })
				}),
				S.jsx("tbody", {
					className: "divide-y",
					children: e.map((e, n) => S.jsxs("tr", { children: [S.jsx("th", {
						scope: "row",
						className: "px-3 py-1.5 text-left font-normal",
						children: String(e[t] ?? "")
					}), r.map((t) => {
						let n = e[t.key];
						return S.jsx("td", {
							className: "wb-num px-3 py-1.5 text-right tabular-nums",
							children: typeof n == "number" ? i(n) : "—"
						}, t.key);
					})] }, n))
				})
			]
		})
	});
}
function hL({ kind: e = "line", data: t, x: n, xLabel: r, series: i, title: a, summary: o, format: s = eL, height: c = 220, className: l, bare: u = !1, loading: d, error: f, onRetry: p, empty: m }) {
	let [h, g] = v.useState("chart"), [_, y] = iL(), b = cL(_, i.map((e, t) => nL(e, t))), [x, C] = v.useState(null), w = v.useId().replace(/:/g, ""), T = typeof a == "string" ? a : "Chart", E = r ?? n.charAt(0).toUpperCase() + n.slice(1), D = e === "bar" || e === "stacked", O = v.useMemo(() => {
		let r = (e) => typeof e == "number" ? e : 0, a = e === "stacked" ? t.map((e) => i.reduce((t, n) => t + Math.max(0, r(e[n.key])), 0)) : t.flatMap((e) => i.map((t) => e[t.key])).filter((e) => typeof e == "number");
		e === "stacked" && a.push(0);
		let o = rL(a.length ? Math.min(...a) : 0, a.length ? Math.max(...a) : 1), l = o[0], u = o[o.length - 1], d = Math.max(...o.map((e) => s(e).length)) * 7 + 14, f = Math.max(40, y - d - 12), p = c - 10 - 26, m = Math.max(1, t.length), h = f / m, g = (e) => D ? d + h * (e + .5) : d + (m === 1 ? f / 2 : e / (m - 1) * f), _ = (e) => 10 + p - (e - l) / (u - l || 1) * p, v = t.map((e) => String(e[n] ?? ""));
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
		let n = x ?? -1, r = {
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
	}, P = S.jsxs("div", {
		ref: _,
		className: "relative",
		children: [S.jsx("div", {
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
			onBlur: () => C(null),
			onPointerMove: (e) => N(e.clientX, e.currentTarget),
			onPointerLeave: () => C(null),
			className: "rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
			children: S.jsxs("svg", {
				width: y,
				height: c,
				className: "block overflow-visible text-[11px]",
				"aria-hidden": !0,
				children: [
					S.jsx("defs", { children: i.map((e, t) => S.jsx(dL, {
						id: `${w}-h${t}`,
						angle: TI[t % 5]
					}, t)) }),
					O.ticks.map((e) => S.jsxs("g", { children: [S.jsx("line", {
						x1: O.left,
						x2: O.left + O.pw,
						y1: O.yAt(e),
						y2: O.yAt(e),
						className: e === 0 ? "stroke-border" : "stroke-border/60",
						strokeDasharray: e === 0 ? "" : "2 4"
					}), S.jsx("text", {
						x: O.left - 8,
						y: O.yAt(e),
						dy: "0.32em",
						textAnchor: "end",
						className: "wb-num fill-muted-foreground tabular-nums",
						children: s(e)
					})] }, e)),
					O.labels.map((e, t) => t % O.every === 0 && S.jsx("text", {
						x: O.xAt(t),
						y: O.top + O.ph + 18,
						textAnchor: "middle",
						className: "fill-muted-foreground",
						children: e
					}, t)),
					x !== null && !D && S.jsx("line", {
						x1: O.xAt(x),
						x2: O.xAt(x),
						y1: O.top,
						y2: O.top + O.ph,
						className: "stroke-foreground/30"
					}),
					x !== null && D && S.jsx("rect", {
						x: O.left + O.band * x,
						y: O.top,
						width: O.band,
						height: O.ph,
						className: "fill-muted/60"
					}),
					i.map((n, r) => {
						let a = nL(n, r), o = t.map((e, t) => typeof e[n.key] == "number" ? [O.xAt(t), O.yAt(e[n.key])] : null);
						if (e === "stacked") {
							let e = O.band * .6;
							return S.jsx("g", { children: t.map((t, o) => {
								let s = typeof t[n.key] == "number" ? Math.max(0, t[n.key]) : 0;
								if (!s) return null;
								let c = i.slice(0, r).reduce((e, n) => e + (typeof t[n.key] == "number" ? Math.max(0, t[n.key]) : 0), 0), l = O.yAt(c + s), u = O.yAt(c), d = O.xAt(o) - e / 2, f = Math.max(1, u - l - 1);
								return S.jsxs("g", { children: [S.jsx("rect", {
									x: d,
									y: l,
									width: e,
									height: f,
									rx: 1.5,
									style: { fill: a },
									className: H(b[r] && "stroke-foreground"),
									strokeWidth: +!!b[r]
								}), TI[r % 5] !== null && S.jsx("rect", {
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
							return S.jsx("g", { children: o.map((t, n) => t && (() => {
								let i = O.xAt(n) - O.band * .72 / 2 + e * r, o = Math.min(t[1], O.zero), s = Math.max(1, Math.abs(O.zero - t[1]));
								return S.jsxs("g", { children: [S.jsx("rect", {
									x: i + .5,
									y: o,
									width: Math.max(1, e - 1),
									height: s,
									rx: Math.min(3, e / 3),
									style: { fill: a },
									className: H(b[r] && "stroke-foreground"),
									strokeWidth: +!!b[r]
								}), TI[r % 5] !== null && S.jsx("rect", {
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
						return S.jsxs("g", { children: [
							e === "area" && s.map((e, t) => S.jsx("path", {
								d: `M${e[0][0]},${O.zero}L${e.map((e) => e.join(",")).join("L")}L${e[e.length - 1][0]},${O.zero}Z`,
								style: { fill: a },
								fillOpacity: i.length > 1 ? .12 : .16
							}, t)),
							b[r] && s.map((e, t) => S.jsx("polyline", {
								points: e.map((e) => e.join(",")).join(" "),
								fill: "none",
								className: "stroke-foreground",
								strokeWidth: 4.25,
								strokeLinejoin: "round",
								strokeLinecap: "round",
								strokeDasharray: CI[r % 5]
							}, `c${t}`)),
							s.map((e, t) => S.jsx("polyline", {
								points: e.map((e) => e.join(",")).join(" "),
								fill: "none",
								style: { stroke: a },
								strokeWidth: 2.25,
								strokeLinejoin: "round",
								strokeLinecap: "round",
								strokeDasharray: CI[r % 5]
							}, t)),
							o.map((e, n) => e && (t.length <= 16 || x === n) && S.jsx(lL, {
								shape: wI[r % 5],
								x: e[0],
								y: e[1],
								r: x === n ? 4.5 : 3,
								style: {
									fill: a,
									stroke: b[r] ? void 0 : a
								},
								className: H(b[r] ? "stroke-foreground" : "", "stroke-[1.5]")
							}, n))
						] }, n.key);
					})
				]
			})
		}), x !== null && t[x] && S.jsxs("div", {
			"aria-hidden": !0,
			className: "pointer-events-none absolute top-0 z-10 min-w-32 -translate-x-1/2 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md",
			style: { left: Math.min(Math.max(O.xAt(x), 70), y - 70) },
			children: [
				S.jsx("div", {
					className: "mb-1 font-medium",
					children: O.labels[x]
				}),
				i.map((n, r) => S.jsxs("div", {
					className: "flex items-center justify-between gap-3",
					children: [S.jsxs("span", {
						className: "flex items-center gap-1.5 text-muted-foreground",
						children: [S.jsx(uL, {
							i: r,
							kind: e,
							weak: b[r],
							colour: nL(n, r)
						}), n.label]
					}), S.jsx("span", {
						className: "wb-num font-medium tabular-nums",
						children: typeof t[x][n.key] == "number" ? s(t[x][n.key]) : "—"
					})]
				}, n.key)),
				e === "stacked" && S.jsxs("div", {
					className: "mt-1 flex items-center justify-between gap-3 border-t pt-1",
					children: [S.jsx("span", {
						className: "text-muted-foreground",
						children: "Total"
					}), S.jsx("span", {
						className: "wb-num font-medium tabular-nums",
						children: s(k(x))
					})]
				})
			]
		})]
	}), ee = f ? S.jsx(fu, {
		name: "chart",
		title: "This chart didn’t load",
		body: f,
		onRetry: p
	}) : d ? S.jsx(pL, {
		height: c,
		label: `Loading ${T}`
	}) : t.length === 0 ? m ?? S.jsx(fs, {
		title: "No data yet",
		body: "Points appear here as soon as there is something to plot."
	}) : h === "table" ? S.jsx(mL, {
		data: t,
		x: n,
		xLabel: E,
		series: i,
		format: s,
		caption: a ?? T
	}) : S.jsxs("div", {
		className: "space-y-3",
		children: [P, S.jsx(fL, {
			series: i,
			kind: e,
			weak: b
		})]
	}), F = !d && !f && t.length > 0 && S.jsx(lu, {
		type: "button",
		variant: "ghost",
		size: "sm",
		className: "wb-press h-8 rounded-full text-muted-foreground",
		"aria-pressed": h === "table",
		onClick: () => {
			let e = h === "chart" ? "table" : "chart";
			K("chart.view", {
				chart: T,
				view: e
			}), g(e);
		},
		children: h === "chart" ? "Show as table" : "Show as chart"
	});
	return u ? S.jsx("div", {
		className: l,
		children: ee
	}) : S.jsxs("figure", {
		className: H("wb-enter wb-lift min-w-0 rounded-2xl bg-card p-4 md:p-5", l),
		children: [S.jsxs("figcaption", {
			className: "mb-4 flex items-start justify-between gap-3",
			children: [S.jsxs("span", {
				className: "min-w-0",
				children: [a && S.jsx("span", {
					className: "text-balance block font-display text-lg font-semibold tracking-tight",
					children: a
				}), o && S.jsx("span", {
					className: "mt-0.5 block text-sm text-muted-foreground",
					children: o
				})]
			}), F]
		}), ee]
	});
}
// src/components/workbench/heatmap.tsx
var gL = [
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
], _L = (e, t) => {
	if (e == null) return -1;
	let n = 0;
	return t.forEach((t, r) => {
		e >= t.from && (n = r);
	}), n;
}, vL = (e, t) => e <= 0 ? "var(--muted)" : `color-mix(in oklab, var(--chart-1) ${Math.round(25 + 75 * (e - 1) / Math.max(1, t - 2))}%, var(--card))`;
function yL({ rows: e, columns: t, value: n, bins: r = gL, unit: i = "", title: a, summary: o, className: s, loading: c, error: l, onRetry: u, empty: d }) {
	let [f, p] = v.useState(!1), m = typeof a == "string" ? a : "Heatmap", h = l ? S.jsx(fu, {
		name: "heatmap",
		title: "This heatmap didn’t load",
		body: l,
		onRetry: u
	}) : c ? S.jsx(uu, {
		rows: 4,
		label: `Loading ${m}`
	}) : !e.length || !t.length ? d ?? S.jsx(fs, {
		title: "No data yet",
		body: "Cells fill in as activity is recorded."
	}) : S.jsxs("div", {
		className: "space-y-3",
		children: [S.jsx("div", { children: S.jsxs("table", {
			className: "w-full table-fixed border-separate border-spacing-1 text-xs",
			children: [
				S.jsxs("caption", {
					className: "sr-only",
					children: [m, i ? `, ${i}` : ""]
				}),
				S.jsx("thead", { children: S.jsxs("tr", { children: [S.jsx("th", {
					scope: "col",
					className: "w-[30%] max-w-40",
					children: S.jsx("span", {
						className: "sr-only",
						children: "Row"
					})
				}), t.map((e) => S.jsx("th", {
					scope: "col",
					className: "wb-num truncate font-mono font-normal text-muted-foreground",
					children: e.label
				}, e.id))] }) }),
				S.jsx("tbody", { children: e.map((e) => S.jsxs("tr", { children: [S.jsx("th", {
					scope: "row",
					className: "truncate pr-2 text-left font-normal",
					children: e.label
				}), t.map((t) => {
					let a = n(e.id, t.id), o = _L(a, r), s = o >= Math.ceil(r.length * .6);
					return S.jsx("td", {
						className: H("h-6 rounded text-center font-mono tabular-nums", o < 0 && "border border-dashed"),
						style: o < 0 ? void 0 : { background: vL(o, r.length) },
						children: f ? S.jsx("span", {
							className: H("wb-num", s ? "font-semibold text-primary-foreground" : "text-foreground"),
							children: a ?? "–"
						}) : S.jsx("span", {
							className: "sr-only",
							children: a == null ? "no data" : `${a}${i ? ` ${i}` : ""}`
						})
					}, t.id);
				})] }, e.id)) })
			]
		}) }), S.jsx("ul", {
			className: "flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground",
			"aria-label": "Legend",
			children: r.map((e, t) => S.jsxs("li", {
				className: "flex items-center gap-1.5",
				children: [S.jsx("span", {
					className: "size-3 rounded-sm border border-foreground/10",
					style: { background: vL(t, r.length) },
					"aria-hidden": !0
				}), e.label]
			}, e.label))
		})]
	}), g = !c && !l && e.length > 0 && S.jsx(lu, {
		type: "button",
		variant: "ghost",
		size: "sm",
		className: "wb-press h-auto min-h-8 max-w-[50%] whitespace-normal rounded-full text-right text-muted-foreground",
		"aria-pressed": f,
		onClick: () => {
			K("heatmap.numbers", {
				chart: m,
				on: !f
			}), p(!f);
		},
		children: f ? "Hide the numbers" : "Show the numbers"
	});
	return S.jsxs("figure", {
		className: H("wb-enter wb-lift min-w-0 rounded-2xl bg-card p-4 md:p-5", s),
		children: [S.jsxs("figcaption", {
			className: "mb-4 flex items-start justify-between gap-3",
			children: [S.jsxs("span", {
				className: "min-w-0",
				children: [a && S.jsx("span", {
					className: "text-balance block font-display text-lg font-semibold tracking-tight",
					children: a
				}), o && S.jsx("span", {
					className: "mt-0.5 block text-sm text-muted-foreground",
					children: o
				})]
			}), g]
		}), h]
	});
}
// src/views/trends.tsx
function bL({ current: e }) {
	return S.jsx(rg, {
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
function xL() {
	let e = Y(), t = e.bundle.measures, [n, r] = v.useState("all");
	if (!t) return S.jsxs(hz, {
		title: "Scorecard",
		crumbs: ["skill-hall", "scorecard"],
		children: [S.jsx(bL, { current: "scorecard" }), S.jsx(Z, { children: tg })]
	});
	let i = [...e.idx.skills.values()].map((e) => ({
		...J.own(t.skills, e.name) || {},
		name: e.name
	})), a = !(t.sources && t.sources.usage_events === 0), o = J.scorecardRows(i, "hurts").length, s = J.scorecardRows(i, n).map((e, t) => ({
		id: e.name,
		name: e.name,
		rank: t,
		runs: e.runs || 0,
		cost: typeof e.cost_usd == "number" ? e.cost_usd : -1,
		version: dF(e.new_version),
		r: e
	}));
	return S.jsxs(hz, {
		title: "Scorecard",
		crumbs: ["skill-hall", "scorecard"],
		actions: S.jsx(bz, {}),
		lede: S.jsxs(S.Fragment, { children: [
			"Use and cost over the last ",
			t.days,
			" days and the latest test results for ",
			J.countOf(i.length, "skill"),
			". A skill that makes answers worse comes first; a value nobody measured shows as -, never as zero. Made ",
			S.jsx(Sh, { iso: t.generated_at }),
			"."
		] }),
		children: [
			S.jsx(bL, { current: "scorecard" }),
			S.jsx(ng, {
				name: "scorecard.filter",
				label: "Show",
				value: n,
				onChange: r,
				options: J.SCORE_FILTERS.map(([e, t]) => [e, e === "hurts" ? S.jsxs(S.Fragment, { children: [
					t,
					" ",
					S.jsx("span", {
						className: H("font-mono text-[11px]", o && "text-hurts"),
						children: o
					})
				] }) : t])
			}),
			i.length === 0 ? S.jsx(Z, { children: S.jsxs("span", {
				"data-state": "no-skills",
				children: [
					"No skills in the catalog yet, so nothing to score. ",
					S.jsx(X, {
						to: { view: "sources" },
						children: "Add your skills folder"
					}),
					"."
				]
			}) }) : s.length === 0 ? S.jsx(Z, { children: S.jsx("span", {
				"data-state": "filtered-empty",
				children: n === "hurts" ? "No skill hurts in its latest with/without test." : "Every skill has a with/without test."
			}) }) : S.jsx(xP, {
				name: "scorecard",
				rows: s,
				columns: [
					{
						key: "name",
						label: "Skill",
						sort: !0,
						render: (e) => S.jsx("span", {
							className: "block min-w-0 max-w-[16rem] whitespace-normal break-words",
							children: S.jsx(X, {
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
						render: (e) => S.jsxs("span", {
							className: "flex flex-wrap items-center gap-2",
							children: [S.jsx(_h, {
								kind: e.r.help.kind,
								word: e.r.help.word
							}), e.r.with_without && S.jsx("span", {
								className: "hidden font-mono text-[11px] text-muted-foreground lg:inline",
								children: J.helpNumbers(e.r.with_without)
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
						render: (e) => J.moneyText(e.r.cost_usd)
					},
					{
						key: "version",
						label: "Latest new version",
						wide: !0,
						render: (e) => S.jsx("span", {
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
var SL = {
	hurts: "danger",
	untested: "muted"
}, CL = () => J.TREND_KINDS.map(([e, t]) => ({
	key: e,
	label: t,
	tone: SL[e]
})), wL = J.HEAT_STEPS.map(([e, t]) => ({
	from: e,
	label: t
}));
function TL({ head: e, rows: t }) {
	return S.jsxs("details", {
		className: "mt-3",
		children: [S.jsx("summary", {
			className: "cursor-pointer text-sm font-medium",
			children: "Show the numbers"
		}), S.jsx("div", {
			className: "mt-2 overflow-x-auto",
			role: "region",
			tabIndex: 0,
			"aria-label": "The numbers",
			children: S.jsxs("table", {
				className: "w-full font-mono text-xs",
				children: [S.jsx("thead", { children: S.jsx("tr", { children: e.map((e, t) => S.jsx("th", {
					scope: "col",
					className: H("border-b py-1.5 font-medium text-muted-foreground", t ? "text-right" : "text-left"),
					children: e
				}, t)) }) }), S.jsx("tbody", { children: t.map((e, t) => S.jsx("tr", { children: e.map((e, t) => t ? S.jsx("td", {
					className: "border-b py-1 text-right",
					children: e
				}, t) : S.jsx("th", {
					scope: "row",
					className: "border-b py-1 text-left font-normal",
					children: e
				}, t)) }, t)) })]
			})
		})]
	});
}
function EL({ t: e, names: t, n }) {
	let r = Y(), { rows: i, totals: a } = J.runsByVerdict(e, r.bundle.measures, t, n), o = J.runsBefore(e, t, n), s = a.helps + a.none + a.hurts + a.noverdict, c = a.total ? a.untested / a.total : 0, l = a.hurts ? `${J.countOf(a.hurts, "run")} in ${J.countOf(n, "week")} ${a.hurts === 1 ? "was" : "were"} of a skill that makes answers worse` : a.untested === 0 ? `Every skill run in ${J.countOf(n, "week")} was of a tested skill` : `${Math.round(c * 10)} in 10 skill runs are of skills nobody has tested`, u = o ? Math.round((a.total - o) / o * 100) : null;
	return S.jsxs("section", {
		className: "space-y-4",
		"data-chart": "runs",
		children: [S.jsx(hN, { stats: [
			{
				label: `Runs, ${J.countOf(n, "week")}`,
				value: a.total.toLocaleString("en-US"),
				delta: u ?? void 0,
				detail: u === null ? "nothing to compare with" : `${u >= 0 ? "+" : ""}${u}% against the ${J.countOf(n, "week")} before`,
				trend: i.map((e) => e.total)
			},
			{
				label: "Runs of tested skills",
				value: J.pctText(a.total ? s / a.total : null),
				detail: `${J.countOf(s, "run")} of ${a.total}`
			},
			{
				label: "Runs of a skill that hurts",
				value: S.jsx("span", {
					className: H(a.hurts && "text-hurts"),
					children: a.hurts
				}),
				detail: a.hurts ? "see the win rates below" : "none"
			}
		] }), S.jsxs("div", {
			id: "t-runs",
			className: "min-w-0",
			children: [S.jsx(hL, {
				kind: "stacked",
				x: "week",
				xLabel: "Week",
				series: CL(),
				title: l,
				summary: `Runs per week, by what we know about the skill: ${a.helps} help, ${a.none} no detectable effect, ${a.hurts} hurt, ${a.noverdict} no verdict, ${a.untested} not tested.`,
				className: H(a.hurts && "ring-1 ring-hurts/40"),
				data: i.map((t) => ({
					week: J.weekLabel(t.week, e.partial),
					...Object.fromEntries(J.TREND_KINDS.map(([e]) => [e, t[e] || 0]))
				}))
			}), S.jsxs(Z, {
				className: "mt-3",
				children: [
					"Each skill is counted under its latest with/without verdict, for every week. ",
					J.weekLabel(e.partial, e.partial),
					": this week is still under way."
				]
			})]
		})]
	});
}
function eR({ names: e }) {
	let t = Y().bundle.measures, n = [...e].map((e) => ({
		name: e,
		ww: (J.own(t.skills, e) || {}).with_without
	})).filter((e) => e.ww).map((e) => ({
		...e,
		help: J.helpState(e.ww)
	})).sort((e, t) => Number(t.help.kind === "hurts") - Number(e.help.kind === "hurts") || (typeof t.ww.win_rate == "number" ? t.ww.win_rate : -1) - (typeof e.ww.win_rate == "number" ? e.ww.win_rate : -1) || e.name.localeCompare(t.name));
	if (n.length === 0) return S.jsx(Th, {
		eyebrow: "Latest with/without result",
		title: "No skill has been evaluated yet",
		id: "t-win",
		children: S.jsxs(Z, { children: ["A with/without test runs prompts with the skill, without it and with a placebo, judged blind. ", S.jsx(X, {
			to: { view: "setup" },
			children: "Set up an evaluation"
		})] })
	});
	let r = n.filter((e) => e.help.kind === "helps").length, i = n.filter((e) => e.help.kind === "hurts").length, a = (e, t, n) => e === 1 ? `one ${t}` : `${e === 0 ? "none" : e} ${n}`, o = r || i ? `${a(r, "skill clearly helps", "skills clearly help")}; ${a(i, "clearly hurts", "clearly hurt")}` : "No evaluated skill has a clear effect yet";
	return S.jsxs(Th, {
		eyebrow: "Latest with/without result: blind win rate and its 95% interval",
		title: o[0].toUpperCase() + o.slice(1),
		id: "t-win",
		children: [S.jsx("ul", {
			className: "divide-y",
			"data-chart": "win-rate",
			children: n.map((e) => S.jsxs("li", {
				className: H("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 py-2.5 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto]", e.help.kind === "hurts" && "text-hurts"),
				children: [
					S.jsx(X, {
						to: {
							view: "skill",
							name: e.name,
							tab: "evals"
						},
						className: "truncate font-medium hover:underline",
						children: e.name
					}),
					S.jsx(Ch, {
						interval: e.ww.interval,
						rate: e.ww.win_rate,
						kind: J.verdictKind(e.ww.verdict),
						className: "col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto"
					}),
					S.jsx(_h, {
						kind: e.help.kind,
						word: e.help.word
					})
				]
			}, e.name))
		}), S.jsx(Z, {
			className: "mt-3",
			children: "Each track runs from 0 to 100%: the bar is the 95% interval, the dot the win rate, the dashed line 50%."
		})]
	});
}
function tR({ t: e, rows: t, n }) {
	let r = t.filter((e) => e.total > 0).slice(0, 12), i = e.weeks.slice(-n), a = new Map(r.map((e) => [e.name, e.runs]));
	return S.jsx("div", {
		id: "t-heat",
		"data-chart": "heat",
		className: "min-w-0",
		children: S.jsx(yL, {
			title: "Who keeps coming back",
			summary: `Runs per week for the ${J.countOf(r.length, "skill")} used most.`,
			unit: "runs",
			bins: wL,
			rows: r.map((e) => ({
				id: e.name,
				label: e.name
			})),
			columns: i.map((e, t) => ({
				id: String(t),
				label: n > 12 && t % 2 ? "" : J.weekLabel(e.week, "").replace("W", "")
			})),
			value: (e, t) => (a.get(e) || [])[Number(t)] ?? 0,
			empty: S.jsxs(Z, { children: [
				"No catalogued skill ran in the last ",
				J.countOf(n, "week"),
				"."
			] })
		})
	});
}
function nR({ rows: e }) {
	let t = Y(), { rising: n, fading: r } = J.risingFading(e), i = (e) => e.before === 0 ? `new: ${J.countOf(e.recent, "run")}` : e.recent === 0 ? `stopped: ${e.before} → 0` : `${J.changePct(e) > 0 ? "+" : ""}${J.changePct(e)}% (${e.before} → ${e.recent})`, a = (e, n) => S.jsx("ul", {
		className: "divide-y",
		children: e.map((e) => {
			let r = J.own(t.bundle.measures.skills, e.name), a = J.helpState(r ? r.with_without : null);
			return S.jsxs("li", {
				className: "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 sm:grid-cols-[minmax(0,1fr)_7rem_8rem_auto]",
				children: [
					S.jsx(X, {
						to: {
							view: "skill",
							name: e.name
						},
						className: "truncate font-medium hover:underline",
						children: e.name
					}),
					S.jsx(pN, {
						data: e.runs.slice(-8),
						className: "hidden h-6 w-full sm:block"
					}),
					S.jsx("span", {
						className: H("hidden font-mono text-xs sm:block", n ? "text-helps" : "text-muted-foreground"),
						children: i(e)
					}),
					S.jsx(_h, {
						kind: a.kind,
						word: a.word
					})
				]
			}, e.name);
		})
	});
	return S.jsx(Th, {
		eyebrow: "Runs in the last 4 weeks against the 4 before",
		title: "Rising and fading",
		id: "t-rise",
		children: n.length === 0 && r.length === 0 ? S.jsx(Z, { children: "No skill's use changed between the two spans, or there is too little to compare." }) : S.jsxs("div", {
			className: "space-y-4",
			"data-chart": "rising",
			children: [n.length > 0 && S.jsxs("div", { children: [S.jsx("h3", {
				className: "sh-mono-label mb-1",
				children: "Rising"
			}), a(n, !0)] }), r.length > 0 && S.jsxs("div", { children: [S.jsx("h3", {
				className: "sh-mono-label mb-1",
				children: "Fading"
			}), a(r, !1)] })]
		})
	});
}
function rR({ t: e, names: t, n, picked: r }) {
	let i = e.ends, a = i.ended.slice(-n).reduce((e, t) => e + t, 0);
	if (!a) return S.jsxs(Th, {
		eyebrow: "How runs ended",
		title: "No run has an end recorded yet",
		id: "t-ends",
		children: [S.jsx("p", {
			className: "mb-3 text-sm",
			children: "Run time and failed tool calls come from the end hooks. Print the hooks block again and add the Stop, StopFailure, Interrupt, PostToolUseFailure and SessionEnd entries:"
		}), S.jsx(wh, {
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
	return S.jsxs(Th, {
		eyebrow: `How runs ended: wall time and failed tool calls${r ? ". This card counts every model." : ""}`,
		id: "t-ends",
		title: l ? `${J.countOf(s, "run")} of ${a} hit a failed tool call; ${l.name} the most often` : `No run hit a failed tool call in ${J.countOf(n, "week")}`,
		children: [
			S.jsxs("div", {
				className: "grid gap-6 lg:grid-cols-2",
				"data-chart": "ends",
				children: [S.jsxs("div", {
					className: "min-w-0",
					children: [
						S.jsx("h3", {
							className: "sh-mono-label mb-2",
							children: "Median run time per week"
						}),
						S.jsx(hL, {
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
								week: J.weekLabel(e.week, ""),
								median: e.median
							}))
						}),
						S.jsxs(Z, {
							className: "mt-2 text-xs",
							children: [
								"Tallest: ",
								J.durationText(Math.max(...o.map((e) => e.median || 0)) || null),
								"."
							]
						})
					]
				}), S.jsxs("div", {
					className: "min-w-0",
					children: [S.jsx("h3", {
						className: "sh-mono-label mb-2",
						children: "Ended runs, and those with a failed tool call"
					}), S.jsx(hL, {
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
							week: J.weekLabel(e.week, ""),
							ok: e.ok,
							failed: e.failed
						}))
					})]
				})]
			}),
			c.length > 0 && S.jsx("ul", {
				className: "mt-5 divide-y",
				children: c.slice(0, 6).map((e) => S.jsxs("li", {
					className: "grid grid-cols-2 gap-2 py-2 text-sm sm:grid-cols-[minmax(0,1fr)_repeat(4,6.5rem)]",
					children: [
						S.jsx(X, {
							to: {
								view: "skill",
								name: e.name
							},
							className: "col-span-2 truncate font-medium hover:underline sm:col-span-1",
							children: e.name
						}),
						S.jsxs("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: [e.ended, " ended"]
						}),
						S.jsxs("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: ["median ", J.durationText(e.median_ms)]
						}),
						S.jsxs("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: ["p90 ", J.durationText(e.p90_ms)]
						}),
						S.jsxs("span", {
							className: H("font-mono text-xs", e.runs_with_tool_failures ? "text-hurts" : "text-muted-foreground"),
							children: [e.runs_with_tool_failures, " failed"]
						})
					]
				}, e.name))
			}),
			S.jsx(Z, {
				className: "mt-3",
				children: "Wall time counts people's waits too. A failed tool call is counted by tool name only; never its arguments or error text."
			}),
			S.jsx(TL, {
				head: [
					"Week",
					"Ended",
					"Median time",
					"With a failed tool",
					"Interrupted",
					"API error"
				],
				rows: o.map((t) => [
					J.weekLabel(t.week, e.partial),
					String(t.ended),
					J.durationText(t.median || null),
					String(t.failed),
					String(t.interrupted),
					String(t.apiError)
				])
			})
		]
	});
}
function iR() {
	let e = Y(), t = e.bundle.measures;
	if (!t || !t.trends) return S.jsxs(hz, {
		title: "Trends",
		crumbs: ["skill-hall", "trends"],
		children: [S.jsx(bL, { current: "trends" }), S.jsx(Z, { children: tg })]
	});
	let n = t.trends, r = Math.min(e.route.weeks || J.TREND_DEFAULT, n.weeks.length), i = e.route.model && J.trendsForModel(n, e.route.model) ? e.route.model : null, a = i ? J.trendsForModel(n, i) : n, o = J.trendNames(e.idx, e.tool), s = J.skillTrendRows(a, o, r), c = (n.models || {}).by_model || {}, l = J.modelGaps(n), u = Object.values(a.runs || {}).some((e) => e.some((e) => e > 0)), d = l.known === 0 ? "No run has a model yet: only Claude Code reports the model, in the cost events skill-hall usage collect receives." : l.unknown > 0 ? `${J.countOf(l.unknown, "run")} of ${l.known + l.unknown} have no model and count only under All models: ${l.tools.map(([t, n]) => `${t === "claude-code" ? "Claude Code without skill-hall usage collect" : J.toolName(e.idx, t)} ${n}`).join(", ")}. Only Claude Code reports the model, in the cost events skill-hall usage collect receives.` : "Every run has a model, taken from the API request in its session nearest its start.";
	return S.jsxs(hz, {
		title: "Trends",
		crumbs: ["skill-hall", "trends"],
		actions: S.jsx(bz, {}),
		lede: S.jsxs(S.Fragment, { children: [
			"Usage from the agent tool's hook, run time and failures from its end hooks, verdicts from with/without tests. Made ",
			S.jsx(Sh, { iso: t.generated_at }),
			"."
		] }),
		children: [
			S.jsxs("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [S.jsx(bL, { current: "trends" }), S.jsx(rg, {
					label: "Time range",
					value: String(r),
					options: J.TREND_RANGES.map(([t, n]) => [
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
			S.jsxs("div", {
				className: "space-y-1.5",
				"data-models": String(Object.keys(c).length),
				children: [
					S.jsx(rg, {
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
					S.jsx(Z, {
						className: "text-xs",
						children: S.jsx("span", {
							"data-note": "model",
							children: d
						})
					}),
					e.route.model && !i && S.jsx(Z, {
						className: "text-xs",
						children: S.jsxs("span", {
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
			u ? S.jsxs(S.Fragment, { children: [
				S.jsx(EL, {
					t: a,
					names: o,
					n: r
				}),
				S.jsxs("div", {
					className: "grid gap-6 xl:grid-cols-2",
					children: [S.jsx(eR, { names: o }), S.jsx(nR, { rows: s })]
				}),
				S.jsx(tR, {
					t: a,
					rows: s,
					n: r
				}),
				S.jsx(rR, {
					t: n,
					names: o,
					n: r,
					picked: i
				})
			] }) : S.jsxs(S.Fragment, { children: [S.jsx(Th, {
				title: "No skill runs recorded yet",
				id: "no-runs",
				children: S.jsxs("div", {
					"data-state": "no-runs",
					className: "space-y-3 text-sm",
					children: [
						S.jsxs("p", { children: [
							"Trends draws only what skill-hall records on this machine. No run has been recorded in the last ",
							J.countOf(n.weeks.length, "week"),
							"."
						] }),
						S.jsx("p", { children: "Print the hooks block, add it to Claude Code's settings, then use a skill:" }),
						S.jsx(wh, {
							text: "skill-hall usage install claude-code",
							label: "The command that prints the hooks",
							name: "install-hooks"
						})
					]
				})
			}), S.jsx(eR, { names: o })] })
		]
	});
}
// node_modules/@base-ui/react/alert-dialog/root/AlertDialogRoot.mjs
function aR(e) {
	return Cx("alert-dialog", e);
}
// src/components/ui/alert-dialog.tsx
function oR({ ...e }) {
	return S.jsx(aR, {
		"data-slot": "alert-dialog",
		...e
	});
}
function sR({ ...e }) {
	return S.jsx(ox, {
		"data-slot": "alert-dialog-portal",
		...e
	});
}
function cR({ className: e, ...t }) {
	return S.jsx(vy, {
		"data-slot": "alert-dialog-overlay",
		className: H("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 isolate z-50", e),
		...t
	});
}
function lR({ className: e, size: t = "default", ...n }) {
	return S.jsxs(sR, { children: [S.jsx(cR, {}), S.jsx(rx, {
		"data-slot": "alert-dialog-content",
		"data-size": t,
		className: H("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 bg-popover text-popover-foreground ring-foreground/10 gap-4 rounded-xl p-4 ring-1 duration-100 data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-sm group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 outline-none", e),
		...n
	})] });
}
function uR({ className: e, ...t }) {
	return S.jsx("div", {
		"data-slot": "alert-dialog-header",
		className: H("grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-4 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]", e),
		...t
	});
}
function dR({ className: e, ...t }) {
	return S.jsx("div", {
		"data-slot": "alert-dialog-footer",
		className: H("bg-muted/50 -mx-4 -mb-4 rounded-b-xl border-t p-4 flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end", e),
		...t
	});
}
function fR({ className: e, ...t }) {
	return S.jsx(Tx, {
		"data-slot": "alert-dialog-title",
		className: H("text-base font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2 ", e),
		...t
	});
}
function pR({ className: e, ...t }) {
	return S.jsx(by, {
		"data-slot": "alert-dialog-description",
		className: H("text-muted-foreground *:[a]:hover:text-foreground text-sm text-balance md:text-pretty *:[a]:underline *:[a]:underline-offset-3", e),
		...t
	});
}
// src/components/workbench/confirm.tsx
function mR() {
	let [e, t] = v.useState(null), n = v.useRef(() => void 0), r = v.useCallback((e) => new Promise((r) => {
		n.current = r, t(e);
	}), []), i = (r) => {
		e && K(`confirm.${e.name}`, { yes: r }), t(null), n.current(r);
	};
	return [S.jsx(oR, {
		open: e !== null,
		onOpenChange: (t) => {
			!t && e && i(!1);
		},
		children: S.jsxs(lR, { children: [S.jsxs(uR, { children: [S.jsx(fR, { children: e?.title }), e?.body && S.jsx(pR, { children: e.body })] }), S.jsxs(dR, { children: [S.jsx(lu, {
			variant: "outline",
			onClick: () => i(!1),
			children: e?.no ?? "Cancel"
		}), S.jsx(lu, {
			variant: e?.danger ? "destructive" : "default",
			onClick: () => i(!0),
			children: e?.yes ?? "Continue"
		})] })] })
	}), r];
}
// src/views/improve.tsx
var hR = {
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
function gR(e) {
	return e.startsWith("~/") ? `~/${J.shellWord(e.slice(2))}` : J.shellWord(e);
}
function _R(e) {
	let t = [
		"skill-hall",
		"improve",
		"propose",
		"SKILL_DIR",
		"--proposer",
		e.name
	];
	return e.name === "file" && t.push("--candidate", "PATH"), e.name === "command" && t.push("--command", "'PROGRAM ARGS'"), t.map((e, t) => t < 3 || e.startsWith("'") || e === e.toUpperCase() ? e : J.shellWord(e)).join(" ");
}
async function vR(e) {
	for (let t = 0; e && Number.isInteger(e.id) && t < 240; t += 1) {
		let t = await F(e.id).catch(() => null);
		if (!t || ie(t)) break;
		await new Promise((e) => {
			setTimeout(() => e(null), 500);
		});
	}
}
function yR({ imp: e, p: t }) {
	let n = Y(), [r, i, a] = hR[t.status] || hR["not-evaluated"], o = `${e.state || "~/.local/state/skill-hall"}/improve/${t.id}/candidate/${t.skill}/SKILL.md`, s = gR(o.replace(/\/SKILL\.md$/, "")), c = t.targets || [], [l, u] = mR(), [d, f] = v.useState(""), [p, m] = v.useState(!1), h = Array.isArray((n.bundle.commands || {}).evaluate) && n.bundle.commands.evaluate.length ? n.bundle.commands.evaluate : ["skill-hall", "COMMAND"], g = async () => {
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
				K("improve.applied", { proposal: t.id }), f(`Applied to ${e.folder}${e.note ? ` (${e.note})` : ""}; reading the skills again...`), await vR(e.job), window.location.reload();
			} catch (e) {
				f(e.message), m(!1);
			}
		}
	};
	return S.jsxs("li", {
		"data-proposal": t.id,
		"data-status": t.status,
		className: "space-y-3 py-5 first:pt-0 last:pb-0",
		children: [
			S.jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					S.jsx(X, {
						to: {
							view: "skill",
							name: t.skill
						},
						className: "font-semibold hover:underline",
						children: t.skill
					}),
					S.jsx(_h, {
						kind: i,
						word: r
					}),
					S.jsxs("span", {
						className: "font-mono text-[11px] text-muted-foreground",
						children: [
							"by ",
							t.proposer.name || "an unknown proposer",
							t.generated_at ? S.jsxs(S.Fragment, { children: [", ", S.jsx(Sh, { iso: t.generated_at })] }) : null
						]
					}),
					t.claimed && S.jsx(xh, { children: "proposer claimed a result (not a verdict)" })
				]
			}),
			S.jsxs("p", {
				className: "text-sm text-muted-foreground",
				children: [
					a,
					" ",
					t.judged && S.jsx(X, {
						to: {
							view: "result",
							name: t.skill,
							id: t.judged.id
						},
						children: "See the result"
					})
				]
			}),
			t.status === "not-evaluated" && S.jsx(wh, {
				name: "evaluate-candidate",
				label: `Evaluate ${t.skill}`,
				text: [
					...h,
					"SPEC",
					"--skill",
					J.shellWord(t.skill),
					"--candidate",
					gR(o)
				].join(" ")
			}),
			t.status === "accepted" && c.length === 0 && S.jsx(Z, { children: S.jsx("span", {
				"data-apply": "none",
				children: "No copy of the skill is still the version this was made from, so there is nothing to apply it to: propose again from the version in use."
			}) }),
			t.status === "accepted" && c.length > 0 && S.jsxs("div", {
				className: "space-y-2",
				children: [c.length === 1 && n.bundle.signin === !0 && S.jsxs("div", {
					className: "flex flex-wrap items-center gap-3",
					"data-apply": t.id,
					children: [S.jsxs("button", {
						type: "button",
						disabled: p,
						onClick: g,
						className: "inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50",
						children: [S.jsx(ni, {
							className: "size-4",
							"aria-hidden": !0
						}), " Apply"]
					}), S.jsx("span", {
						role: "status",
						"aria-live": "polite",
						className: "text-sm text-muted-foreground",
						children: d
					})]
				}), c.map((e) => S.jsx(wh, {
					name: "apply",
					label: `Apply ${t.skill}`,
					text: `skill-hall improve apply ${s} ${gR(e)}`
				}, e))]
			}),
			l
		]
	});
}
function bR() {
	let e = Y(), t = e.bundle.improve;
	if (!t) return S.jsxs(hz, {
		title: "Improve",
		crumbs: ["skill-hall", "improve"],
		children: [S.jsx(rI, { current: "improve" }), S.jsx(Z, { children: "This page was made without the proposals (a published site leaves them out). Run skill-hall ui on this machine to see it." })]
	});
	let n = t.proposals.filter((t) => {
		let n = e.idx.skills.get(t.skill);
		return !e.tool || !n || (n.agent_tools || []).includes(e.tool);
	}), r = t.proposals.filter((e) => e.status === "accepted").length;
	return S.jsxs(hz, {
		title: "Improve",
		crumbs: ["skill-hall", "improve"],
		actions: S.jsx(iI, { candidate: !0 }),
		lede: S.jsxs(S.Fragment, { children: [
			"Tools propose new versions of skills; only an evaluation accepts one. ",
			J.countOf(t.proposals_total, "proposal"),
			" kept, ",
			r,
			" accepted."
		] }),
		children: [S.jsx(rI, { current: "improve" }), S.jsxs("div", {
			className: "grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]",
			children: [S.jsxs(Th, {
				title: "Proposals",
				id: "i-proposals",
				children: [n.length ? S.jsx("ul", {
					className: "divide-y",
					children: n.map((e) => S.jsx(yR, {
						imp: t,
						p: e
					}, e.id))
				}) : S.jsx("div", {
					"data-state": "no-proposals",
					children: S.jsx(fs, {
						icon: S.jsx(ni, { className: "size-5" }),
						title: t.proposals.length ? "None for this agent tool" : "No proposal yet",
						body: t.proposals.length ? "No proposal is for a skill this agent tool loads." : "Run a proposer on a skill's folder; its candidate shows here with the gate's verdict."
					})
				}), t.proposals_total > t.proposals.length && S.jsxs(Z, {
					className: "mt-3",
					children: [
						"The newest ",
						t.proposals.length,
						" of ",
						t.proposals_total,
						" are shown."
					]
				})]
			}), S.jsxs(Th, {
				title: "Proposers",
				id: "i-proposers",
				eyebrow: "each proposes; none decides",
				children: [
					S.jsx(Z, { children: "Each gets a scratch copy of the skill folder without its evals, and nothing else of yours. What it hands back is checked and kept; its own verdict is recorded and decides nothing." }),
					t.proposers_error && S.jsxs("p", {
						"data-note": "proposers-error",
						className: "mt-3 rounded-xl bg-caution-bg p-3 text-sm text-caution",
						children: ["proposers.yaml was not read: ", t.proposers_error]
					}),
					S.jsx("ul", {
						className: "mt-4 space-y-5",
						children: t.proposers.map((e) => S.jsxs("li", {
							"data-proposer": e.name,
							className: "space-y-2",
							children: [
								S.jsxs("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [S.jsx("strong", { children: e.name }), S.jsx(xh, { children: e.builtin ? "built in" : "yours" })]
								}),
								S.jsx("p", {
									className: "text-sm text-muted-foreground",
									children: e.about
								}),
								S.jsx(wh, {
									name: "propose",
									label: `Propose with ${e.name}`,
									text: _R(e)
								})
							]
						}, e.name))
					}),
					S.jsx(Z, {
						className: "mt-4 text-xs",
						children: "Add your own loop under proposers: in proposers.yaml beside the configuration file. It runs with SKILL_HALL_SKILL_DIR (the copy to edit) and SKILL_HALL_OUT (a folder for a new SKILL.md)."
					})
				]
			})]
		})]
	});
}
// src/views/settings.tsx
var xR = {
	"claude-code": "Claude Code",
	codex: "Codex",
	pi: "Pi",
	zed: "Zed",
	opencode: "OpenCode",
	antigravity: "Antigravity",
	copilot: "GitHub Copilot"
}, SR = {
	flat: "flat: <name>/SKILL.md",
	tiers: "tiers: <tier>/<name>/SKILL.md"
};
function CR({ summary: e, text: t }) {
	return S.jsxs("details", {
		className: "mt-2",
		children: [S.jsx("summary", {
			className: "cursor-pointer text-xs font-medium text-primary",
			onClick: () => K("settings.change.open", { summary: e }),
			children: e
		}), S.jsx("div", {
			className: "mt-2",
			children: S.jsx(wh, {
				text: t,
				label: e,
				name: "config-change"
			})
		})]
	});
}
function wR({ title: e, text: t, help: n }) {
	return S.jsxs("div", {
		className: "space-y-2 border-t pt-4",
		children: [
			S.jsx("h3", {
				className: "sh-mono-label",
				children: e
			}),
			n && S.jsx(Z, {
				className: "text-xs",
				children: n
			}),
			S.jsx(wh, {
				text: t,
				label: e,
				name: "config"
			})
		]
	});
}
function TR({ children: e, data: t }) {
	return S.jsx("li", {
		className: "rounded-xl bg-muted/40 p-4",
		...Object.fromEntries(Object.entries(t || {}).map(([e, t]) => [`data-${e}`, t])),
		children: e
	});
}
function ER(e) {
	if (!e) return "not in a git repository";
	let t = e.dirty === !0 ? "uncommitted changes" : e.dirty === !1 ? "no uncommitted changes" : "status unknown";
	return e.head ? `commit ${e.head.slice(0, 12)}, ${t}` : `no commits, ${t}`;
}
function ez({ s: e }) {
	let t = Y().idx.catalog.sources;
	return S.jsxs(S.Fragment, { children: [
		S.jsxs("div", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: [S.jsx(Z, { children: "The skills folders you maintain, in order of precedence: where two hold a skill of the same name, the copy in the earlier one is the reference." }), S.jsx(tP, {})]
		}),
		e.sources.length === 0 ? S.jsx(Z, { children: S.jsx("span", {
			"data-state": "no-sources",
			children: "The file lists no source; only the agent tools' folders are read."
		}) }) : S.jsx("ol", {
			"aria-label": "Sources",
			className: "space-y-2",
			children: e.sources.map((n, r) => {
				let i = t.find((e) => e.index === r + 1) || null;
				return S.jsxs(TR, {
					data: { source: String(r + 1) },
					children: [
						S.jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								S.jsxs("span", {
									className: "font-mono text-xs text-muted-foreground",
									children: [r + 1, "."]
								}),
								S.jsx("code", {
									className: "sh-code",
									children: n.path
								}),
								i && i.exists === !1 && S.jsx(xh, {
									className: "bg-hurts-bg text-hurts",
									children: "not found"
								})
							]
						}),
						S.jsxs("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [
								"Layout ",
								SR[n.layout] || n.layout,
								i ? ` · ${J.countOf(i.skills || 0, "skill")} · ${ER(i.git)}` : ""
							]
						}),
						S.jsx(CR, {
							summary: `Remove source ${r + 1}: copy the change`,
							text: J.sourcesYaml(e.sources, r)
						})
					]
				}, r);
			})
		}),
		S.jsx(wR, {
			title: "In the file",
			text: J.sourcesYaml(e.sources)
		}),
		S.jsx(wR, {
			title: "Or add one in the file",
			text: J.sourcesYaml([...e.sources, {
				path: "~/your/skills",
				layout: "flat"
			}]),
			help: "Replace the last line with your folder; layout: tiers for <tier>/<name>/SKILL.md."
		})
	] });
}
function tz({ s: e }) {
	return S.jsxs(S.Fragment, { children: [
		S.jsx(Z, { children: "Patterns left out of every copy's content hash, on top of git's own ignore rules. A pattern ending in / is a folder name at any depth." }),
		e.ignore.length === 0 ? S.jsx(Z, { children: S.jsx("span", {
			"data-state": "no-ignore",
			children: "The file adds no pattern."
		}) }) : S.jsx("ul", {
			"aria-label": "Ignore patterns",
			className: "space-y-2",
			children: e.ignore.map((t, n) => S.jsxs(TR, { children: [S.jsx("code", {
				className: "sh-code",
				children: t
			}), S.jsx(CR, {
				summary: `Remove ${t}: copy the change`,
				text: J.ignoreYaml(e.ignore, n)
			})] }, t))
		}),
		S.jsx(wR, {
			title: "In the file",
			text: J.ignoreYaml(e.ignore)
		}),
		S.jsx(wR, {
			title: "Add a pattern",
			text: J.ignoreYaml([...e.ignore, "*.tmp"]),
			help: "Replace the last line with your pattern."
		})
	] });
}
function nz({ s: e }) {
	return S.jsxs(S.Fragment, { children: [
		S.jsx(Z, { children: "Copies meant to differ from the reference, registered by location with the reason." }),
		e.known_forks.length === 0 ? S.jsx(Z, { children: S.jsx("span", {
			"data-state": "no-forks",
			children: "The file registers no fork."
		}) }) : S.jsx("ul", {
			"aria-label": "Known forks",
			className: "space-y-2",
			children: e.known_forks.map((t, n) => S.jsxs(TR, { children: [
				S.jsx("code", {
					className: "sh-code",
					children: t.path
				}),
				S.jsx("p", {
					className: "mt-1 text-sm",
					children: t.reason
				}),
				S.jsx(CR, {
					summary: "Remove this fork: copy the change",
					text: J.forksYaml(e.known_forks, n)
				})
			] }, t.path))
		}),
		S.jsx(wR, {
			title: "In the file",
			text: J.forksYaml(e.known_forks)
		}),
		S.jsx(wR, {
			title: "Register a fork",
			text: J.forksYaml([...e.known_forks, {
				path: "~/path/to/the/copy",
				reason: "why it differs"
			}]),
			help: "Replace the last entry with the copy's folder and why it is meant to differ."
		})
	] });
}
function rz({ s: e }) {
	let t = Y();
	return S.jsxs(S.Fragment, { children: [S.jsx(Z, { children: "Each agent tool is read at its documented folders unless the file turns it off or replaces its folders." }), S.jsx("ul", {
		"aria-label": "Agent tools",
		className: "space-y-2",
		children: Object.keys(e.agents).map((n) => {
			let r = e.agents[n], i = t.idx.tools.get(n);
			return S.jsxs(TR, {
				data: { agent: n },
				children: [
					S.jsxs("div", {
						className: "flex items-center gap-2",
						children: [S.jsx("strong", { children: i ? i.name : xR[n] || J.toolName(t.idx, n) }), S.jsx(xh, {
							className: r.enabled ? "bg-helps-bg text-helps" : "",
							children: r.enabled ? "on" : "off"
						})]
					}),
					S.jsx("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: r.enabled ? Array.isArray(r.folders) ? `Folders from the file: ${r.folders.join(", ") || "none"}` : i ? `Documented folders: ${J.countOf(i.folders.length, "folder")}` : "Documented folders" : "Not read: the file turns it off."
					}),
					r.listed && S.jsx("pre", {
						tabIndex: 0,
						className: "sh-pre mt-2",
						"aria-label": `${n} in the file`,
						children: J.agentYaml(n, r)
					}),
					S.jsx(CR, {
						summary: `${r.enabled ? "Turn it off" : "Turn it on"}: copy the change`,
						text: J.agentYaml(n, {
							...r,
							enabled: !r.enabled
						})
					})
				]
			}, n);
		})
	})] });
}
function iz() {
	let [e, t] = v.useState(void 0), [n, r] = v.useState(""), [i, a] = mR(), o = v.useCallback(() => {
		te().then(t, () => t(null));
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
			await ne(e.name), K("machine.revoked", { name: e.name }), r(`Revoked ${e.name}.`), o();
		} catch (e) {
			r(e.message);
		}
	};
	return S.jsxs("div", {
		className: "space-y-2 border-t pt-4",
		"data-machines": e === void 0 ? "loading" : e === null ? "unknown" : String(e.length),
		children: [
			S.jsx("h3", {
				className: "sh-mono-label",
				children: "Machines that send usage here"
			}),
			S.jsx(Z, {
				className: "text-xs",
				children: "On a hub, each machine pushes its usage with a key of its own. Revoking a key is the one change this page makes here."
			}),
			e === void 0 ? S.jsx(Z, { children: "Reading the machines..." }) : e === null ? S.jsx(Z, { children: "The machines could not be read." }) : e.length === 0 ? S.jsx(Z, { children: "No machine sends its usage here: this skill-hall ui is not a hub, or no machine has a key yet (skill-hall hub keys add NAME)." }) : S.jsx("ul", {
				className: "divide-y rounded-xl bg-muted/40",
				children: e.map((e) => S.jsxs("li", {
					"data-machine": e.name,
					className: "flex flex-wrap items-center gap-3 px-4 py-3",
					children: [
						S.jsx("strong", { children: e.name }),
						S.jsxs("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: [
								J.countOf(e.events || 0, "event"),
								" · last push ",
								e.last_push || "never"
							]
						}),
						S.jsx("button", {
							type: "button",
							onClick: () => s(e),
							className: "ml-auto h-8 rounded-full bg-hurts-bg px-3 text-xs font-semibold text-hurts hover:ring-1 hover:ring-hurts/40",
							children: "Revoke"
						})
					]
				}, e.name))
			}),
			S.jsx("p", {
				role: "status",
				"aria-live": "polite",
				className: "text-sm",
				children: n
			}),
			i
		]
	});
}
function az({ s: e }) {
	let t = Y(), n = e.ui || {}, r = n.password_set === !0 ? "on" : n.password_set === !1 ? "off" : "-";
	return S.jsxs(S.Fragment, { children: [
		S.jsx(Z, { children: "Where skill-hall ui listens. Any address but 127.0.0.1 asks for the page password." }),
		S.jsx("div", {
			"data-access": "facts",
			children: S.jsx(Eh, { rows: [
				["Address in the file", n.host ? S.jsx("code", {
					className: "sh-code",
					children: String(n.host)
				}) : "not set (127.0.0.1)"],
				["Port in the file", n.port ? String(n.port) : "not set (8765)"],
				["Served now at", n.served_host ? S.jsx("code", {
					className: "sh-code",
					children: `${n.served_host}:${n.served_port}`
				}) : "-"],
				["Page password", S.jsx("span", {
					"data-password": r,
					children: r === "on" ? "on (kept as a hash beside the file)" : r
				})]
			] })
		}),
		S.jsx(wR, {
			title: "In the file",
			text: J.uiYaml(n)
		}),
		S.jsxs("div", {
			className: "space-y-3 border-t pt-4",
			children: [S.jsx("h3", {
				className: "sh-mono-label",
				children: "Commands"
			}), [
				["Listen on every address", J.configCommand("ui.host", "0.0.0.0")],
				["Back to this machine only", J.configCommand("ui.host", null)],
				["Another port", J.configCommand("ui.port", n.port || 8765)],
				[r === "on" ? "Change or remove the page password" : "Choose a page password", r === "on" ? "skill-hall ui password set\nskill-hall ui password clear" : "skill-hall ui password set"]
			].map(([e, t]) => S.jsxs("div", {
				className: "space-y-1",
				children: [S.jsx("p", {
					className: "text-xs text-muted-foreground",
					children: e
				}), S.jsx(wh, {
					text: t,
					label: e,
					name: "config-command"
				})]
			}, e))]
		}),
		t.bundle.signin === !0 && S.jsx(iz, {})
	] });
}
function oz({ s: e }) {
	let t = e.usage || {}, n = t.in_use || J.USAGE_WINDOWS[0];
	return S.jsxs(S.Fragment, { children: [
		S.jsx(Z, { children: "How many days of use the Overview, each skill's measures and skill-hall scorecard count. A short window calls a skill you use once a season unused; a long one keeps counting a skill nobody runs any more." }),
		S.jsx("div", {
			"data-usage": "facts",
			children: S.jsx(Eh, { rows: [["Usage window", S.jsxs("span", {
				"data-window": String(n),
				children: [J.countOf(n, "day"), t.window_days ? " (from the file)" : " (the default)"]
			})]] })
		}),
		S.jsx("div", {
			role: "group",
			"aria-label": "Usage window",
			className: "inline-flex flex-wrap gap-1 rounded-full bg-muted p-1",
			children: J.USAGE_WINDOWS.map((e) => S.jsxs("span", {
				"aria-current": e === n ? "true" : void 0,
				className: H("rounded-full px-3 py-1 text-sm text-muted-foreground", e === n && "bg-card font-medium text-foreground shadow-sm"),
				children: [e, " days"]
			}, e))
		}),
		S.jsxs("div", {
			className: "space-y-3 border-t pt-4",
			children: [
				S.jsx("h3", {
					className: "sh-mono-label",
					children: "Change it"
				}),
				J.USAGE_WINDOWS.filter((e) => e !== n).map((e) => S.jsxs("div", {
					className: "space-y-1",
					children: [S.jsxs("p", {
						className: "text-xs text-muted-foreground",
						children: [e, " days"]
					}), S.jsx(wh, {
						text: J.configCommand("usage.window_days", e),
						label: `${e} days`,
						name: "config-command"
					})]
				}, e)),
				t.window_days && S.jsxs("div", {
					className: "space-y-1",
					children: [S.jsx("p", {
						className: "text-xs text-muted-foreground",
						children: "Back to the default (30 days)"
					}), S.jsx(wh, {
						text: J.configCommand("usage.window_days", null),
						label: "Back to the default",
						name: "config-command"
					})]
				})
			]
		}),
		S.jsx(Z, {
			className: "text-xs",
			children: S.jsx("span", {
				"data-state": "not-in-file",
				children: "The page picks a new window up when skill-hall ui starts again."
			})
		})
	] });
}
function sz() {
	let e = Y(), t = e.bundle.settings;
	if (!t) return S.jsx(hz, {
		title: "Settings",
		crumbs: ["skill-hall", "settings"],
		children: S.jsx(Z, { children: "This page was made without the configuration (a published site leaves it out). Run skill-hall ui on this machine to see it." })
	});
	let n = e.route.section, r = (J.SETTINGS_SECTIONS.find(([e]) => e === n) || J.SETTINGS_SECTIONS[0])[1], i = {
		sources: () => S.jsx(ez, { s: t }),
		ignore: () => S.jsx(tz, { s: t }),
		forks: () => S.jsx(nz, { s: t }),
		agents: () => S.jsx(rz, { s: t }),
		access: () => S.jsx(az, { s: t }),
		other: () => S.jsx(oz, { s: t })
	};
	return S.jsxs(hz, {
		tabTitle: `Settings: ${r}`,
		title: "Settings",
		crumbs: [
			"skill-hall",
			"settings",
			r.toLowerCase()
		],
		lede: S.jsxs(S.Fragment, { children: [
			"Configuration file: ",
			S.jsx("code", {
				className: "sh-code",
				"data-config": "path",
				children: t.path
			}),
			t.found ? "" : " (no file yet: every key is optional)"
		] }),
		children: [S.jsxs("p", {
			role: "note",
			className: "flex items-center gap-2 rounded-xl bg-info-bg px-4 py-3 text-sm text-info",
			children: [S.jsx(cn, {
				className: "size-4 shrink-0",
				"aria-hidden": !0
			}), "Add a source writes the file for you. Every other change shows the line to put in the file; Skill Hall picks it up on the next scan."]
		}), S.jsxs("div", {
			className: "grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]",
			children: [S.jsx("nav", {
				"aria-label": "Settings sections",
				className: "flex flex-wrap gap-1 lg:flex-col",
				children: J.SETTINGS_SECTIONS.map(([e, t]) => S.jsx("a", {
					href: mh({
						view: "settings",
						section: e
					}),
					"aria-current": e === n ? "page" : void 0,
					onClick: () => K("settings.section", { key: e }),
					className: H("whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground", e === n && "bg-card text-foreground shadow-sm"),
					children: t
				}, e))
			}), S.jsx(Th, {
				title: r,
				id: "settings-section",
				children: S.jsx("div", {
					className: "space-y-4",
					"data-section": n,
					children: (i[n] || i.sources)()
				})
			})]
		})]
	});
}
// src/views/catalog.tsx
var cz = {
	children: "in its own folders",
	grandchildren: "two levels down",
	nested: "at any depth"
};
function lz({ tool: e }) {
	let t = Y().idx.catalog.findings.filter((t) => t.kind === "DUPLICATE" && t.agent_tool === e.id);
	return S.jsx(Th, {
		id: `tool-${e.id}`,
		title: S.jsxs("span", {
			className: "flex items-center gap-2",
			children: [S.jsx(xr, {
				className: "size-4 text-muted-foreground",
				"aria-hidden": !0
			}), e.name]
		}),
		tone: t.length ? "hurts" : void 0,
		children: S.jsxs("div", {
			"data-tool": e.id,
			className: "space-y-5",
			children: [
				S.jsxs("div", {
					className: "grid gap-3 sm:grid-cols-3",
					children: [
						S.jsx(mN, { stat: {
							label: "Skills listed",
							value: S.jsx("span", {
								"data-count": "loads",
								children: e.loads
							})
						} }),
						S.jsx(mN, { stat: {
							label: "Listing text",
							value: S.jsxs("span", {
								className: "text-3xl",
								children: ["~", e.listing_tokens_estimate]
							}),
							detail: "tokens for names and descriptions"
						} }),
						S.jsx(mN, { stat: {
							label: "Duplicates",
							value: S.jsx("span", {
								"data-count": "tool-duplicates",
								className: H(t.length && "text-hurts"),
								children: t.length
							})
						} })
					]
				}),
				S.jsx(Eh, { rows: [["Two skills of one name", e.duplicate_rule]] }),
				t.length > 0 && S.jsx("ul", {
					className: "space-y-1.5",
					children: t.map((e) => S.jsxs("li", {
						className: "flex flex-wrap items-center gap-2 text-sm",
						children: [
							S.jsx(bh, { kind: "DUPLICATE" }),
							S.jsx(X, {
								to: {
									view: "skill",
									name: e.name
								},
								children: e.name
							}),
							S.jsxs("span", {
								className: "text-muted-foreground",
								children: ["listed as ", (e.listed_as || []).join(", ")]
							})
						]
					}, e.name))
				}),
				S.jsxs("details", { children: [S.jsxs("summary", {
					className: "cursor-pointer text-sm font-semibold",
					children: [
						"Folders read (",
						e.folders.length,
						")"
					]
				}), S.jsx("ul", {
					className: "mt-3 divide-y",
					children: e.folders.map((e) => S.jsxs("li", {
						className: "flex flex-wrap items-center gap-2 py-2.5",
						children: [
							S.jsx("code", {
								className: H("sh-code", !e.exists && "opacity-60"),
								children: e.path
							}),
							S.jsx(xh, { children: e.plugin ? `${lF[e.role] || e.role} ${e.plugin}` : lF[e.role] || e.role }),
							S.jsx(xh, { children: cz[e.depth] || e.depth }),
							S.jsxs(xh, { children: ["shown as ", e.prefix ? `${e.prefix}:name` : "name"] }),
							S.jsx(xh, {
								className: e.exists ? "bg-helps-bg text-helps" : "",
								children: e.exists ? "on this machine" : "not here"
							})
						]
					}, e.path))
				})] }),
				S.jsxs("div", {
					className: "grid gap-4 md:grid-cols-2",
					children: [S.jsxs("div", { children: [S.jsx("h3", {
						className: "sh-mono-label mb-1",
						children: "Not read from disk"
					}), S.jsx("ul", {
						className: "list-disc space-y-1 pl-5 text-sm",
						children: e.not_read.map((e) => S.jsx("li", { children: e }, e))
					})] }), e.notes.length > 0 && S.jsxs("div", { children: [S.jsx("h3", {
						className: "sh-mono-label mb-1",
						children: "Notes"
					}), S.jsx("ul", {
						className: "list-disc space-y-1 pl-5 text-sm",
						children: e.notes.map((e) => S.jsx("li", { children: e }, e))
					})] })]
				}),
				S.jsxs("details", { children: [S.jsxs("summary", {
					className: "cursor-pointer text-sm font-semibold",
					children: [
						"Pages followed (",
						e.docs.length,
						")"
					]
				}), S.jsx("ul", {
					className: "mt-2 space-y-2 text-sm",
					children: e.docs.map((e) => S.jsxs("li", { children: [
						S.jsx("code", {
							className: "sh-code",
							children: e.url
						}),
						" ",
						S.jsxs("span", {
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
function uz() {
	let e = Y(), t = e.tool ? [e.idx.tools.get(e.tool)].filter(Boolean) : e.idx.catalog.agent_tools;
	return S.jsx(hz, {
		title: "Agent tools",
		crumbs: ["skill-hall", "agent tools"],
		actions: S.jsx(bz, {}),
		lede: "What each agent tool loads from the folders it reads on this machine, and what this version cannot read.",
		children: S.jsx("div", {
			"data-shown": e.tool || "all",
			className: "space-y-6",
			children: t.map((e) => S.jsx(lz, { tool: e }, e.id))
		})
	});
}
function dz() {
	let e = Y(), t = e.tool ? J.toolName(e.idx, e.tool) : "", n = (t) => {
		let n = new Set();
		for (let r of e.idx.catalog.instances) r.sources.some((e) => e.source === t && e.in_layout) && J.loadedBy(r, e.tool) && n.add(r.name);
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
			render: (e) => S.jsxs("div", {
				className: "min-w-0 space-y-1 whitespace-normal",
				children: [S.jsxs("span", {
					className: "flex flex-wrap items-center gap-2",
					children: [S.jsx("code", {
						className: "sh-code",
						children: e.path
					}), !e.s.exists && S.jsxs(S.Fragment, { children: [S.jsx(bh, { kind: "UNREADABLE" }), S.jsx("span", {
						className: "text-xs",
						children: "not found"
					})] })]
				}), S.jsx("span", {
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
	return S.jsxs(hz, {
		title: "Sources",
		crumbs: ["skill-hall", "sources"],
		actions: S.jsxs(S.Fragment, { children: [S.jsx(tP, { variant: "outline" }), S.jsx(bz, {})] }),
		lede: r.length ? "The skills folders named in the configuration, in order of precedence: the first one holds the reference copy." : "The configuration names no source; only the agent tools' folders were read.",
		children: [
			S.jsxs(Z, { children: [
				"Configuration: ",
				S.jsx("code", {
					className: "sh-code",
					children: e.idx.catalog.config.path
				}),
				e.idx.catalog.config.found ? "" : " (not found)"
			] }),
			r.length > 0 ? S.jsx(xP, {
				name: "sources",
				title: "Sources",
				rows: i,
				columns: a,
				filterOn: ["path", "layout"]
			}) : S.jsxs("div", {
				className: "sh-card p-10 text-center",
				children: [
					S.jsx(mn, {
						className: "mx-auto size-6 text-muted-foreground",
						"aria-hidden": !0
					}),
					S.jsx("p", {
						className: "mt-2 font-display font-bold",
						children: "No source configured"
					}),
					S.jsx("div", {
						className: "mt-4",
						children: S.jsx(tP, {})
					})
				]
			}),
			o && S.jsx(Th, {
				title: "What the file says",
				id: "file-says",
				actions: S.jsx(X, {
					to: {
						view: "settings",
						section: "sources"
					},
					className: "text-sm font-medium text-primary hover:underline",
					children: "Settings: Sources"
				}),
				children: S.jsx(wh, {
					text: J.sourcesYaml(o.sources),
					label: "The sources in the file",
					name: "file-sources"
				})
			})
		]
	});
}
// src/app/frame.tsx
var fz = {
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
}, pz = [
	[
		"overview",
		"Overview",
		gn
	],
	[
		"skills",
		"Skills",
		ot
	],
	[
		"evals",
		"Evals",
		un
	],
	[
		"trends",
		"Trends",
		ct
	]
], mz = {
	overview: () => S.jsx(mP, {}),
	skills: () => S.jsx(wP, {}),
	skill: () => S.jsx(TF, {}),
	diff: () => S.jsx(tI, {}),
	evals: () => S.jsx(aI, {}),
	result: () => S.jsx(vI, {}),
	setup: () => S.jsx(SI, {}),
	scorecard: () => S.jsx(xL, {}),
	trends: () => S.jsx(iR, {}),
	improve: () => S.jsx(bR, {}),
	snags: () => S.jsx(sF, {}),
	tools: () => S.jsx(uz, {}),
	sources: () => S.jsx(dz, {}),
	settings: () => S.jsx(sz, {})
};
function hz({ title: e, crumbs: t, actions: n, lede: r, children: i, tabTitle: a }) {
	let o = a ?? (typeof e == "string" ? e : "skill-hall");
	return v.useEffect(() => {
		document.title = `${o} - skill-hall`;
	}, [o]), S.jsxs(S.Fragment, { children: [S.jsxs("div", {
		id: "view-head",
		tabIndex: -1,
		className: "min-w-0 outline-none",
		children: [S.jsx(oS, {
			crumbs: t,
			title: e,
			actions: n
		}), r && S.jsx("p", {
			className: "max-w-3xl text-[15px] text-muted-foreground",
			"data-lede": "",
			children: r
		})]
	}), i] });
}
function gz() {
	return S.jsx(hz, {
		title: "No such page",
		crumbs: ["skill-hall"],
		children: S.jsx("p", { children: S.jsx(X, {
			to: { view: "overview" },
			children: "Go to the overview"
		}) })
	});
}
function _z(e) {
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
function vz() {
	let { catalog: e, bundle: t } = Y(), n = J.exposedOverHttp(window.location), r = _z(t), i = n ? _r : hr;
	return S.jsxs(lN, { children: [S.jsxs(uN, {
		id: "trust",
		"data-trust": "line",
		onClick: () => K("trust.open"),
		className: H("inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", n ? "bg-caution-bg text-caution ring-caution/30" : "bg-muted text-muted-foreground ring-transparent hover:text-foreground"),
		children: [S.jsx(i, {
			className: "size-3.5",
			"aria-hidden": !0
		}), " Local, read-only"]
	}), S.jsxs(dN, {
		align: "start",
		side: "top",
		className: "w-[min(22rem,calc(100vw-2rem))] gap-3 p-4",
		children: [
			S.jsx("p", {
				className: "font-display text-base font-bold",
				children: "Local, read-only"
			}),
			S.jsx("p", {
				className: "text-sm text-muted-foreground",
				children: "Runs on this machine; nothing is uploaded. The page reads files and asks this machine's server for the few changes it offers, each named on its button."
			}),
			n && S.jsx("p", {
				"data-exposed": "http",
				className: "rounded-lg bg-caution-bg p-3 text-sm text-caution",
				children: "This page is served over plain HTTP on a network address: the page and its password cross the network unencrypted. Put HTTPS in front of it, or serve it on 127.0.0.1 only."
			}),
			S.jsx(Eh, { rows: [
				["Scanned", `${J.relativeTime(e.generated_at) || "-"} (${J.formatTime(e.generated_at)})`],
				["Address", S.jsx("code", {
					className: "sh-code",
					children: window.location.host || "a file on this machine"
				})],
				["Page password", S.jsx("span", {
					"data-password": "line",
					children: r.line
				})]
			] }),
			S.jsx("p", {
				className: "text-xs text-muted-foreground",
				children: "Rescan: restart skill-hall ui."
			}),
			S.jsx(wh, {
				text: "skill-hall ui",
				label: "The command that rescans",
				name: "rescan"
			}),
			r.signedIn && S.jsx("button", {
				type: "button",
				className: "self-start text-sm font-medium text-primary hover:underline",
				onClick: () => {
					K("signin.signout"), P().finally(() => window.location.reload());
				},
				children: "Sign out"
			})
		]
	})] });
}
function yz() {
	let { catalog: e } = Y(), t = e.summary, n = t.skills === 0 ? "none" : t.check === "pass" ? "pass" : "fail";
	return S.jsxs("div", {
		className: "space-y-3",
		children: [S.jsxs("div", {
			className: "flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground",
			children: [S.jsxs("span", {
				"data-scanned": "",
				title: J.formatTime(e.generated_at),
				children: ["Scanned ", J.relativeTime(e.generated_at) || J.formatTime(e.generated_at)]
			}), n === "fail" ? S.jsx("span", {
				"data-check": "fail",
				children: S.jsx(X, {
					to: {
						view: "overview",
						at: "attention"
					},
					className: "rounded-full bg-hurts-bg px-2 py-0.5 font-semibold text-hurts hover:underline",
					label: "Open Needs attention",
					children: J.checkWord(t)
				})
			}) : S.jsx("span", {
				"data-check": n,
				className: H("rounded-full px-2 py-0.5 font-semibold", n === "pass" ? "bg-helps-bg text-helps" : "bg-muted"),
				children: J.checkWord(t)
			})]
		}), S.jsxs("div", {
			className: "flex items-center justify-between gap-2",
			children: [S.jsx(vz, {}), S.jsx(rS, {})]
		})]
	});
}
function bz() {
	let { catalog: e, idx: t, bundle: n, tool: r, setTool: i } = Y(), a = e.summary.skills, o = [{
		value: "",
		label: "All agent tools",
		description: `${a} ${a === 1 ? "skill" : "skills"}`
	}, ...e.agent_tools.map((e) => ({
		value: e.id,
		label: e.name,
		description: J.toolSubline(t, e.id, n.measures || null)
	}))];
	return S.jsx(fN, {
		name: "agent-tool",
		label: S.jsx("span", { children: "Agent tool " }),
		variant: "chip",
		options: o,
		value: r,
		onChange: i,
		className: "max-w-full"
	});
}
function xz({ section: e }) {
	let { setOpenMobile: t, toggleSidebar: n } = n9(), { route: r } = Y();
	v.useEffect(() => t(!1), [r, t]);
	let i = !pz.some(([t]) => t === e);
	return S.jsxs("nav", {
		id: "tabbar",
		"aria-label": "Sections",
		className: "fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden",
		children: [pz.map(([t, n, r]) => S.jsxs("a", {
			href: mh({ view: t }),
			"aria-current": e === t ? "page" : void 0,
			onClick: () => K("tab.open", { view: t }),
			className: H("flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground", e === t && "text-primary"),
			children: [S.jsx(r, {
				className: "size-5",
				"aria-hidden": !0
			}), n]
		}, t)), S.jsxs("button", {
			type: "button",
			"data-current": i ? "true" : void 0,
			onClick: () => {
				K("tab.menu"), n();
			},
			className: H("flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground", i && "text-primary"),
			children: [S.jsx(wn, {
				className: "size-5",
				"aria-hidden": !0
			}), "More"]
		})]
	});
}
function Sz({ section: e }) {
	let { route: t } = Y(), n = v.useRef(!0), r = mz[t.view] || gz, i = `${t.view}|${t.name ?? ""}|${t.id ?? ""}|${t.section ?? ""}`;
	return v.useEffect(() => {
		if (t.at === "attention") {
			let e = document.getElementById("attention");
			e?.scrollIntoView({ block: "start" }), e?.focus({ preventScroll: !0 });
		} else n.current ? n.current = !1 : (window.scrollTo(0, 0), document.getElementById("view-head")?.focus({ preventScroll: !0 }));
	}, [i, t.at]), S.jsxs("div", {
		className: "space-y-6 pb-20 md:pb-0",
		"data-view": t.view,
		"data-section": e,
		children: [S.jsx(r, { route: t }), S.jsx(xz, { section: e })]
	});
}
function Cz() {
	let { catalog: e, idx: t, tool: n, bundle: r, route: i, go: a } = Y(), o = fz[i.view] || "", s = J.hurtingSkills(t, n, r.measures).length, c = s + J.findingsFor(t, n).length, l = J.counts(t, n).skills, u = J.snagList(r.measures).length, d = [{
		label: "Measure",
		items: [
			{
				id: "overview",
				label: "Overview",
				icon: gn,
				count: c || void 0
			},
			{
				id: "skills",
				label: "Skills",
				icon: ot,
				count: l
			},
			{
				id: "evals",
				label: "Evals",
				icon: un,
				count: s || void 0
			},
			{
				id: "trends",
				label: "Trends",
				icon: ct
			},
			{
				id: "improve",
				label: "Improve",
				icon: yr
			},
			{
				id: "snags",
				label: "Snags",
				icon: En,
				count: u || void 0
			}
		]
	}, {
		label: "Catalog",
		items: [
			{
				id: "tools",
				label: "Agent tools",
				icon: xr,
				count: e.agent_tools.length
			},
			{
				id: "sources",
				label: "Sources",
				icon: mn,
				count: e.sources.length || void 0
			},
			{
				id: "settings",
				label: "Settings",
				icon: tn
			}
		]
	}];
	return S.jsx(aS, {
		brand: "skill-hall",
		status: `${e.summary.skills} skills · ${e.agent_tools.length} agent tools`,
		groups: d,
		active: o,
		onNavigate: (e) => a({ view: e }),
		actions: S.jsxs("a", {
			href: mh({ view: "setup" }),
			onClick: () => K("evaluation.new", { from: "sidebar" }),
			className: "wb-glow inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
			children: [S.jsx(lr, {
				className: "size-4",
				"aria-hidden": !0
			}), " New evaluation"]
		}),
		footer: S.jsx(yz, {}),
		children: S.jsx(Sz, { section: o })
	});
}
// src/main.tsx
var wz = "skill-hall.agent-tool";
function Tz() {
	let [e, t] = v.useState(() => J.parseRoute(window.location.hash));
	return v.useEffect(() => {
		let e = () => t(J.parseRoute(window.location.hash));
		return window.addEventListener("hashchange", e), window.addEventListener("popstate", e), () => {
			window.removeEventListener("hashchange", e), window.removeEventListener("popstate", e);
		};
	}, []), [e, v.useCallback((e, n = "push") => {
		let r = mh(e);
		n === "replace" ? window.history.replaceState(null, "", r) : window.history.pushState(null, "", r), t(J.parseRoute(r));
	}, [])];
}
function Ez({ error: e }) {
	return S.jsxs("main", {
		id: "main",
		className: "mx-auto max-w-xl px-6 py-24",
		children: [
			S.jsx("p", {
				className: "sh-mono-label",
				children: "skill-hall"
			}),
			S.jsx("h1", {
				tabIndex: -1,
				className: "mt-2 font-display text-3xl font-bold tracking-tight",
				children: "The catalog could not be loaded"
			}),
			S.jsx("p", {
				role: "alert",
				className: "mt-4 rounded-xl bg-hurts-bg p-4 text-sm text-hurts",
				children: e
			}),
			S.jsx("p", {
				className: "mt-4 text-sm text-muted-foreground",
				children: "Open this page through skill-hall ui or a web server: a browser does not let a page opened from a file read the files beside it."
			})
		]
	});
}
function eB() {
	return S.jsx("main", {
		id: "main",
		className: "grid min-h-svh place-items-center",
		"aria-busy": "true",
		children: S.jsxs("p", {
			role: "status",
			className: "font-mono text-sm text-muted-foreground",
			children: [S.jsx("span", { className: "wb-live mr-3 inline-block size-2 rounded-full bg-primary" }), "Loading the catalog..."]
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
})(), C.createRoot(document.getElementById("root")).render(S.jsx(v.StrictMode, { children: S.jsx(function(e) {
	let { children: t, nonce: n, disableStyleElements: r } = e, i = v.useMemo(() => ({
		nonce: n,
		disableStyleElements: r
	}), [n, r]);
	return S.jsx(b.Provider, {
		value: i,
		children: t
	});
}, {
	disableStyleElements: !0,
	children: S.jsx(function() {
		let [e, t] = v.useState(null), [n, r] = v.useState(null), [i, a] = v.useState(""), [o, s] = Tz();
		v.useEffect(() => {
			Promise.all([j(), M()]).then(([e, n]) => {
				let r = J.indexCatalog(e), i = function(e) {
					try {
						return window.localStorage.getItem(e) || "";
					} catch {
						return "";
					}
				}(wz);
				a(r.tools.has(i) ? i : ""), t({
					catalog: e,
					bundle: n,
					idx: r
				}), K("page.load", {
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
			}(wz, e);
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
		return n ? S.jsx(Ez, { error: n }) : l ? S.jsx(ph.Provider, {
			value: l,
			children: S.jsx(Cz, {})
		}) : S.jsx(eB, {});
	}, {})
}) }));

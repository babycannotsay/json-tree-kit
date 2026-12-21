var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key2 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/.pnpm/json5@2.2.3/node_modules/json5/dist/index.js
var require_dist = __commonJS({
  "node_modules/.pnpm/json5@2.2.3/node_modules/json5/dist/index.js"(exports, module2) {
    (function(global, factory) {
      typeof exports === "object" && typeof module2 !== "undefined" ? module2.exports = factory() : typeof define === "function" && define.amd ? define(factory) : global.JSON5 = factory();
    })(exports, (function() {
      "use strict";
      function createCommonjsModule(fn, module3) {
        return module3 = { exports: {} }, fn(module3, module3.exports), module3.exports;
      }
      var _global = createCommonjsModule(function(module3) {
        var global = module3.exports = typeof window != "undefined" && window.Math == Math ? window : typeof self != "undefined" && self.Math == Math ? self : Function("return this")();
        if (typeof __g == "number") {
          __g = global;
        }
      });
      var _core = createCommonjsModule(function(module3) {
        var core = module3.exports = { version: "2.6.5" };
        if (typeof __e == "number") {
          __e = core;
        }
      });
      var _core_1 = _core.version;
      var _isObject = function(it) {
        return typeof it === "object" ? it !== null : typeof it === "function";
      };
      var _anObject = function(it) {
        if (!_isObject(it)) {
          throw TypeError(it + " is not an object!");
        }
        return it;
      };
      var _fails = function(exec) {
        try {
          return !!exec();
        } catch (e) {
          return true;
        }
      };
      var _descriptors = !_fails(function() {
        return Object.defineProperty({}, "a", { get: function() {
          return 7;
        } }).a != 7;
      });
      var document2 = _global.document;
      var is = _isObject(document2) && _isObject(document2.createElement);
      var _domCreate = function(it) {
        return is ? document2.createElement(it) : {};
      };
      var _ie8DomDefine = !_descriptors && !_fails(function() {
        return Object.defineProperty(_domCreate("div"), "a", { get: function() {
          return 7;
        } }).a != 7;
      });
      var _toPrimitive = function(it, S) {
        if (!_isObject(it)) {
          return it;
        }
        var fn, val;
        if (S && typeof (fn = it.toString) == "function" && !_isObject(val = fn.call(it))) {
          return val;
        }
        if (typeof (fn = it.valueOf) == "function" && !_isObject(val = fn.call(it))) {
          return val;
        }
        if (!S && typeof (fn = it.toString) == "function" && !_isObject(val = fn.call(it))) {
          return val;
        }
        throw TypeError("Can't convert object to primitive value");
      };
      var dP = Object.defineProperty;
      var f = _descriptors ? Object.defineProperty : function defineProperty(O, P, Attributes) {
        _anObject(O);
        P = _toPrimitive(P, true);
        _anObject(Attributes);
        if (_ie8DomDefine) {
          try {
            return dP(O, P, Attributes);
          } catch (e) {
          }
        }
        if ("get" in Attributes || "set" in Attributes) {
          throw TypeError("Accessors not supported!");
        }
        if ("value" in Attributes) {
          O[P] = Attributes.value;
        }
        return O;
      };
      var _objectDp = {
        f
      };
      var _propertyDesc = function(bitmap, value) {
        return {
          enumerable: !(bitmap & 1),
          configurable: !(bitmap & 2),
          writable: !(bitmap & 4),
          value
        };
      };
      var _hide = _descriptors ? function(object, key3, value) {
        return _objectDp.f(object, key3, _propertyDesc(1, value));
      } : function(object, key3, value) {
        object[key3] = value;
        return object;
      };
      var hasOwnProperty = {}.hasOwnProperty;
      var _has = function(it, key3) {
        return hasOwnProperty.call(it, key3);
      };
      var id = 0;
      var px = Math.random();
      var _uid = function(key3) {
        return "Symbol(".concat(key3 === void 0 ? "" : key3, ")_", (++id + px).toString(36));
      };
      var _library = false;
      var _shared = createCommonjsModule(function(module3) {
        var SHARED = "__core-js_shared__";
        var store = _global[SHARED] || (_global[SHARED] = {});
        (module3.exports = function(key3, value) {
          return store[key3] || (store[key3] = value !== void 0 ? value : {});
        })("versions", []).push({
          version: _core.version,
          mode: _library ? "pure" : "global",
          copyright: "© 2019 Denis Pushkarev (zloirock.ru)"
        });
      });
      var _functionToString = _shared("native-function-to-string", Function.toString);
      var _redefine = createCommonjsModule(function(module3) {
        var SRC = _uid("src");
        var TO_STRING = "toString";
        var TPL = ("" + _functionToString).split(TO_STRING);
        _core.inspectSource = function(it) {
          return _functionToString.call(it);
        };
        (module3.exports = function(O, key3, val, safe) {
          var isFunction = typeof val == "function";
          if (isFunction) {
            _has(val, "name") || _hide(val, "name", key3);
          }
          if (O[key3] === val) {
            return;
          }
          if (isFunction) {
            _has(val, SRC) || _hide(val, SRC, O[key3] ? "" + O[key3] : TPL.join(String(key3)));
          }
          if (O === _global) {
            O[key3] = val;
          } else if (!safe) {
            delete O[key3];
            _hide(O, key3, val);
          } else if (O[key3]) {
            O[key3] = val;
          } else {
            _hide(O, key3, val);
          }
        })(Function.prototype, TO_STRING, function toString() {
          return typeof this == "function" && this[SRC] || _functionToString.call(this);
        });
      });
      var _aFunction = function(it) {
        if (typeof it != "function") {
          throw TypeError(it + " is not a function!");
        }
        return it;
      };
      var _ctx = function(fn, that, length) {
        _aFunction(fn);
        if (that === void 0) {
          return fn;
        }
        switch (length) {
          case 1:
            return function(a) {
              return fn.call(that, a);
            };
          case 2:
            return function(a, b) {
              return fn.call(that, a, b);
            };
          case 3:
            return function(a, b, c2) {
              return fn.call(that, a, b, c2);
            };
        }
        return function() {
          return fn.apply(that, arguments);
        };
      };
      var PROTOTYPE = "prototype";
      var $export = function(type, name, source2) {
        var IS_FORCED = type & $export.F;
        var IS_GLOBAL = type & $export.G;
        var IS_STATIC = type & $export.S;
        var IS_PROTO = type & $export.P;
        var IS_BIND = type & $export.B;
        var target = IS_GLOBAL ? _global : IS_STATIC ? _global[name] || (_global[name] = {}) : (_global[name] || {})[PROTOTYPE];
        var exports2 = IS_GLOBAL ? _core : _core[name] || (_core[name] = {});
        var expProto = exports2[PROTOTYPE] || (exports2[PROTOTYPE] = {});
        var key3, own, out, exp;
        if (IS_GLOBAL) {
          source2 = name;
        }
        for (key3 in source2) {
          own = !IS_FORCED && target && target[key3] !== void 0;
          out = (own ? target : source2)[key3];
          exp = IS_BIND && own ? _ctx(out, _global) : IS_PROTO && typeof out == "function" ? _ctx(Function.call, out) : out;
          if (target) {
            _redefine(target, key3, out, type & $export.U);
          }
          if (exports2[key3] != out) {
            _hide(exports2, key3, exp);
          }
          if (IS_PROTO && expProto[key3] != out) {
            expProto[key3] = out;
          }
        }
      };
      _global.core = _core;
      $export.F = 1;
      $export.G = 2;
      $export.S = 4;
      $export.P = 8;
      $export.B = 16;
      $export.W = 32;
      $export.U = 64;
      $export.R = 128;
      var _export = $export;
      var ceil = Math.ceil;
      var floor = Math.floor;
      var _toInteger = function(it) {
        return isNaN(it = +it) ? 0 : (it > 0 ? floor : ceil)(it);
      };
      var _defined = function(it) {
        if (it == void 0) {
          throw TypeError("Can't call method on  " + it);
        }
        return it;
      };
      var _stringAt = function(TO_STRING) {
        return function(that, pos2) {
          var s = String(_defined(that));
          var i = _toInteger(pos2);
          var l = s.length;
          var a, b;
          if (i < 0 || i >= l) {
            return TO_STRING ? "" : void 0;
          }
          a = s.charCodeAt(i);
          return a < 55296 || a > 56319 || i + 1 === l || (b = s.charCodeAt(i + 1)) < 56320 || b > 57343 ? TO_STRING ? s.charAt(i) : a : TO_STRING ? s.slice(i, i + 2) : (a - 55296 << 10) + (b - 56320) + 65536;
        };
      };
      var $at = _stringAt(false);
      _export(_export.P, "String", {
        // 21.1.3.3 String.prototype.codePointAt(pos)
        codePointAt: function codePointAt2(pos2) {
          return $at(this, pos2);
        }
      });
      var codePointAt = _core.String.codePointAt;
      var max2 = Math.max;
      var min = Math.min;
      var _toAbsoluteIndex = function(index, length) {
        index = _toInteger(index);
        return index < 0 ? max2(index + length, 0) : min(index, length);
      };
      var fromCharCode = String.fromCharCode;
      var $fromCodePoint = String.fromCodePoint;
      _export(_export.S + _export.F * (!!$fromCodePoint && $fromCodePoint.length != 1), "String", {
        // 21.1.2.2 String.fromCodePoint(...codePoints)
        fromCodePoint: function fromCodePoint2(x) {
          var arguments$1 = arguments;
          var res = [];
          var aLen = arguments.length;
          var i = 0;
          var code;
          while (aLen > i) {
            code = +arguments$1[i++];
            if (_toAbsoluteIndex(code, 1114111) !== code) {
              throw RangeError(code + " is not a valid code point");
            }
            res.push(
              code < 65536 ? fromCharCode(code) : fromCharCode(((code -= 65536) >> 10) + 55296, code % 1024 + 56320)
            );
          }
          return res.join("");
        }
      });
      var fromCodePoint = _core.String.fromCodePoint;
      var Space_Separator = /[\u1680\u2000-\u200A\u202F\u205F\u3000]/;
      var ID_Start = /[\xAA\xB5\xBA\xC0-\xD6\xD8-\xF6\xF8-\u02C1\u02C6-\u02D1\u02E0-\u02E4\u02EC\u02EE\u0370-\u0374\u0376\u0377\u037A-\u037D\u037F\u0386\u0388-\u038A\u038C\u038E-\u03A1\u03A3-\u03F5\u03F7-\u0481\u048A-\u052F\u0531-\u0556\u0559\u0561-\u0587\u05D0-\u05EA\u05F0-\u05F2\u0620-\u064A\u066E\u066F\u0671-\u06D3\u06D5\u06E5\u06E6\u06EE\u06EF\u06FA-\u06FC\u06FF\u0710\u0712-\u072F\u074D-\u07A5\u07B1\u07CA-\u07EA\u07F4\u07F5\u07FA\u0800-\u0815\u081A\u0824\u0828\u0840-\u0858\u0860-\u086A\u08A0-\u08B4\u08B6-\u08BD\u0904-\u0939\u093D\u0950\u0958-\u0961\u0971-\u0980\u0985-\u098C\u098F\u0990\u0993-\u09A8\u09AA-\u09B0\u09B2\u09B6-\u09B9\u09BD\u09CE\u09DC\u09DD\u09DF-\u09E1\u09F0\u09F1\u09FC\u0A05-\u0A0A\u0A0F\u0A10\u0A13-\u0A28\u0A2A-\u0A30\u0A32\u0A33\u0A35\u0A36\u0A38\u0A39\u0A59-\u0A5C\u0A5E\u0A72-\u0A74\u0A85-\u0A8D\u0A8F-\u0A91\u0A93-\u0AA8\u0AAA-\u0AB0\u0AB2\u0AB3\u0AB5-\u0AB9\u0ABD\u0AD0\u0AE0\u0AE1\u0AF9\u0B05-\u0B0C\u0B0F\u0B10\u0B13-\u0B28\u0B2A-\u0B30\u0B32\u0B33\u0B35-\u0B39\u0B3D\u0B5C\u0B5D\u0B5F-\u0B61\u0B71\u0B83\u0B85-\u0B8A\u0B8E-\u0B90\u0B92-\u0B95\u0B99\u0B9A\u0B9C\u0B9E\u0B9F\u0BA3\u0BA4\u0BA8-\u0BAA\u0BAE-\u0BB9\u0BD0\u0C05-\u0C0C\u0C0E-\u0C10\u0C12-\u0C28\u0C2A-\u0C39\u0C3D\u0C58-\u0C5A\u0C60\u0C61\u0C80\u0C85-\u0C8C\u0C8E-\u0C90\u0C92-\u0CA8\u0CAA-\u0CB3\u0CB5-\u0CB9\u0CBD\u0CDE\u0CE0\u0CE1\u0CF1\u0CF2\u0D05-\u0D0C\u0D0E-\u0D10\u0D12-\u0D3A\u0D3D\u0D4E\u0D54-\u0D56\u0D5F-\u0D61\u0D7A-\u0D7F\u0D85-\u0D96\u0D9A-\u0DB1\u0DB3-\u0DBB\u0DBD\u0DC0-\u0DC6\u0E01-\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E81\u0E82\u0E84\u0E87\u0E88\u0E8A\u0E8D\u0E94-\u0E97\u0E99-\u0E9F\u0EA1-\u0EA3\u0EA5\u0EA7\u0EAA\u0EAB\u0EAD-\u0EB0\u0EB2\u0EB3\u0EBD\u0EC0-\u0EC4\u0EC6\u0EDC-\u0EDF\u0F00\u0F40-\u0F47\u0F49-\u0F6C\u0F88-\u0F8C\u1000-\u102A\u103F\u1050-\u1055\u105A-\u105D\u1061\u1065\u1066\u106E-\u1070\u1075-\u1081\u108E\u10A0-\u10C5\u10C7\u10CD\u10D0-\u10FA\u10FC-\u1248\u124A-\u124D\u1250-\u1256\u1258\u125A-\u125D\u1260-\u1288\u128A-\u128D\u1290-\u12B0\u12B2-\u12B5\u12B8-\u12BE\u12C0\u12C2-\u12C5\u12C8-\u12D6\u12D8-\u1310\u1312-\u1315\u1318-\u135A\u1380-\u138F\u13A0-\u13F5\u13F8-\u13FD\u1401-\u166C\u166F-\u167F\u1681-\u169A\u16A0-\u16EA\u16EE-\u16F8\u1700-\u170C\u170E-\u1711\u1720-\u1731\u1740-\u1751\u1760-\u176C\u176E-\u1770\u1780-\u17B3\u17D7\u17DC\u1820-\u1877\u1880-\u1884\u1887-\u18A8\u18AA\u18B0-\u18F5\u1900-\u191E\u1950-\u196D\u1970-\u1974\u1980-\u19AB\u19B0-\u19C9\u1A00-\u1A16\u1A20-\u1A54\u1AA7\u1B05-\u1B33\u1B45-\u1B4B\u1B83-\u1BA0\u1BAE\u1BAF\u1BBA-\u1BE5\u1C00-\u1C23\u1C4D-\u1C4F\u1C5A-\u1C7D\u1C80-\u1C88\u1CE9-\u1CEC\u1CEE-\u1CF1\u1CF5\u1CF6\u1D00-\u1DBF\u1E00-\u1F15\u1F18-\u1F1D\u1F20-\u1F45\u1F48-\u1F4D\u1F50-\u1F57\u1F59\u1F5B\u1F5D\u1F5F-\u1F7D\u1F80-\u1FB4\u1FB6-\u1FBC\u1FBE\u1FC2-\u1FC4\u1FC6-\u1FCC\u1FD0-\u1FD3\u1FD6-\u1FDB\u1FE0-\u1FEC\u1FF2-\u1FF4\u1FF6-\u1FFC\u2071\u207F\u2090-\u209C\u2102\u2107\u210A-\u2113\u2115\u2119-\u211D\u2124\u2126\u2128\u212A-\u212D\u212F-\u2139\u213C-\u213F\u2145-\u2149\u214E\u2160-\u2188\u2C00-\u2C2E\u2C30-\u2C5E\u2C60-\u2CE4\u2CEB-\u2CEE\u2CF2\u2CF3\u2D00-\u2D25\u2D27\u2D2D\u2D30-\u2D67\u2D6F\u2D80-\u2D96\u2DA0-\u2DA6\u2DA8-\u2DAE\u2DB0-\u2DB6\u2DB8-\u2DBE\u2DC0-\u2DC6\u2DC8-\u2DCE\u2DD0-\u2DD6\u2DD8-\u2DDE\u2E2F\u3005-\u3007\u3021-\u3029\u3031-\u3035\u3038-\u303C\u3041-\u3096\u309D-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312E\u3131-\u318E\u31A0-\u31BA\u31F0-\u31FF\u3400-\u4DB5\u4E00-\u9FEA\uA000-\uA48C\uA4D0-\uA4FD\uA500-\uA60C\uA610-\uA61F\uA62A\uA62B\uA640-\uA66E\uA67F-\uA69D\uA6A0-\uA6EF\uA717-\uA71F\uA722-\uA788\uA78B-\uA7AE\uA7B0-\uA7B7\uA7F7-\uA801\uA803-\uA805\uA807-\uA80A\uA80C-\uA822\uA840-\uA873\uA882-\uA8B3\uA8F2-\uA8F7\uA8FB\uA8FD\uA90A-\uA925\uA930-\uA946\uA960-\uA97C\uA984-\uA9B2\uA9CF\uA9E0-\uA9E4\uA9E6-\uA9EF\uA9FA-\uA9FE\uAA00-\uAA28\uAA40-\uAA42\uAA44-\uAA4B\uAA60-\uAA76\uAA7A\uAA7E-\uAAAF\uAAB1\uAAB5\uAAB6\uAAB9-\uAABD\uAAC0\uAAC2\uAADB-\uAADD\uAAE0-\uAAEA\uAAF2-\uAAF4\uAB01-\uAB06\uAB09-\uAB0E\uAB11-\uAB16\uAB20-\uAB26\uAB28-\uAB2E\uAB30-\uAB5A\uAB5C-\uAB65\uAB70-\uABE2\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uF900-\uFA6D\uFA70-\uFAD9\uFB00-\uFB06\uFB13-\uFB17\uFB1D\uFB1F-\uFB28\uFB2A-\uFB36\uFB38-\uFB3C\uFB3E\uFB40\uFB41\uFB43\uFB44\uFB46-\uFBB1\uFBD3-\uFD3D\uFD50-\uFD8F\uFD92-\uFDC7\uFDF0-\uFDFB\uFE70-\uFE74\uFE76-\uFEFC\uFF21-\uFF3A\uFF41-\uFF5A\uFF66-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC]|\uD800[\uDC00-\uDC0B\uDC0D-\uDC26\uDC28-\uDC3A\uDC3C\uDC3D\uDC3F-\uDC4D\uDC50-\uDC5D\uDC80-\uDCFA\uDD40-\uDD74\uDE80-\uDE9C\uDEA0-\uDED0\uDF00-\uDF1F\uDF2D-\uDF4A\uDF50-\uDF75\uDF80-\uDF9D\uDFA0-\uDFC3\uDFC8-\uDFCF\uDFD1-\uDFD5]|\uD801[\uDC00-\uDC9D\uDCB0-\uDCD3\uDCD8-\uDCFB\uDD00-\uDD27\uDD30-\uDD63\uDE00-\uDF36\uDF40-\uDF55\uDF60-\uDF67]|\uD802[\uDC00-\uDC05\uDC08\uDC0A-\uDC35\uDC37\uDC38\uDC3C\uDC3F-\uDC55\uDC60-\uDC76\uDC80-\uDC9E\uDCE0-\uDCF2\uDCF4\uDCF5\uDD00-\uDD15\uDD20-\uDD39\uDD80-\uDDB7\uDDBE\uDDBF\uDE00\uDE10-\uDE13\uDE15-\uDE17\uDE19-\uDE33\uDE60-\uDE7C\uDE80-\uDE9C\uDEC0-\uDEC7\uDEC9-\uDEE4\uDF00-\uDF35\uDF40-\uDF55\uDF60-\uDF72\uDF80-\uDF91]|\uD803[\uDC00-\uDC48\uDC80-\uDCB2\uDCC0-\uDCF2]|\uD804[\uDC03-\uDC37\uDC83-\uDCAF\uDCD0-\uDCE8\uDD03-\uDD26\uDD50-\uDD72\uDD76\uDD83-\uDDB2\uDDC1-\uDDC4\uDDDA\uDDDC\uDE00-\uDE11\uDE13-\uDE2B\uDE80-\uDE86\uDE88\uDE8A-\uDE8D\uDE8F-\uDE9D\uDE9F-\uDEA8\uDEB0-\uDEDE\uDF05-\uDF0C\uDF0F\uDF10\uDF13-\uDF28\uDF2A-\uDF30\uDF32\uDF33\uDF35-\uDF39\uDF3D\uDF50\uDF5D-\uDF61]|\uD805[\uDC00-\uDC34\uDC47-\uDC4A\uDC80-\uDCAF\uDCC4\uDCC5\uDCC7\uDD80-\uDDAE\uDDD8-\uDDDB\uDE00-\uDE2F\uDE44\uDE80-\uDEAA\uDF00-\uDF19]|\uD806[\uDCA0-\uDCDF\uDCFF\uDE00\uDE0B-\uDE32\uDE3A\uDE50\uDE5C-\uDE83\uDE86-\uDE89\uDEC0-\uDEF8]|\uD807[\uDC00-\uDC08\uDC0A-\uDC2E\uDC40\uDC72-\uDC8F\uDD00-\uDD06\uDD08\uDD09\uDD0B-\uDD30\uDD46]|\uD808[\uDC00-\uDF99]|\uD809[\uDC00-\uDC6E\uDC80-\uDD43]|[\uD80C\uD81C-\uD820\uD840-\uD868\uD86A-\uD86C\uD86F-\uD872\uD874-\uD879][\uDC00-\uDFFF]|\uD80D[\uDC00-\uDC2E]|\uD811[\uDC00-\uDE46]|\uD81A[\uDC00-\uDE38\uDE40-\uDE5E\uDED0-\uDEED\uDF00-\uDF2F\uDF40-\uDF43\uDF63-\uDF77\uDF7D-\uDF8F]|\uD81B[\uDF00-\uDF44\uDF50\uDF93-\uDF9F\uDFE0\uDFE1]|\uD821[\uDC00-\uDFEC]|\uD822[\uDC00-\uDEF2]|\uD82C[\uDC00-\uDD1E\uDD70-\uDEFB]|\uD82F[\uDC00-\uDC6A\uDC70-\uDC7C\uDC80-\uDC88\uDC90-\uDC99]|\uD835[\uDC00-\uDC54\uDC56-\uDC9C\uDC9E\uDC9F\uDCA2\uDCA5\uDCA6\uDCA9-\uDCAC\uDCAE-\uDCB9\uDCBB\uDCBD-\uDCC3\uDCC5-\uDD05\uDD07-\uDD0A\uDD0D-\uDD14\uDD16-\uDD1C\uDD1E-\uDD39\uDD3B-\uDD3E\uDD40-\uDD44\uDD46\uDD4A-\uDD50\uDD52-\uDEA5\uDEA8-\uDEC0\uDEC2-\uDEDA\uDEDC-\uDEFA\uDEFC-\uDF14\uDF16-\uDF34\uDF36-\uDF4E\uDF50-\uDF6E\uDF70-\uDF88\uDF8A-\uDFA8\uDFAA-\uDFC2\uDFC4-\uDFCB]|\uD83A[\uDC00-\uDCC4\uDD00-\uDD43]|\uD83B[\uDE00-\uDE03\uDE05-\uDE1F\uDE21\uDE22\uDE24\uDE27\uDE29-\uDE32\uDE34-\uDE37\uDE39\uDE3B\uDE42\uDE47\uDE49\uDE4B\uDE4D-\uDE4F\uDE51\uDE52\uDE54\uDE57\uDE59\uDE5B\uDE5D\uDE5F\uDE61\uDE62\uDE64\uDE67-\uDE6A\uDE6C-\uDE72\uDE74-\uDE77\uDE79-\uDE7C\uDE7E\uDE80-\uDE89\uDE8B-\uDE9B\uDEA1-\uDEA3\uDEA5-\uDEA9\uDEAB-\uDEBB]|\uD869[\uDC00-\uDED6\uDF00-\uDFFF]|\uD86D[\uDC00-\uDF34\uDF40-\uDFFF]|\uD86E[\uDC00-\uDC1D\uDC20-\uDFFF]|\uD873[\uDC00-\uDEA1\uDEB0-\uDFFF]|\uD87A[\uDC00-\uDFE0]|\uD87E[\uDC00-\uDE1D]/;
      var ID_Continue = /[\xAA\xB5\xBA\xC0-\xD6\xD8-\xF6\xF8-\u02C1\u02C6-\u02D1\u02E0-\u02E4\u02EC\u02EE\u0300-\u0374\u0376\u0377\u037A-\u037D\u037F\u0386\u0388-\u038A\u038C\u038E-\u03A1\u03A3-\u03F5\u03F7-\u0481\u0483-\u0487\u048A-\u052F\u0531-\u0556\u0559\u0561-\u0587\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u05D0-\u05EA\u05F0-\u05F2\u0610-\u061A\u0620-\u0669\u066E-\u06D3\u06D5-\u06DC\u06DF-\u06E8\u06EA-\u06FC\u06FF\u0710-\u074A\u074D-\u07B1\u07C0-\u07F5\u07FA\u0800-\u082D\u0840-\u085B\u0860-\u086A\u08A0-\u08B4\u08B6-\u08BD\u08D4-\u08E1\u08E3-\u0963\u0966-\u096F\u0971-\u0983\u0985-\u098C\u098F\u0990\u0993-\u09A8\u09AA-\u09B0\u09B2\u09B6-\u09B9\u09BC-\u09C4\u09C7\u09C8\u09CB-\u09CE\u09D7\u09DC\u09DD\u09DF-\u09E3\u09E6-\u09F1\u09FC\u0A01-\u0A03\u0A05-\u0A0A\u0A0F\u0A10\u0A13-\u0A28\u0A2A-\u0A30\u0A32\u0A33\u0A35\u0A36\u0A38\u0A39\u0A3C\u0A3E-\u0A42\u0A47\u0A48\u0A4B-\u0A4D\u0A51\u0A59-\u0A5C\u0A5E\u0A66-\u0A75\u0A81-\u0A83\u0A85-\u0A8D\u0A8F-\u0A91\u0A93-\u0AA8\u0AAA-\u0AB0\u0AB2\u0AB3\u0AB5-\u0AB9\u0ABC-\u0AC5\u0AC7-\u0AC9\u0ACB-\u0ACD\u0AD0\u0AE0-\u0AE3\u0AE6-\u0AEF\u0AF9-\u0AFF\u0B01-\u0B03\u0B05-\u0B0C\u0B0F\u0B10\u0B13-\u0B28\u0B2A-\u0B30\u0B32\u0B33\u0B35-\u0B39\u0B3C-\u0B44\u0B47\u0B48\u0B4B-\u0B4D\u0B56\u0B57\u0B5C\u0B5D\u0B5F-\u0B63\u0B66-\u0B6F\u0B71\u0B82\u0B83\u0B85-\u0B8A\u0B8E-\u0B90\u0B92-\u0B95\u0B99\u0B9A\u0B9C\u0B9E\u0B9F\u0BA3\u0BA4\u0BA8-\u0BAA\u0BAE-\u0BB9\u0BBE-\u0BC2\u0BC6-\u0BC8\u0BCA-\u0BCD\u0BD0\u0BD7\u0BE6-\u0BEF\u0C00-\u0C03\u0C05-\u0C0C\u0C0E-\u0C10\u0C12-\u0C28\u0C2A-\u0C39\u0C3D-\u0C44\u0C46-\u0C48\u0C4A-\u0C4D\u0C55\u0C56\u0C58-\u0C5A\u0C60-\u0C63\u0C66-\u0C6F\u0C80-\u0C83\u0C85-\u0C8C\u0C8E-\u0C90\u0C92-\u0CA8\u0CAA-\u0CB3\u0CB5-\u0CB9\u0CBC-\u0CC4\u0CC6-\u0CC8\u0CCA-\u0CCD\u0CD5\u0CD6\u0CDE\u0CE0-\u0CE3\u0CE6-\u0CEF\u0CF1\u0CF2\u0D00-\u0D03\u0D05-\u0D0C\u0D0E-\u0D10\u0D12-\u0D44\u0D46-\u0D48\u0D4A-\u0D4E\u0D54-\u0D57\u0D5F-\u0D63\u0D66-\u0D6F\u0D7A-\u0D7F\u0D82\u0D83\u0D85-\u0D96\u0D9A-\u0DB1\u0DB3-\u0DBB\u0DBD\u0DC0-\u0DC6\u0DCA\u0DCF-\u0DD4\u0DD6\u0DD8-\u0DDF\u0DE6-\u0DEF\u0DF2\u0DF3\u0E01-\u0E3A\u0E40-\u0E4E\u0E50-\u0E59\u0E81\u0E82\u0E84\u0E87\u0E88\u0E8A\u0E8D\u0E94-\u0E97\u0E99-\u0E9F\u0EA1-\u0EA3\u0EA5\u0EA7\u0EAA\u0EAB\u0EAD-\u0EB9\u0EBB-\u0EBD\u0EC0-\u0EC4\u0EC6\u0EC8-\u0ECD\u0ED0-\u0ED9\u0EDC-\u0EDF\u0F00\u0F18\u0F19\u0F20-\u0F29\u0F35\u0F37\u0F39\u0F3E-\u0F47\u0F49-\u0F6C\u0F71-\u0F84\u0F86-\u0F97\u0F99-\u0FBC\u0FC6\u1000-\u1049\u1050-\u109D\u10A0-\u10C5\u10C7\u10CD\u10D0-\u10FA\u10FC-\u1248\u124A-\u124D\u1250-\u1256\u1258\u125A-\u125D\u1260-\u1288\u128A-\u128D\u1290-\u12B0\u12B2-\u12B5\u12B8-\u12BE\u12C0\u12C2-\u12C5\u12C8-\u12D6\u12D8-\u1310\u1312-\u1315\u1318-\u135A\u135D-\u135F\u1380-\u138F\u13A0-\u13F5\u13F8-\u13FD\u1401-\u166C\u166F-\u167F\u1681-\u169A\u16A0-\u16EA\u16EE-\u16F8\u1700-\u170C\u170E-\u1714\u1720-\u1734\u1740-\u1753\u1760-\u176C\u176E-\u1770\u1772\u1773\u1780-\u17D3\u17D7\u17DC\u17DD\u17E0-\u17E9\u180B-\u180D\u1810-\u1819\u1820-\u1877\u1880-\u18AA\u18B0-\u18F5\u1900-\u191E\u1920-\u192B\u1930-\u193B\u1946-\u196D\u1970-\u1974\u1980-\u19AB\u19B0-\u19C9\u19D0-\u19D9\u1A00-\u1A1B\u1A20-\u1A5E\u1A60-\u1A7C\u1A7F-\u1A89\u1A90-\u1A99\u1AA7\u1AB0-\u1ABD\u1B00-\u1B4B\u1B50-\u1B59\u1B6B-\u1B73\u1B80-\u1BF3\u1C00-\u1C37\u1C40-\u1C49\u1C4D-\u1C7D\u1C80-\u1C88\u1CD0-\u1CD2\u1CD4-\u1CF9\u1D00-\u1DF9\u1DFB-\u1F15\u1F18-\u1F1D\u1F20-\u1F45\u1F48-\u1F4D\u1F50-\u1F57\u1F59\u1F5B\u1F5D\u1F5F-\u1F7D\u1F80-\u1FB4\u1FB6-\u1FBC\u1FBE\u1FC2-\u1FC4\u1FC6-\u1FCC\u1FD0-\u1FD3\u1FD6-\u1FDB\u1FE0-\u1FEC\u1FF2-\u1FF4\u1FF6-\u1FFC\u203F\u2040\u2054\u2071\u207F\u2090-\u209C\u20D0-\u20DC\u20E1\u20E5-\u20F0\u2102\u2107\u210A-\u2113\u2115\u2119-\u211D\u2124\u2126\u2128\u212A-\u212D\u212F-\u2139\u213C-\u213F\u2145-\u2149\u214E\u2160-\u2188\u2C00-\u2C2E\u2C30-\u2C5E\u2C60-\u2CE4\u2CEB-\u2CF3\u2D00-\u2D25\u2D27\u2D2D\u2D30-\u2D67\u2D6F\u2D7F-\u2D96\u2DA0-\u2DA6\u2DA8-\u2DAE\u2DB0-\u2DB6\u2DB8-\u2DBE\u2DC0-\u2DC6\u2DC8-\u2DCE\u2DD0-\u2DD6\u2DD8-\u2DDE\u2DE0-\u2DFF\u2E2F\u3005-\u3007\u3021-\u302F\u3031-\u3035\u3038-\u303C\u3041-\u3096\u3099\u309A\u309D-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312E\u3131-\u318E\u31A0-\u31BA\u31F0-\u31FF\u3400-\u4DB5\u4E00-\u9FEA\uA000-\uA48C\uA4D0-\uA4FD\uA500-\uA60C\uA610-\uA62B\uA640-\uA66F\uA674-\uA67D\uA67F-\uA6F1\uA717-\uA71F\uA722-\uA788\uA78B-\uA7AE\uA7B0-\uA7B7\uA7F7-\uA827\uA840-\uA873\uA880-\uA8C5\uA8D0-\uA8D9\uA8E0-\uA8F7\uA8FB\uA8FD\uA900-\uA92D\uA930-\uA953\uA960-\uA97C\uA980-\uA9C0\uA9CF-\uA9D9\uA9E0-\uA9FE\uAA00-\uAA36\uAA40-\uAA4D\uAA50-\uAA59\uAA60-\uAA76\uAA7A-\uAAC2\uAADB-\uAADD\uAAE0-\uAAEF\uAAF2-\uAAF6\uAB01-\uAB06\uAB09-\uAB0E\uAB11-\uAB16\uAB20-\uAB26\uAB28-\uAB2E\uAB30-\uAB5A\uAB5C-\uAB65\uAB70-\uABEA\uABEC\uABED\uABF0-\uABF9\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uF900-\uFA6D\uFA70-\uFAD9\uFB00-\uFB06\uFB13-\uFB17\uFB1D-\uFB28\uFB2A-\uFB36\uFB38-\uFB3C\uFB3E\uFB40\uFB41\uFB43\uFB44\uFB46-\uFBB1\uFBD3-\uFD3D\uFD50-\uFD8F\uFD92-\uFDC7\uFDF0-\uFDFB\uFE00-\uFE0F\uFE20-\uFE2F\uFE33\uFE34\uFE4D-\uFE4F\uFE70-\uFE74\uFE76-\uFEFC\uFF10-\uFF19\uFF21-\uFF3A\uFF3F\uFF41-\uFF5A\uFF66-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC]|\uD800[\uDC00-\uDC0B\uDC0D-\uDC26\uDC28-\uDC3A\uDC3C\uDC3D\uDC3F-\uDC4D\uDC50-\uDC5D\uDC80-\uDCFA\uDD40-\uDD74\uDDFD\uDE80-\uDE9C\uDEA0-\uDED0\uDEE0\uDF00-\uDF1F\uDF2D-\uDF4A\uDF50-\uDF7A\uDF80-\uDF9D\uDFA0-\uDFC3\uDFC8-\uDFCF\uDFD1-\uDFD5]|\uD801[\uDC00-\uDC9D\uDCA0-\uDCA9\uDCB0-\uDCD3\uDCD8-\uDCFB\uDD00-\uDD27\uDD30-\uDD63\uDE00-\uDF36\uDF40-\uDF55\uDF60-\uDF67]|\uD802[\uDC00-\uDC05\uDC08\uDC0A-\uDC35\uDC37\uDC38\uDC3C\uDC3F-\uDC55\uDC60-\uDC76\uDC80-\uDC9E\uDCE0-\uDCF2\uDCF4\uDCF5\uDD00-\uDD15\uDD20-\uDD39\uDD80-\uDDB7\uDDBE\uDDBF\uDE00-\uDE03\uDE05\uDE06\uDE0C-\uDE13\uDE15-\uDE17\uDE19-\uDE33\uDE38-\uDE3A\uDE3F\uDE60-\uDE7C\uDE80-\uDE9C\uDEC0-\uDEC7\uDEC9-\uDEE6\uDF00-\uDF35\uDF40-\uDF55\uDF60-\uDF72\uDF80-\uDF91]|\uD803[\uDC00-\uDC48\uDC80-\uDCB2\uDCC0-\uDCF2]|\uD804[\uDC00-\uDC46\uDC66-\uDC6F\uDC7F-\uDCBA\uDCD0-\uDCE8\uDCF0-\uDCF9\uDD00-\uDD34\uDD36-\uDD3F\uDD50-\uDD73\uDD76\uDD80-\uDDC4\uDDCA-\uDDCC\uDDD0-\uDDDA\uDDDC\uDE00-\uDE11\uDE13-\uDE37\uDE3E\uDE80-\uDE86\uDE88\uDE8A-\uDE8D\uDE8F-\uDE9D\uDE9F-\uDEA8\uDEB0-\uDEEA\uDEF0-\uDEF9\uDF00-\uDF03\uDF05-\uDF0C\uDF0F\uDF10\uDF13-\uDF28\uDF2A-\uDF30\uDF32\uDF33\uDF35-\uDF39\uDF3C-\uDF44\uDF47\uDF48\uDF4B-\uDF4D\uDF50\uDF57\uDF5D-\uDF63\uDF66-\uDF6C\uDF70-\uDF74]|\uD805[\uDC00-\uDC4A\uDC50-\uDC59\uDC80-\uDCC5\uDCC7\uDCD0-\uDCD9\uDD80-\uDDB5\uDDB8-\uDDC0\uDDD8-\uDDDD\uDE00-\uDE40\uDE44\uDE50-\uDE59\uDE80-\uDEB7\uDEC0-\uDEC9\uDF00-\uDF19\uDF1D-\uDF2B\uDF30-\uDF39]|\uD806[\uDCA0-\uDCE9\uDCFF\uDE00-\uDE3E\uDE47\uDE50-\uDE83\uDE86-\uDE99\uDEC0-\uDEF8]|\uD807[\uDC00-\uDC08\uDC0A-\uDC36\uDC38-\uDC40\uDC50-\uDC59\uDC72-\uDC8F\uDC92-\uDCA7\uDCA9-\uDCB6\uDD00-\uDD06\uDD08\uDD09\uDD0B-\uDD36\uDD3A\uDD3C\uDD3D\uDD3F-\uDD47\uDD50-\uDD59]|\uD808[\uDC00-\uDF99]|\uD809[\uDC00-\uDC6E\uDC80-\uDD43]|[\uD80C\uD81C-\uD820\uD840-\uD868\uD86A-\uD86C\uD86F-\uD872\uD874-\uD879][\uDC00-\uDFFF]|\uD80D[\uDC00-\uDC2E]|\uD811[\uDC00-\uDE46]|\uD81A[\uDC00-\uDE38\uDE40-\uDE5E\uDE60-\uDE69\uDED0-\uDEED\uDEF0-\uDEF4\uDF00-\uDF36\uDF40-\uDF43\uDF50-\uDF59\uDF63-\uDF77\uDF7D-\uDF8F]|\uD81B[\uDF00-\uDF44\uDF50-\uDF7E\uDF8F-\uDF9F\uDFE0\uDFE1]|\uD821[\uDC00-\uDFEC]|\uD822[\uDC00-\uDEF2]|\uD82C[\uDC00-\uDD1E\uDD70-\uDEFB]|\uD82F[\uDC00-\uDC6A\uDC70-\uDC7C\uDC80-\uDC88\uDC90-\uDC99\uDC9D\uDC9E]|\uD834[\uDD65-\uDD69\uDD6D-\uDD72\uDD7B-\uDD82\uDD85-\uDD8B\uDDAA-\uDDAD\uDE42-\uDE44]|\uD835[\uDC00-\uDC54\uDC56-\uDC9C\uDC9E\uDC9F\uDCA2\uDCA5\uDCA6\uDCA9-\uDCAC\uDCAE-\uDCB9\uDCBB\uDCBD-\uDCC3\uDCC5-\uDD05\uDD07-\uDD0A\uDD0D-\uDD14\uDD16-\uDD1C\uDD1E-\uDD39\uDD3B-\uDD3E\uDD40-\uDD44\uDD46\uDD4A-\uDD50\uDD52-\uDEA5\uDEA8-\uDEC0\uDEC2-\uDEDA\uDEDC-\uDEFA\uDEFC-\uDF14\uDF16-\uDF34\uDF36-\uDF4E\uDF50-\uDF6E\uDF70-\uDF88\uDF8A-\uDFA8\uDFAA-\uDFC2\uDFC4-\uDFCB\uDFCE-\uDFFF]|\uD836[\uDE00-\uDE36\uDE3B-\uDE6C\uDE75\uDE84\uDE9B-\uDE9F\uDEA1-\uDEAF]|\uD838[\uDC00-\uDC06\uDC08-\uDC18\uDC1B-\uDC21\uDC23\uDC24\uDC26-\uDC2A]|\uD83A[\uDC00-\uDCC4\uDCD0-\uDCD6\uDD00-\uDD4A\uDD50-\uDD59]|\uD83B[\uDE00-\uDE03\uDE05-\uDE1F\uDE21\uDE22\uDE24\uDE27\uDE29-\uDE32\uDE34-\uDE37\uDE39\uDE3B\uDE42\uDE47\uDE49\uDE4B\uDE4D-\uDE4F\uDE51\uDE52\uDE54\uDE57\uDE59\uDE5B\uDE5D\uDE5F\uDE61\uDE62\uDE64\uDE67-\uDE6A\uDE6C-\uDE72\uDE74-\uDE77\uDE79-\uDE7C\uDE7E\uDE80-\uDE89\uDE8B-\uDE9B\uDEA1-\uDEA3\uDEA5-\uDEA9\uDEAB-\uDEBB]|\uD869[\uDC00-\uDED6\uDF00-\uDFFF]|\uD86D[\uDC00-\uDF34\uDF40-\uDFFF]|\uD86E[\uDC00-\uDC1D\uDC20-\uDFFF]|\uD873[\uDC00-\uDEA1\uDEB0-\uDFFF]|\uD87A[\uDC00-\uDFE0]|\uD87E[\uDC00-\uDE1D]|\uDB40[\uDD00-\uDDEF]/;
      var unicode = {
        Space_Separator,
        ID_Start,
        ID_Continue
      };
      var util = {
        isSpaceSeparator: function isSpaceSeparator(c2) {
          return typeof c2 === "string" && unicode.Space_Separator.test(c2);
        },
        isIdStartChar: function isIdStartChar(c2) {
          return typeof c2 === "string" && (c2 >= "a" && c2 <= "z" || c2 >= "A" && c2 <= "Z" || c2 === "$" || c2 === "_" || unicode.ID_Start.test(c2));
        },
        isIdContinueChar: function isIdContinueChar(c2) {
          return typeof c2 === "string" && (c2 >= "a" && c2 <= "z" || c2 >= "A" && c2 <= "Z" || c2 >= "0" && c2 <= "9" || c2 === "$" || c2 === "_" || c2 === "‌" || c2 === "‍" || unicode.ID_Continue.test(c2));
        },
        isDigit: function isDigit2(c2) {
          return typeof c2 === "string" && /[0-9]/.test(c2);
        },
        isHexDigit: function isHexDigit(c2) {
          return typeof c2 === "string" && /[0-9A-Fa-f]/.test(c2);
        }
      };
      var source;
      var parseState;
      var stack;
      var pos;
      var line;
      var column;
      var token;
      var key2;
      var root;
      var parse4 = function parse5(text2, reviver) {
        source = String(text2);
        parseState = "start";
        stack = [];
        pos = 0;
        line = 1;
        column = 0;
        token = void 0;
        key2 = void 0;
        root = void 0;
        do {
          token = lex();
          parseStates[parseState]();
        } while (token.type !== "eof");
        if (typeof reviver === "function") {
          return internalize({ "": root }, "", reviver);
        }
        return root;
      };
      function internalize(holder, name, reviver) {
        var value = holder[name];
        if (value != null && typeof value === "object") {
          if (Array.isArray(value)) {
            for (var i = 0; i < value.length; i++) {
              var key3 = String(i);
              var replacement = internalize(value, key3, reviver);
              if (replacement === void 0) {
                delete value[key3];
              } else {
                Object.defineProperty(value, key3, {
                  value: replacement,
                  writable: true,
                  enumerable: true,
                  configurable: true
                });
              }
            }
          } else {
            for (var key$1 in value) {
              var replacement$1 = internalize(value, key$1, reviver);
              if (replacement$1 === void 0) {
                delete value[key$1];
              } else {
                Object.defineProperty(value, key$1, {
                  value: replacement$1,
                  writable: true,
                  enumerable: true,
                  configurable: true
                });
              }
            }
          }
        }
        return reviver.call(holder, name, value);
      }
      var lexState;
      var buffer;
      var doubleQuote;
      var sign;
      var c;
      function lex() {
        lexState = "default";
        buffer = "";
        doubleQuote = false;
        sign = 1;
        for (; ; ) {
          c = peek();
          var token2 = lexStates[lexState]();
          if (token2) {
            return token2;
          }
        }
      }
      function peek() {
        if (source[pos]) {
          return String.fromCodePoint(source.codePointAt(pos));
        }
      }
      function read() {
        var c2 = peek();
        if (c2 === "\n") {
          line++;
          column = 0;
        } else if (c2) {
          column += c2.length;
        } else {
          column++;
        }
        if (c2) {
          pos += c2.length;
        }
        return c2;
      }
      var lexStates = {
        default: function default$1() {
          switch (c) {
            case "	":
            case "\v":
            case "\f":
            case " ":
            case " ":
            case "\uFEFF":
            case "\n":
            case "\r":
            case "\u2028":
            case "\u2029":
              read();
              return;
            case "/":
              read();
              lexState = "comment";
              return;
            case void 0:
              read();
              return newToken("eof");
          }
          if (util.isSpaceSeparator(c)) {
            read();
            return;
          }
          return lexStates[parseState]();
        },
        comment: function comment() {
          switch (c) {
            case "*":
              read();
              lexState = "multiLineComment";
              return;
            case "/":
              read();
              lexState = "singleLineComment";
              return;
          }
          throw invalidChar(read());
        },
        multiLineComment: function multiLineComment() {
          switch (c) {
            case "*":
              read();
              lexState = "multiLineCommentAsterisk";
              return;
            case void 0:
              throw invalidChar(read());
          }
          read();
        },
        multiLineCommentAsterisk: function multiLineCommentAsterisk() {
          switch (c) {
            case "*":
              read();
              return;
            case "/":
              read();
              lexState = "default";
              return;
            case void 0:
              throw invalidChar(read());
          }
          read();
          lexState = "multiLineComment";
        },
        singleLineComment: function singleLineComment() {
          switch (c) {
            case "\n":
            case "\r":
            case "\u2028":
            case "\u2029":
              read();
              lexState = "default";
              return;
            case void 0:
              read();
              return newToken("eof");
          }
          read();
        },
        value: function value() {
          switch (c) {
            case "{":
            case "[":
              return newToken("punctuator", read());
            case "n":
              read();
              literal("ull");
              return newToken("null", null);
            case "t":
              read();
              literal("rue");
              return newToken("boolean", true);
            case "f":
              read();
              literal("alse");
              return newToken("boolean", false);
            case "-":
            case "+":
              if (read() === "-") {
                sign = -1;
              }
              lexState = "sign";
              return;
            case ".":
              buffer = read();
              lexState = "decimalPointLeading";
              return;
            case "0":
              buffer = read();
              lexState = "zero";
              return;
            case "1":
            case "2":
            case "3":
            case "4":
            case "5":
            case "6":
            case "7":
            case "8":
            case "9":
              buffer = read();
              lexState = "decimalInteger";
              return;
            case "I":
              read();
              literal("nfinity");
              return newToken("numeric", Infinity);
            case "N":
              read();
              literal("aN");
              return newToken("numeric", NaN);
            case '"':
            case "'":
              doubleQuote = read() === '"';
              buffer = "";
              lexState = "string";
              return;
          }
          throw invalidChar(read());
        },
        identifierNameStartEscape: function identifierNameStartEscape() {
          if (c !== "u") {
            throw invalidChar(read());
          }
          read();
          var u = unicodeEscape();
          switch (u) {
            case "$":
            case "_":
              break;
            default:
              if (!util.isIdStartChar(u)) {
                throw invalidIdentifier();
              }
              break;
          }
          buffer += u;
          lexState = "identifierName";
        },
        identifierName: function identifierName() {
          switch (c) {
            case "$":
            case "_":
            case "‌":
            case "‍":
              buffer += read();
              return;
            case "\\":
              read();
              lexState = "identifierNameEscape";
              return;
          }
          if (util.isIdContinueChar(c)) {
            buffer += read();
            return;
          }
          return newToken("identifier", buffer);
        },
        identifierNameEscape: function identifierNameEscape() {
          if (c !== "u") {
            throw invalidChar(read());
          }
          read();
          var u = unicodeEscape();
          switch (u) {
            case "$":
            case "_":
            case "‌":
            case "‍":
              break;
            default:
              if (!util.isIdContinueChar(u)) {
                throw invalidIdentifier();
              }
              break;
          }
          buffer += u;
          lexState = "identifierName";
        },
        sign: function sign$1() {
          switch (c) {
            case ".":
              buffer = read();
              lexState = "decimalPointLeading";
              return;
            case "0":
              buffer = read();
              lexState = "zero";
              return;
            case "1":
            case "2":
            case "3":
            case "4":
            case "5":
            case "6":
            case "7":
            case "8":
            case "9":
              buffer = read();
              lexState = "decimalInteger";
              return;
            case "I":
              read();
              literal("nfinity");
              return newToken("numeric", sign * Infinity);
            case "N":
              read();
              literal("aN");
              return newToken("numeric", NaN);
          }
          throw invalidChar(read());
        },
        zero: function zero() {
          switch (c) {
            case ".":
              buffer += read();
              lexState = "decimalPoint";
              return;
            case "e":
            case "E":
              buffer += read();
              lexState = "decimalExponent";
              return;
            case "x":
            case "X":
              buffer += read();
              lexState = "hexadecimal";
              return;
          }
          return newToken("numeric", sign * 0);
        },
        decimalInteger: function decimalInteger() {
          switch (c) {
            case ".":
              buffer += read();
              lexState = "decimalPoint";
              return;
            case "e":
            case "E":
              buffer += read();
              lexState = "decimalExponent";
              return;
          }
          if (util.isDigit(c)) {
            buffer += read();
            return;
          }
          return newToken("numeric", sign * Number(buffer));
        },
        decimalPointLeading: function decimalPointLeading() {
          if (util.isDigit(c)) {
            buffer += read();
            lexState = "decimalFraction";
            return;
          }
          throw invalidChar(read());
        },
        decimalPoint: function decimalPoint() {
          switch (c) {
            case "e":
            case "E":
              buffer += read();
              lexState = "decimalExponent";
              return;
          }
          if (util.isDigit(c)) {
            buffer += read();
            lexState = "decimalFraction";
            return;
          }
          return newToken("numeric", sign * Number(buffer));
        },
        decimalFraction: function decimalFraction() {
          switch (c) {
            case "e":
            case "E":
              buffer += read();
              lexState = "decimalExponent";
              return;
          }
          if (util.isDigit(c)) {
            buffer += read();
            return;
          }
          return newToken("numeric", sign * Number(buffer));
        },
        decimalExponent: function decimalExponent() {
          switch (c) {
            case "+":
            case "-":
              buffer += read();
              lexState = "decimalExponentSign";
              return;
          }
          if (util.isDigit(c)) {
            buffer += read();
            lexState = "decimalExponentInteger";
            return;
          }
          throw invalidChar(read());
        },
        decimalExponentSign: function decimalExponentSign() {
          if (util.isDigit(c)) {
            buffer += read();
            lexState = "decimalExponentInteger";
            return;
          }
          throw invalidChar(read());
        },
        decimalExponentInteger: function decimalExponentInteger() {
          if (util.isDigit(c)) {
            buffer += read();
            return;
          }
          return newToken("numeric", sign * Number(buffer));
        },
        hexadecimal: function hexadecimal() {
          if (util.isHexDigit(c)) {
            buffer += read();
            lexState = "hexadecimalInteger";
            return;
          }
          throw invalidChar(read());
        },
        hexadecimalInteger: function hexadecimalInteger() {
          if (util.isHexDigit(c)) {
            buffer += read();
            return;
          }
          return newToken("numeric", sign * Number(buffer));
        },
        string: function string() {
          switch (c) {
            case "\\":
              read();
              buffer += escape2();
              return;
            case '"':
              if (doubleQuote) {
                read();
                return newToken("string", buffer);
              }
              buffer += read();
              return;
            case "'":
              if (!doubleQuote) {
                read();
                return newToken("string", buffer);
              }
              buffer += read();
              return;
            case "\n":
            case "\r":
              throw invalidChar(read());
            case "\u2028":
            case "\u2029":
              separatorChar(c);
              break;
            case void 0:
              throw invalidChar(read());
          }
          buffer += read();
        },
        start: function start() {
          switch (c) {
            case "{":
            case "[":
              return newToken("punctuator", read());
          }
          lexState = "value";
        },
        beforePropertyName: function beforePropertyName() {
          switch (c) {
            case "$":
            case "_":
              buffer = read();
              lexState = "identifierName";
              return;
            case "\\":
              read();
              lexState = "identifierNameStartEscape";
              return;
            case "}":
              return newToken("punctuator", read());
            case '"':
            case "'":
              doubleQuote = read() === '"';
              lexState = "string";
              return;
          }
          if (util.isIdStartChar(c)) {
            buffer += read();
            lexState = "identifierName";
            return;
          }
          throw invalidChar(read());
        },
        afterPropertyName: function afterPropertyName() {
          if (c === ":") {
            return newToken("punctuator", read());
          }
          throw invalidChar(read());
        },
        beforePropertyValue: function beforePropertyValue() {
          lexState = "value";
        },
        afterPropertyValue: function afterPropertyValue() {
          switch (c) {
            case ",":
            case "}":
              return newToken("punctuator", read());
          }
          throw invalidChar(read());
        },
        beforeArrayValue: function beforeArrayValue() {
          if (c === "]") {
            return newToken("punctuator", read());
          }
          lexState = "value";
        },
        afterArrayValue: function afterArrayValue() {
          switch (c) {
            case ",":
            case "]":
              return newToken("punctuator", read());
          }
          throw invalidChar(read());
        },
        end: function end() {
          throw invalidChar(read());
        }
      };
      function newToken(type, value) {
        return {
          type,
          value,
          line,
          column
        };
      }
      function literal(s) {
        for (var i = 0, list = s; i < list.length; i += 1) {
          var c2 = list[i];
          var p = peek();
          if (p !== c2) {
            throw invalidChar(read());
          }
          read();
        }
      }
      function escape2() {
        var c2 = peek();
        switch (c2) {
          case "b":
            read();
            return "\b";
          case "f":
            read();
            return "\f";
          case "n":
            read();
            return "\n";
          case "r":
            read();
            return "\r";
          case "t":
            read();
            return "	";
          case "v":
            read();
            return "\v";
          case "0":
            read();
            if (util.isDigit(peek())) {
              throw invalidChar(read());
            }
            return "\0";
          case "x":
            read();
            return hexEscape();
          case "u":
            read();
            return unicodeEscape();
          case "\n":
          case "\u2028":
          case "\u2029":
            read();
            return "";
          case "\r":
            read();
            if (peek() === "\n") {
              read();
            }
            return "";
          case "1":
          case "2":
          case "3":
          case "4":
          case "5":
          case "6":
          case "7":
          case "8":
          case "9":
            throw invalidChar(read());
          case void 0:
            throw invalidChar(read());
        }
        return read();
      }
      function hexEscape() {
        var buffer2 = "";
        var c2 = peek();
        if (!util.isHexDigit(c2)) {
          throw invalidChar(read());
        }
        buffer2 += read();
        c2 = peek();
        if (!util.isHexDigit(c2)) {
          throw invalidChar(read());
        }
        buffer2 += read();
        return String.fromCodePoint(parseInt(buffer2, 16));
      }
      function unicodeEscape() {
        var buffer2 = "";
        var count = 4;
        while (count-- > 0) {
          var c2 = peek();
          if (!util.isHexDigit(c2)) {
            throw invalidChar(read());
          }
          buffer2 += read();
        }
        return String.fromCodePoint(parseInt(buffer2, 16));
      }
      var parseStates = {
        start: function start() {
          if (token.type === "eof") {
            throw invalidEOF();
          }
          push();
        },
        beforePropertyName: function beforePropertyName() {
          switch (token.type) {
            case "identifier":
            case "string":
              key2 = token.value;
              parseState = "afterPropertyName";
              return;
            case "punctuator":
              pop();
              return;
            case "eof":
              throw invalidEOF();
          }
        },
        afterPropertyName: function afterPropertyName() {
          if (token.type === "eof") {
            throw invalidEOF();
          }
          parseState = "beforePropertyValue";
        },
        beforePropertyValue: function beforePropertyValue() {
          if (token.type === "eof") {
            throw invalidEOF();
          }
          push();
        },
        beforeArrayValue: function beforeArrayValue() {
          if (token.type === "eof") {
            throw invalidEOF();
          }
          if (token.type === "punctuator" && token.value === "]") {
            pop();
            return;
          }
          push();
        },
        afterPropertyValue: function afterPropertyValue() {
          if (token.type === "eof") {
            throw invalidEOF();
          }
          switch (token.value) {
            case ",":
              parseState = "beforePropertyName";
              return;
            case "}":
              pop();
          }
        },
        afterArrayValue: function afterArrayValue() {
          if (token.type === "eof") {
            throw invalidEOF();
          }
          switch (token.value) {
            case ",":
              parseState = "beforeArrayValue";
              return;
            case "]":
              pop();
          }
        },
        end: function end() {
        }
      };
      function push() {
        var value;
        switch (token.type) {
          case "punctuator":
            switch (token.value) {
              case "{":
                value = {};
                break;
              case "[":
                value = [];
                break;
            }
            break;
          case "null":
          case "boolean":
          case "numeric":
          case "string":
            value = token.value;
            break;
        }
        if (root === void 0) {
          root = value;
        } else {
          var parent = stack[stack.length - 1];
          if (Array.isArray(parent)) {
            parent.push(value);
          } else {
            Object.defineProperty(parent, key2, {
              value,
              writable: true,
              enumerable: true,
              configurable: true
            });
          }
        }
        if (value !== null && typeof value === "object") {
          stack.push(value);
          if (Array.isArray(value)) {
            parseState = "beforeArrayValue";
          } else {
            parseState = "beforePropertyName";
          }
        } else {
          var current = stack[stack.length - 1];
          if (current == null) {
            parseState = "end";
          } else if (Array.isArray(current)) {
            parseState = "afterArrayValue";
          } else {
            parseState = "afterPropertyValue";
          }
        }
      }
      function pop() {
        stack.pop();
        var current = stack[stack.length - 1];
        if (current == null) {
          parseState = "end";
        } else if (Array.isArray(current)) {
          parseState = "afterArrayValue";
        } else {
          parseState = "afterPropertyValue";
        }
      }
      function invalidChar(c2) {
        if (c2 === void 0) {
          return syntaxError("JSON5: invalid end of input at " + line + ":" + column);
        }
        return syntaxError("JSON5: invalid character '" + formatChar(c2) + "' at " + line + ":" + column);
      }
      function invalidEOF() {
        return syntaxError("JSON5: invalid end of input at " + line + ":" + column);
      }
      function invalidIdentifier() {
        column -= 5;
        return syntaxError("JSON5: invalid identifier character at " + line + ":" + column);
      }
      function separatorChar(c2) {
        console.warn("JSON5: '" + formatChar(c2) + "' in strings is not valid ECMAScript; consider escaping");
      }
      function formatChar(c2) {
        var replacements = {
          "'": "\\'",
          '"': '\\"',
          "\\": "\\\\",
          "\b": "\\b",
          "\f": "\\f",
          "\n": "\\n",
          "\r": "\\r",
          "	": "\\t",
          "\v": "\\v",
          "\0": "\\0",
          "\u2028": "\\u2028",
          "\u2029": "\\u2029"
        };
        if (replacements[c2]) {
          return replacements[c2];
        }
        if (c2 < " ") {
          var hexString = c2.charCodeAt(0).toString(16);
          return "\\x" + ("00" + hexString).substring(hexString.length);
        }
        return c2;
      }
      function syntaxError(message) {
        var err = new SyntaxError(message);
        err.lineNumber = line;
        err.columnNumber = column;
        return err;
      }
      var stringify = function stringify2(value, replacer, space) {
        var stack2 = [];
        var indent = "";
        var propertyList;
        var replacerFunc;
        var gap = "";
        var quote;
        if (replacer != null && typeof replacer === "object" && !Array.isArray(replacer)) {
          space = replacer.space;
          quote = replacer.quote;
          replacer = replacer.replacer;
        }
        if (typeof replacer === "function") {
          replacerFunc = replacer;
        } else if (Array.isArray(replacer)) {
          propertyList = [];
          for (var i = 0, list = replacer; i < list.length; i += 1) {
            var v = list[i];
            var item = void 0;
            if (typeof v === "string") {
              item = v;
            } else if (typeof v === "number" || v instanceof String || v instanceof Number) {
              item = String(v);
            }
            if (item !== void 0 && propertyList.indexOf(item) < 0) {
              propertyList.push(item);
            }
          }
        }
        if (space instanceof Number) {
          space = Number(space);
        } else if (space instanceof String) {
          space = String(space);
        }
        if (typeof space === "number") {
          if (space > 0) {
            space = Math.min(10, Math.floor(space));
            gap = "          ".substr(0, space);
          }
        } else if (typeof space === "string") {
          gap = space.substr(0, 10);
        }
        return serializeProperty("", { "": value });
        function serializeProperty(key3, holder) {
          var value2 = holder[key3];
          if (value2 != null) {
            if (typeof value2.toJSON5 === "function") {
              value2 = value2.toJSON5(key3);
            } else if (typeof value2.toJSON === "function") {
              value2 = value2.toJSON(key3);
            }
          }
          if (replacerFunc) {
            value2 = replacerFunc.call(holder, key3, value2);
          }
          if (value2 instanceof Number) {
            value2 = Number(value2);
          } else if (value2 instanceof String) {
            value2 = String(value2);
          } else if (value2 instanceof Boolean) {
            value2 = value2.valueOf();
          }
          switch (value2) {
            case null:
              return "null";
            case true:
              return "true";
            case false:
              return "false";
          }
          if (typeof value2 === "string") {
            return quoteString(value2, false);
          }
          if (typeof value2 === "number") {
            return String(value2);
          }
          if (typeof value2 === "object") {
            return Array.isArray(value2) ? serializeArray(value2) : serializeObject(value2);
          }
          return void 0;
        }
        function quoteString(value2) {
          var quotes = {
            "'": 0.1,
            '"': 0.2
          };
          var replacements = {
            "'": "\\'",
            '"': '\\"',
            "\\": "\\\\",
            "\b": "\\b",
            "\f": "\\f",
            "\n": "\\n",
            "\r": "\\r",
            "	": "\\t",
            "\v": "\\v",
            "\0": "\\0",
            "\u2028": "\\u2028",
            "\u2029": "\\u2029"
          };
          var product = "";
          for (var i2 = 0; i2 < value2.length; i2++) {
            var c2 = value2[i2];
            switch (c2) {
              case "'":
              case '"':
                quotes[c2]++;
                product += c2;
                continue;
              case "\0":
                if (util.isDigit(value2[i2 + 1])) {
                  product += "\\x00";
                  continue;
                }
            }
            if (replacements[c2]) {
              product += replacements[c2];
              continue;
            }
            if (c2 < " ") {
              var hexString = c2.charCodeAt(0).toString(16);
              product += "\\x" + ("00" + hexString).substring(hexString.length);
              continue;
            }
            product += c2;
          }
          var quoteChar = quote || Object.keys(quotes).reduce(function(a, b) {
            return quotes[a] < quotes[b] ? a : b;
          });
          product = product.replace(new RegExp(quoteChar, "g"), replacements[quoteChar]);
          return quoteChar + product + quoteChar;
        }
        function serializeObject(value2) {
          if (stack2.indexOf(value2) >= 0) {
            throw TypeError("Converting circular structure to JSON5");
          }
          stack2.push(value2);
          var stepback = indent;
          indent = indent + gap;
          var keys = propertyList || Object.keys(value2);
          var partial = [];
          for (var i2 = 0, list2 = keys; i2 < list2.length; i2 += 1) {
            var key3 = list2[i2];
            var propertyString = serializeProperty(key3, value2);
            if (propertyString !== void 0) {
              var member = serializeKey(key3) + ":";
              if (gap !== "") {
                member += " ";
              }
              member += propertyString;
              partial.push(member);
            }
          }
          var final;
          if (partial.length === 0) {
            final = "{}";
          } else {
            var properties;
            if (gap === "") {
              properties = partial.join(",");
              final = "{" + properties + "}";
            } else {
              var separator2 = ",\n" + indent;
              properties = partial.join(separator2);
              final = "{\n" + indent + properties + ",\n" + stepback + "}";
            }
          }
          stack2.pop();
          indent = stepback;
          return final;
        }
        function serializeKey(key3) {
          if (key3.length === 0) {
            return quoteString(key3, true);
          }
          var firstChar = String.fromCodePoint(key3.codePointAt(0));
          if (!util.isIdStartChar(firstChar)) {
            return quoteString(key3, true);
          }
          for (var i2 = firstChar.length; i2 < key3.length; i2++) {
            if (!util.isIdContinueChar(String.fromCodePoint(key3.codePointAt(i2)))) {
              return quoteString(key3, true);
            }
          }
          return key3;
        }
        function serializeArray(value2) {
          if (stack2.indexOf(value2) >= 0) {
            throw TypeError("Converting circular structure to JSON5");
          }
          stack2.push(value2);
          var stepback = indent;
          indent = indent + gap;
          var partial = [];
          for (var i2 = 0; i2 < value2.length; i2++) {
            var propertyString = serializeProperty(String(i2), value2);
            partial.push(propertyString !== void 0 ? propertyString : "null");
          }
          var final;
          if (partial.length === 0) {
            final = "[]";
          } else {
            if (gap === "") {
              var properties = partial.join(",");
              final = "[" + properties + "]";
            } else {
              var separator2 = ",\n" + indent;
              var properties$1 = partial.join(separator2);
              final = "[\n" + indent + properties$1 + ",\n" + stepback + "]";
            }
          }
          stack2.pop();
          indent = stepback;
          return final;
        }
      };
      var JSON53 = {
        parse: parse4,
        stringify
      };
      var lib = JSON53;
      var es5 = lib;
      return es5;
    }));
  }
});

// node_modules/.pnpm/@profoundlogic+hogan@3.0.4/node_modules/@profoundlogic/hogan/lib/compiler.js
var require_compiler = __commonJS({
  "node_modules/.pnpm/@profoundlogic+hogan@3.0.4/node_modules/@profoundlogic/hogan/lib/compiler.js"(exports) {
    (function(Hogan4) {
      var rIsWhitespace = /\S/, rQuot = /\"/g, rNewline = /\n/g, rCr = /\r/g, rSlash = /\\/g, rLineSep = /\u2028/, rParagraphSep = /\u2029/;
      Hogan4.tags = {
        "#": 1,
        "^": 2,
        "<": 3,
        "$": 4,
        "/": 5,
        "!": 6,
        ">": 7,
        "=": 8,
        "_v": 9,
        "{": 10,
        "&": 11,
        "_t": 12
      };
      Hogan4.scan = function scan(text2, delimiters) {
        var len = text2.length, IN_TEXT = 0, IN_TAG_TYPE = 1, IN_TAG = 2, state = IN_TEXT, tagType = null, tag = null, buf = "", tokens = [], seenTag = false, i = 0, lineStart = 0, otag = "{{", ctag = "}}";
        function addBuf() {
          if (buf.length > 0) {
            tokens.push({ tag: "_t", text: new String(buf) });
            buf = "";
          }
        }
        function lineIsWhitespace() {
          var isAllWhitespace = true;
          for (var j = lineStart; j < tokens.length; j++) {
            isAllWhitespace = Hogan4.tags[tokens[j].tag] < Hogan4.tags["_v"] || tokens[j].tag == "_t" && tokens[j].text.match(rIsWhitespace) === null;
            if (!isAllWhitespace) {
              return false;
            }
          }
          return isAllWhitespace;
        }
        function filterLine(haveSeenTag, noNewLine) {
          addBuf();
          if (haveSeenTag && lineIsWhitespace()) {
            for (var j = lineStart, next; j < tokens.length; j++) {
              if (tokens[j].text) {
                if ((next = tokens[j + 1]) && next.tag == ">") {
                  next.indent = tokens[j].text.toString();
                }
                tokens.splice(j, 1);
              }
            }
          } else if (!noNewLine) {
            tokens.push({ tag: "\n" });
          }
          seenTag = false;
          lineStart = tokens.length;
        }
        function changeDelimiters(text3, index) {
          var close = "=" + ctag, closeIndex = text3.indexOf(close, index), delimiters2 = trim(
            text3.substring(text3.indexOf("=", index) + 1, closeIndex)
          ).split(" ");
          otag = delimiters2[0];
          ctag = delimiters2[delimiters2.length - 1];
          return closeIndex + close.length - 1;
        }
        if (delimiters) {
          delimiters = delimiters.split(" ");
          otag = delimiters[0];
          ctag = delimiters[1];
        }
        for (i = 0; i < len; i++) {
          if (state == IN_TEXT) {
            if (tagChange(otag, text2, i)) {
              --i;
              addBuf();
              state = IN_TAG_TYPE;
            } else {
              if (text2.charAt(i) == "\n") {
                filterLine(seenTag);
              } else {
                buf += text2.charAt(i);
              }
            }
          } else if (state == IN_TAG_TYPE) {
            i += otag.length - 1;
            tag = Hogan4.tags[text2.charAt(i + 1)];
            tagType = tag ? text2.charAt(i + 1) : "_v";
            if (tagType == "=") {
              i = changeDelimiters(text2, i);
              state = IN_TEXT;
            } else {
              if (tag) {
                i++;
              }
              state = IN_TAG;
            }
            seenTag = i;
          } else {
            if (tagChange(ctag, text2, i)) {
              tokens.push({
                tag: tagType,
                n: trim(buf),
                otag,
                ctag,
                i: tagType == "/" ? seenTag - otag.length : i + ctag.length
              });
              buf = "";
              i += ctag.length - 1;
              state = IN_TEXT;
              if (tagType == "{") {
                if (ctag == "}}") {
                  i++;
                } else {
                  cleanTripleStache(tokens[tokens.length - 1]);
                }
              }
            } else {
              buf += text2.charAt(i);
            }
          }
        }
        filterLine(seenTag, true);
        return tokens;
      };
      function cleanTripleStache(token) {
        if (token.n.substr(token.n.length - 1) === "}") {
          token.n = token.n.substring(0, token.n.length - 1);
        }
      }
      function trim(s) {
        if (s.trim) {
          return s.trim();
        }
        return s.replace(/^\s*|\s*$/g, "");
      }
      function tagChange(tag, text2, index) {
        if (text2.charAt(index) != tag.charAt(0)) {
          return false;
        }
        for (var i = 1, l = tag.length; i < l; i++) {
          if (text2.charAt(index + i) != tag.charAt(i)) {
            return false;
          }
        }
        return true;
      }
      var allowedInSuper = { "_t": true, "\n": true, "$": true, "/": true };
      function buildTree2(tokens, kind, stack, customTags) {
        var instructions = [], opener = null, tail = null, token = null;
        tail = stack[stack.length - 1];
        while (tokens.length > 0) {
          token = tokens.shift();
          if (tail && tail.tag == "<" && !(token.tag in allowedInSuper)) {
            throw new Error("Illegal content in < super tag.");
          }
          if (Hogan4.tags[token.tag] <= Hogan4.tags["$"] || isOpener(token, customTags)) {
            stack.push(token);
            token.nodes = buildTree2(tokens, token.tag, stack, customTags);
          } else if (token.tag == "/") {
            if (stack.length === 0) {
              throw new Error("Closing tag without opener: /" + token.n);
            }
            opener = stack.pop();
            if (token.n != opener.n && !isCloser(token.n, opener.n, customTags)) {
              throw new Error("Nesting error: " + opener.n + " vs. " + token.n);
            }
            opener.end = token.i;
            return instructions;
          } else if (token.tag == "\n") {
            token.last = tokens.length == 0 || tokens[0].tag == "\n";
          }
          instructions.push(token);
        }
        if (stack.length > 0) {
          throw new Error("missing closing tag: " + stack.pop().n);
        }
        return instructions;
      }
      function isOpener(token, tags) {
        for (var i = 0, l = tags.length; i < l; i++) {
          if (tags[i].o == token.n) {
            token.tag = "#";
            return true;
          }
        }
      }
      function isCloser(close, open, tags) {
        for (var i = 0, l = tags.length; i < l; i++) {
          if (tags[i].c == close && tags[i].o == open) {
            return true;
          }
        }
      }
      function stringifySubstitutions(obj) {
        var items = [];
        for (var key2 in obj) {
          items.push('"' + esc(key2) + '": function(c,p,t,i) {' + obj[key2] + "}");
        }
        return "{ " + items.join(",") + " }";
      }
      function stringifyPartials(codeObj) {
        var partials = [];
        for (var key2 in codeObj.partials) {
          partials.push('"' + esc(key2) + '":{name:"' + esc(codeObj.partials[key2].name) + '", ' + stringifyPartials(codeObj.partials[key2]) + "}");
        }
        return "partials: {" + partials.join(",") + "}, subs: " + stringifySubstitutions(codeObj.subs);
      }
      Hogan4.stringify = function(codeObj, text2, options) {
        return "{code: function (c,p,i) { " + Hogan4.wrapMain(codeObj.code) + " }," + stringifyPartials(codeObj) + "}";
      };
      var serialNo = 0;
      Hogan4.generate = function(tree, text2, options) {
        serialNo = 0;
        var context = { code: "", subs: {}, partials: {} };
        Hogan4.walk(tree, context);
        if (options.asString) {
          return this.stringify(context, text2, options);
        }
        return this.makeTemplate(context, text2, options);
      };
      Hogan4.wrapMain = function(code) {
        return 'var t=this;t.b(i=i||"");' + code + "return t.fl();";
      };
      Hogan4.template = Hogan4.Template;
      Hogan4.makeTemplate = function(codeObj, text2, options) {
        var template = this.makePartials(codeObj);
        template.code = new Function("c", "p", "i", this.wrapMain(codeObj.code));
        return new this.template(template, text2, this, options);
      };
      Hogan4.makePartials = function(codeObj) {
        var key2, template = { subs: {}, partials: codeObj.partials, name: codeObj.name };
        for (key2 in template.partials) {
          template.partials[key2] = this.makePartials(template.partials[key2]);
        }
        for (key2 in codeObj.subs) {
          template.subs[key2] = new Function("c", "p", "t", "i", codeObj.subs[key2]);
        }
        return template;
      };
      function esc(s) {
        return s.replace(rSlash, "\\\\").replace(rQuot, '\\"').replace(rNewline, "\\n").replace(rCr, "\\r").replace(rLineSep, "\\u2028").replace(rParagraphSep, "\\u2029");
      }
      function chooseMethod(s) {
        return ~s.indexOf(".") ? "d" : "f";
      }
      function createPartial(node, context) {
        var prefix = "<" + (context.prefix || "");
        var sym = prefix + node.n + serialNo++;
        context.partials[sym] = { name: node.n, partials: {} };
        context.code += 't.b(t.rp("' + esc(sym) + '",c,p,"' + (node.indent || "") + '"));';
        return sym;
      }
      Hogan4.codegen = {
        "#": function(node, context) {
          context.code += "if(t.s(t." + chooseMethod(node.n) + '("' + esc(node.n) + '",c,p,1),c,p,0,' + node.i + "," + node.end + ',"' + node.otag + " " + node.ctag + '")){t.rs(c,p,function(c,p,t){';
          Hogan4.walk(node.nodes, context);
          context.code += "});c.pop();}";
        },
        "^": function(node, context) {
          context.code += "if(!t.s(t." + chooseMethod(node.n) + '("' + esc(node.n) + '",c,p,1),c,p,1,0,0,"")){';
          Hogan4.walk(node.nodes, context);
          context.code += "};";
        },
        ">": createPartial,
        "<": function(node, context) {
          var ctx = { partials: {}, code: "", subs: {}, inPartial: true };
          Hogan4.walk(node.nodes, ctx);
          var template = context.partials[createPartial(node, context)];
          template.subs = ctx.subs;
          template.partials = ctx.partials;
        },
        "$": function(node, context) {
          var ctx = { subs: {}, code: "", partials: context.partials, prefix: node.n };
          Hogan4.walk(node.nodes, ctx);
          context.subs[node.n] = ctx.code;
          if (!context.inPartial) {
            context.code += 't.sub("' + esc(node.n) + '",c,p,i);';
          }
        },
        "\n": function(node, context) {
          context.code += write('"\\n"' + (node.last ? "" : " + i"));
        },
        "_v": function(node, context) {
          context.code += "t.b(t.v(t." + chooseMethod(node.n) + '("' + esc(node.n) + '",c,p,0)));';
        },
        "_t": function(node, context) {
          context.code += write('"' + esc(node.text) + '"');
        },
        "{": tripleStache,
        "&": tripleStache
      };
      function tripleStache(node, context) {
        context.code += "t.b(t.t(t." + chooseMethod(node.n) + '("' + esc(node.n) + '",c,p,0)));';
      }
      function write(s) {
        return "t.b(" + s + ");";
      }
      Hogan4.walk = function(nodelist, context) {
        var func;
        for (var i = 0, l = nodelist.length; i < l; i++) {
          func = Hogan4.codegen[nodelist[i].tag];
          func && func(nodelist[i], context);
        }
        return context;
      };
      Hogan4.parse = function(tokens, text2, options) {
        options = options || {};
        return buildTree2(tokens, "", [], options.sectionTags || []);
      };
      Hogan4.cache = {};
      Hogan4.cacheKey = function(text2, options) {
        return [text2, !!options.asString, !!options.disableLambda, options.delimiters, !!options.modelGet].join("||");
      };
      Hogan4.compile = function(text2, options) {
        options = options || {};
        var key2 = Hogan4.cacheKey(text2, options);
        var template = this.cache[key2];
        if (template) {
          var partials = template.partials;
          for (var name in partials) {
            delete partials[name].instance;
          }
          return template;
        }
        template = this.generate(this.parse(this.scan(text2, options.delimiters), text2, options), text2, options);
        return this.cache[key2] = template;
      };
    })(typeof exports !== "undefined" ? exports : Hogan);
  }
});

// node_modules/.pnpm/@profoundlogic+hogan@3.0.4/node_modules/@profoundlogic/hogan/lib/template.js
var require_template = __commonJS({
  "node_modules/.pnpm/@profoundlogic+hogan@3.0.4/node_modules/@profoundlogic/hogan/lib/template.js"(exports) {
    var Hogan4 = {};
    (function(Hogan5) {
      Hogan5.Template = function(codeObj, text2, compiler, options) {
        codeObj = codeObj || {};
        this.r = codeObj.code || this.r;
        this.c = compiler;
        this.options = options || {};
        this.text = text2 || "";
        this.partials = codeObj.partials || {};
        this.subs = codeObj.subs || {};
        this.buf = "";
      };
      Hogan5.Template.prototype = {
        // render: replaced by generated code.
        r: function(context, partials, indent) {
          return "";
        },
        // variable escaping
        v: hoganEscape,
        // triple stache
        t: coerceToString,
        render: function render(context, partials, indent) {
          return this.ri([context], partials || {}, indent);
        },
        // render internal -- a hook for overrides that catches partials too
        ri: function(context, partials, indent) {
          return this.r(context, partials, indent);
        },
        // ensurePartial
        ep: function(symbol, partials) {
          var partial = this.partials[symbol];
          var template = partials[partial.name];
          if (partial.instance && partial.base == template) {
            return partial.instance;
          }
          if (typeof template == "string") {
            if (!this.c) {
              throw new Error("No compiler available.");
            }
            template = this.c.compile(template, this.options);
          }
          if (!template) {
            return null;
          }
          this.partials[symbol].base = template;
          if (partial.subs) {
            if (!partials.stackText) partials.stackText = {};
            for (key in partial.subs) {
              if (!partials.stackText[key]) {
                partials.stackText[key] = this.activeSub !== void 0 && partials.stackText[this.activeSub] ? partials.stackText[this.activeSub] : this.text;
              }
            }
            template = createSpecializedPartial(
              template,
              partial.subs,
              partial.partials,
              this.stackSubs,
              this.stackPartials,
              partials.stackText
            );
          }
          this.partials[symbol].instance = template;
          return template;
        },
        // tries to find a partial in the current scope and render it
        rp: function(symbol, context, partials, indent) {
          var partial = this.ep(symbol, partials);
          if (!partial) {
            return "";
          }
          return partial.ri(context, partials, indent);
        },
        // render a section
        rs: function(context, partials, section) {
          var tail = context[context.length - 1];
          if (!isArray(tail)) {
            section(context, partials, this);
            return;
          }
          for (var i = 0; i < tail.length; i++) {
            context.push(tail[i]);
            section(context, partials, this);
            context.pop();
          }
        },
        // maybe start a section
        s: function(val, ctx, partials, inverted, start, end, tags) {
          var pass;
          if (isArray(val) && val.length === 0) {
            return false;
          }
          if (typeof val == "function") {
            val = this.ms(val, ctx, partials, inverted, start, end, tags);
          }
          pass = !!val;
          if (!inverted && pass && ctx) {
            ctx.push(typeof val == "object" ? val : ctx[ctx.length - 1]);
          }
          return pass;
        },
        // find values with dotted names
        d: function(key2, ctx, partials, returnFound) {
          var found, names = key2.split("."), val = this.f(names[0], ctx, partials, returnFound), doModelGet = this.options.modelGet, cx = null;
          if (key2 === "." && isArray(ctx[ctx.length - 2])) {
            val = ctx[ctx.length - 1];
          } else {
            for (var i = 1; i < names.length; i++) {
              found = findInScope2(names[i], val, doModelGet);
              if (found !== void 0) {
                cx = val;
                val = found;
              } else {
                val = "";
              }
            }
          }
          if (returnFound && !val) {
            return false;
          }
          if (!returnFound && typeof val == "function") {
            ctx.push(cx);
            val = this.mv(val, ctx, partials);
            ctx.pop();
          }
          return val;
        },
        // find values with normal names
        f: function(key2, ctx, partials, returnFound) {
          var val = false, v = null, found = false, doModelGet = this.options.modelGet;
          for (var i = ctx.length - 1; i >= 0; i--) {
            v = ctx[i];
            val = findInScope2(key2, v, doModelGet);
            if (val !== void 0) {
              found = true;
              break;
            }
          }
          if (!found) {
            return returnFound ? false : "";
          }
          if (!returnFound && typeof val == "function") {
            val = this.mv(val, ctx, partials);
          }
          return val;
        },
        // higher order templates
        ls: function(func, cx, ctx, partials, text2, tags) {
          var oldTags = this.options.delimiters;
          this.options.delimiters = tags;
          this.b(this.ct(coerceToString(func.call(cx, text2, ctx)), cx, partials));
          this.options.delimiters = oldTags;
          return false;
        },
        // compile text
        ct: function(text2, cx, partials) {
          if (this.options.disableLambda) {
            throw new Error("Lambda features disabled.");
          }
          return this.c.compile(text2, this.options).render(cx, partials);
        },
        // template result buffering
        b: function(s) {
          this.buf += s;
        },
        fl: function() {
          var r = this.buf;
          this.buf = "";
          return r;
        },
        // method replace section
        ms: function(func, ctx, partials, inverted, start, end, tags) {
          var textSource, cx = ctx[ctx.length - 1], result = func.call(cx);
          if (typeof result == "function") {
            if (inverted) {
              return true;
            } else {
              textSource = this.activeSub && this.subsText && this.subsText[this.activeSub] ? this.subsText[this.activeSub] : this.text;
              return this.ls(result, cx, ctx, partials, textSource.substring(start, end), tags);
            }
          }
          return result;
        },
        // method replace variable
        mv: function(func, ctx, partials) {
          var cx = ctx[ctx.length - 1];
          var result = func.call(cx);
          if (typeof result == "function") {
            return this.ct(coerceToString(result.call(cx)), cx, partials);
          }
          return result;
        },
        sub: function(name, context, partials, indent) {
          var f = this.subs[name];
          if (f) {
            this.activeSub = name;
            f(context, partials, this, indent);
            this.activeSub = false;
          }
        }
      };
      function findInScope2(key2, scope, doModelGet) {
        var val;
        if (scope && typeof scope == "object") {
          if (scope[key2] !== void 0) {
            val = scope[key2];
          } else if (doModelGet && scope.get && typeof scope.get == "function") {
            val = scope.get(key2);
          }
        }
        return val;
      }
      function createSpecializedPartial(instance, subs, partials, stackSubs, stackPartials, stackText) {
        function PartialTemplate() {
        }
        ;
        PartialTemplate.prototype = instance;
        function Substitutions() {
        }
        ;
        Substitutions.prototype = instance.subs;
        var key2;
        var partial = new PartialTemplate();
        partial.subs = new Substitutions();
        partial.subsText = {};
        partial.buf = "";
        stackSubs = stackSubs || {};
        partial.stackSubs = stackSubs;
        partial.subsText = stackText;
        for (key2 in subs) {
          if (!stackSubs[key2]) stackSubs[key2] = subs[key2];
        }
        for (key2 in stackSubs) {
          partial.subs[key2] = stackSubs[key2];
        }
        stackPartials = stackPartials || {};
        partial.stackPartials = stackPartials;
        for (key2 in partials) {
          if (!stackPartials[key2]) stackPartials[key2] = partials[key2];
        }
        for (key2 in stackPartials) {
          partial.partials[key2] = stackPartials[key2];
        }
        return partial;
      }
      var rAmp = /&/g, rLt = /</g, rGt = />/g, rApos = /\'/g, rQuot = /\"/g, hChars = /[&<>\"\']/;
      function coerceToString(val) {
        return String(val === null || val === void 0 ? "" : val);
      }
      function hoganEscape(str) {
        str = coerceToString(str);
        return hChars.test(str) ? str.replace(rAmp, "&amp;").replace(rLt, "&lt;").replace(rGt, "&gt;").replace(rApos, "&#39;").replace(rQuot, "&quot;") : str;
      }
      var isArray = Array.isArray || function(a) {
        return Object.prototype.toString.call(a) === "[object Array]";
      };
    })(typeof exports !== "undefined" ? exports : Hogan4);
  }
});

// node_modules/.pnpm/@profoundlogic+hogan@3.0.4/node_modules/@profoundlogic/hogan/lib/hogan.js
var require_hogan = __commonJS({
  "node_modules/.pnpm/@profoundlogic+hogan@3.0.4/node_modules/@profoundlogic/hogan/lib/hogan.js"(exports, module2) {
    var Hogan4 = require_compiler();
    Hogan4.Template = require_template().Template;
    Hogan4.template = Hogan4.Template;
    module2.exports = Hogan4;
  }
});

// src/client/index.js
var index_exports = {};
__export(index_exports, {
  API_VERSION: () => API_VERSION,
  CSS: () => CSS,
  DEF_ID: () => DEF_ID,
  EN: () => EN,
  EXTENSIONS: () => EXTENSIONS,
  NS: () => NS,
  PLUGIN_NAMES: () => PLUGIN_NAMES,
  VERSION: () => VERSION,
  ZH: () => ZH,
  buildTree: () => buildTree,
  computeRows: () => computeRows,
  createJsonTree: () => createJsonTree,
  createPluginStore: () => createPluginStore,
  createViewSession: () => createViewSession,
  default: () => createJsonTree,
  defaultExpanded: () => defaultExpanded,
  findNodeByPath: () => findNodeByPath,
  generateJsonSchema: () => generateJsonSchema,
  generateTypeScript: () => generateTypeScript,
  inferType: () => inferType,
  mergeTypes: () => mergeTypes,
  nodePath: () => nodePath,
  parseDocument: () => parseDocument,
  parseJsonl: () => parseJsonl,
  resolveText: () => resolveText,
  setLocaleService: () => setLocaleService
});
module.exports = __toCommonJS(index_exports);

// src/client/app.js
var import_react9 = __toESM(require("react"), 1);
var import_client = require("react-dom/client");

// src/client/constants.js
var DEF_ID = "json-tree-kit/json";
var NS = "jsonTreeKit";
var C = "json-tree-kit";
var ROW_H = 20;
var OVERSCAN = 30;
var FALLBACK_ROWS = 60;
var EXTENSIONS = ["json", "jsonc", "json5", "jsonl", "ndjson"];
var VERSION = "0.1.4";
var API_VERSION = 3;

// src/client/style.js
var CSS = `
.${C},.${C}[data-theme="light"]{--jt-bg-base:#ffffff;--jt-bg-layer-1:#f6f7f9;--jt-bg-layer-2:#eef0f3;--jt-border-l1:#dfe1e6;--jt-border-l2:#c5c9d1;--jt-brand-primary:#2b5ad4;--jt-font-mono:ui-monospace,"SFMono-Regular","Cascadia Mono",Consolas,"Liberation Mono",monospace;--jt-interactive-bg-hover:#e9ecf2;--jt-interactive-bg-active:#dde3f0;--jt-label-primary:#1f2329;--jt-label-secondary:#5c6370;--jt-label-tertiary:#646b78;--jt-state-error-primary:#d93025;--jt-state-idle-primary:#5f6775;--jt-state-success-primary:#188038;--jt-state-warning-primary:#b06000;--jt-key:#c41a16;--jt-str:#276b2a;--jt-num:#8a5300;--jt-bool:#0066b8;--jt-null:#7a3e9d;--jt-punct:#4a4f57}
.${C}[data-theme="dark"]{--jt-bg-base:#1e1f22;--jt-bg-layer-1:#26282c;--jt-bg-layer-2:#30333a;--jt-border-l1:#3a3d44;--jt-border-l2:#4c5059;--jt-brand-primary:#6ea8fe;--jt-interactive-bg-hover:#30333a;--jt-interactive-bg-active:#3a3f4b;--jt-label-primary:#e6e8ec;--jt-label-secondary:#a8adb7;--jt-label-tertiary:#9aa1ad;--jt-state-error-primary:#ff6b6b;--jt-state-idle-primary:#9299a5;--jt-state-success-primary:#5cc98a;--jt-state-warning-primary:#e0a23c;--jt-key:#f08a93;--jt-str:#98c379;--jt-num:#d19a66;--jt-bool:#61afef;--jt-null:#d7a2f0;--jt-punct:#abb2bf}
.${C}{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;background:var(--jt-bg-base);color:var(--jt-label-primary);container-type:inline-size;font-family:ui-monospace,"SFMono-Regular","Cascadia Mono",Consolas,"Liberation Mono",monospace}
.${C}-root{display:flex;flex-direction:column;height:100%;min-height:0;flex:1 1 auto}
.${C}-root>.${C}{flex:1 1 auto;height:auto;min-height:0}
.${C}-modebar{flex:none;display:flex;align-items:center;gap:4px;padding:5px 8px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-modebtn{appearance:none;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;line-height:1;padding:4px 9px;cursor:pointer;transition:background-color .12s ease,border-color .12s ease,color .12s ease}
.${C}-modebtn:hover{color:var(--jt-label-primary);background:var(--jt-interactive-bg-hover)}
.${C}-modebtn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-modebtn[data-mode-action="true"]:not([data-active="true"]){border-color:var(--jt-border-l1);background:var(--jt-bg-base);color:var(--jt-label-primary);font-weight:500}
.${C}-modebtn[data-mode-action="true"]:not([data-active="true"]):hover{border-color:var(--jt-border-l2);background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-modebtn[data-mode-action="true"]:not([data-active="true"]):active{background:var(--jt-interactive-bg-active)}
.${C}-modebtn[data-active="true"]{color:var(--jt-bg-base);background:var(--jt-brand-primary);font-weight:600}
.${C}-toolbar{flex:none;display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;padding:6px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-viewswitch,.${C}-toolgroup{display:flex;align-items:center;gap:3px;min-width:0;flex:0 1 auto}
.${C}-viewswitch{order:1;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
.${C}-viewswitch::-webkit-scrollbar{display:none}
.${C}-viewswitch .${C}-btn{flex:none;padding:0 7px;font-weight:500}
.${C}-viewswitch .${C}-btn[data-active="true"]{color:var(--jt-label-primary);background:var(--jt-interactive-bg-active);font-weight:600}
.${C}-viewswitch .${C}-btn:disabled{opacity:.42;cursor:not-allowed}
.${C}-viewswitch .${C}-btn:disabled:hover{background:transparent;color:var(--jt-label-secondary)}
.${C}-findbar{order:2;flex:1 1 240px;min-width:0;max-width:560px;display:flex;align-items:center;gap:4px}
.${C}-findmodes{display:inline-flex;flex:none;padding:2px;gap:1px;border-radius:6px;background:var(--jt-bg-layer-2)}
.${C}-findmode{height:20px;padding:0 6px;border:0;border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;line-height:20px;cursor:pointer;white-space:nowrap}
.${C}-findmode[data-active="true"]{background:var(--jt-bg-base);color:var(--jt-label-primary);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.${C}-findslot{display:flex;flex:1 1 auto;min-width:0}
.${C}-findslot[hidden]{display:none}
.${C}-findbar .${C}-search,.${C}-findbar .${C}-querybox{flex:1 1 auto;min-width:0;max-width:none}
.${C}-toolgroup[data-group="tree"]{order:3}
.${C}-toolgroup[data-group="custom"]{order:4}
.${C}-toolgroup[data-group="actions"]{order:5}
.${C}-more{order:6;position:relative;display:inline-flex;margin-left:auto}
.${C}-more-btn{width:28px;justify-content:center;padding:0}
.${C}-more-menu{position:absolute;top:calc(100% + 6px);right:0;z-index:50;min-width:192px;max-width:min(320px,calc(100vw - 24px));max-height:min(420px,70vh);overflow:auto;display:flex;flex-direction:column;gap:2px;padding:4px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-base);box-shadow:0 8px 24px rgba(0,0,0,.18)}
.${C}-more-entry{display:flex;min-width:0}
.${C}-more-entry:empty{display:none}
.${C}-more-entry>.${C}-btn{flex:1 1 auto;width:100%;justify-content:flex-start;height:28px}
.${C}-more-menu .${C}-expandmenu{display:flex;flex:1 1 auto;flex-direction:column;align-items:stretch;width:100%}
.${C}-more-menu .${C}-expandmenu>.${C}-btn{width:100%;justify-content:flex-start;height:28px}
.${C}-more-menu .${C}-expandpopover{position:static;margin:2px 0 4px 12px;box-shadow:none;min-width:0}
.${C}-more-menu .${C}-exportmenu{display:flex;flex:1 1 auto;flex-direction:column;align-items:stretch;min-width:0}
.${C}-more-menu .${C}-exportmenu>.${C}-btn{width:100%;justify-content:flex-start;height:28px}
.${C}-more-menu .${C}-exportpopover{position:static;margin:2px 0 4px 12px;box-shadow:none;width:auto;max-width:100%;min-width:0}
.${C}-hostpanel{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}
.${C}-hostpanel>*{flex:1 1 auto;min-height:0}
.${C}-toolbar[data-toolbar-layout="medium"] .${C}-viewswitch .${C}-btn-label,.${C}-toolbar[data-toolbar-layout="medium"] .${C}-toolgroup .${C}-btn-label,.${C}-toolbar[data-toolbar-layout="compact"] .${C}-viewswitch .${C}-btn-label,.${C}-toolbar[data-toolbar-layout="compact"] .${C}-toolgroup .${C}-btn-label{display:none}
.${C}-toolbar[data-toolbar-layout="medium"] .${C}-viewswitch .${C}-btn,.${C}-toolbar[data-toolbar-layout="medium"] .${C}-toolgroup .${C}-btn,.${C}-toolbar[data-toolbar-layout="compact"] .${C}-viewswitch .${C}-btn,.${C}-toolbar[data-toolbar-layout="compact"] .${C}-toolgroup .${C}-btn{width:28px;height:28px;min-width:28px;padding:0;justify-content:center}
.${C}-toolbar[data-toolbar-layout="medium"] .${C}-more-btn,.${C}-toolbar[data-toolbar-layout="compact"] .${C}-more-btn{height:28px;width:28px}
.${C}-toolbar[data-toolbar-layout="compact"] .${C}-findbar{order:20;flex:1 1 100%;max-width:none;width:100%}
.${C}-btn{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border:1px solid transparent;border-radius:6px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:12px;line-height:1;cursor:pointer;white-space:nowrap}
.${C}-btn:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-btn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-btn svg{display:block;flex:none}
.${C}-level{flex:none;height:24px;max-width:84px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base);color:var(--jt-label-secondary);font:inherit;font-size:11px;padding:0 4px;outline:none}
.${C}-level:focus-visible{border-color:var(--jt-brand-primary)}
.${C}-stat{flex:none;margin-left:auto;color:var(--jt-label-secondary);font-size:11px;white-space:nowrap;font-variant-numeric:tabular-nums}
.${C}-scroll{flex:1 1 auto;min-height:0;overflow:auto;padding:6px 0 32px;outline:none}
.${C}-row{position:relative;display:flex;align-items:baseline;gap:4px;padding-right:12px;font-size:12.5px;line-height:20px;white-space:pre;outline:none}
.${C}-row[data-branch="true"]{cursor:pointer}
.${C}-row[data-branch="true"]:hover{background:var(--jt-bg-layer-1)}
.${C}-row:focus-visible{box-shadow:inset 0 0 0 1px var(--jt-brand-primary);border-radius:4px}
.${C}-row[data-match="true"]{background:color-mix(in srgb,var(--jt-brand-primary) 10%,transparent)}
.${C}-row[data-active="true"]{background:color-mix(in srgb,var(--jt-brand-primary) 22%,transparent);box-shadow:inset 2px 0 0 var(--jt-brand-primary)}
.${C}-row[data-selected="true"]{background:color-mix(in srgb,var(--jt-brand-primary) 15%,transparent)}
.${C}-guides{position:absolute;top:0;bottom:0;pointer-events:none;background-image:repeating-linear-gradient(to right,var(--jt-border-l1) 0 1px,transparent 1px 14px);background-position:6px 0;opacity:.85}
.${C}-chev{flex:none;width:14px;height:14px;display:inline-flex;align-items:center;justify-content:center;align-self:center;color:var(--jt-state-idle-primary)}
.${C}-chev svg{transition:transform .12s ease}
.${C}-row[data-open="true"]>.${C}-chev svg{transform:rotate(90deg)}
.${C}-key{cursor:pointer}
.${C}-index{cursor:pointer}
.${C}-value{cursor:pointer}
.${C}-key{color:var(--jt-key)}
.${C}-index{color:var(--jt-state-idle-primary);font-variant-numeric:tabular-nums}
.${C}-punct{color:var(--jt-punct)}
.${C}-brace{color:var(--jt-punct);font-weight:500}
.${C}-colon{color:var(--jt-punct);margin-right:2px}
.${C}-count{display:inline-block;align-self:center;margin:0 4px;padding:0 5px;border-radius:999px;background:var(--jt-bg-layer-2);color:var(--jt-label-secondary);font-size:10px;line-height:15px;font-variant-numeric:tabular-nums;vertical-align:baseline}
.${C}-preview{color:var(--jt-label-secondary);margin-left:4px}
.${C}-row[data-branch="true"][data-open="false"]>.${C}-value{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${C}-value{flex:0 1 auto;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}
.${C}-fill{flex:1 1 auto;min-width:0}
.${C}-status{flex:none;display:flex;align-items:center;gap:8px;padding:4px 10px;font-size:11px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);color:var(--jt-label-secondary)}
.${C}-status[data-error="true"]{color:var(--jt-state-error-primary)}
.${C}-reload{flex:none;height:20px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);color:inherit;font:inherit;font-size:11px;cursor:pointer}
.${C}-prim[data-kind="string"]{color:var(--jt-str)}
.${C}-prim[data-kind="number"]{color:var(--jt-num);font-variant-numeric:tabular-nums}
.${C}-prim[data-kind="boolean"]{color:var(--jt-bool)}
.${C}-prim[data-kind="null"]{color:var(--jt-null)}
.${C}-state{flex:1 1 auto;min-height:0;overflow:auto;padding:24px 18px;display:flex;flex-direction:column;gap:8px;align-items:flex-start}
.${C}-state-title{font-size:13px;font-weight:600;color:var(--jt-state-error-primary)}
.${C}-state-msg{font-size:12px;color:var(--jt-label-primary);word-break:break-word}
.${C}-state-at{font-size:11px;color:var(--jt-label-secondary)}
.${C}-state-code{margin:0;padding:8px 10px;border-radius:8px;background:var(--jt-bg-layer-1);border:1px solid var(--jt-border-l1);font:inherit;font-size:11.5px;line-height:1.5;overflow:auto;max-width:100%;white-space:pre}
.${C}-state-hint{font-size:11.5px;color:var(--jt-label-secondary)}
.${C}-empty{padding:24px 18px;color:var(--jt-label-secondary);font-size:12px}
.${C}-crumbs{flex:none;display:flex;align-items:center;gap:8px;padding:5px 10px;border-top:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:11px;min-height:26px}
.${C}-path{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-secondary)}
.${C}-path{display:flex;align-items:center;gap:2px}
.${C}-crumb{flex:none;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;line-height:18px;padding:0 4px;border-radius:4px;cursor:pointer;white-space:nowrap}
.${C}-crumb:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-sep{flex:none;color:var(--jt-label-tertiary)}
.${C}-version{flex:none;color:var(--jt-label-tertiary);font-size:10px}
.${C}-path[title=""]{color:var(--jt-label-secondary)}
.${C}-copy{flex:none;height:20px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);color:var(--jt-label-secondary);font:inherit;font-size:11px;cursor:pointer}
.${C}-copy:hover{color:var(--jt-label-primary);border-color:var(--jt-border-l2)}
.${C}-btn[data-active="true"]{color:var(--jt-label-primary);background:var(--jt-interactive-bg-active)}
@container (max-width:340px){.${C}-stat{display:none}.${C}-viewswitch .${C}-btn-label,.${C}-toolgroup .${C}-btn-label{display:none}}
.${C}-toolbar[data-toolbar-layout="medium"] .${C}-btn[data-label-only="true"],.${C}-toolbar[data-toolbar-layout="compact"] .${C}-btn[data-label-only="true"]{width:auto;min-width:28px;padding:0 8px;justify-content:center}
.${C}-toolbar[data-toolbar-layout="medium"] .${C}-btn[data-label-only="true"] .${C}-btn-label,.${C}-toolbar[data-toolbar-layout="compact"] .${C}-btn[data-label-only="true"] .${C}-btn-label{display:inline}
.${C}-modebar-spacer{flex:1 1 auto}
.${C}-pluginpanel{flex:none;display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:11.5px;max-height:40%;overflow:auto}
.${C}-plugin-head{display:flex;align-items:center;gap:8px;min-width:0}
.${C}-plugin-title{flex:none;font-size:12px;font-weight:600;color:var(--jt-label-primary)}
.${C}-plugin-hint{flex:1 1 auto;min-width:0;color:var(--jt-label-secondary);font-size:10.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${C}-plugin-list{display:flex;flex-direction:column;gap:4px}
.${C}-plugin-row{display:flex;align-items:center;gap:6px;min-width:0;padding:3px 0;border-top:1px solid var(--jt-border-l1)}
.${C}-plugin-row[data-enabled="false"] .${C}-plugin-name{opacity:.55}
.${C}-plugin-name{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-primary)}
.${C}-plugin-desc{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-tertiary);font-size:10.5px}
.${C}-plugin-status{flex:0 0 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-secondary);font-size:10.5px}
.${C}-plugin-status[data-error="true"]{flex:1 1 auto;color:var(--jt-state-error-primary);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}
.${C}-plugin-remove{flex:none;border:0;background:transparent;color:var(--jt-label-secondary);cursor:pointer;padding:0 3px;font-size:13px;line-height:1;border-radius:4px}
.${C}-plugin-remove:hover{color:var(--jt-state-error-primary);background:var(--jt-bg-layer-2)}
.${C}-plugin-tag{flex:none;padding:1px 5px;border:1px solid var(--jt-border-l1);border-radius:999px;color:var(--jt-label-tertiary);font-size:9.5px;line-height:1.25}
.${C}-plugin-empty{color:var(--jt-label-tertiary);font-size:10.5px}
.${C}-pluginbar{flex:none;display:flex;align-items:center;justify-content:flex-end;padding:6px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-viewbar{flex:none;display:flex;align-items:center;gap:6px;padding:6px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-viewbar .${C}-search{flex:1 1 auto;max-width:none}
.${C}-pastedwrap{display:flex;flex-direction:column;height:100%;min-height:0;flex:1 1 auto}
.${C}-pastedwrap>.${C}{flex:1 1 auto;min-height:0;height:auto}
.${C}-pastebar{flex:none;display:flex;align-items:center;gap:6px;padding:6px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-pasteoverlay{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.42)}
.${C}-pastebox{display:flex;flex-direction:column;gap:8px;width:min(720px,100%);max-height:85vh;padding:14px;border:1px solid var(--jt-border-l1);border-radius:10px;background:var(--jt-bg-layer-1);color:var(--jt-label-primary);box-shadow:0 12px 40px rgba(0,0,0,.28)}
.${C}-pastehead{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:600}
.${C}-pastetext{flex:1 1 auto;min-height:220px;max-height:56vh;resize:vertical;padding:10px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:12px;line-height:1.5;outline:none;white-space:pre;overflow:auto}
.${C}-pastetext:focus-visible{border-color:var(--jt-brand-primary)}
.${C}-pasteerror{font-size:12px;color:var(--jt-state-error-primary);white-space:pre-wrap;word-break:break-word}
.${C}-pasteformat{display:flex;align-items:center;gap:6px;margin-right:auto;font-size:12px;color:var(--jt-label-secondary)}
.${C}-pasteformat>select{padding:4px 6px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:12px}
.${C}-pasteactions{display:flex;align-items:center;justify-content:flex-end;gap:6px}
.${C}-sidebar-pasted{display:flex;flex-direction:column;flex:1 1 auto;min-height:0}
.${C}-sidebar-pasted>.${C}-root{flex:1 1 auto;min-height:0}
.${C}-pastetab{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%}
.${C}-pastetab-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;flex:1 1 auto;padding:24px;text-align:center;color:var(--jt-label-tertiary);font-size:12.5px}
.${C}-plugin-slot{display:inline-flex;align-items:center}
.${C}-rowact{flex:none;align-self:flex-start;margin-top:1px;display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;margin-left:2px;padding:0 4px;border:0;border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;line-height:1;cursor:pointer;opacity:.55;transition:opacity .12s ease,background-color .12s ease,color .12s ease}
.${C}-row:hover .${C}-rowact,.${C}-row:focus-within .${C}-rowact{opacity:1}
.${C}-rowact:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-rowact:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-resultdock{position:relative;z-index:5;flex:none;box-sizing:border-box;display:flex;flex-direction:column;min-height:0;height:clamp(144px,30%,300px);border-top:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);color:var(--jt-label-primary);font-size:11px}
.${C}-resultdock[data-collapsed="true"]{height:auto}
.${C}-resultdockresizer{flex:none;position:relative;z-index:3;height:6px;margin-top:-3px;margin-bottom:-3px;cursor:row-resize;touch-action:none}
.${C}-resultdockresizer::after{content:"";position:absolute;left:50%;top:2px;width:28px;height:2px;margin-left:-14px;border-radius:1px;background:var(--jt-border-l2);opacity:.6}
.${C}-resultdockresizer:hover::after,.${C}-resultdockresizer:focus-visible::after{opacity:1;background:var(--jt-brand-primary)}
.${C}-resultdockresizer:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px;border-radius:3px}
.${C}-resultdock[data-collapsed="true"]>.${C}-resultdockresizer{display:none}
.${C}-resultdockbar{flex:none;display:flex;align-items:stretch;gap:6px;min-height:30px;padding:0 6px 0 8px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-resultdock[data-collapsed="true"] .${C}-resultdockbar{border-bottom-color:transparent}
.${C}-resulttabs{flex:0 1 auto;display:flex;align-items:stretch;gap:2px;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin}
.${C}-resulttab{flex:none;display:inline-flex;align-items:center;height:30px;padding:0 9px;box-sizing:border-box;border:0;border-bottom:2px solid transparent;border-radius:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;line-height:1;white-space:nowrap;cursor:pointer}
.${C}-resulttab:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-resulttab[aria-selected="true"]{color:var(--jt-brand-primary);border-bottom-color:var(--jt-brand-primary);font-weight:600}
.${C}-resulttab:focus-visible,.${C}-resulttoggle:focus-visible,.${C}-resultclose:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-2px}
.${C}-resultspacer{flex:1 1 auto}
.${C}-resulttoggle{flex:none;align-self:center;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:5px;background:transparent;color:var(--jt-label-secondary);font:12px/1 var(--jt-font-mono);cursor:pointer}
.${C}-resulttoggle:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-resultpane{flex:1 1 auto;min-height:0;min-width:0;display:flex;flex-direction:column;overflow:hidden}
.${C}-resultpane[hidden]{display:none}
.${C}-resultpanel{flex:1 1 auto;min-height:0;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:var(--jt-bg-layer-1);color:var(--jt-label-primary);font-size:11px}
.${C}-resulthead{flex:none;display:flex;align-items:center;gap:6px;min-width:0;min-height:28px;padding:4px 10px;box-sizing:border-box;border-bottom:1px solid var(--jt-border-l1);font-size:10.5px;line-height:16px}
.${C}-resultbadge{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 4px;box-sizing:border-box;border-radius:5px;background:color-mix(in srgb,var(--jt-brand-primary) 16%,transparent);color:var(--jt-brand-primary);font:600 9.5px var(--jt-font-mono)}
.${C}-resulttitle{flex:none;color:var(--jt-label-primary);font-size:11px;font-weight:600;white-space:nowrap}
.${C}-resultsummary{display:inline-flex;align-items:center;gap:8px;min-width:0;overflow:hidden;color:var(--jt-label-secondary);font-size:10.5px;white-space:nowrap}
.${C}-resultsummary>*{flex:none}
.${C}-resultactions{flex:none;display:inline-flex;align-items:center;gap:6px}
.${C}-resultclose{flex:none;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:0;border-radius:5px;background:transparent;color:var(--jt-label-tertiary);font:15px/1 var(--jt-font-mono);cursor:pointer}
.${C}-resultclose:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-resultbar{flex:none;display:flex;flex-direction:column;gap:6px;min-width:0;padding:6px 10px;border-bottom:1px solid var(--jt-border-l1);box-sizing:border-box}
.${C}-resultbody{flex:1 1 auto;min-height:0;min-width:0;box-sizing:border-box;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;padding:6px 10px 8px}
.${C}-resultempty{display:flex;align-items:center;justify-content:center;width:100%;min-height:100%;box-sizing:border-box;padding:10px;color:var(--jt-label-tertiary);font-size:10.5px;line-height:1.5;text-align:center}
.${C}-resultfoot{flex:none;display:flex;align-items:center;gap:8px;min-height:22px;padding:2px 10px 5px;box-sizing:border-box;font-size:10.5px;line-height:15px}
.${C}-resultstatus{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-secondary)}
.${C}-resultstatus[data-error="true"]{color:var(--jt-state-error-primary)}
@container (max-width:360px){.${C}-resultsummary{display:none}}
`;

// src/client/i18n.js
var EN = {
  title: "JSON tree",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  expandControls: "Expand",
  filter: "Filter keys and values",
  searchResults: "Filter results",
  searchEmpty: "Enter a filter term in the toolbar to see matches here.",
  noMatch: "No matching nodes",
  nodes: "nodes",
  empty: "Empty document",
  invalid: "Invalid JSON",
  line: "Line",
  column: "Column",
  hint: "Use the viewer menu above to switch to Code and read the raw text.",
  copy: "Copy path",
  copied: "Copied",
  copyValue: "Copy value",
  pick: "Click a key to see its path",
  editValue: "Edit value",
  addChild: "Add child",
  deleteNode: "Delete",
  saved: "Saved",
  saving: "Saving…",
  invalidValue: "Invalid JSON value",
  duplicateKey: "Key already exists",
  saveFailed: "Save failed",
  conflict: "File changed on disk — reload to edit",
  reload: "Reload",
  confirmDelete: "Delete this node?",
  viewTree: "Tree",
  viewSource: "Source",
  findFilter: "Filter",
  findQuery: "JSONPath",
  searchOptions: "Search options",
  moreTools: "More tools",
  expandTo: "Expand to",
  levelUnit: "level",
  scope: "Search",
  scopeAll: "All",
  scopeKeys: "Keys",
  scopeValues: "Values",
  scopePath: "Paths",
  matchCase: "Match case",
  useRegex: "Regex",
  regexInvalid: "Invalid regular expression",
  results: "matches",
  resultsTruncated: "Showing first {shown} of {total} matches",
  locateSource: "Locate in source",
  loadingEditor: "Loading editor…",
  editorFailed: "Editor failed to load",
  editorUnavailable: "This host does not expose an embedded editor. Open the file with the host editor instead; the tree and other features still work.",
  viewTable: "Table",
  tableUnavailable: "Table view needs an array of objects",
  tableBack: "Back to tree",
  tableBackLevel: "Back to parent",
  tableRows: "rows",
  tableCols: "columns",
  tableMore: "Show more",
  tableOpenSubtable: "Open as subtable",
  tablePin: "Pin column left",
  tableUnpin: "Unpin column",
  tableMoveColumn: "Drag to reorder (Alt+←/→)",
  tableResizeColumn: "Drag to resize column (double-click to reset)",
  tableFilterColumn: "Filter column",
  tableClearFilter: "Clear filter",
  tableClearFilters: "Clear filters",
  tablePersistLayout: "Remember layout",
  tablePersistHint: "Save column widths, pinned columns and column order for this table in this browser",
  tableStorageError: "Could not save the table layout",
  tableExportFormat: "Export format",
  tableExportCopy: "Copy",
  tableExportDownload: "Download",
  tableExportDownloaded: "Downloaded",
  tableExportFallback: "Download unavailable — copied to clipboard",
  tableExportFailed: "Export failed",
  pasteJson: "Paste JSON",
  pasteTitle: "View pasted JSON",
  pastePlaceholder: "Paste JSON text here…",
  pasteView: "View",
  pasteClear: "Clear",
  pasteClose: "Close",
  pasteBack: "Back",
  pasteEdit: "Edit text",
  pasteBackFile: "Back to document",
  pasteNew: "Paste new JSON",
  pasteTabTitle: "Paste JSON",
  pasteTabDesc: "View JSON from the clipboard without opening a file",
  pasteTabEmpty: "Paste JSON text to view it here without opening a file.",
  pasteInvalid: "Invalid JSON",
  pasteFormat: "Format",
  tableColumnsTruncated: "Column limit reached; more fields hidden",
  copyRow: "Copy row",
  tableFields: "fields",
  tableItems: "items",
  tableCellDetails: "Cell details",
  copyJson: "Copy JSON",
  locateTree: "Locate in tree",
  plugins: "Plugins",
  pluginsHint: "Built-in features are bundled modules; local .js plugins are stored in this browser and run with full page access.",
  addPlugin: "Add plugin script…",
  pluginsEmpty: "No plugin scripts yet. Choose a local .js file to extend the JSON viewer.",
  pluginTrustConfirm: 'Run "{name}" as a plugin? A local plugin script can access this page and your JSON document. Only add scripts you trust.',
  pluginEnabled: "Enable plugin",
  pluginActive: "Loaded",
  pluginDisabled: "Disabled",
  pluginRemove: "Remove plugin",
  pluginBundled: "Built-in",
  pluginsStorageError: "Could not save plugins to browser storage",
  sortKeys: "Sort keys",
  sortOff: "Original order",
  sortAsc: "Ascending A→Z",
  sortDesc: "Descending Z→A",
  close: "Close",
  resultDock: "Result dock",
  resultCollapse: "Collapse results",
  resultExpand: "Expand results",
  resultResize: "Drag to resize results; double-click to reset"
};
var ZH = {
  title: "JSON 树",
  expandAll: "全部展开",
  collapseAll: "全部折叠",
  expandControls: "展开",
  filter: "筛选键和值",
  searchResults: "筛选结果",
  searchEmpty: "在顶部输入筛选词后，在这里查看匹配结果。",
  noMatch: "没有匹配的节点",
  nodes: "个节点",
  empty: "空文档",
  invalid: "JSON 解析失败",
  line: "行",
  column: "列",
  hint: "可在上方视图菜单切换为「代码」查看原文。",
  copy: "复制路径",
  copied: "已复制",
  copyValue: "复制值",
  pick: "点击键名查看路径",
  editValue: "编辑值",
  addChild: "添加子项",
  deleteNode: "删除",
  saved: "已保存",
  saving: "保存中…",
  invalidValue: "JSON 值无效",
  duplicateKey: "键名已存在",
  saveFailed: "保存失败",
  conflict: "文件已被其他程序修改，请重新加载",
  reload: "重新加载",
  confirmDelete: "确认删除该节点？",
  viewTree: "树形",
  viewSource: "源码编辑",
  findFilter: "筛选",
  findQuery: "JSONPath",
  searchOptions: "搜索选项",
  moreTools: "更多工具",
  expandTo: "展开到",
  levelUnit: "层",
  scope: "搜索",
  scopeAll: "全部",
  scopeKeys: "键",
  scopeValues: "值",
  scopePath: "路径",
  matchCase: "区分大小写",
  useRegex: "正则",
  regexInvalid: "正则表达式无效",
  results: "条匹配",
  resultsTruncated: "仅显示前 {shown} 条，共 {total} 条匹配",
  locateSource: "定位源码",
  loadingEditor: "正在加载编辑器…",
  editorFailed: "编辑器加载失败",
  editorUnavailable: "当前宿主未提供内嵌编辑器接口，请用宿主编辑器打开该文件；树视图和其它功能不受影响。",
  viewTable: "表格",
  tableUnavailable: "表格视图需要对象数组数据",
  tableBack: "返回树形",
  tableBackLevel: "返回上一级",
  tableRows: "行",
  tableCols: "列",
  tableMore: "显示更多",
  tableOpenSubtable: "以子表格打开",
  tablePin: "固定列到左侧",
  tableUnpin: "取消固定列",
  tableMoveColumn: "拖动调整列顺序（Alt+←/→）",
  tableResizeColumn: "拖动调整列宽（双击重置）",
  tableFilterColumn: "筛选此列",
  tableClearFilter: "清除筛选",
  tableClearFilters: "清除列筛选",
  tablePersistLayout: "记住列布局",
  tablePersistHint: "在此浏览器中保存此表的列宽、固定列和列顺序",
  tableStorageError: "无法保存列布局",
  tableExportFormat: "导出格式",
  tableExportCopy: "复制",
  tableExportDownload: "下载",
  tableExportDownloaded: "已下载",
  tableExportFallback: "当前环境无法下载，已复制到剪贴板",
  tableExportFailed: "导出失败",
  pasteJson: "粘贴 JSON",
  pasteTitle: "查看粘贴的 JSON",
  pastePlaceholder: "在此粘贴 JSON 文本…",
  pasteView: "查看",
  pasteClear: "清空",
  pasteClose: "关闭",
  pasteBack: "返回原文档",
  pasteEdit: "修改文本",
  pasteBackFile: "返回原文档",
  pasteNew: "粘贴新 JSON",
  pasteTabTitle: "粘贴 JSON 查看",
  pasteTabDesc: "无需打开文件，直接粘贴 JSON 查看",
  pasteTabEmpty: "粘贴一段 JSON 文本，即可直接查看，无需先打开文件。",
  pasteInvalid: "JSON 格式无效",
  pasteFormat: "格式",
  tableColumnsTruncated: "已达到列数上限，更多字段已隐藏",
  copyRow: "复制此行",
  tableFields: "个字段",
  tableItems: "项",
  tableCellDetails: "单元格详情",
  copyJson: "复制 JSON",
  locateTree: "在树形中定位",
  plugins: "插件",
  pluginsHint: "内置功能随查看器一起打包为模块；本地 .js 插件保存在此浏览器中，脚本可访问本页面与 JSON 文档。",
  addPlugin: "添加插件脚本…",
  pluginsEmpty: "还没有插件脚本。选择一个本地 .js 文件来扩展 JSON 查看器。",
  pluginTrustConfirm: "以插件方式运行「{name}」？本地插件脚本可以访问此页面和你的 JSON 文档。只添加你信任的脚本。",
  pluginEnabled: "启用插件",
  pluginActive: "已加载",
  pluginDisabled: "已停用",
  pluginRemove: "删除插件",
  pluginBundled: "内置",
  pluginsStorageError: "无法保存插件到浏览器存储",
  sortKeys: "键名排序",
  sortOff: "原始顺序",
  sortAsc: "升序 A→Z",
  sortDesc: "降序 Z→A",
  close: "关闭",
  resultDock: "结果查看区",
  resultCollapse: "收起结果",
  resultExpand: "展开结果",
  resultResize: "拖动调整结果区高度；双击恢复默认"
};
var localeService = null;
var manualLocale = null;
var localeListeners = /* @__PURE__ */ new Set();
function notifyLocale() {
  for (const listener of Array.from(localeListeners)) {
    try {
      listener();
    } catch (error) {
    }
  }
}
function setLocaleService(service) {
  const next = service || null;
  if (localeService === next) return;
  localeService = next;
  notifyLocale();
}
function setLocale(locale) {
  const next = typeof locale === "string" && locale && locale !== "auto" ? locale : null;
  if (manualLocale === next) return;
  manualLocale = next;
  notifyLocale();
}
function subscribeLocale(listener) {
  if (typeof listener !== "function") return () => {
  };
  localeListeners.add(listener);
  return () => {
    localeListeners.delete(listener);
  };
}
var EXTRA_LOCALE = /* @__PURE__ */ new Map();
var localeMessageKey = (lang, key2) => String(lang) + "\0" + String(key2);
function activeLocaleId() {
  try {
    const snapshot = localeService && typeof localeService.getLocale === "function" ? localeService.getLocale() : null;
    if (snapshot && typeof snapshot.active === "string" && snapshot.active) return snapshot.active;
  } catch (error) {
  }
  if (manualLocale) return manualLocale;
  try {
    if (typeof navigator !== "undefined" && typeof navigator.language === "string" && navigator.language) {
      return navigator.language;
    }
    if (typeof document !== "undefined" && document.documentElement && typeof document.documentElement.lang === "string" && document.documentElement.lang) {
      return document.documentElement.lang;
    }
  } catch (error) {
  }
  return "en";
}
function isChineseLocale() {
  return String(activeLocaleId()).toLowerCase().indexOf("zh") === 0;
}
function currentLocaleChain() {
  const active = String(activeLocaleId()).toLowerCase();
  const chain = [active];
  const base = active.split("-")[0];
  if (base && chain.indexOf(base) === -1) chain.push(base);
  if (chain.indexOf("en") === -1) chain.push("en");
  return chain;
}
function addLocaleMessages(dict) {
  if (!dict || typeof dict !== "object") return () => {
  };
  const added = [];
  for (const lang of Object.keys(dict)) {
    const entries = dict[lang];
    if (!entries || typeof entries !== "object") continue;
    for (const key2 of Object.keys(entries)) {
      const value = entries[key2];
      if (typeof value !== "string") continue;
      const id = localeMessageKey(lang, key2);
      const previous = EXTRA_LOCALE.get(id);
      EXTRA_LOCALE.set(id, {
        value,
        count: (previous ? previous.count : 0) + 1,
        previous: previous ? previous.value : void 0
      });
      added.push({ id, value });
    }
  }
  let active = true;
  return () => {
    if (!active) return;
    active = false;
    for (const item of added) {
      const current = EXTRA_LOCALE.get(item.id);
      if (!current) continue;
      if (current.count > 1) {
        current.count -= 1;
        if (current.value === item.value) current.value = current.previous;
      } else {
        EXTRA_LOCALE.delete(item.id);
      }
    }
  };
}
function lookupExtraLocale(key2) {
  const chain = currentLocaleChain();
  for (const lang of chain) {
    const hit = EXTRA_LOCALE.get(localeMessageKey(lang, key2));
    if (hit && typeof hit.value === "string") return hit.value;
  }
  return void 0;
}
function resolveText(rawT, key2) {
  if (typeof rawT === "function") {
    try {
      const value = rawT(key2);
      if (typeof value === "string" && value !== key2) return value;
    } catch (error) {
    }
  }
  const extra = lookupExtraLocale(key2);
  if (typeof extra === "string") return extra;
  if (isChineseLocale() && typeof ZH[key2] === "string") return ZH[key2];
  return EN[key2] || key2;
}

// src/models/tree-model.js
var import_json5 = __toESM(require_dist(), 1);

// node_modules/.pnpm/jsonc-parser@3.3.1/node_modules/jsonc-parser/lib/esm/impl/scanner.js
function createScanner(text2, ignoreTrivia = false) {
  const len = text2.length;
  let pos = 0, value = "", tokenOffset = 0, token = 16, lineNumber = 0, lineStartOffset = 0, tokenLineStartOffset = 0, prevTokenLineStartOffset = 0, scanError = 0;
  function scanHexDigits(count, exact) {
    let digits = 0;
    let value2 = 0;
    while (digits < count || !exact) {
      let ch = text2.charCodeAt(pos);
      if (ch >= 48 && ch <= 57) {
        value2 = value2 * 16 + ch - 48;
      } else if (ch >= 65 && ch <= 70) {
        value2 = value2 * 16 + ch - 65 + 10;
      } else if (ch >= 97 && ch <= 102) {
        value2 = value2 * 16 + ch - 97 + 10;
      } else {
        break;
      }
      pos++;
      digits++;
    }
    if (digits < count) {
      value2 = -1;
    }
    return value2;
  }
  function setPosition(newPosition) {
    pos = newPosition;
    value = "";
    tokenOffset = 0;
    token = 16;
    scanError = 0;
  }
  function scanNumber() {
    let start = pos;
    if (text2.charCodeAt(pos) === 48) {
      pos++;
    } else {
      pos++;
      while (pos < text2.length && isDigit(text2.charCodeAt(pos))) {
        pos++;
      }
    }
    if (pos < text2.length && text2.charCodeAt(pos) === 46) {
      pos++;
      if (pos < text2.length && isDigit(text2.charCodeAt(pos))) {
        pos++;
        while (pos < text2.length && isDigit(text2.charCodeAt(pos))) {
          pos++;
        }
      } else {
        scanError = 3;
        return text2.substring(start, pos);
      }
    }
    let end = pos;
    if (pos < text2.length && (text2.charCodeAt(pos) === 69 || text2.charCodeAt(pos) === 101)) {
      pos++;
      if (pos < text2.length && text2.charCodeAt(pos) === 43 || text2.charCodeAt(pos) === 45) {
        pos++;
      }
      if (pos < text2.length && isDigit(text2.charCodeAt(pos))) {
        pos++;
        while (pos < text2.length && isDigit(text2.charCodeAt(pos))) {
          pos++;
        }
        end = pos;
      } else {
        scanError = 3;
      }
    }
    return text2.substring(start, end);
  }
  function scanString() {
    let result = "", start = pos;
    while (true) {
      if (pos >= len) {
        result += text2.substring(start, pos);
        scanError = 2;
        break;
      }
      const ch = text2.charCodeAt(pos);
      if (ch === 34) {
        result += text2.substring(start, pos);
        pos++;
        break;
      }
      if (ch === 92) {
        result += text2.substring(start, pos);
        pos++;
        if (pos >= len) {
          scanError = 2;
          break;
        }
        const ch2 = text2.charCodeAt(pos++);
        switch (ch2) {
          case 34:
            result += '"';
            break;
          case 92:
            result += "\\";
            break;
          case 47:
            result += "/";
            break;
          case 98:
            result += "\b";
            break;
          case 102:
            result += "\f";
            break;
          case 110:
            result += "\n";
            break;
          case 114:
            result += "\r";
            break;
          case 116:
            result += "	";
            break;
          case 117:
            const ch3 = scanHexDigits(4, true);
            if (ch3 >= 0) {
              result += String.fromCharCode(ch3);
            } else {
              scanError = 4;
            }
            break;
          default:
            scanError = 5;
        }
        start = pos;
        continue;
      }
      if (ch >= 0 && ch <= 31) {
        if (isLineBreak(ch)) {
          result += text2.substring(start, pos);
          scanError = 2;
          break;
        } else {
          scanError = 6;
        }
      }
      pos++;
    }
    return result;
  }
  function scanNext() {
    value = "";
    scanError = 0;
    tokenOffset = pos;
    lineStartOffset = lineNumber;
    prevTokenLineStartOffset = tokenLineStartOffset;
    if (pos >= len) {
      tokenOffset = len;
      return token = 17;
    }
    let code = text2.charCodeAt(pos);
    if (isWhiteSpace(code)) {
      do {
        pos++;
        value += String.fromCharCode(code);
        code = text2.charCodeAt(pos);
      } while (isWhiteSpace(code));
      return token = 15;
    }
    if (isLineBreak(code)) {
      pos++;
      value += String.fromCharCode(code);
      if (code === 13 && text2.charCodeAt(pos) === 10) {
        pos++;
        value += "\n";
      }
      lineNumber++;
      tokenLineStartOffset = pos;
      return token = 14;
    }
    switch (code) {
      // tokens: []{}:,
      case 123:
        pos++;
        return token = 1;
      case 125:
        pos++;
        return token = 2;
      case 91:
        pos++;
        return token = 3;
      case 93:
        pos++;
        return token = 4;
      case 58:
        pos++;
        return token = 6;
      case 44:
        pos++;
        return token = 5;
      // strings
      case 34:
        pos++;
        value = scanString();
        return token = 10;
      // comments
      case 47:
        const start = pos - 1;
        if (text2.charCodeAt(pos + 1) === 47) {
          pos += 2;
          while (pos < len) {
            if (isLineBreak(text2.charCodeAt(pos))) {
              break;
            }
            pos++;
          }
          value = text2.substring(start, pos);
          return token = 12;
        }
        if (text2.charCodeAt(pos + 1) === 42) {
          pos += 2;
          const safeLength = len - 1;
          let commentClosed = false;
          while (pos < safeLength) {
            const ch = text2.charCodeAt(pos);
            if (ch === 42 && text2.charCodeAt(pos + 1) === 47) {
              pos += 2;
              commentClosed = true;
              break;
            }
            pos++;
            if (isLineBreak(ch)) {
              if (ch === 13 && text2.charCodeAt(pos) === 10) {
                pos++;
              }
              lineNumber++;
              tokenLineStartOffset = pos;
            }
          }
          if (!commentClosed) {
            pos++;
            scanError = 1;
          }
          value = text2.substring(start, pos);
          return token = 13;
        }
        value += String.fromCharCode(code);
        pos++;
        return token = 16;
      // numbers
      case 45:
        value += String.fromCharCode(code);
        pos++;
        if (pos === len || !isDigit(text2.charCodeAt(pos))) {
          return token = 16;
        }
      // found a minus, followed by a number so
      // we fall through to proceed with scanning
      // numbers
      case 48:
      case 49:
      case 50:
      case 51:
      case 52:
      case 53:
      case 54:
      case 55:
      case 56:
      case 57:
        value += scanNumber();
        return token = 11;
      // literals and unknown symbols
      default:
        while (pos < len && isUnknownContentCharacter(code)) {
          pos++;
          code = text2.charCodeAt(pos);
        }
        if (tokenOffset !== pos) {
          value = text2.substring(tokenOffset, pos);
          switch (value) {
            case "true":
              return token = 8;
            case "false":
              return token = 9;
            case "null":
              return token = 7;
          }
          return token = 16;
        }
        value += String.fromCharCode(code);
        pos++;
        return token = 16;
    }
  }
  function isUnknownContentCharacter(code) {
    if (isWhiteSpace(code) || isLineBreak(code)) {
      return false;
    }
    switch (code) {
      case 125:
      case 93:
      case 123:
      case 91:
      case 34:
      case 58:
      case 44:
      case 47:
        return false;
    }
    return true;
  }
  function scanNextNonTrivia() {
    let result;
    do {
      result = scanNext();
    } while (result >= 12 && result <= 15);
    return result;
  }
  return {
    setPosition,
    getPosition: () => pos,
    scan: ignoreTrivia ? scanNextNonTrivia : scanNext,
    getToken: () => token,
    getTokenValue: () => value,
    getTokenOffset: () => tokenOffset,
    getTokenLength: () => pos - tokenOffset,
    getTokenStartLine: () => lineStartOffset,
    getTokenStartCharacter: () => tokenOffset - prevTokenLineStartOffset,
    getTokenError: () => scanError
  };
}
function isWhiteSpace(ch) {
  return ch === 32 || ch === 9;
}
function isLineBreak(ch) {
  return ch === 10 || ch === 13;
}
function isDigit(ch) {
  return ch >= 48 && ch <= 57;
}
var CharacterCodes;
(function(CharacterCodes2) {
  CharacterCodes2[CharacterCodes2["lineFeed"] = 10] = "lineFeed";
  CharacterCodes2[CharacterCodes2["carriageReturn"] = 13] = "carriageReturn";
  CharacterCodes2[CharacterCodes2["space"] = 32] = "space";
  CharacterCodes2[CharacterCodes2["_0"] = 48] = "_0";
  CharacterCodes2[CharacterCodes2["_1"] = 49] = "_1";
  CharacterCodes2[CharacterCodes2["_2"] = 50] = "_2";
  CharacterCodes2[CharacterCodes2["_3"] = 51] = "_3";
  CharacterCodes2[CharacterCodes2["_4"] = 52] = "_4";
  CharacterCodes2[CharacterCodes2["_5"] = 53] = "_5";
  CharacterCodes2[CharacterCodes2["_6"] = 54] = "_6";
  CharacterCodes2[CharacterCodes2["_7"] = 55] = "_7";
  CharacterCodes2[CharacterCodes2["_8"] = 56] = "_8";
  CharacterCodes2[CharacterCodes2["_9"] = 57] = "_9";
  CharacterCodes2[CharacterCodes2["a"] = 97] = "a";
  CharacterCodes2[CharacterCodes2["b"] = 98] = "b";
  CharacterCodes2[CharacterCodes2["c"] = 99] = "c";
  CharacterCodes2[CharacterCodes2["d"] = 100] = "d";
  CharacterCodes2[CharacterCodes2["e"] = 101] = "e";
  CharacterCodes2[CharacterCodes2["f"] = 102] = "f";
  CharacterCodes2[CharacterCodes2["g"] = 103] = "g";
  CharacterCodes2[CharacterCodes2["h"] = 104] = "h";
  CharacterCodes2[CharacterCodes2["i"] = 105] = "i";
  CharacterCodes2[CharacterCodes2["j"] = 106] = "j";
  CharacterCodes2[CharacterCodes2["k"] = 107] = "k";
  CharacterCodes2[CharacterCodes2["l"] = 108] = "l";
  CharacterCodes2[CharacterCodes2["m"] = 109] = "m";
  CharacterCodes2[CharacterCodes2["n"] = 110] = "n";
  CharacterCodes2[CharacterCodes2["o"] = 111] = "o";
  CharacterCodes2[CharacterCodes2["p"] = 112] = "p";
  CharacterCodes2[CharacterCodes2["q"] = 113] = "q";
  CharacterCodes2[CharacterCodes2["r"] = 114] = "r";
  CharacterCodes2[CharacterCodes2["s"] = 115] = "s";
  CharacterCodes2[CharacterCodes2["t"] = 116] = "t";
  CharacterCodes2[CharacterCodes2["u"] = 117] = "u";
  CharacterCodes2[CharacterCodes2["v"] = 118] = "v";
  CharacterCodes2[CharacterCodes2["w"] = 119] = "w";
  CharacterCodes2[CharacterCodes2["x"] = 120] = "x";
  CharacterCodes2[CharacterCodes2["y"] = 121] = "y";
  CharacterCodes2[CharacterCodes2["z"] = 122] = "z";
  CharacterCodes2[CharacterCodes2["A"] = 65] = "A";
  CharacterCodes2[CharacterCodes2["B"] = 66] = "B";
  CharacterCodes2[CharacterCodes2["C"] = 67] = "C";
  CharacterCodes2[CharacterCodes2["D"] = 68] = "D";
  CharacterCodes2[CharacterCodes2["E"] = 69] = "E";
  CharacterCodes2[CharacterCodes2["F"] = 70] = "F";
  CharacterCodes2[CharacterCodes2["G"] = 71] = "G";
  CharacterCodes2[CharacterCodes2["H"] = 72] = "H";
  CharacterCodes2[CharacterCodes2["I"] = 73] = "I";
  CharacterCodes2[CharacterCodes2["J"] = 74] = "J";
  CharacterCodes2[CharacterCodes2["K"] = 75] = "K";
  CharacterCodes2[CharacterCodes2["L"] = 76] = "L";
  CharacterCodes2[CharacterCodes2["M"] = 77] = "M";
  CharacterCodes2[CharacterCodes2["N"] = 78] = "N";
  CharacterCodes2[CharacterCodes2["O"] = 79] = "O";
  CharacterCodes2[CharacterCodes2["P"] = 80] = "P";
  CharacterCodes2[CharacterCodes2["Q"] = 81] = "Q";
  CharacterCodes2[CharacterCodes2["R"] = 82] = "R";
  CharacterCodes2[CharacterCodes2["S"] = 83] = "S";
  CharacterCodes2[CharacterCodes2["T"] = 84] = "T";
  CharacterCodes2[CharacterCodes2["U"] = 85] = "U";
  CharacterCodes2[CharacterCodes2["V"] = 86] = "V";
  CharacterCodes2[CharacterCodes2["W"] = 87] = "W";
  CharacterCodes2[CharacterCodes2["X"] = 88] = "X";
  CharacterCodes2[CharacterCodes2["Y"] = 89] = "Y";
  CharacterCodes2[CharacterCodes2["Z"] = 90] = "Z";
  CharacterCodes2[CharacterCodes2["asterisk"] = 42] = "asterisk";
  CharacterCodes2[CharacterCodes2["backslash"] = 92] = "backslash";
  CharacterCodes2[CharacterCodes2["closeBrace"] = 125] = "closeBrace";
  CharacterCodes2[CharacterCodes2["closeBracket"] = 93] = "closeBracket";
  CharacterCodes2[CharacterCodes2["colon"] = 58] = "colon";
  CharacterCodes2[CharacterCodes2["comma"] = 44] = "comma";
  CharacterCodes2[CharacterCodes2["dot"] = 46] = "dot";
  CharacterCodes2[CharacterCodes2["doubleQuote"] = 34] = "doubleQuote";
  CharacterCodes2[CharacterCodes2["minus"] = 45] = "minus";
  CharacterCodes2[CharacterCodes2["openBrace"] = 123] = "openBrace";
  CharacterCodes2[CharacterCodes2["openBracket"] = 91] = "openBracket";
  CharacterCodes2[CharacterCodes2["plus"] = 43] = "plus";
  CharacterCodes2[CharacterCodes2["slash"] = 47] = "slash";
  CharacterCodes2[CharacterCodes2["formFeed"] = 12] = "formFeed";
  CharacterCodes2[CharacterCodes2["tab"] = 9] = "tab";
})(CharacterCodes || (CharacterCodes = {}));

// node_modules/.pnpm/jsonc-parser@3.3.1/node_modules/jsonc-parser/lib/esm/impl/string-intern.js
var cachedSpaces = new Array(20).fill(0).map((_, index) => {
  return " ".repeat(index);
});
var maxCachedValues = 200;
var cachedBreakLinesWithSpaces = {
  " ": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\n" + " ".repeat(index);
    }),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r" + " ".repeat(index);
    }),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r\n" + " ".repeat(index);
    })
  },
  "	": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\n" + "	".repeat(index);
    }),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r" + "	".repeat(index);
    }),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r\n" + "	".repeat(index);
    })
  }
};

// node_modules/.pnpm/jsonc-parser@3.3.1/node_modules/jsonc-parser/lib/esm/impl/parser.js
var ParseOptions;
(function(ParseOptions2) {
  ParseOptions2.DEFAULT = {
    allowTrailingComma: false
  };
})(ParseOptions || (ParseOptions = {}));
function parse(text2, errors = [], options = ParseOptions.DEFAULT) {
  let currentProperty = null;
  let currentParent = [];
  const previousParents = [];
  function onValue(value) {
    if (Array.isArray(currentParent)) {
      currentParent.push(value);
    } else if (currentProperty !== null) {
      currentParent[currentProperty] = value;
    }
  }
  const visitor = {
    onObjectBegin: () => {
      const object = {};
      onValue(object);
      previousParents.push(currentParent);
      currentParent = object;
      currentProperty = null;
    },
    onObjectProperty: (name) => {
      currentProperty = name;
    },
    onObjectEnd: () => {
      currentParent = previousParents.pop();
    },
    onArrayBegin: () => {
      const array = [];
      onValue(array);
      previousParents.push(currentParent);
      currentParent = array;
      currentProperty = null;
    },
    onArrayEnd: () => {
      currentParent = previousParents.pop();
    },
    onLiteralValue: onValue,
    onError: (error, offset, length) => {
      errors.push({ error, offset, length });
    }
  };
  visit(text2, visitor, options);
  return currentParent[0];
}
function parseTree(text2, errors = [], options = ParseOptions.DEFAULT) {
  let currentParent = { type: "array", offset: -1, length: -1, children: [], parent: void 0 };
  function ensurePropertyComplete(endOffset) {
    if (currentParent.type === "property") {
      currentParent.length = endOffset - currentParent.offset;
      currentParent = currentParent.parent;
    }
  }
  function onValue(valueNode) {
    currentParent.children.push(valueNode);
    return valueNode;
  }
  const visitor = {
    onObjectBegin: (offset) => {
      currentParent = onValue({ type: "object", offset, length: -1, parent: currentParent, children: [] });
    },
    onObjectProperty: (name, offset, length) => {
      currentParent = onValue({ type: "property", offset, length: -1, parent: currentParent, children: [] });
      currentParent.children.push({ type: "string", value: name, offset, length, parent: currentParent });
    },
    onObjectEnd: (offset, length) => {
      ensurePropertyComplete(offset + length);
      currentParent.length = offset + length - currentParent.offset;
      currentParent = currentParent.parent;
      ensurePropertyComplete(offset + length);
    },
    onArrayBegin: (offset, length) => {
      currentParent = onValue({ type: "array", offset, length: -1, parent: currentParent, children: [] });
    },
    onArrayEnd: (offset, length) => {
      currentParent.length = offset + length - currentParent.offset;
      currentParent = currentParent.parent;
      ensurePropertyComplete(offset + length);
    },
    onLiteralValue: (value, offset, length) => {
      onValue({ type: getNodeType(value), offset, length, parent: currentParent, value });
      ensurePropertyComplete(offset + length);
    },
    onSeparator: (sep, offset, length) => {
      if (currentParent.type === "property") {
        if (sep === ":") {
          currentParent.colonOffset = offset;
        } else if (sep === ",") {
          ensurePropertyComplete(offset);
        }
      }
    },
    onError: (error, offset, length) => {
      errors.push({ error, offset, length });
    }
  };
  visit(text2, visitor, options);
  const result = currentParent.children[0];
  if (result) {
    delete result.parent;
  }
  return result;
}
function visit(text2, visitor, options = ParseOptions.DEFAULT) {
  const _scanner = createScanner(text2, false);
  const _jsonPath = [];
  let suppressedCallbacks = 0;
  function toNoArgVisit(visitFunction) {
    return visitFunction ? () => suppressedCallbacks === 0 && visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => true;
  }
  function toOneArgVisit(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => true;
  }
  function toOneArgVisitWithPath(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice()) : () => true;
  }
  function toBeginVisit(visitFunction) {
    return visitFunction ? () => {
      if (suppressedCallbacks > 0) {
        suppressedCallbacks++;
      } else {
        let cbReturn = visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice());
        if (cbReturn === false) {
          suppressedCallbacks = 1;
        }
      }
    } : () => true;
  }
  function toEndVisit(visitFunction) {
    return visitFunction ? () => {
      if (suppressedCallbacks > 0) {
        suppressedCallbacks--;
      }
      if (suppressedCallbacks === 0) {
        visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter());
      }
    } : () => true;
  }
  const onObjectBegin = toBeginVisit(visitor.onObjectBegin), onObjectProperty = toOneArgVisitWithPath(visitor.onObjectProperty), onObjectEnd = toEndVisit(visitor.onObjectEnd), onArrayBegin = toBeginVisit(visitor.onArrayBegin), onArrayEnd = toEndVisit(visitor.onArrayEnd), onLiteralValue = toOneArgVisitWithPath(visitor.onLiteralValue), onSeparator = toOneArgVisit(visitor.onSeparator), onComment = toNoArgVisit(visitor.onComment), onError = toOneArgVisit(visitor.onError);
  const disallowComments = options && options.disallowComments;
  const allowTrailingComma = options && options.allowTrailingComma;
  function scanNext() {
    while (true) {
      const token = _scanner.scan();
      switch (_scanner.getTokenError()) {
        case 4:
          handleError(
            14
            /* ParseErrorCode.InvalidUnicode */
          );
          break;
        case 5:
          handleError(
            15
            /* ParseErrorCode.InvalidEscapeCharacter */
          );
          break;
        case 3:
          handleError(
            13
            /* ParseErrorCode.UnexpectedEndOfNumber */
          );
          break;
        case 1:
          if (!disallowComments) {
            handleError(
              11
              /* ParseErrorCode.UnexpectedEndOfComment */
            );
          }
          break;
        case 2:
          handleError(
            12
            /* ParseErrorCode.UnexpectedEndOfString */
          );
          break;
        case 6:
          handleError(
            16
            /* ParseErrorCode.InvalidCharacter */
          );
          break;
      }
      switch (token) {
        case 12:
        case 13:
          if (disallowComments) {
            handleError(
              10
              /* ParseErrorCode.InvalidCommentToken */
            );
          } else {
            onComment();
          }
          break;
        case 16:
          handleError(
            1
            /* ParseErrorCode.InvalidSymbol */
          );
          break;
        case 15:
        case 14:
          break;
        default:
          return token;
      }
    }
  }
  function handleError(error, skipUntilAfter = [], skipUntil = []) {
    onError(error);
    if (skipUntilAfter.length + skipUntil.length > 0) {
      let token = _scanner.getToken();
      while (token !== 17) {
        if (skipUntilAfter.indexOf(token) !== -1) {
          scanNext();
          break;
        } else if (skipUntil.indexOf(token) !== -1) {
          break;
        }
        token = scanNext();
      }
    }
  }
  function parseString(isValue) {
    const value = _scanner.getTokenValue();
    if (isValue) {
      onLiteralValue(value);
    } else {
      onObjectProperty(value);
      _jsonPath.push(value);
    }
    scanNext();
    return true;
  }
  function parseLiteral() {
    switch (_scanner.getToken()) {
      case 11:
        const tokenValue = _scanner.getTokenValue();
        let value = Number(tokenValue);
        if (isNaN(value)) {
          handleError(
            2
            /* ParseErrorCode.InvalidNumberFormat */
          );
          value = 0;
        }
        onLiteralValue(value);
        break;
      case 7:
        onLiteralValue(null);
        break;
      case 8:
        onLiteralValue(true);
        break;
      case 9:
        onLiteralValue(false);
        break;
      default:
        return false;
    }
    scanNext();
    return true;
  }
  function parseProperty() {
    if (_scanner.getToken() !== 10) {
      handleError(3, [], [
        2,
        5
        /* SyntaxKind.CommaToken */
      ]);
      return false;
    }
    parseString(false);
    if (_scanner.getToken() === 6) {
      onSeparator(":");
      scanNext();
      if (!parseValue()) {
        handleError(4, [], [
          2,
          5
          /* SyntaxKind.CommaToken */
        ]);
      }
    } else {
      handleError(5, [], [
        2,
        5
        /* SyntaxKind.CommaToken */
      ]);
    }
    _jsonPath.pop();
    return true;
  }
  function parseObject() {
    onObjectBegin();
    scanNext();
    let needsComma = false;
    while (_scanner.getToken() !== 2 && _scanner.getToken() !== 17) {
      if (_scanner.getToken() === 5) {
        if (!needsComma) {
          handleError(4, [], []);
        }
        onSeparator(",");
        scanNext();
        if (_scanner.getToken() === 2 && allowTrailingComma) {
          break;
        }
      } else if (needsComma) {
        handleError(6, [], []);
      }
      if (!parseProperty()) {
        handleError(4, [], [
          2,
          5
          /* SyntaxKind.CommaToken */
        ]);
      }
      needsComma = true;
    }
    onObjectEnd();
    if (_scanner.getToken() !== 2) {
      handleError(7, [
        2
        /* SyntaxKind.CloseBraceToken */
      ], []);
    } else {
      scanNext();
    }
    return true;
  }
  function parseArray() {
    onArrayBegin();
    scanNext();
    let isFirstElement = true;
    let needsComma = false;
    while (_scanner.getToken() !== 4 && _scanner.getToken() !== 17) {
      if (_scanner.getToken() === 5) {
        if (!needsComma) {
          handleError(4, [], []);
        }
        onSeparator(",");
        scanNext();
        if (_scanner.getToken() === 4 && allowTrailingComma) {
          break;
        }
      } else if (needsComma) {
        handleError(6, [], []);
      }
      if (isFirstElement) {
        _jsonPath.push(0);
        isFirstElement = false;
      } else {
        _jsonPath[_jsonPath.length - 1]++;
      }
      if (!parseValue()) {
        handleError(4, [], [
          4,
          5
          /* SyntaxKind.CommaToken */
        ]);
      }
      needsComma = true;
    }
    onArrayEnd();
    if (!isFirstElement) {
      _jsonPath.pop();
    }
    if (_scanner.getToken() !== 4) {
      handleError(8, [
        4
        /* SyntaxKind.CloseBracketToken */
      ], []);
    } else {
      scanNext();
    }
    return true;
  }
  function parseValue() {
    switch (_scanner.getToken()) {
      case 3:
        return parseArray();
      case 1:
        return parseObject();
      case 10:
        return parseString(true);
      default:
        return parseLiteral();
    }
  }
  scanNext();
  if (_scanner.getToken() === 17) {
    if (options.allowEmptyContent) {
      return true;
    }
    handleError(4, [], []);
    return false;
  }
  if (!parseValue()) {
    handleError(4, [], []);
    return false;
  }
  if (_scanner.getToken() !== 17) {
    handleError(9, [], []);
  }
  return true;
}
function getNodeType(value) {
  switch (typeof value) {
    case "boolean":
      return "boolean";
    case "number":
      return "number";
    case "string":
      return "string";
    case "object": {
      if (!value) {
        return "null";
      } else if (Array.isArray(value)) {
        return "array";
      }
      return "object";
    }
    default:
      return "null";
  }
}

// node_modules/.pnpm/jsonc-parser@3.3.1/node_modules/jsonc-parser/lib/esm/main.js
var ScanError;
(function(ScanError2) {
  ScanError2[ScanError2["None"] = 0] = "None";
  ScanError2[ScanError2["UnexpectedEndOfComment"] = 1] = "UnexpectedEndOfComment";
  ScanError2[ScanError2["UnexpectedEndOfString"] = 2] = "UnexpectedEndOfString";
  ScanError2[ScanError2["UnexpectedEndOfNumber"] = 3] = "UnexpectedEndOfNumber";
  ScanError2[ScanError2["InvalidUnicode"] = 4] = "InvalidUnicode";
  ScanError2[ScanError2["InvalidEscapeCharacter"] = 5] = "InvalidEscapeCharacter";
  ScanError2[ScanError2["InvalidCharacter"] = 6] = "InvalidCharacter";
})(ScanError || (ScanError = {}));
var SyntaxKind;
(function(SyntaxKind2) {
  SyntaxKind2[SyntaxKind2["OpenBraceToken"] = 1] = "OpenBraceToken";
  SyntaxKind2[SyntaxKind2["CloseBraceToken"] = 2] = "CloseBraceToken";
  SyntaxKind2[SyntaxKind2["OpenBracketToken"] = 3] = "OpenBracketToken";
  SyntaxKind2[SyntaxKind2["CloseBracketToken"] = 4] = "CloseBracketToken";
  SyntaxKind2[SyntaxKind2["CommaToken"] = 5] = "CommaToken";
  SyntaxKind2[SyntaxKind2["ColonToken"] = 6] = "ColonToken";
  SyntaxKind2[SyntaxKind2["NullKeyword"] = 7] = "NullKeyword";
  SyntaxKind2[SyntaxKind2["TrueKeyword"] = 8] = "TrueKeyword";
  SyntaxKind2[SyntaxKind2["FalseKeyword"] = 9] = "FalseKeyword";
  SyntaxKind2[SyntaxKind2["StringLiteral"] = 10] = "StringLiteral";
  SyntaxKind2[SyntaxKind2["NumericLiteral"] = 11] = "NumericLiteral";
  SyntaxKind2[SyntaxKind2["LineCommentTrivia"] = 12] = "LineCommentTrivia";
  SyntaxKind2[SyntaxKind2["BlockCommentTrivia"] = 13] = "BlockCommentTrivia";
  SyntaxKind2[SyntaxKind2["LineBreakTrivia"] = 14] = "LineBreakTrivia";
  SyntaxKind2[SyntaxKind2["Trivia"] = 15] = "Trivia";
  SyntaxKind2[SyntaxKind2["Unknown"] = 16] = "Unknown";
  SyntaxKind2[SyntaxKind2["EOF"] = 17] = "EOF";
})(SyntaxKind || (SyntaxKind = {}));
var parse2 = parse;
var parseTree2 = parseTree;
var ParseErrorCode;
(function(ParseErrorCode2) {
  ParseErrorCode2[ParseErrorCode2["InvalidSymbol"] = 1] = "InvalidSymbol";
  ParseErrorCode2[ParseErrorCode2["InvalidNumberFormat"] = 2] = "InvalidNumberFormat";
  ParseErrorCode2[ParseErrorCode2["PropertyNameExpected"] = 3] = "PropertyNameExpected";
  ParseErrorCode2[ParseErrorCode2["ValueExpected"] = 4] = "ValueExpected";
  ParseErrorCode2[ParseErrorCode2["ColonExpected"] = 5] = "ColonExpected";
  ParseErrorCode2[ParseErrorCode2["CommaExpected"] = 6] = "CommaExpected";
  ParseErrorCode2[ParseErrorCode2["CloseBraceExpected"] = 7] = "CloseBraceExpected";
  ParseErrorCode2[ParseErrorCode2["CloseBracketExpected"] = 8] = "CloseBracketExpected";
  ParseErrorCode2[ParseErrorCode2["EndOfFileExpected"] = 9] = "EndOfFileExpected";
  ParseErrorCode2[ParseErrorCode2["InvalidCommentToken"] = 10] = "InvalidCommentToken";
  ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfComment"] = 11] = "UnexpectedEndOfComment";
  ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfString"] = 12] = "UnexpectedEndOfString";
  ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfNumber"] = 13] = "UnexpectedEndOfNumber";
  ParseErrorCode2[ParseErrorCode2["InvalidUnicode"] = 14] = "InvalidUnicode";
  ParseErrorCode2[ParseErrorCode2["InvalidEscapeCharacter"] = 15] = "InvalidEscapeCharacter";
  ParseErrorCode2[ParseErrorCode2["InvalidCharacter"] = 16] = "InvalidCharacter";
})(ParseErrorCode || (ParseErrorCode = {}));
function printParseErrorCode(code) {
  switch (code) {
    case 1:
      return "InvalidSymbol";
    case 2:
      return "InvalidNumberFormat";
    case 3:
      return "PropertyNameExpected";
    case 4:
      return "ValueExpected";
    case 5:
      return "ColonExpected";
    case 6:
      return "CommaExpected";
    case 7:
      return "CloseBraceExpected";
    case 8:
      return "CloseBracketExpected";
    case 9:
      return "EndOfFileExpected";
    case 10:
      return "InvalidCommentToken";
    case 11:
      return "UnexpectedEndOfComment";
    case 12:
      return "UnexpectedEndOfString";
    case 13:
      return "UnexpectedEndOfNumber";
    case 14:
      return "InvalidUnicode";
    case 15:
      return "InvalidEscapeCharacter";
    case 16:
      return "InvalidCharacter";
  }
  return "<unknown ParseErrorCode>";
}

// src/models/tree-model.js
function decodeContent(content) {
  if (!content) return null;
  if (content.kind === "text") return content.text;
  if (content.kind === "bytes") {
    try {
      return new TextDecoder("utf-8").decode(content.data);
    } catch (error) {
      return null;
    }
  }
  return null;
}
function locate(text2, position) {
  let line = 1;
  let column = 1;
  const stop = Math.min(position, text2.length);
  for (let i = 0; i < stop; i++) {
    if (text2[i] === "\n") {
      line++;
      column = 1;
    } else column++;
  }
  return { line, column };
}
var JSONC_READ_OPTIONS = { allowTrailingComma: true, disallowComments: false, allowEmptyContent: false };
var JSONC_STRICT_OPTIONS = { allowTrailingComma: false, disallowComments: true, allowEmptyContent: false };
var SAFE_KEY = /^[A-Za-z_$][\w$]*$/;
var JSONC_ERROR_MESSAGES = {
  InvalidSymbol: "Unexpected symbol",
  InvalidNumberFormat: "Invalid number format",
  PropertyNameExpected: "Property name expected",
  ValueExpected: "Value expected",
  ColonExpected: "Colon expected",
  CommaExpected: "Comma expected",
  CloseBraceExpected: "Closing brace expected",
  CloseBracketExpected: "Closing bracket expected",
  EndOfFileExpected: "Unexpected content after JSON value",
  InvalidCommentToken: "Invalid comment",
  UnexpectedEndOfComment: "Unterminated comment",
  UnexpectedEndOfString: "Unterminated string",
  UnexpectedEndOfNumber: "Unexpected end of number",
  InvalidUnicode: "Invalid unicode escape",
  InvalidEscapeCharacter: "Invalid escape character",
  InvalidCharacter: "Invalid character"
};
function friendlyJsoncError(error) {
  const name = printParseErrorCode(error && error.error);
  return JSONC_ERROR_MESSAGES[name] || name || "Invalid JSON";
}
function positionOfLineColumn(text2, line, column) {
  if (!(line >= 1) || !(column >= 1)) return -1;
  let currentLine = 1;
  let i = 0;
  while (currentLine < line && i < text2.length) {
    if (text2[i] === "\n") currentLine++;
    i++;
  }
  if (currentLine !== line) return -1;
  return Math.min(text2.length, i + column - 1);
}
var SOURCE_WHITESPACE = /\s/;
var IDENTIFIER_ESCAPE = /\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})/g;
function sourcePathForKey(path, key2) {
  const keyText = String(key2);
  return SAFE_KEY.test(keyText) ? path ? path + "." + keyText : keyText : path + "[" + JSON.stringify(keyText) + "]";
}
function buildSourceMapFromTree(root) {
  const map = /* @__PURE__ */ new Map();
  if (!root) return map;
  const visit2 = (node, path, at) => {
    if (!node) return;
    map.set(path === "" ? "$" : path, at == null ? node.offset : at);
    if (node.type === "object" && Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i++) {
        const prop = node.children[i];
        const pair = prop && prop.children;
        if (!pair || pair.length < 2) continue;
        const keyNode = pair[0];
        const key2 = keyNode && typeof keyNode.value === "string" ? keyNode.value : "";
        visit2(pair[1], sourcePathForKey(path, key2), prop.offset);
      }
    } else if (node.type === "array" && Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i++) {
        visit2(node.children[i], path + "[" + i + "]");
      }
    }
  };
  visit2(root, "");
  return map;
}
function skipSourceSpace(text2, start) {
  let i = start;
  while (i < text2.length) {
    const ch = text2[i];
    if (SOURCE_WHITESPACE.test(ch)) {
      i++;
      continue;
    }
    if (ch === "/" && text2[i + 1] === "/") {
      i += 2;
      while (i < text2.length && text2[i] !== "\n" && text2[i] !== "\r") i++;
      continue;
    }
    if (ch === "/" && text2[i + 1] === "*") {
      const close = text2.indexOf("*/", i + 2);
      i = close < 0 ? text2.length : close + 2;
      continue;
    }
    break;
  }
  return i;
}
function readSourceString(text2, start) {
  const quote = text2[start];
  let i = start + 1;
  let value = "";
  while (i < text2.length) {
    const ch = text2[i];
    if (ch === quote) return { value, end: i + 1 };
    if (ch !== "\\") {
      value += ch;
      i++;
      continue;
    }
    const next = text2[i + 1];
    if (next === void 0) {
      i++;
      break;
    }
    if (next === "\r" || next === "\n" || next === "\u2028" || next === "\u2029") {
      i += next === "\r" && text2[i + 2] === "\n" ? 3 : 2;
      continue;
    }
    if (next === "b") {
      value += "\b";
      i += 2;
      continue;
    }
    if (next === "f") {
      value += "\f";
      i += 2;
      continue;
    }
    if (next === "n") {
      value += "\n";
      i += 2;
      continue;
    }
    if (next === "r") {
      value += "\r";
      i += 2;
      continue;
    }
    if (next === "t") {
      value += "	";
      i += 2;
      continue;
    }
    if (next === "v") {
      value += "\v";
      i += 2;
      continue;
    }
    if (next === "0") {
      value += text2[i + 2] >= "0" && text2[i + 2] <= "9" ? "0" : "\0";
      i += 2;
      continue;
    }
    if (next === "x") {
      const hex = text2.slice(i + 2, i + 4);
      if (/^[0-9a-fA-F]{2}$/.test(hex)) {
        value += String.fromCharCode(parseInt(hex, 16));
        i += 4;
      } else {
        value += "x";
        i += 2;
      }
      continue;
    }
    if (next === "u") {
      if (text2[i + 2] === "{") {
        const close = text2.indexOf("}", i + 3);
        const hex2 = close >= 0 ? text2.slice(i + 3, close) : "";
        const code = /^[0-9a-fA-F]+$/.test(hex2) ? parseInt(hex2, 16) : NaN;
        if (Number.isFinite(code) && code >= 0 && code <= 1114111) {
          value += String.fromCodePoint(code);
          i = close + 1;
        } else {
          value += "u";
          i += 2;
        }
        continue;
      }
      const hex = text2.slice(i + 2, i + 6);
      if (/^[0-9a-fA-F]{4}$/.test(hex)) {
        value += String.fromCharCode(parseInt(hex, 16));
        i += 6;
      } else {
        value += "u";
        i += 2;
      }
      continue;
    }
    value += next;
    i += 2;
  }
  return { value, end: i };
}
function readSourceKey(text2, start) {
  if (text2[start] === '"' || text2[start] === "'") return readSourceString(text2, start);
  let i = start;
  while (i < text2.length) {
    const ch = text2[i];
    if (ch === ":" || SOURCE_WHITESPACE.test(ch)) break;
    if (ch === "/" && (text2[i + 1] === "/" || text2[i + 1] === "*")) break;
    if (ch === "\\" && text2[i + 1] === "u") {
      if (text2[i + 2] === "{") {
        const close = text2.indexOf("}", i + 3);
        i = close < 0 ? text2.length : close + 1;
      } else {
        i += 6;
      }
      continue;
    }
    i++;
  }
  const raw = text2.slice(start, i);
  const value = raw.indexOf("\\") < 0 ? raw : raw.replace(IDENTIFIER_ESCAPE, (match, braced, four) => {
    const code = parseInt(braced || four, 16);
    if (!Number.isFinite(code) || code < 0 || code > 1114111) return match;
    return String.fromCodePoint(code);
  });
  return { value, end: i };
}
function skipSourceToken(text2, start) {
  let i = start;
  while (i < text2.length) {
    const ch = text2[i];
    if (SOURCE_WHITESPACE.test(ch) || ch === "," || ch === "]" || ch === "}") break;
    if (ch === "/" && (text2[i + 1] === "/" || text2[i + 1] === "*")) break;
    i++;
  }
  return i > start ? i : Math.min(text2.length, start + 1);
}
function scanSourceValue(text2, start, map, path, anchor, base) {
  const at = skipSourceSpace(text2, start);
  const ch = text2[at];
  if (anchor == null) map.set(path === "" ? "$" : path, base + at);
  if (ch === "{") {
    let i = at + 1;
    while (i < text2.length) {
      i = skipSourceSpace(text2, i);
      if (i >= text2.length) return i;
      if (text2[i] === "}") return i + 1;
      const keyStart = i;
      const key2 = readSourceKey(text2, i);
      if (key2.end === keyStart) {
        i++;
        continue;
      }
      i = skipSourceSpace(text2, key2.end);
      if (text2[i] === ":") i++;
      i = skipSourceSpace(text2, i);
      const childPath = sourcePathForKey(path, key2.value);
      map.set(childPath, base + keyStart);
      i = scanSourceValue(text2, i, map, childPath, keyStart, base);
      i = skipSourceSpace(text2, i);
      if (text2[i] === ",") {
        i++;
        continue;
      }
      if (text2[i] === "}") return i + 1;
      if (i >= text2.length) return i;
      i++;
    }
    return i;
  }
  if (ch === "[") {
    let i = at + 1;
    let index = 0;
    while (i < text2.length) {
      i = skipSourceSpace(text2, i);
      if (i >= text2.length) return i;
      if (text2[i] === "]") return i + 1;
      const childPath = path + "[" + index + "]";
      map.set(childPath, base + i);
      i = scanSourceValue(text2, i, map, childPath, i, base);
      index++;
      i = skipSourceSpace(text2, i);
      if (text2[i] === ",") {
        i++;
        continue;
      }
      if (text2[i] === "]") return i + 1;
      if (i >= text2.length) return i;
      i++;
    }
    return i;
  }
  if (ch === '"' || ch === "'") return readSourceString(text2, at).end;
  if (at >= text2.length) return at;
  return skipSourceToken(text2, at);
}
function scanSourceMap(text2) {
  const map = /* @__PURE__ */ new Map();
  const at = skipSourceSpace(text2, 0);
  map.set("$", at);
  scanSourceValue(text2, at, map, "", null, 0);
  return map;
}
function scanJsonlSourceMap(text2) {
  const map = /* @__PURE__ */ new Map();
  map.set("$", 0);
  let index = 0;
  let record = 0;
  while (index <= text2.length) {
    let end = text2.indexOf("\n", index);
    if (end < 0) end = text2.length;
    let contentEnd2 = end;
    if (contentEnd2 > index && text2[contentEnd2 - 1] === "\r") contentEnd2--;
    const lineText = text2.slice(index, contentEnd2);
    if (lineText.trim()) {
      const recordPath = "[" + record + "]";
      const at = skipSourceSpace(lineText, 0);
      map.set(recordPath, index + at);
      scanSourceValue(lineText, at, map, recordPath, at, index);
      record++;
    }
    if (end >= text2.length) break;
    index = end + 1;
  }
  return map;
}
function fastSkipSpaces(text2, start, end) {
  let i = start;
  while (i < end) {
    const ch = text2.charCodeAt(i);
    if (ch === 32 || ch === 9 || ch === 10 || ch === 13 || ch === 65279) {
      i++;
      continue;
    }
    if (ch === 47) {
      const next = i + 1 < end ? text2.charCodeAt(i + 1) : 0;
      if (next === 47) {
        i += 2;
        while (i < end && text2.charCodeAt(i) !== 10 && text2.charCodeAt(i) !== 13) i++;
        continue;
      }
      if (next === 42) {
        const close = text2.indexOf("*/", i + 2);
        if (close < 0 || close + 2 > end) return -1;
        i = close + 2;
        continue;
      }
      return -1;
    }
    break;
  }
  return i;
}
function fastStringEnd(text2, from, end) {
  let i = from + 1;
  while (i < end) {
    const ch = text2.charCodeAt(i);
    if (ch === 34) return i + 1;
    if (ch === 92) {
      i += 2;
      continue;
    }
    if (ch === 10 || ch === 13) return -1;
    i++;
  }
  return -1;
}
function fastDecodeKey(text2, start, end) {
  const innerStart = start + 1;
  const innerEnd = end - 1;
  for (let i = innerStart; i < innerEnd; i++) {
    if (text2.charCodeAt(i) === 92) {
      try {
        const value = JSON.parse(text2.slice(start, end));
        return typeof value === "string" ? value : null;
      } catch (error) {
        return null;
      }
    }
  }
  return text2.slice(innerStart, innerEnd);
}
function fastPrimitiveEnd(text2, i, end) {
  const ch = text2.charCodeAt(i);
  if (ch === 45 || ch >= 48 && ch <= 57) {
    let j = i + 1;
    while (j < end) {
      const code = text2.charCodeAt(j);
      if (code >= 48 && code <= 57 || code === 101 || code === 69 || code === 43 || code === 45 || code === 46) {
        j++;
        continue;
      }
      break;
    }
    return j;
  }
  if (text2.startsWith("true", i) && i + 4 <= end) return i + 4;
  if (text2.startsWith("false", i) && i + 5 <= end) return i + 5;
  if (text2.startsWith("null", i) && i + 4 <= end) return i + 4;
  return -1;
}
function fastSkipValue(text2, start, end) {
  let i = start;
  const first = text2.charCodeAt(i);
  if (first === 34) return fastStringEnd(text2, i, end);
  if (first !== 123 && first !== 91) return fastPrimitiveEnd(text2, i, end);
  let depth = 0;
  while (i < end) {
    const ch = text2.charCodeAt(i);
    if (ch === 34) {
      i = fastStringEnd(text2, i, end);
      if (i < 0) return -1;
      continue;
    }
    if (ch === 47) {
      const next = i + 1 < end ? text2.charCodeAt(i + 1) : 0;
      if (next === 47) {
        i += 2;
        while (i < end && text2.charCodeAt(i) !== 10 && text2.charCodeAt(i) !== 13) i++;
        continue;
      }
      if (next === 42) {
        const close = text2.indexOf("*/", i + 2);
        if (close < 0 || close + 2 > end) return -1;
        i = close + 2;
        continue;
      }
      return -1;
    }
    if (ch === 123 || ch === 91) {
      depth++;
      i++;
      continue;
    }
    if (ch === 125 || ch === 93) {
      depth--;
      i++;
      if (depth === 0) return i;
      continue;
    }
    i++;
  }
  return -1;
}
function targetWithinPath(path, target) {
  if (path === "" || path === target) return true;
  if (!target.startsWith(path)) return false;
  const next = target.charAt(path.length);
  return next === "." || next === "[";
}
function scanFastJsonMap(text2, start, end, rootKey, rootPrefix, targetPath) {
  const onlyTarget = typeof targetPath === "string";
  const map = onlyTarget ? null : /* @__PURE__ */ new Map();
  const emit = (path, offset) => {
    if (!onlyTarget) {
      map.set(path, offset);
      return false;
    }
    return path === targetPath;
  };
  const stack = [{ type: "root", path: rootPrefix, state: "value" }];
  let i = start;
  while (stack.length > 0) {
    const frame = stack[stack.length - 1];
    if (frame.type === "root" && frame.state === "done") {
      i = fastSkipSpaces(text2, i, end);
      if (i < 0 || i !== end) return null;
      return onlyTarget ? -1 : map;
    }
    i = fastSkipSpaces(text2, i, end);
    if (i < 0 || i >= end) return null;
    const ch = text2.charCodeAt(i);
    if (frame.type === "object") {
      if (frame.state === "key") {
        if (ch === 125) {
          stack.pop();
          i++;
          continue;
        }
        if (ch !== 34) return null;
        const keyStart = i;
        const keyEnd = fastStringEnd(text2, i, end);
        if (keyEnd < 0) return null;
        const key2 = fastDecodeKey(text2, i, keyEnd);
        if (key2 === null) return null;
        const childPath = sourcePathForKey(frame.path, key2);
        if (emit(childPath, keyStart)) return keyStart;
        frame.pendingPath = childPath;
        frame.state = "colon";
        i = keyEnd;
        continue;
      }
      if (frame.state === "colon") {
        if (ch !== 58) return null;
        frame.state = "value";
        i++;
        continue;
      }
      if (frame.state === "comma") {
        if (ch === 44) {
          frame.state = "key";
          i++;
          continue;
        }
        if (ch === 125) {
          stack.pop();
          i++;
          continue;
        }
        return null;
      }
    } else if (frame.type === "array") {
      if (frame.state === "comma") {
        if (ch === 44) {
          frame.state = "value";
          i++;
          continue;
        }
        if (ch === 93) {
          stack.pop();
          i++;
          continue;
        }
        return null;
      }
      if (ch === 93) {
        stack.pop();
        i++;
        continue;
      }
    }
    let valuePath;
    if (frame.type === "root") {
      valuePath = frame.path;
      if (emit(rootKey, i)) return i;
      frame.state = "done";
    } else if (frame.type === "object") {
      valuePath = frame.pendingPath;
      frame.pendingPath = null;
      frame.state = "comma";
    } else {
      valuePath = frame.path + "[" + frame.index + "]";
      frame.index++;
      if (emit(valuePath, i)) return i;
      frame.state = "comma";
    }
    if (onlyTarget && !targetWithinPath(valuePath, targetPath)) {
      const skipped = fastSkipValue(text2, i, end);
      if (skipped < 0) return null;
      i = skipped;
      continue;
    }
    if (ch === 123) {
      stack.push({ type: "object", path: valuePath, state: "key", pendingPath: null });
      i++;
      continue;
    }
    if (ch === 91) {
      stack.push({ type: "array", path: valuePath, state: "value", index: 0 });
      i++;
      continue;
    }
    if (ch === 34) {
      const strEnd = fastStringEnd(text2, i, end);
      if (strEnd < 0) return null;
      i = strEnd;
      continue;
    }
    const tokenEnd = fastPrimitiveEnd(text2, i, end);
    if (tokenEnd < 0) return null;
    i = tokenEnd;
  }
  return null;
}
function buildFastSourceMap(text2) {
  try {
    return scanFastJsonMap(text2, 0, text2.length, "$", "", void 0);
  } catch (error) {
    return null;
  }
}
function buildFastJsonlSourceMap(text2) {
  try {
    const map = /* @__PURE__ */ new Map();
    map.set("$", 0);
    const length = text2.length;
    let index = 0;
    let record = 0;
    while (index <= length) {
      let end = text2.indexOf("\n", index);
      if (end < 0) end = length;
      let contentEnd2 = end;
      if (contentEnd2 > index && text2.charCodeAt(contentEnd2 - 1) === 13) contentEnd2--;
      let j = index;
      while (j < contentEnd2) {
        const code = text2.charCodeAt(j);
        if (code === 32 || code === 9 || code === 13 || code === 11 || code === 12) j++;
        else break;
      }
      if (j < contentEnd2) {
        const recordPath = "[" + record + "]";
        const lineMap = scanFastJsonMap(text2, index, contentEnd2, recordPath, recordPath, void 0);
        if (!lineMap) return null;
        for (const [key2, value] of lineMap) map.set(key2, value);
        record++;
      }
      if (end >= length) break;
      index = end + 1;
    }
    return map;
  } catch (error) {
    return null;
  }
}
function findSourceOffset(text2, targetPath, options) {
  const source = typeof text2 === "string" ? text2 : "";
  const target = typeof targetPath === "string" ? targetPath : "";
  if (!target) return -1;
  try {
    if (!(options && options.jsonl)) return scanFastJsonMap(source, 0, source.length, "$", "", target);
    if (target === "$") return 0;
    const length = source.length;
    let index = 0;
    let record = 0;
    while (index <= length) {
      let end = source.indexOf("\n", index);
      if (end < 0) end = length;
      let contentEnd2 = end;
      if (contentEnd2 > index && source.charCodeAt(contentEnd2 - 1) === 13) contentEnd2--;
      let j = index;
      while (j < contentEnd2) {
        const code = source.charCodeAt(j);
        if (code === 32 || code === 9 || code === 13 || code === 11 || code === 12) j++;
        else break;
      }
      if (j < contentEnd2) {
        const recordPath = "[" + record + "]";
        if (targetWithinPath(recordPath, target)) {
          return scanFastJsonMap(source, index, contentEnd2, recordPath, recordPath, target);
        }
        record++;
      }
      if (end >= length) break;
      index = end + 1;
    }
    return -1;
  } catch (error) {
    return null;
  }
}
function buildSourceMap(text2, options) {
  const source = typeof text2 === "string" ? text2 : "";
  if (options && options.jsonl) return buildFastJsonlSourceMap(source) || scanJsonlSourceMap(source);
  const fast = buildFastSourceMap(source);
  if (fast) return fast;
  try {
    const errors = [];
    const root = parseTree2(source, errors, JSONC_READ_OPTIONS);
    if (root && errors.length === 0) return buildSourceMapFromTree(root);
  } catch (error) {
  }
  return scanSourceMap(source);
}
function parseDocument(text2, tolerant) {
  const attempt = (source) => {
    try {
      return { ok: true, value: JSON.parse(source) };
    } catch (error) {
      return { ok: false, error };
    }
  };
  const result = attempt(text2);
  if (result.ok) return result;
  if (tolerant) {
    const errors = [];
    const value = parse2(text2, errors, JSONC_READ_OPTIONS);
    if (errors.length === 0) return { ok: true, value };
    let json5Error;
    let json5Position = -1;
    try {
      return { ok: true, value: import_json5.default.parse(text2) };
    } catch (error) {
      json5Error = error;
      if (error && typeof error.lineNumber === "number" && typeof error.columnNumber === "number") {
        json5Position = positionOfLineColumn(text2, error.lineNumber, error.columnNumber);
      }
    }
    const jsoncError = errors[0] || null;
    const jsoncPosition = jsoncError && typeof jsoncError.offset === "number" ? jsoncError.offset : -1;
    if (json5Error && json5Position > jsoncPosition) {
      const raw2 = String(json5Error && json5Error.message || json5Error);
      const message2 = raw2.replace(/^JSON5:\s*/, "").replace(/\s+at \d+:\d+\s*$/, "").replace(/\s+/g, " ").trim();
      const at3 = json5Error && typeof json5Error.lineNumber === "number" && typeof json5Error.columnNumber === "number" ? { line: json5Error.lineNumber, column: json5Error.columnNumber } : json5Position >= 0 ? locate(text2, json5Position) : null;
      return { ok: false, message: message2, at: at3, position: json5Position };
    }
    const at2 = jsoncPosition >= 0 ? locate(text2, jsoncPosition) : null;
    return { ok: false, message: friendlyJsoncError(jsoncError), at: at2, position: jsoncPosition };
  }
  const raw = String(result.error && result.error.message || result.error);
  let position = -1;
  const named = /position (\d+)/.exec(raw);
  if (named) position = Number(named[1]);
  if (position < 0) {
    const errors = [];
    parse2(text2, errors, JSONC_STRICT_OPTIONS);
    if (errors.length > 0 && typeof errors[0].offset === "number") position = errors[0].offset;
  }
  const at = position >= 0 ? locate(text2, position) : null;
  const message = raw.replace(/,\s*"[\s\S]*is not valid JSON"?\s*$/i, "").replace(/\s*in JSON at position \d+.*$/i, "").replace(/^JSON\.parse:\s*/, "").replace(/\s+/g, " ").trim();
  return { ok: false, message, at, position };
}
function isValidJsonc(text2) {
  const errors = [];
  parse2(text2, errors, JSONC_READ_OPTIONS);
  return errors.length === 0;
}
function parseJsonl(text2, tolerant) {
  const source = typeof text2 === "string" ? text2 : "";
  const lines = source.split(/\r?\n/);
  const values = [];
  let lineStart = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const start = lineStart;
    lineStart += line.length + (source[lineStart + line.length] === "\r" ? 2 : 1);
    if (!line.trim()) continue;
    const parsed = parseDocument(line, !!tolerant);
    if (!parsed.ok) {
      const column = parsed.at && parsed.at.column ? parsed.at.column : 1;
      const localPosition = typeof parsed.position === "number" && parsed.position >= 0 ? parsed.position : Math.max(0, column - 1);
      return {
        ok: false,
        message: "Line " + (i + 1) + ": " + (parsed.message || "Invalid JSON"),
        at: { line: i + 1, column },
        position: start + localPosition
      };
    }
    values.push(parsed.value);
  }
  return { ok: true, value: values };
}
function isContainer(node) {
  return node.kind === "object" || node.kind === "array";
}
function shortPrimitive(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "[… " + value.length + "]";
  if (typeof value === "object") return "{… " + Object.keys(value).length + "}";
  if (typeof value === "string") {
    return JSON.stringify(value.length > 16 ? value.slice(0, 16) + "…" : value);
  }
  return String(value);
}
function containerPreview(value, kind) {
  const parts = [];
  if (kind === "array") {
    for (let i = 0; i < value.length && parts.length < 4; i++) parts.push(shortPrimitive(value[i]));
    if (value.length > 4) parts.push("…");
  } else {
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length && parts.length < 3; i++) {
      parts.push(keys[i] + ": " + shortPrimitive(value[keys[i]]));
    }
    if (keys.length > 3) parts.push("…");
  }
  return parts.join(", ");
}
function buildTree(rootValue) {
  const nodes = [];
  const visit2 = (key2, value, depth, parentId, inArray) => {
    const id = nodes.length;
    const kind = value === null ? "null" : Array.isArray(value) ? "array" : typeof value;
    const node = {
      id,
      key: key2,
      depth,
      parentId,
      inArray,
      kind,
      value,
      childIds: null,
      childCount: 0,
      preview: ""
    };
    nodes.push(node);
    if (kind === "array" || kind === "object") {
      const childIds = [];
      if (kind === "array") {
        for (let i = 0; i < value.length; i++) childIds.push(visit2(i, value[i], depth + 1, id, true));
      } else {
        const keys = Object.keys(value);
        for (let i = 0; i < keys.length; i++) {
          childIds.push(visit2(keys[i], value[keys[i]], depth + 1, id, false));
        }
      }
      node.childIds = childIds;
      node.childCount = childIds.length;
      node.preview = containerPreview(value, kind);
    }
    return id;
  };
  const rootId = visit2("", rootValue, 0, -1, false);
  return { nodes, rootId };
}
function computeRows(tree, expanded, openSet) {
  const rows = [];
  const walk = (id) => {
    const node = tree.nodes[id];
    rows.push(node);
    if (!isContainer(node)) return;
    const open = openSet ? openSet.has(id) : expanded.has(id);
    if (!open) return;
    const children = node.childIds;
    for (let i = 0; i < children.length; i++) walk(children[i]);
    if (children.length > 0) {
      const parent = node.parentId >= 0 ? tree.nodes[node.parentId] : null;
      const comma = !!parent && parent.childIds[parent.childIds.length - 1] !== node.id;
      rows.push({ id: "close:" + node.id, isClose: true, closeOf: node, depth: node.depth, comma });
    }
  };
  walk(tree.rootId);
  return rows;
}
function defaultExpanded(tree) {
  if (!tree) return /* @__PURE__ */ new Set();
  const next = /* @__PURE__ */ new Set([tree.rootId]);
  if (tree.nodes.length <= 400) {
    for (let i = 0; i < tree.nodes.length; i++) {
      const node = tree.nodes[i];
      if (node.depth <= 1 && isContainer(node)) next.add(node.id);
    }
  }
  return next;
}
function primitiveText(node) {
  if (node.kind === "string") return JSON.stringify(node.value);
  if (node.kind === "null") return "null";
  return String(node.value);
}
var PATH_INDEX = typeof WeakMap === "function" ? /* @__PURE__ */ new WeakMap() : /* @__PURE__ */ new Map();
function pathIndexOf(tree) {
  let index = PATH_INDEX.get(tree);
  if (!index) {
    index = /* @__PURE__ */ new Map();
    for (let i = 0; i < tree.nodes.length; i++) {
      const node = tree.nodes[i];
      if (!node) continue;
      const key2 = nodePath(tree, node);
      if (!index.has(key2)) index.set(key2, i);
    }
    PATH_INDEX.set(tree, index);
  }
  return index;
}
function nodePath(tree, node) {
  const chain = [];
  let current = node;
  while (current && current.parentId >= 0) {
    chain.push(current);
    current = tree.nodes[current.parentId];
  }
  chain.reverse();
  let out = "";
  for (let i = 0; i < chain.length; i++) {
    const item = chain[i];
    if (item.inArray) {
      out += "[" + item.key + "]";
    } else {
      const key2 = String(item.key);
      if (/^[A-Za-z_$][\w$]*$/.test(key2)) out += (out ? "." : "") + key2;
      else out += "[" + JSON.stringify(key2) + "]";
    }
  }
  return out || "$";
}
function findNodeByPath(tree, path) {
  if (!tree || typeof path !== "string" || !path) return -1;
  if (path === "$") return tree.rootId;
  const id = pathIndexOf(tree).get(path);
  return id == null ? -1 : id;
}
function compactOpenIds(openIds, limit) {
  const max2 = typeof limit === "number" && limit > 0 ? Math.floor(limit) : 5e3;
  const list = openIds && typeof openIds[Symbol.iterator] === "function" ? Array.from(openIds) : [];
  const out = [];
  for (let i = 0; i < list.length && out.length < max2; i++) {
    const id = list[i];
    if (typeof id === "number" && Number.isFinite(id)) out.push(id);
  }
  return out;
}
function encodeStoredExpansion(openIds, limit) {
  const max2 = typeof limit === "number" && limit > 0 ? Math.floor(limit) : 5e3;
  const total = openIds && typeof openIds.size === "number" ? openIds.size : openIds && typeof openIds.length === "number" ? openIds.length : 0;
  const kept = compactOpenIds(openIds, max2);
  return JSON.stringify({ version: 2, expanded: kept, truncated: kept.length < total });
}
function decodeStoredExpansion(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((id) => typeof id === "number" && Number.isFinite(id)));
    }
    if (parsed && typeof parsed === "object" && Array.isArray(parsed.expanded)) {
      return new Set(parsed.expanded.filter((id) => typeof id === "number" && Number.isFinite(id)));
    }
  } catch (error) {
  }
  return null;
}
function intersectSets(sets) {
  const list = Array.isArray(sets) ? sets.filter((set) => set && typeof set.has === "function") : [];
  if (list.length === 0) return null;
  const result = new Set(list[0]);
  for (let i = 1; i < list.length && result.size > 0; i++) {
    const other = list[i];
    for (const id of Array.from(result)) {
      if (!other.has(id)) result.delete(id);
    }
  }
  return result;
}

// src/models/expansion-state.js
function createExpansionState(userExpanded) {
  const expanded = userExpanded instanceof Set ? new Set(userExpanded) : new Set(Array.isArray(userExpanded) ? userExpanded.filter((id) => typeof id === "number") : []);
  return { userExpanded: expanded, filterAdded: /* @__PURE__ */ new Set(), filterClosed: /* @__PURE__ */ new Set() };
}
function resetFilterOverrides(state) {
  return { userExpanded: state.userExpanded, filterAdded: /* @__PURE__ */ new Set(), filterClosed: /* @__PURE__ */ new Set() };
}
function effectiveOpenSet(state, filterOpen) {
  if (!filterOpen) return state.userExpanded;
  const next = new Set(filterOpen);
  state.filterAdded.forEach((id) => {
    if (!state.filterClosed.has(id)) next.add(id);
  });
  state.filterClosed.forEach((id) => next.delete(id));
  return next;
}
function toggleExpansion(state, id, filterActive, wasOpen) {
  if (typeof id !== "number") return state;
  if (!filterActive) {
    const next = new Set(state.userExpanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return { userExpanded: next, filterAdded: state.filterAdded, filterClosed: state.filterClosed };
  }
  const added = new Set(state.filterAdded);
  const closed = new Set(state.filterClosed);
  if (wasOpen) {
    added.delete(id);
    closed.add(id);
  } else {
    closed.delete(id);
    added.add(id);
  }
  return { userExpanded: state.userExpanded, filterAdded: added, filterClosed: closed };
}
function collectContainerIds(tree) {
  const ids = [];
  if (!tree || !tree.nodes) return ids;
  for (let i = 0; i < tree.nodes.length; i++) {
    const node = tree.nodes[i];
    if (isContainer(node)) ids.push(node.id);
  }
  return ids;
}
function expandAllExpansion(state, tree, filterActive) {
  const all = collectContainerIds(tree);
  if (filterActive) return { userExpanded: state.userExpanded, filterAdded: new Set(all), filterClosed: /* @__PURE__ */ new Set() };
  return { userExpanded: new Set(all), filterAdded: state.filterAdded, filterClosed: state.filterClosed };
}
function collapseAllExpansion(state, tree, filterActive) {
  const all = collectContainerIds(tree);
  if (filterActive) return { userExpanded: state.userExpanded, filterAdded: /* @__PURE__ */ new Set(), filterClosed: new Set(all) };
  return { userExpanded: /* @__PURE__ */ new Set(), filterAdded: state.filterAdded, filterClosed: state.filterClosed };
}
function expandToLevelExpansion(state, tree, level, filterActive) {
  const low = [];
  const high = [];
  const containers = collectContainerIds(tree);
  if (tree && tree.nodes) {
    for (let i = 0; i < containers.length; i++) {
      const node = tree.nodes[containers[i]];
      if (node.depth < level) low.push(node.id);
      else high.push(node.id);
    }
  }
  if (filterActive) return { userExpanded: state.userExpanded, filterAdded: new Set(low), filterClosed: new Set(high) };
  return { userExpanded: new Set(low), filterAdded: state.filterAdded, filterClosed: state.filterClosed };
}
function revealExpansion(state, tree, id, filterActive, openSelf) {
  if (!tree || !tree.nodes || !tree.nodes[id]) return state;
  const target = tree.nodes[id];
  const openable = isContainer(target) && target.childCount > 0;
  if (!filterActive) {
    const next = new Set(state.userExpanded);
    let current2 = target;
    while (current2 && current2.parentId >= 0) {
      next.add(current2.parentId);
      current2 = tree.nodes[current2.parentId];
    }
    if (openSelf && openable) next.add(id);
    return { userExpanded: next, filterAdded: state.filterAdded, filterClosed: state.filterClosed };
  }
  const added = new Set(state.filterAdded);
  const closed = new Set(state.filterClosed);
  let current = target;
  while (current && current.parentId >= 0) {
    closed.delete(current.parentId);
    current = tree.nodes[current.parentId];
  }
  if (openSelf && openable) {
    closed.delete(id);
    added.add(id);
  }
  return { userExpanded: state.userExpanded, filterAdded: added, filterClosed: closed };
}

// src/models/table-model.js
var TABLE_MAX_DEPTH = 4;
var TABLE_MAX_COLUMNS = 100;
function isObjectArray(tree, node) {
  if (!tree || !node || node.kind !== "array") return false;
  const ids = node.childIds;
  if (!ids || ids.length === 0) return false;
  for (let i = 0; i < ids.length; i++) {
    const child = tree.nodes[ids[i]];
    if (!child || child.kind !== "object") return false;
  }
  return true;
}
function isContainer2(node) {
  return !!node && (node.kind === "object" || node.kind === "array");
}
function nodePath2(tree, node) {
  const chain = [];
  let current = node;
  while (current && current.parentId >= 0) {
    chain.push(current);
    current = tree.nodes[current.parentId];
  }
  chain.reverse();
  let out = "";
  for (let i = 0; i < chain.length; i++) {
    const item = chain[i];
    if (item.inArray) {
      out += "[" + item.key + "]";
    } else {
      const key2 = String(item.key);
      if (/^[A-Za-z_$][\w$]*$/.test(key2)) out += (out ? "." : "") + key2;
      else out += "[" + JSON.stringify(key2) + "]";
    }
  }
  return out || "$";
}
function columnId(path) {
  return "p:" + JSON.stringify(path);
}
function columnLabel(path) {
  let out = "";
  for (let i = 0; i < path.length; i++) {
    const key2 = path[i];
    const simple = /^[A-Za-z_$][\w$]*$/.test(key2);
    if (simple) out += (out ? "." : "") + key2;
    else out += "[" + JSON.stringify(key2) + "]";
  }
  return out;
}
function buildColumn(path) {
  return {
    id: columnId(path),
    path: path.slice(),
    label: columnLabel(path),
    depth: path.length,
    parentPath: path.length > 1 ? path.slice(0, -1) : null,
    sortable: true
  };
}
function buildTableModel(tree, arrayNode, options) {
  const maxDepth = options && Number.isInteger(options.maxDepth) && options.maxDepth > 0 ? options.maxDepth : TABLE_MAX_DEPTH;
  const maxColumns = options && Number.isInteger(options.maxColumns) && options.maxColumns > 0 ? options.maxColumns : TABLE_MAX_COLUMNS;
  const rowIds = arrayNode && arrayNode.childIds || [];
  const root = { path: [], children: /* @__PURE__ */ new Map() };
  function addFields(rowIndex, objectNode, parent, depth) {
    const ids = objectNode && objectNode.childIds || [];
    for (let i = 0; i < ids.length; i++) {
      const field = tree.nodes[ids[i]];
      if (!field) continue;
      const key2 = String(field.key);
      let child = parent.children.get(key2);
      if (!child) {
        child = {
          key: key2,
          path: parent.path.concat(key2),
          children: /* @__PURE__ */ new Map(),
          values: /* @__PURE__ */ new Map(),
          objectRows: 0,
          nonObjectRows: 0
        };
        parent.children.set(key2, child);
      }
      child.values.set(rowIndex, field);
      if (field.kind === "object") {
        child.objectRows++;
        if (depth < maxDepth) addFields(rowIndex, field, child, depth + 1);
      } else {
        child.nonObjectRows++;
      }
    }
  }
  for (let rowIndex = 0; rowIndex < rowIds.length; rowIndex++) {
    const rowNode = tree.nodes[rowIds[rowIndex]];
    if (rowNode && rowNode.kind === "object") {
      addFields(rowIndex, rowNode, root, 1);
    }
  }
  const entries = [];
  let truncated = false;
  function emit(columnNode) {
    if (entries.length >= maxColumns) {
      truncated = true;
      return false;
    }
    entries.push({
      column: buildColumn(columnNode.path),
      values: columnNode.values
    });
    return true;
  }
  function walk(columnNode) {
    if (entries.length >= maxColumns) {
      truncated = true;
      return;
    }
    const hasChildren = columnNode.children.size > 0;
    const hasObject = columnNode.objectRows > 0;
    const hasNonObject = columnNode.nonObjectRows > 0;
    const pureObject = hasObject && !hasNonObject && hasChildren;
    const mixedObject = hasObject && hasNonObject && hasChildren;
    if (pureObject) {
      for (const child of columnNode.children.values()) walk(child);
      return;
    }
    if (!emit(columnNode)) return;
    if (mixedObject) {
      for (const child of columnNode.children.values()) walk(child);
    }
  }
  for (const child of root.children.values()) walk(child);
  const columns = entries.map((entry) => entry.column);
  const rows = rowIds.map((id, index) => {
    const rowNode = tree.nodes[id];
    const cells = /* @__PURE__ */ new Map();
    for (let i = 0; i < entries.length; i++) {
      const value = entries[i].values.get(index);
      if (value) cells.set(entries[i].column.id, value);
    }
    return {
      index,
      id: rowNode ? rowNode.id : id,
      value: rowNode ? rowNode.value : void 0,
      cells
    };
  });
  return { columns, rows, truncated };
}
function tableSortValue(node) {
  if (!node) return { missing: true, type: 0, value: "" };
  if (node.kind === "number") return { missing: false, type: 1, value: node.value };
  if (node.kind === "boolean") return { missing: false, type: 2, value: node.value ? 1 : 0 };
  if (node.kind === "null") return { missing: false, type: 3, value: "" };
  if (node.kind === "array" || node.kind === "object") {
    const count = node.kind === "array" ? Array.isArray(node.value) ? node.value.length : 0 : node.value && typeof node.value === "object" ? Object.keys(node.value).length : 0;
    return { missing: false, type: node.kind === "array" ? 5 : 6, value: count };
  }
  const text2 = node.kind === "string" ? JSON.stringify(node.value) : String(node.value);
  return { missing: false, type: 4, value: text2.toLowerCase() };
}
function compareTableRows(a, b, sortKey) {
  const av = tableSortValue(a.cells.get(sortKey));
  const bv = tableSortValue(b.cells.get(sortKey));
  if (av.missing && bv.missing) return 0;
  if (av.missing) return 1;
  if (bv.missing) return -1;
  if (av.type !== bv.type) return av.type - bv.type;
  if (av.type === 4) {
    return String(av.value).localeCompare(String(bv.value), void 0, { numeric: true, sensitivity: "base" });
  }
  if (av.value < bv.value) return -1;
  if (av.value > bv.value) return 1;
  return 0;
}
function sortTableRows(rows, sortKey, dir) {
  if (!sortKey) return rows.slice();
  const direction = dir === -1 ? -1 : 1;
  const list = rows.slice();
  list.sort((a, b) => {
    const aMissing = !a.cells.get(sortKey);
    const bMissing = !b.cells.get(sortKey);
    if (aMissing !== bMissing) return aMissing ? 1 : -1;
    const result = compareTableRows(a, b, sortKey);
    if (result !== 0) return result * direction;
    return a.index - b.index;
  });
  return list;
}
function rowCell(row, id) {
  const cells = row && row.cells;
  if (!cells) return void 0;
  if (typeof cells.get === "function") return cells.get(id);
  return cells[id];
}
function tableCellSearchText(node) {
  if (!node) return "";
  if (node.kind === "null") return "null";
  if (node.kind === "object" || node.kind === "array") {
    try {
      const compact = JSON.stringify(node.value);
      return compact == null ? "" : compact;
    } catch (error) {
      return "";
    }
  }
  return node.value == null ? "" : String(node.value);
}
function filterTableRows(rows, filters, options) {
  const list = Array.isArray(rows) ? rows : [];
  if (!filters || typeof filters !== "object") return list.slice();
  const caseSensitive = !!(options && options.caseSensitive);
  const active = [];
  for (const id of Object.keys(filters)) {
    const value = filters[id];
    if (typeof value !== "string") continue;
    const needle = value.trim();
    if (!needle) continue;
    active.push({ id, needle: caseSensitive ? needle : needle.toLowerCase() });
  }
  if (active.length === 0) return list.slice();
  return list.filter((row) => {
    for (let i = 0; i < active.length; i++) {
      const filter = active[i];
      let text2 = tableCellSearchText(rowCell(row, filter.id));
      if (!caseSensitive) text2 = text2.toLowerCase();
      if (text2.indexOf(filter.needle) < 0) return false;
    }
    return true;
  });
}
function tableExportCell(node) {
  if (!node) return "";
  if (node.kind === "null") return "null";
  if (node.kind === "object" || node.kind === "array") {
    try {
      const compact = JSON.stringify(node.value);
      return compact == null ? "" : compact;
    } catch (error) {
      return "";
    }
  }
  return node.value == null ? "" : String(node.value);
}
function delimitedTableCell(value, delimiter) {
  const text2 = value == null ? "" : String(value);
  if (text2.indexOf(delimiter) >= 0 || /["\r\n]/.test(text2)) {
    return '"' + text2.replace(/"/g, '""') + '"';
  }
  return text2;
}
function serializeTableRows(rows, columns, format2) {
  const delimiter = format2 === "tsv" ? "	" : ",";
  const list = (columns || []).map((column) => typeof column === "string" ? { id: column, label: column } : column).filter(Boolean);
  if (list.length === 0) return "";
  const lines = [
    list.map((column) => delimitedTableCell(column.label != null ? column.label : column.id, delimiter)).join(delimiter)
  ];
  for (const row of rows || []) {
    lines.push(
      list.map((column) => delimitedTableCell(tableExportCell(rowCell(row, column.id)), delimiter)).join(delimiter)
    );
  }
  return lines.join("\n");
}
function normalizeTableLayout(raw, columns) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const order = reconcileColumnOrder(columns, Array.isArray(raw.order) ? raw.order : []);
  const available = new Set(order);
  const pinnedSet = /* @__PURE__ */ new Set();
  const rawPinned = Array.isArray(raw.pinned) ? raw.pinned : [];
  for (let i = 0; i < rawPinned.length; i++) {
    const id = rawPinned[i];
    if (available.has(id)) pinnedSet.add(id);
  }
  const finalOrder = order.filter((id) => pinnedSet.has(id)).concat(order.filter((id) => !pinnedSet.has(id)));
  const pinned = finalOrder.filter((id) => pinnedSet.has(id));
  const widths = {};
  const rawWidths = raw.widths;
  if (rawWidths && typeof rawWidths === "object" && !Array.isArray(rawWidths)) {
    for (const id of Object.keys(rawWidths)) {
      if (id !== "#" && !available.has(id)) continue;
      const width = rawWidths[id];
      if (typeof width !== "number" || !Number.isFinite(width)) continue;
      widths[id] = Math.max(56, Math.min(900, Math.round(width)));
    }
  }
  return { order: finalOrder, pinned, widths };
}
function reconcileColumnOrder(columns, order) {
  const natural = (columns || []).map((column) => typeof column === "string" ? column : column.id);
  const available = new Set(natural);
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  const ids = order || [];
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    if (available.has(id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  for (let i = 0; i < natural.length; i++) {
    const id = natural[i];
    if (!seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}
function toggleColumnPinned(order, pinned, id) {
  const nextOrder = (order || []).slice();
  const nextPinned = new Set(pinned || []);
  const index = nextOrder.indexOf(id);
  if (index < 0) return { order: nextOrder, pinned: nextPinned };
  nextOrder.splice(index, 1);
  const wasPinned = nextPinned.has(id);
  if (wasPinned) nextPinned.delete(id);
  else nextPinned.add(id);
  let boundary = 0;
  for (let i = 0; i < nextOrder.length; i++) {
    if (nextPinned.has(nextOrder[i])) boundary++;
    else break;
  }
  nextOrder.splice(boundary, 0, id);
  return { order: nextOrder, pinned: nextPinned };
}
function moveColumn(order, id, targetId, before) {
  const next = (order || []).slice();
  const from = next.indexOf(id);
  if (from < 0 || id === targetId || next.indexOf(targetId) < 0) return next;
  next.splice(from, 1);
  const at = next.indexOf(targetId);
  next.splice(before ? at : at + 1, 0, id);
  return next;
}
function moveColumnWithinGroup(order, pinned, id, step) {
  const next = (order || []).slice();
  const pinnedSet = pinned instanceof Set ? pinned : new Set(pinned || []);
  const from = next.indexOf(id);
  if (from < 0) return next;
  const isPinned = pinnedSet.has(id);
  const group = [];
  for (let i = 0; i < next.length; i++) {
    if (pinnedSet.has(next[i]) === isPinned) group.push(i);
  }
  const position = group.indexOf(from);
  if (position < 0) return next;
  const targetPosition = position + (step < 0 ? -1 : 1);
  if (targetPosition < 0 || targetPosition >= group.length) return next;
  const targetIndex = group[targetPosition];
  const temp = next[from];
  next[from] = next[targetIndex];
  next[targetIndex] = temp;
  return next;
}

// src/client/view-bridge.js
var providers = /* @__PURE__ */ new WeakMap();
function registerViewData(tree, viewId, provider) {
  if (!tree || typeof tree !== "object" || typeof viewId !== "string" || !viewId || typeof provider !== "function") {
    return () => {
    };
  }
  let byView = providers.get(tree);
  if (!byView) {
    byView = /* @__PURE__ */ new Map();
    providers.set(tree, byView);
  }
  byView.set(viewId, provider);
  return () => {
    const current = providers.get(tree);
    if (!current || current.get(viewId) !== provider) return;
    current.delete(viewId);
    if (current.size === 0) providers.delete(tree);
  };
}
function readViewData(tree, viewId) {
  const byView = tree && typeof tree === "object" ? providers.get(tree) : null;
  const provider = byView && byView.get(viewId);
  if (typeof provider !== "function") return null;
  try {
    return provider();
  } catch (error) {
    return null;
  }
}

// plugins/table-view/helpers.js
function createTableHelpers({ h: h8, C: C2, isContainer: isContainer3, isObjectArray: isObjectArray2 }) {
  const objectArrayCache = /* @__PURE__ */ new WeakMap();
  function cachedIsObjectArray(tree, node) {
    if (!tree || !node || node.kind !== "array") return false;
    let byNode = objectArrayCache.get(tree);
    if (!byNode) {
      byNode = /* @__PURE__ */ new WeakMap();
      objectArrayCache.set(tree, byNode);
    }
    if (byNode.has(node)) return byNode.get(node);
    const value = isObjectArray2(tree, node);
    byNode.set(node, value);
    return value;
  }
  function primitiveText2(node) {
    if (node.kind === "string") return JSON.stringify(node.value);
    if (node.kind === "null") return "null";
    return String(node.value);
  }
  function tableCellText(node) {
    if (!node) return "";
    if (isContainer3(node)) {
      try {
        const compact = JSON.stringify(node.value);
        return compact == null ? String(node.value) : compact;
      } catch (error) {
        return "";
      }
    }
    return primitiveText2(node);
  }
  function tableCellTitle(node) {
    if (!node) return "";
    if (isContainer3(node)) {
      try {
        const pretty = JSON.stringify(node.value, null, 2);
        return pretty == null ? String(node.value) : pretty;
      } catch (error) {
        return "";
      }
    }
    return node.kind === "string" ? node.value : primitiveText2(node);
  }
  function shortPrimitive2(value) {
    if (value === null) return "null";
    if (Array.isArray(value)) return "[… " + value.length + "]";
    if (typeof value === "object") return "{… " + Object.keys(value).length + "}";
    if (typeof value === "string") {
      return JSON.stringify(value.length > 16 ? value.slice(0, 16) + "…" : value);
    }
    return String(value);
  }
  function containerPreview2(value, kind) {
    const parts = [];
    if (kind === "array") {
      for (let i = 0; i < value.length && parts.length < 4; i++) parts.push(shortPrimitive2(value[i]));
      if (value.length > 4) parts.push("…");
    } else {
      const keys = Object.keys(value);
      for (let i = 0; i < keys.length && parts.length < 3; i++) {
        parts.push(keys[i] + ": " + shortPrimitive2(value[keys[i]]));
      }
      if (keys.length > 3) parts.push("…");
    }
    return parts.join(", ");
  }
  function tableGlyph() {
    return h8(
      "svg",
      { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", "aria-hidden": true },
      h8("rect", { x: 1.5, y: 2, width: 9, height: 8, rx: 1, stroke: "currentColor", strokeWidth: 1.2 }),
      h8("path", { d: "M1.5 4.7h9M4.6 4.7v5.3", stroke: "currentColor", strokeWidth: 1.2 })
    );
  }
  function tablePinGlyph() {
    return h8(
      "svg",
      { width: 10, height: 10, viewBox: "0 0 10 10", fill: "none", "aria-hidden": true },
      h8("path", {
        d: "M3 1.5h4M4 1.5v3L2.8 6.5h4.4L6 4.5v-3M5 6.5v2",
        stroke: "currentColor",
        strokeWidth: 1.1,
        strokeLinecap: "round"
      })
    );
  }
  function tableFilterGlyph() {
    return h8(
      "svg",
      { width: 11, height: 11, viewBox: "0 0 12 12", fill: "none", "aria-hidden": true },
      h8("path", {
        d: "M1.5 2h9L7 6.1v3.1L5 10V6.1L1.5 2z",
        stroke: "currentColor",
        strokeWidth: 1.15,
        strokeLinecap: "round",
        strokeLinejoin: "round"
      })
    );
  }
  function tableHeadButton(column, sort, pinned, state, t, handlers) {
    const id = column.id;
    const active = sort.key === id;
    const arrow = active ? sort.dir === 1 ? "▲" : "▼" : "";
    const filterValue = state.filterValue || "";
    const filterActive = !!state.filterActive;
    const filterOpen = !!state.filterOpen;
    const classes = [C2 + "-th"];
    if (pinned) classes.push(C2 + "-th-pin");
    if (state.pinEdge) classes.push(C2 + "-pin-edge");
    if (state.dragging) classes.push(C2 + "-th-dragging");
    if (state.drop) classes.push(C2 + "-th-drop-" + state.drop);
    if (state.resizing) classes.push(C2 + "-th-resizing");
    return h8(
      "th",
      {
        key: id,
        ref: (el) => handlers.setRef(id, el),
        className: classes.join(" "),
        scope: "col",
        "data-col-id": id,
        "aria-sort": active ? sort.dir === 1 ? "ascending" : "descending" : "none",
        style: state.offset == null && state.width == null ? void 0 : Object.assign(
          {},
          state.offset == null ? null : { left: state.offset + "px" },
          state.width == null ? null : { width: state.width + "px", minWidth: state.width + "px", maxWidth: state.width + "px" }
        )
      },
      h8(
        "div",
        { className: C2 + "-th-inner" },
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-th-btn",
            title: column.label,
            onClick: () => handlers.toggleSort(id)
          },
          h8("span", { className: C2 + "-th-label" }, column.label),
          arrow ? h8("span", { className: C2 + "-sort" }, arrow) : null
        ),
        h8(
          "div",
          {
            className: C2 + "-th-tools" + (filterActive ? " " + C2 + "-th-tools-active" : "")
          },
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-th-filter-btn",
              "data-col-filter-toggle": id,
              "data-active": filterActive ? "true" : "false",
              "aria-label": t("tableFilterColumn") + ": " + column.label,
              "aria-haspopup": "dialog",
              "aria-expanded": filterOpen ? "true" : "false",
              title: filterActive ? t("tableFilterColumn") + ": " + column.label + " — " + filterValue.trim() : t("tableFilterColumn") + ": " + column.label,
              onClick: (event) => {
                if (event && typeof event.stopPropagation === "function") event.stopPropagation();
                handlers.toggleFilter(id);
              }
            },
            tableFilterGlyph()
          ),
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-th-pin-btn",
              title: pinned ? t("tableUnpin") : t("tablePin"),
              "aria-label": pinned ? t("tableUnpin") : t("tablePin"),
              "aria-pressed": pinned ? "true" : "false",
              onClick: (event) => {
                if (event && typeof event.stopPropagation === "function") event.stopPropagation();
                handlers.togglePin(id);
              }
            },
            tablePinGlyph()
          ),
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-th-grip",
              title: t("tableMoveColumn"),
              "aria-label": t("tableMoveColumn") + ": " + column.label,
              draggable: false,
              onPointerDown: (event) => handlers.dragStart(event, id),
              onKeyDown: (event) => handlers.moveKey(event, id)
            },
            "⋮⋮"
          )
        ),
        h8("span", {
          role: "separator",
          className: C2 + "-th-resize",
          "data-col-resize": id,
          "aria-orientation": "vertical",
          "aria-label": t("tableResizeColumn") + ": " + column.label,
          title: t("tableResizeColumn"),
          tabIndex: 0,
          onPointerDown: (event) => handlers.resizeStart(event, id),
          onDoubleClick: (event) => {
            if (event && typeof event.stopPropagation === "function") event.stopPropagation();
            handlers.resizeReset(id);
          },
          onKeyDown: (event) => handlers.resizeKey(event, id)
        })
      ),
      filterOpen ? h8(
        "div",
        {
          className: C2 + "-filter-pop" + (state.filterEnd ? " " + C2 + "-filter-pop-end" : ""),
          role: "dialog",
          "aria-label": t("tableFilterColumn") + ": " + column.label,
          "data-col-filter-popover": id,
          onKeyDown: (event) => {
            if (!event || event.key !== "Escape") return;
            if (typeof event.stopPropagation === "function") event.stopPropagation();
            handlers.closeFilter();
          }
        },
        [
          h8("input", {
            key: "input",
            ref: handlers.filterInputRef,
            type: "text",
            className: C2 + "-filter-pop-input",
            value: filterValue,
            placeholder: t("tableFilterColumn"),
            "aria-label": t("tableFilterColumn") + ": " + column.label,
            title: t("tableFilterColumn") + ": " + column.label,
            "data-col-filter": id,
            "data-col-filter-label": column.label,
            spellCheck: false,
            autoComplete: "off",
            onChange: (event) => handlers.setFilter(id, event && event.target ? String(event.target.value) : ""),
            onKeyDown: (event) => {
              if (!event || event.key !== "Enter") return;
              if (typeof event.preventDefault === "function") event.preventDefault();
              handlers.closeFilter();
            }
          }),
          filterValue ? h8(
            "button",
            {
              key: "clear",
              type: "button",
              className: C2 + "-filter-pop-clear",
              "data-col-filter-clear": "true",
              title: t("tableClearFilter"),
              "aria-label": t("tableClearFilter"),
              onMouseDown: (event) => {
                if (event && typeof event.preventDefault === "function") event.preventDefault();
              },
              onClick: (event) => {
                if (event && typeof event.stopPropagation === "function") event.stopPropagation();
                handlers.clearFilter(id);
              }
            },
            "×"
          ) : null
        ]
      ) : null
    );
  }
  function highlightJson(pretty) {
    const out = [];
    const re = /("(?:\\.|[^"\\])*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false)\b|\b(null)\b|([{}[\]],:])/g;
    let last = 0;
    let match;
    let index = 0;
    let bracketDepth = 0;
    while (match = re.exec(pretty)) {
      if (match.index > last) out.push(pretty.slice(last, match.index));
      if (match[1] != null) {
        if (match[2]) {
          out.push(h8("span", { key: index++, className: C2 + "-key" }, match[1]));
          out.push(h8("span", { key: index++, className: C2 + "-punct" }, match[2]));
        } else {
          out.push(h8("span", { key: index++, className: C2 + "-prim", "data-kind": "string" }, match[1]));
        }
      } else if (match[3] != null) {
        out.push(h8("span", { key: index++, className: C2 + "-prim", "data-kind": "number" }, match[3]));
      } else if (match[4] != null) {
        out.push(h8("span", { key: index++, className: C2 + "-prim", "data-kind": "boolean" }, match[4]));
      } else if (match[5] != null) {
        out.push(h8("span", { key: index++, className: C2 + "-prim", "data-kind": "null" }, match[5]));
      } else {
        const token = match[6];
        let depth;
        if (token === "{" || token === "[") {
          depth = bracketDepth;
          bracketDepth += 1;
        } else if (token === "}" || token === "]") {
          bracketDepth = Math.max(0, bracketDepth - 1);
          depth = bracketDepth;
        }
        const props = { key: index++, className: C2 + "-punct" };
        if (depth !== void 0) props["data-bracket-depth"] = depth;
        out.push(h8("span", props, token));
      }
      last = re.lastIndex;
    }
    if (last < pretty.length) out.push(pretty.slice(last));
    return out;
  }
  return {
    cachedIsObjectArray,
    primitiveText: primitiveText2,
    tableCellText,
    tableCellTitle,
    shortPrimitive: shortPrimitive2,
    containerPreview: containerPreview2,
    tableGlyph,
    tablePinGlyph,
    tableFilterGlyph,
    tableHeadButton,
    highlightJson
  };
}

// plugins/table-view/layout-store.js
function createLayoutTools({ core, nodePath: nodePath3, normalizeTableLayout: normalizeTableLayout2 }) {
  function sameWidths(a, b) {
    if (!a || !b) return false;
    if (Math.abs((a.index || 0) - (b.index || 0)) > 0.5) return false;
    const bColumns = b.columns || {};
    const aIds = Object.keys(a.columns || {});
    if (aIds.length !== Object.keys(bColumns).length) return false;
    for (let i = 0; i < aIds.length; i++) {
      const id = aIds[i];
      if (bColumns[id] == null || Math.abs(a.columns[id] - bColumns[id]) > 0.5) return false;
    }
    return true;
  }
  const TABLE_LAYOUT_KEY = "table-view:layouts:v1";
  function tableLayoutStoreKey() {
    return typeof core.getPluginStorageKey === "function" ? core.getPluginStorageKey(TABLE_LAYOUT_KEY) : "json-tree-kit:" + TABLE_LAYOUT_KEY;
  }
  function readTableLayoutStore() {
    if (typeof window === "undefined") return null;
    let raw;
    try {
      if (!window.localStorage) return null;
      raw = window.localStorage.getItem(tableLayoutStoreKey());
    } catch (error) {
      return null;
    }
    if (!raw) return { version: 1, tables: {} };
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1 || !parsed.tables || typeof parsed.tables !== "object" || Array.isArray(parsed.tables)) {
        return { version: 1, tables: {} };
      }
      return { version: 1, tables: parsed.tables };
    } catch (error) {
      return { version: 1, tables: {} };
    }
  }
  function writeTableLayoutStore(tables) {
    try {
      if (typeof window === "undefined" || !window.localStorage) return false;
      const key2 = tableLayoutStoreKey();
      if (!tables || Object.keys(tables).length === 0) {
        window.localStorage.removeItem(key2);
      } else {
        window.localStorage.setItem(key2, JSON.stringify({ version: 1, tables }));
      }
      return true;
    } catch (error) {
      return false;
    }
  }
  function tableLayoutId(tree, node) {
    const storage = typeof core.getStorageKey === "function" ? String(core.getStorageKey() || "") : "";
    return (storage || "untitled") + "#" + nodePath3(tree, node);
  }
  function loadTableLayout(id, columns) {
    const store = readTableLayoutStore();
    if (!store || !Object.prototype.hasOwnProperty.call(store.tables, id)) return null;
    return normalizeTableLayout2(store.tables[id], columns);
  }
  function saveTableLayout(id, layout, columns) {
    const store = readTableLayoutStore();
    if (!store) return false;
    const normalized = normalizeTableLayout2(layout, columns);
    if (!normalized) return false;
    return writeTableLayoutStore(Object.assign({}, store.tables, { [id]: normalized }));
  }
  function removeTableLayout(id) {
    const store = readTableLayoutStore();
    if (!store) return false;
    if (!Object.prototype.hasOwnProperty.call(store.tables, id)) return true;
    const tables = Object.assign({}, store.tables);
    delete tables[id];
    return writeTableLayoutStore(tables);
  }
  function tryTableDownload(fileName, text2, mime) {
    try {
      if (typeof document === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined" || typeof URL.createObjectURL !== "function")
        return false;
      const url = URL.createObjectURL(new Blob([text2], { type: mime + ";charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (typeof URL.revokeObjectURL === "function") setTimeout(() => URL.revokeObjectURL(url), 1e3);
      return true;
    } catch (error) {
      return false;
    }
  }
  function tableFileBase() {
    let source = typeof core.getStorageKey === "function" ? String(core.getStorageKey() || "") : "";
    if (typeof core.storagePrefix === "string" && core.storagePrefix && source.indexOf(core.storagePrefix) === 0) {
      source = source.slice(core.storagePrefix.length);
    }
    const clean = source.split(/[\\/]/).pop() || "";
    const base = clean.replace(/\.(json|jsonc|json5|jsonl|ndjson)$/i, "");
    return base || "document";
  }
  return {
    sameWidths,
    tableLayoutStoreKey,
    readTableLayoutStore,
    writeTableLayoutStore,
    tableLayoutId,
    loadTableLayout,
    saveTableLayout,
    removeTableLayout,
    tryTableDownload,
    tableFileBase
  };
}

// plugins/table-view.js
var table_view_default = {
  id: "table-view",
  title: { zh: "表格视图", en: "Table view" },
  description: {
    zh: "把 JSON 对象或数组按表格展示，支持对象扩列、表头漏斗列筛选、CSV/TSV 导出、可选的列布局记忆、嵌套子表格、固定列、拖拽调整列顺序、单元格详情、定位与复制；数组对象节点旁也有表格图标可直接打开",
    en: "Show JSON objects or arrays as a table with object column expansion, funnel-button column filters in the header, CSV/TSV export, optional remembered column layout, nested subtables, pinned columns, drag-reordering, cell details, locate and copy; object-array nodes also show a table icon to open it directly"
  },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const { useState, useEffect, useMemo, useRef, useLayoutEffect } = core.React;
    const {
      cachedIsObjectArray,
      tableCellText,
      tableCellTitle,
      containerPreview: containerPreview2,
      tableGlyph,
      tableHeadButton,
      highlightJson
    } = createTableHelpers({ h: h8, C: C2, isContainer: isContainer2, isObjectArray });
    const {
      sameWidths,
      tableLayoutId,
      loadTableLayout,
      saveTableLayout,
      removeTableLayout,
      tryTableDownload,
      tableFileBase
    } = createLayoutTools({ core, nodePath: nodePath2, normalizeTableLayout });
    function TableView(props) {
      const { tree, node, t, onBack, onReveal, onOpenChild, nested, filterMatches, active } = props;
      const info = useMemo(() => buildTableModel(tree, node), [tree, node]);
      const columnIds = useMemo(() => info.columns.map((column) => column.id), [info]);
      const columnById = useMemo(() => {
        const map = /* @__PURE__ */ new Map();
        for (let i = 0; i < info.columns.length; i++) map.set(info.columns[i].id, info.columns[i]);
        return map;
      }, [info]);
      const [layoutId] = useState(() => tableLayoutId(tree, node));
      const [initialLayout] = useState(() => loadTableLayout(layoutId, info.columns));
      const [sort, setSort] = useState({ key: null, dir: 1 });
      const [limit, setLimit] = useState(200);
      const [columnFilters, setColumnFilters] = useState(() => ({}));
      const [filterOpenId, setFilterOpenId] = useState(null);
      const [exportFormat, setExportFormat] = useState("csv");
      const [exportStatus, setExportStatus] = useState(null);
      const [persistLayout, setPersistLayout] = useState(() => !!initialLayout);
      const [layoutError, setLayoutError] = useState(false);
      const [copiedRow, setCopiedRow] = useState(-1);
      const [detail, setDetail] = useState(null);
      const [copiedDetail, setCopiedDetail] = useState(false);
      const [order, setOrder] = useState(() => initialLayout ? initialLayout.order : columnIds);
      const [pinned, setPinned] = useState(() => new Set(initialLayout ? initialLayout.pinned : []));
      const [dragId, setDragId] = useState(null);
      const [dropHint, setDropHint] = useState(null);
      const [widths, setWidths] = useState(() => ({ index: 44, columns: {} }));
      const [customWidths, setCustomWidths] = useState(
        () => initialLayout ? Object.assign({}, initialLayout.widths) : {}
      );
      const [resizingId, setResizingId] = useState(null);
      const headRefs = useRef(/* @__PURE__ */ new Map());
      const filterInputRef = useRef(null);
      const dragRef = useRef(null);
      const resizeRef = useRef(null);
      const tableWrapRef = useRef(null);
      const orderRef = useRef(columnIds);
      const pinnedRef = useRef(pinned);
      const lastNodeIdRef = useRef(node.id);
      const effectiveOrder = useMemo(() => reconcileColumnOrder(info.columns, order), [info, order]);
      const displayColumns = useMemo(() => {
        const out = [];
        for (let i = 0; i < effectiveOrder.length; i++) {
          const column = columnById.get(effectiveOrder[i]);
          if (column) out.push(column);
        }
        return out;
      }, [effectiveOrder, columnById]);
      orderRef.current = effectiveOrder;
      pinnedRef.current = pinned;
      const closeFilterPopover = (restoreFocus) => {
        const closingId = filterOpenId;
        setFilterOpenId(null);
        if (!restoreFocus || !closingId) return;
        const th = headRefs.current.get(closingId);
        const trigger = th && th.querySelector("[data-col-filter-toggle]");
        if (trigger && typeof trigger.focus === "function") trigger.focus();
      };
      const toggleFilterPopover = (id) => {
        setFilterOpenId((previous) => previous === id ? null : id);
      };
      useEffect(() => {
        if (lastNodeIdRef.current === node.id) return;
        lastNodeIdRef.current = node.id;
        setSort({ key: null, dir: 1 });
        setLimit(200);
        setColumnFilters({});
        setFilterOpenId(null);
        setExportStatus(null);
        setPersistLayout(false);
        setLayoutError(false);
        setCopiedRow(-1);
        setDetail(null);
        setOrder(columnIds);
        setPinned(/* @__PURE__ */ new Set());
        setDragId(null);
        setDropHint(null);
        setCustomWidths({});
        setResizingId(null);
        dragRef.current = null;
        resizeRef.current = null;
      }, [node.id, columnIds]);
      useEffect(() => {
        setOrder((previous) => {
          const next = reconcileColumnOrder(info.columns, previous);
          if (next.length === previous.length && next.every((id, index) => id === previous[index])) return previous;
          return next;
        });
        setPinned((previous) => {
          const next = /* @__PURE__ */ new Set();
          for (const id of previous) {
            if (columnById.has(id)) next.add(id);
          }
          return next.size === previous.size ? previous : next;
        });
        setColumnFilters((previous) => {
          let changed = false;
          const next = {};
          for (const id of Object.keys(previous)) {
            if (columnById.has(id)) next[id] = previous[id];
            else changed = true;
          }
          return changed ? next : previous;
        });
        setFilterOpenId((previous) => previous && !columnById.has(previous) ? null : previous);
      }, [info, columnById]);
      useEffect(() => {
        if (!filterOpenId) return void 0;
        const doc = tableWrapRef.current && tableWrapRef.current.ownerDocument || (typeof document !== "undefined" ? document : null);
        if (!doc || typeof doc.addEventListener !== "function") return void 0;
        const wrap = tableWrapRef.current;
        const onOutside = (event) => {
          const target = event && event.target;
          if (wrap && target && typeof target.closest === "function") {
            const popover = target.closest("[data-col-filter-popover]");
            if (popover && wrap.contains(popover)) return;
            const toggle = target.closest("[data-col-filter-toggle]");
            if (toggle && wrap.contains(toggle)) return;
          }
          setFilterOpenId(null);
        };
        const onKeyDown = (event) => {
          if (event && event.key === "Escape") setFilterOpenId(null);
        };
        doc.addEventListener("mousedown", onOutside);
        doc.addEventListener("click", onOutside);
        doc.addEventListener("keydown", onKeyDown);
        return () => {
          doc.removeEventListener("mousedown", onOutside);
          doc.removeEventListener("click", onOutside);
          doc.removeEventListener("keydown", onKeyDown);
        };
      }, [filterOpenId]);
      useEffect(() => {
        if (!filterOpenId) return;
        const input = filterInputRef.current;
        if (input && typeof input.focus === "function") input.focus();
      }, [filterOpenId]);
      useEffect(() => {
        if (!detail) return void 0;
        const onKey = (event) => {
          if (event && event.key === "Escape") setDetail(null);
        };
        if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
          window.addEventListener("keydown", onKey);
          return () => window.removeEventListener("keydown", onKey);
        }
        return void 0;
      }, [detail]);
      useEffect(() => {
        if (copiedRow < 0) return void 0;
        const timer = setTimeout(() => setCopiedRow(-1), 1200);
        return () => clearTimeout(timer);
      }, [copiedRow]);
      useEffect(() => {
        if (!copiedDetail) return void 0;
        const timer = setTimeout(() => setCopiedDetail(false), 1400);
        return () => clearTimeout(timer);
      }, [copiedDetail]);
      const toggleSort = (key2) => {
        setExportStatus(null);
        setSort((previous) => {
          if (previous.key !== key2) return { key: key2, dir: 1 };
          if (previous.dir === 1) return { key: key2, dir: -1 };
          return { key: null, dir: 1 };
        });
      };
      const togglePin = (id) => {
        const next = toggleColumnPinned(effectiveOrder, pinned, id);
        setOrder(next.order);
        setPinned(next.pinned);
      };
      const resizeColumnStart = (event, id) => {
        if (event && event.button != null && event.button !== 0) return;
        if (event && typeof event.preventDefault === "function") event.preventDefault();
        if (event && typeof event.stopPropagation === "function") event.stopPropagation();
        let startWidth = id === "#" ? widths.index : widths.columns[id];
        if ((!startWidth || customWidths[id] == null) && typeof headRefs.current.get === "function") {
          const el = headRefs.current.get(id);
          if (el && typeof el.getBoundingClientRect === "function") {
            const rect = el.getBoundingClientRect();
            if (rect && rect.width > 0) startWidth = rect.width;
          }
        }
        if (!startWidth) startWidth = 120;
        resizeRef.current = {
          id,
          startX: event && Number.isFinite(Number(event.clientX)) ? Number(event.clientX) : 0,
          startWidth
        };
        dragRef.current = null;
        setDragId(null);
        setDropHint(null);
        setResizingId(id);
      };
      const resizeColumnReset = (id) => {
        setCustomWidths((previous) => {
          if (!(id in previous)) return previous;
          const next = Object.assign({}, previous);
          delete next[id];
          return next;
        });
      };
      const resizeColumnByKey = (event, id) => {
        if (!event || event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        if (typeof event.preventDefault === "function") event.preventDefault();
        if (typeof event.stopPropagation === "function") event.stopPropagation();
        const step = event.key === "ArrowLeft" ? -16 : 16;
        const fallback = id === "#" ? widths.index || 44 : 120;
        const current = (customWidths[id] != null ? customWidths[id] : id === "#" ? widths.index : widths.columns[id]) || fallback;
        const width = Math.max(56, Math.min(900, Math.round(current + step)));
        setCustomWidths((previous) => Object.assign({}, previous, { [id]: width }));
        setWidths((previous) => ({
          index: previous.index,
          columns: Object.assign({}, previous.columns, { [id]: width })
        }));
      };
      const startColumnDrag = (event, id) => {
        if (event && event.button != null && event.button !== 0) return;
        if (event && typeof event.preventDefault === "function") event.preventDefault();
        if (event && typeof event.stopPropagation === "function") event.stopPropagation();
        dragRef.current = { id, targetId: null, before: true };
        setDragId(id);
        setDropHint(null);
      };
      const moveColumnByKey = (event, id) => {
        if (!event || !event.altKey || event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        if (typeof event.preventDefault === "function") event.preventDefault();
        if (typeof event.stopPropagation === "function") event.stopPropagation();
        const step = event.key === "ArrowLeft" ? -1 : 1;
        setOrder((previous) => moveColumnWithinGroup(reconcileColumnOrder(info.columns, previous), pinned, id, step));
      };
      const setHeadRef = (id, el) => {
        if (el) headRefs.current.set(id, el);
        else headRefs.current.delete(id);
      };
      const filteredRowIds = useMemo(() => {
        if (!(filterMatches instanceof Set)) return null;
        if (filterMatches.has(node.id)) return null;
        const allowed = /* @__PURE__ */ new Set();
        for (const id of filterMatches) {
          let current = tree.nodes[id];
          let guard = 0;
          while (current && current.parentId !== node.id && guard < 1e4) {
            const parent = current.parentId >= 0 ? tree.nodes[current.parentId] : null;
            if (!parent) {
              current = null;
              break;
            }
            current = parent;
            guard++;
          }
          if (current && current.parentId === node.id) allowed.add(current.id);
        }
        return allowed;
      }, [filterMatches, tree, node.id]);
      const rowSource = useMemo(
        () => filteredRowIds ? info.rows.filter((row) => filteredRowIds.has(row.id)) : info.rows,
        [filteredRowIds, info]
      );
      const columnFilteredRows = useMemo(() => filterTableRows(rowSource, columnFilters), [rowSource, columnFilters]);
      const sortedRows = useMemo(
        () => sortTableRows(columnFilteredRows, sort.key, sort.dir),
        [columnFilteredRows, sort]
      );
      const visible = sortedRows.slice(0, limit);
      const hasColumnFilters = useMemo(
        () => Object.keys(columnFilters).some(
          (id) => typeof columnFilters[id] === "string" && columnFilters[id].trim().length > 0
        ),
        [columnFilters]
      );
      const setColumnFilter = (id, value) => {
        setExportStatus(null);
        setColumnFilters((previous) => {
          if (!value) {
            if (!Object.prototype.hasOwnProperty.call(previous, id)) return previous;
            const next = Object.assign({}, previous);
            delete next[id];
            return next;
          }
          if (previous[id] === value) return previous;
          return Object.assign({}, previous, { [id]: value });
        });
      };
      const clearColumnFilters = () => {
        setColumnFilters({});
        setFilterOpenId(null);
        setExportStatus(null);
      };
      const toggleLayoutPersistence = (event) => {
        const next = !!(event && event.target && event.target.checked);
        if (next) {
          const saved = saveTableLayout(
            layoutId,
            {
              order: effectiveOrder,
              pinned: Array.from(pinned),
              widths: customWidths
            },
            info.columns
          );
          if (!saved) {
            setLayoutError(true);
            return;
          }
          setLayoutError(false);
          setPersistLayout(true);
          return;
        }
        removeTableLayout(layoutId);
        setLayoutError(false);
        setPersistLayout(false);
      };
      const exportTable = (mode) => {
        let text2;
        try {
          text2 = serializeTableRows(sortedRows, displayColumns, exportFormat);
        } catch (serializeError) {
          setExportStatus({ ok: false, key: "tableExportFailed" });
          return;
        }
        if (mode === "copy") {
          const ok = core.copy(text2);
          setExportStatus({ ok, key: ok ? "copied" : "tableExportFailed" });
          return;
        }
        const extension = exportFormat === "tsv" ? "tsv" : "csv";
        const mime = extension === "tsv" ? "text/tab-separated-values" : "text/csv";
        const downloaded = tryTableDownload(tableFileBase() + "." + extension, text2, mime);
        if (downloaded) {
          setExportStatus({ ok: true, key: "tableExportDownloaded" });
          return;
        }
        const copied = core.copy(text2);
        setExportStatus({ ok: copied, key: copied ? "tableExportFallback" : "tableExportFailed" });
      };
      useEffect(() => {
        if (!active) return void 0;
        return registerViewData(tree, "table", () => ({
          nodeId: node.id,
          path: nodePath2(tree, node),
          columns: displayColumns.map((column) => ({ id: column.id, label: column.label })),
          rows: sortedRows.map((row) => row.value),
          tableRows: sortedRows,
          sort: sort.key ? { key: sort.key, dir: sort.dir } : null,
          filtered: !!filteredRowIds || hasColumnFilters,
          columnFiltered: hasColumnFilters
        }));
      }, [tree, node, active, sortedRows, displayColumns, sort, filteredRowIds, hasColumnFilters]);
      useEffect(() => {
        if (!persistLayout || resizingId || dragId) return;
        const saved = saveTableLayout(
          layoutId,
          {
            order: effectiveOrder,
            pinned: Array.from(pinned),
            widths: customWidths
          },
          info.columns
        );
        setLayoutError(!saved);
      }, [persistLayout, layoutId, effectiveOrder, pinned, customWidths, resizingId, dragId, info]);
      useEffect(() => {
        if (!resizingId) return void 0;
        const onMove = (event) => {
          const resize = resizeRef.current;
          if (!resize) return;
          const delta = (Number.isFinite(Number(event.clientX)) ? Number(event.clientX) : resize.startX) - resize.startX;
          const width = Math.max(56, Math.min(900, Math.round(resize.startWidth + delta)));
          setCustomWidths(
            (previous) => previous[resize.id] === width ? previous : Object.assign({}, previous, { [resize.id]: width })
          );
          setWidths((previous) => {
            if (previous.columns[resize.id] === width) return previous;
            return {
              index: previous.index,
              columns: Object.assign({}, previous.columns, { [resize.id]: width })
            };
          });
        };
        const stop = () => {
          resizeRef.current = null;
          setResizingId(null);
        };
        if (typeof window === "undefined" || typeof window.addEventListener !== "function") return void 0;
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", stop);
        window.addEventListener("pointercancel", stop);
        return () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", stop);
          window.removeEventListener("pointercancel", stop);
        };
      }, [resizingId]);
      useEffect(() => {
        if (!dragId) return void 0;
        const clearHint = () => {
          const drag = dragRef.current;
          if (drag && drag.targetId !== null) {
            drag.targetId = null;
            setDropHint(null);
          }
        };
        const onMove = (event) => {
          const drag = dragRef.current;
          if (!drag || typeof document === "undefined" || typeof document.elementFromPoint !== "function") return;
          const element = document.elementFromPoint(event.clientX, event.clientY);
          const th = element && typeof element.closest === "function" ? element.closest("[data-col-id]") : null;
          const targetId = th ? th.getAttribute("data-col-id") : null;
          if (!targetId || targetId === drag.id || orderRef.current.indexOf(targetId) < 0 || pinnedRef.current.has(targetId) !== pinnedRef.current.has(drag.id)) {
            clearHint();
            return;
          }
          const rect = th.getBoundingClientRect();
          const before = event.clientX < rect.left + rect.width / 2;
          if (drag.targetId !== targetId || drag.before !== before) {
            drag.targetId = targetId;
            drag.before = before;
            setDropHint({ targetId, before });
          }
        };
        const stop = (commit) => {
          const drag = dragRef.current;
          dragRef.current = null;
          setDragId(null);
          setDropHint(null);
          if (commit && drag && drag.targetId) {
            setOrder(
              (previous) => moveColumn(reconcileColumnOrder(info.columns, previous), drag.id, drag.targetId, drag.before)
            );
          }
        };
        const onUp = () => stop(true);
        const onCancel = () => stop(false);
        const onKey = (event) => {
          if (event && event.key === "Escape") stop(false);
        };
        if (typeof window === "undefined" || typeof window.addEventListener !== "function") return void 0;
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onCancel);
        window.addEventListener("keydown", onKey);
        return () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onCancel);
          window.removeEventListener("keydown", onKey);
        };
      }, [dragId, info]);
      useLayoutEffect(() => {
        const measure = () => {
          const next = { index: customWidths["#"] || 44, columns: {} };
          const indexEl = headRefs.current.get("#");
          if (customWidths["#"] == null && indexEl) {
            const width = indexEl.getBoundingClientRect().width;
            if (width > 0) next.index = width;
          }
          let measured = customWidths["#"] != null ? 1 : 0;
          for (let i = 0; i < effectiveOrder.length; i++) {
            const id = effectiveOrder[i];
            if (typeof customWidths[id] === "number") {
              next.columns[id] = customWidths[id];
              measured++;
              continue;
            }
            const el = headRefs.current.get(id);
            if (!el) continue;
            const width = el.getBoundingClientRect().width;
            if (width > 0) {
              next.columns[id] = width;
              measured++;
            }
          }
          if (!measured) return;
          setWidths((previous) => sameWidths(previous, next) ? previous : next);
        };
        measure();
        let observer = null;
        if (typeof ResizeObserver !== "undefined" && tableWrapRef.current) {
          observer = new ResizeObserver(measure);
          observer.observe(tableWrapRef.current);
        } else if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
          window.addEventListener("resize", measure);
        }
        return () => {
          if (observer) observer.disconnect();
          else if (typeof window !== "undefined" && typeof window.removeEventListener === "function") {
            window.removeEventListener("resize", measure);
          }
        };
      }, [info, effectiveOrder, pinned, customWidths]);
      const pinnedIds = [];
      for (let i = 0; i < effectiveOrder.length; i++) {
        if (pinned.has(effectiveOrder[i])) pinnedIds.push(effectiveOrder[i]);
      }
      const offsets = /* @__PURE__ */ new Map();
      let stickyLeft = widths.index || 44;
      for (let i = 0; i < pinnedIds.length; i++) {
        offsets.set(pinnedIds[i], stickyLeft);
        stickyLeft += widths.columns[pinnedIds[i]] || 0;
      }
      const lastPinnedId = pinnedIds.length ? pinnedIds[pinnedIds.length - 1] : null;
      const path = nodePath2(tree, node);
      const handlers = {
        setRef: setHeadRef,
        toggleSort,
        togglePin,
        dragStart: startColumnDrag,
        moveKey: moveColumnByKey,
        resizeStart: resizeColumnStart,
        resizeReset: resizeColumnReset,
        resizeKey: resizeColumnByKey,
        filterInputRef,
        setFilter: setColumnFilter,
        clearFilter: (id) => {
          setColumnFilter(id, "");
          const input = filterInputRef.current;
          if (input && typeof input.focus === "function") input.focus();
        },
        toggleFilter: toggleFilterPopover,
        closeFilter: () => closeFilterPopover(true)
      };
      const head = h8(
        "div",
        { className: C2 + "-table-head" },
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-btn",
            onClick: onBack
          },
          "← " + (nested ? t("tableBackLevel") : t("tableBack"))
        ),
        h8("span", { className: C2 + "-table-path", title: path }, path),
        h8(
          "span",
          { className: C2 + "-table-meta" },
          info.rows.length + " " + t("tableRows") + " · " + info.columns.length + " " + t("tableCols")
        )
      );
      const controls = h8(
        "div",
        { className: C2 + "-table-controls", "data-table-controls": "true" },
        h8(
          "label",
          { className: C2 + "-table-persist", title: t("tablePersistHint") },
          h8("input", {
            type: "checkbox",
            checked: persistLayout,
            "data-table-persist-layout": "true",
            "aria-label": t("tablePersistLayout"),
            onChange: toggleLayoutPersistence
          }),
          h8("span", null, t("tablePersistLayout"))
        ),
        h8(
          "div",
          { className: C2 + "-table-export", "data-table-export": "true" },
          h8(
            "select",
            {
              className: C2 + "-table-export-select",
              value: exportFormat,
              "data-table-export-format": "true",
              "aria-label": t("tableExportFormat"),
              title: t("tableExportFormat"),
              onChange: (event) => {
                setExportFormat(event && event.target && event.target.value === "tsv" ? "tsv" : "csv");
                setExportStatus(null);
              }
            },
            [h8("option", { key: "csv", value: "csv" }, "CSV"), h8("option", { key: "tsv", value: "tsv" }, "TSV")]
          ),
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-btn",
              "data-table-export-copy": "true",
              title: t("tableExportCopy") + " " + exportFormat.toUpperCase(),
              onClick: () => exportTable("copy")
            },
            t("tableExportCopy") + " " + exportFormat.toUpperCase()
          ),
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-btn",
              "data-table-export-download": "true",
              title: t("tableExportDownload") + " " + exportFormat.toUpperCase(),
              onClick: () => exportTable("download")
            },
            t("tableExportDownload") + " " + exportFormat.toUpperCase()
          )
        ),
        hasColumnFilters ? h8(
          "button",
          {
            type: "button",
            className: C2 + "-btn " + C2 + "-table-clear-filters",
            "data-table-clear-filters": "true",
            onClick: clearColumnFilters
          },
          t("tableClearFilters")
        ) : null,
        exportStatus ? h8(
          "span",
          {
            className: C2 + "-table-export-status",
            "data-error": exportStatus.ok ? "false" : "true",
            "data-table-export-status": "true",
            role: exportStatus.ok ? "status" : "alert"
          },
          t(exportStatus.key)
        ) : null,
        layoutError ? h8(
          "span",
          {
            className: C2 + "-table-export-status",
            "data-error": "true",
            "data-layout-error": "true",
            role: "alert"
          },
          t("tableStorageError")
        ) : null
      );
      const headRow = h8("tr", null, [
        h8(
          "th",
          {
            key: "#",
            ref: (el) => setHeadRef("#", el),
            className: C2 + "-th " + C2 + "-th-idx" + (lastPinnedId === null ? " " + C2 + "-pin-edge" : ""),
            scope: "col",
            style: customWidths["#"] == null ? void 0 : {
              width: customWidths["#"] + "px",
              minWidth: customWidths["#"] + "px",
              maxWidth: customWidths["#"] + "px"
            }
          },
          "#",
          h8("span", {
            role: "separator",
            className: C2 + "-th-resize",
            "data-col-resize": "#",
            "aria-orientation": "vertical",
            "aria-label": t("tableResizeColumn"),
            title: t("tableResizeColumn"),
            tabIndex: 0,
            onPointerDown: (event) => handlers.resizeStart(event, "#"),
            onDoubleClick: (event) => {
              if (event && typeof event.stopPropagation === "function") event.stopPropagation();
              handlers.resizeReset("#");
            },
            onKeyDown: (event) => handlers.resizeKey(event, "#")
          })
        ),
        ...displayColumns.map(
          (column, index) => tableHeadButton(
            column,
            sort,
            pinned.has(column.id),
            {
              offset: pinned.has(column.id) ? offsets.get(column.id) : null,
              pinEdge: column.id === lastPinnedId,
              dragging: dragId === column.id,
              drop: dropHint && dropHint.targetId === column.id ? dropHint.before ? "before" : "after" : null,
              resizing: resizingId === column.id,
              width: customWidths[column.id] == null ? null : customWidths[column.id],
              filterValue: columnFilters[column.id] || "",
              filterActive: typeof columnFilters[column.id] === "string" && columnFilters[column.id].trim().length > 0,
              filterOpen: filterOpenId === column.id,
              filterEnd: index === displayColumns.length - 1
            },
            t,
            handlers
          )
        )
      ]);
      const bodyRows = visible.map(
        (row) => h8(
          "tr",
          {
            key: row.id,
            className: C2 + "-tr",
            "data-row": "true"
          },
          [
            h8(
              "td",
              {
                key: "#",
                className: C2 + "-td " + C2 + "-td-idx" + (lastPinnedId === null ? " " + C2 + "-pin-edge" : ""),
                style: customWidths["#"] == null ? void 0 : {
                  width: customWidths["#"] + "px",
                  minWidth: customWidths["#"] + "px",
                  maxWidth: customWidths["#"] + "px"
                }
              },
              h8(
                "button",
                {
                  type: "button",
                  className: C2 + "-row-btn",
                  title: t("copyRow"),
                  "data-copied": copiedRow === row.id ? "true" : "false",
                  onClick: () => {
                    if (core.copy(JSON.stringify(row.value, null, 2))) setCopiedRow(row.id);
                  }
                },
                copiedRow === row.id ? "✓" : String(row.index)
              )
            ),
            ...displayColumns.map((column) => {
              const cell = row.cells.get(column.id);
              const cellPinned = pinned.has(column.id);
              const cellClass = C2 + "-td" + (cellPinned ? " " + C2 + "-td-pin" : "") + (column.id === lastPinnedId ? " " + C2 + "-pin-edge" : "");
              const customWidth = customWidths[column.id];
              const cellStyle = cellPinned || customWidth != null ? Object.assign(
                {},
                cellPinned ? { left: offsets.get(column.id) + "px" } : null,
                customWidth == null ? null : { width: customWidth + "px", minWidth: customWidth + "px", maxWidth: customWidth + "px" }
              ) : void 0;
              if (!cell) {
                return h8(
                  "td",
                  { key: column.id, className: cellClass, style: cellStyle },
                  h8("span", { className: C2 + "-table-empty" }, "—")
                );
              }
              const container = isContainer2(cell);
              if (container) {
                const count = cell.kind === "array" ? cell.value.length : Object.keys(cell.value).length;
                const preview = containerPreview2(cell.value, cell.kind);
                const subtable = typeof onOpenChild === "function" && cachedIsObjectArray(tree, cell);
                return h8(
                  "td",
                  {
                    key: column.id,
                    className: cellClass,
                    style: cellStyle
                  },
                  h8(
                    "button",
                    {
                      type: "button",
                      className: C2 + "-table-cell",
                      title: (subtable ? t("tableOpenSubtable") : t("tableCellDetails")) + " · " + tableCellTitle(cell),
                      "data-cell-container": cell.kind,
                      "data-subtable": subtable ? "true" : "false",
                      onClick: (event) => {
                        if (event && typeof event.stopPropagation === "function") event.stopPropagation();
                        if (subtable) {
                          onOpenChild(cell.id);
                          return;
                        }
                        setCopiedDetail(false);
                        setDetail({ node: cell, column: column.label, rowId: row.id });
                      }
                    },
                    h8(
                      "span",
                      { className: C2 + "-table-cell-kind" },
                      subtable ? "▦" : cell.kind === "array" ? "[…]" : "{…}"
                    ),
                    h8(
                      "span",
                      { className: C2 + "-table-cell-count" },
                      count + " " + t(cell.kind === "array" ? "tableItems" : "tableFields")
                    ),
                    preview ? h8("span", { className: C2 + "-table-cell-preview" }, preview) : null
                  )
                );
              }
              return h8(
                "td",
                {
                  key: column.id,
                  className: cellClass,
                  style: cellStyle,
                  title: tableCellTitle(cell)
                },
                h8(
                  "span",
                  {
                    className: C2 + "-prim" + (container ? " " + C2 + "-table-container" : ""),
                    "data-kind": cell.kind
                  },
                  tableCellText(cell)
                )
              );
            })
          ]
        )
      );
      if (!bodyRows.length && (filteredRowIds || hasColumnFilters)) {
        bodyRows.push(
          h8(
            "tr",
            { key: "__no_match", className: C2 + "-tr " + C2 + "-table-nomatch" },
            h8(
              "td",
              { className: C2 + "-td", colSpan: displayColumns.length + 1, "data-table-no-match": "true" },
              t("noMatch")
            )
          )
        );
      }
      const table = h8(
        "div",
        { className: C2 + "-table-wrap", ref: tableWrapRef },
        h8("table", { className: C2 + "-table" }, h8("thead", null, headRow), h8("tbody", null, bodyRows))
      );
      const rowCounts = [visible.length];
      if (columnFilteredRows.length !== rowSource.length) rowCounts.push(columnFilteredRows.length);
      if (filteredRowIds) rowCounts.push(rowSource.length);
      rowCounts.push(info.rows.length);
      const foot = h8(
        "div",
        { className: C2 + "-table-foot" },
        h8("span", null, rowCounts.join(" / ") + " " + t("tableRows")),
        info.truncated ? h8(
          "span",
          { className: C2 + "-table-truncated", title: t("tableColumnsTruncated") },
          t("tableColumnsTruncated")
        ) : null,
        sortedRows.length > visible.length ? h8(
          "button",
          {
            type: "button",
            className: C2 + "-btn",
            onClick: () => setLimit((value) => value + 200)
          },
          t("tableMore")
        ) : null
      );
      const detailPath = detail ? nodePath2(tree, detail.node) : "";
      const detailPretty = detail ? JSON.stringify(detail.node.value, null, 2) : "";
      const detailView = detail ? h8(
        "div",
        {
          className: C2 + "-table-detail",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": t("tableCellDetails"),
          "data-table-detail": "true",
          onClick: () => setDetail(null)
        },
        h8(
          "div",
          {
            className: C2 + "-detail-panel",
            onClick: (event) => {
              if (event && typeof event.stopPropagation === "function") event.stopPropagation();
            }
          },
          h8(
            "div",
            { className: C2 + "-detail-head" },
            h8(
              "div",
              { className: C2 + "-detail-title" },
              h8("span", null, t("tableCellDetails") + " · " + detail.column),
              h8("span", { className: C2 + "-detail-path", title: detailPath }, detailPath)
            ),
            h8(
              "div",
              { className: C2 + "-detail-actions" },
              h8(
                "button",
                {
                  type: "button",
                  className: C2 + "-copy",
                  title: t("copyJson"),
                  "data-detail-copy": "true",
                  onClick: () => {
                    if (core.copy(detailPretty)) setCopiedDetail(true);
                  }
                },
                copiedDetail ? t("copied") : t("copyJson")
              ),
              onReveal ? h8(
                "button",
                {
                  type: "button",
                  className: C2 + "-copy",
                  title: t("locateTree"),
                  "data-detail-reveal": "true",
                  onClick: () => {
                    const id = detail.node.id;
                    setDetail(null);
                    onReveal(id);
                  }
                },
                t("locateTree")
              ) : null,
              h8(
                "button",
                {
                  type: "button",
                  className: C2 + "-copy",
                  title: t("close"),
                  "aria-label": t("close"),
                  "data-detail-close": "true",
                  onClick: () => setDetail(null)
                },
                "×"
              )
            )
          ),
          h8("pre", { className: C2 + "-detail-json" }, highlightJson(detailPretty))
        )
      ) : null;
      return h8("div", { className: C2 + "-table-panel", "data-table": "true" }, head, controls, table, foot, detailView);
    }
    function pluginTableCandidate(core2) {
      const tree = core2.getTree();
      if (!tree) return null;
      const selected = core2.getSelectedNode();
      if (selected && cachedIsObjectArray(tree, selected)) return selected;
      const root = tree.nodes[tree.rootId];
      return root && cachedIsObjectArray(tree, root) ? root : null;
    }
    function TableRowButton({ core: core2, node, t }) {
      const label = (t || core2.translate)("viewTable");
      return h8(
        "button",
        {
          type: "button",
          className: C2 + "-table-rowbtn",
          title: label,
          "aria-label": label,
          tabIndex: -1,
          onClick: (event) => {
            if (event && typeof event.stopPropagation === "function") event.stopPropagation();
            if (typeof core2.enterView === "function") core2.enterView("table", node.id);
          }
        },
        tableGlyph()
      );
    }
    function TableViewMode(props) {
      const { tree, core: core2, t, onExit, filter } = props;
      const filterMatches = filter && filter.matches instanceof Set ? filter.matches : null;
      const [rootId] = useState(() => {
        const candidate = pluginTableCandidate(core2);
        return candidate ? candidate.id : -1;
      });
      const [stack, setStack] = useState(() => rootId >= 0 ? [rootId] : []);
      const rootNode = rootId >= 0 && tree && tree.nodes[rootId] && cachedIsObjectArray(tree, tree.nodes[rootId]) ? tree.nodes[rootId] : null;
      useEffect(() => {
        if (!rootNode) onExit();
      }, [rootNode, onExit]);
      if (!rootNode) return null;
      const valid = stack.filter((id) => tree && tree.nodes[id] && cachedIsObjectArray(tree, tree.nodes[id]));
      const chain = valid.length ? valid : [rootId];
      const reveal = (id) => {
        const target = tree.nodes[id];
        const path = target ? nodePath2(tree, target) : "";
        onExit();
        if (path) core2.selectPath(path);
      };
      return h8(
        "div",
        { className: C2 + "-table-stack" },
        chain.map((id, index) => {
          const node = tree.nodes[id];
          if (!node || !cachedIsObjectArray(tree, node)) return null;
          const active = index === chain.length - 1;
          return h8(
            "div",
            {
              key: id + ":" + index,
              className: C2 + "-table-pane",
              "data-active": active ? "true" : "false",
              "aria-hidden": active ? void 0 : "true"
            },
            h8(TableView, {
              tree,
              node,
              t,
              filterMatches,
              active,
              nested: index > 0,
              onBack: () => {
                if (index === 0) onExit();
                else setStack((previous) => previous.slice(0, -1));
              },
              onReveal: reveal,
              onOpenChild: (childId) => {
                if (!tree.nodes[childId] || !cachedIsObjectArray(tree, tree.nodes[childId])) return;
                setStack((previous) => [...previous.slice(0, index + 1), childId]);
              }
            })
          );
        })
      );
    }
    function featureCss2(prefix) {
      return `
.${C2}-table-stack{flex:1 1 auto;min-height:0;min-width:0;display:flex;flex-direction:column}
.${C2}-table-rowbtn{flex:none;align-self:flex-start;margin-top:1px;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;margin-left:2px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-brand-primary);cursor:pointer;opacity:.55;transition:opacity .12s ease,background-color .12s ease,color .12s ease}
.${C2}-row:hover .${C2}-table-rowbtn,.${C2}-row:focus-within .${C2}-table-rowbtn{opacity:1}
.${C2}-table-rowbtn:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C2}-table-rowbtn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-1px}
.${C2}-table-pane{flex:1 1 auto;min-height:0;min-width:0;display:flex;flex-direction:column}
.${C2}-table-pane[data-active="false"]{display:none}
.${C2}-table-panel{position:relative;flex:1 1 auto;min-height:0;min-width:0;display:flex;flex-direction:column}
.${C2}-table-head{flex:none;display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);min-width:0}
.${C2}-table-path{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-secondary);font-size:11px}
.${C2}-table-meta{flex:none;color:var(--jt-label-tertiary);font-size:10.5px;font-variant-numeric:tabular-nums;white-space:nowrap}
.${C2}-table-controls{flex:none;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:4px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);color:var(--jt-label-secondary);font-size:11px;min-width:0}
.${C2}-table-controls .${C2}-btn{height:22px;padding:0 8px;font-size:11px}
.${C2}-table-controls .${C2}-btn:disabled{opacity:.45;cursor:default}
.${C2}-table-controls .${C2}-table-clear-filters{flex:none}
.${C2}-table-persist{display:inline-flex;align-items:center;gap:3px;white-space:nowrap;cursor:pointer;user-select:none}
.${C2}-table-persist input{margin:0;accent-color:var(--jt-brand-primary)}
.${C2}-table-export{display:inline-flex;align-items:center;gap:4px}
.${C2}-table-export-select{height:22px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:inherit;font:inherit;font-size:11px;padding:0 4px}
.${C2}-table-export-status{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:240px}
.${C2}-table-export-status[data-error="true"]{color:var(--jt-state-error-primary)}
.${C2}-table-wrap{flex:1 1 auto;min-height:0;overflow:auto}
.${C2}-table{border-collapse:separate;border-spacing:0;width:max-content;min-width:100%;font-size:12px}
.${C2}-th{position:sticky;top:0;z-index:2;background:var(--jt-bg-layer-1);border-bottom:1px solid var(--jt-border-l1);padding:0;white-space:nowrap}
.${C2}-th-pin{position:sticky;z-index:4}
.${C2}-th-idx{position:sticky;left:0;z-index:3;width:44px;min-width:44px;color:var(--jt-label-tertiary);font-size:10px;font-weight:500;text-align:center;padding:6px 4px}
.${C2}-th-inner{display:flex;align-items:center;min-width:0}
.${C2}-th-btn{display:flex;align-items:center;gap:4px;flex:1 1 auto;min-width:0;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;font-weight:600;padding:6px 4px 6px 10px;cursor:pointer;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${C2}-th-label{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left}
.${C2}-th-btn:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C2}-sort{color:var(--jt-brand-primary);font-size:9px}
.${C2}-th-tools{flex:none;display:flex;align-items:center;padding-right:4px;opacity:.55}
.${C2}-th-tools-active{opacity:1}
.${C2}-th:hover .${C2}-th-tools,.${C2}-th:focus-within .${C2}-th-tools{opacity:1}
.${C2}-th-filter-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;width:20px;height:22px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;line-height:1;cursor:pointer}
.${C2}-th-filter-btn:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C2}-th-filter-btn:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C2}-th-filter-btn[data-active="true"]{color:var(--jt-brand-primary)}
.${C2}-th-filter-btn[data-active="true"]::after{content:'';position:absolute;top:3px;right:3px;width:4px;height:4px;border-radius:50%;background:var(--jt-brand-primary)}
.${C2}-th-pin-btn,.${C2}-th-grip{display:inline-flex;align-items:center;justify-content:center;width:20px;height:22px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;font-size:10px;line-height:1;cursor:pointer}
.${C2}-th-pin-btn:hover,.${C2}-th-grip:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C2}-th-pin-btn:focus-visible,.${C2}-th-grip:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C2}-th-pin .${C2}-th-pin-btn{color:var(--jt-brand-primary);opacity:1}
.${C2}-th-grip{cursor:grab;touch-action:none;letter-spacing:-1px}
.${C2}-th-grip:active{cursor:grabbing}
.${C2}-th-resize{position:absolute;top:0;right:-3px;bottom:0;width:7px;cursor:col-resize;touch-action:none;z-index:4}
.${C2}-th-resize::after{content:'';position:absolute;top:5px;bottom:5px;left:3px;width:1px;background:transparent;transition:background-color .12s ease}
.${C2}-th:last-child .${C2}-th-resize{right:0}
.${C2}-th:last-child .${C2}-th-resize::after{left:auto;right:0}
.${C2}-th:last-child.${C2}-pin-edge::after{right:0}
.${C2}-th:last-child.${C2}-th-drop-after::before{right:0}
.${C2}-th:hover .${C2}-th-resize::after,.${C2}-th-resize:hover::after,.${C2}-th-resizing .${C2}-th-resize::after{background:var(--jt-brand-primary)}
.${C2}-th-resizing{cursor:col-resize;user-select:none}
.${C2}-filter-pop{position:absolute;top:calc(100% + 2px);left:0;z-index:8;display:flex;align-items:center;gap:4px;box-sizing:border-box;width:max-content;min-width:170px;max-width:260px;padding:6px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base);box-shadow:0 4px 14px rgba(0,0,0,.16);white-space:nowrap}
.${C2}-filter-pop-end{left:auto;right:0}
.${C2}-filter-pop-input{box-sizing:border-box;flex:1 1 auto;width:160px;min-width:110px;height:24px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:11px;padding:2px 6px}
.${C2}-filter-pop-input::placeholder{color:var(--jt-label-tertiary);opacity:.8}
.${C2}-filter-pop-input:focus{outline:2px solid var(--jt-brand-primary);outline-offset:-1px}
.${C2}-filter-pop-clear{flex:none;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:14px;line-height:1;cursor:pointer}
.${C2}-filter-pop-clear:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C2}-filter-pop-clear:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C2}-table-nomatch .${C2}-td{text-align:center;color:var(--jt-label-tertiary);padding:18px 10px}
.${C2}-th-dragging{opacity:.45}
.${C2}-th-drop-before::before,.${C2}-th-drop-after::before{content:'';position:absolute;top:2px;bottom:2px;width:2px;z-index:5;background:var(--jt-brand-primary);pointer-events:none}
.${C2}-th-drop-before::before{left:-1px}
.${C2}-th-drop-after::before{right:-1px}
.${C2}-th.${C2}-pin-edge::after{content:'';position:absolute;top:0;right:-1px;bottom:0;width:1px;background:var(--jt-border-l1);box-shadow:0 0 6px rgba(0,0,0,.12);pointer-events:none;z-index:2}
.${C2}-td.${C2}-pin-edge{box-shadow:inset -1px 0 0 var(--jt-border-l1),7px 0 7px -7px rgba(0,0,0,.16)}
.${C2}-tr:hover .${C2}-td{background:var(--jt-bg-layer-1)}
.${C2}-td{padding:5px 10px;border-bottom:1px solid color-mix(in srgb,var(--jt-border-l1) 55%,transparent);max-width:320px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:middle}
.${C2}-td-pin{position:sticky;z-index:1;background:var(--jt-bg-base)}
.${C2}-tr:hover .${C2}-td-pin{background:var(--jt-bg-layer-1)}
.${C2}-td-idx{position:sticky;left:0;z-index:1;width:44px;min-width:44px;padding:2px 4px;background:var(--jt-bg-base);text-align:center}
.${C2}-tr:hover .${C2}-td-idx{background:var(--jt-bg-layer-1)}
.${C2}-row-btn{display:inline-flex;align-items:center;justify-content:center;min-width:32px;height:20px;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;font-size:10.5px;font-variant-numeric:tabular-nums;cursor:pointer;padding:0 4px}
.${C2}-row-btn:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C2}-row-btn[data-copied="true"]{color:var(--jt-state-success-primary)}
.${C2}-td .${C2}-prim{display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom}
.${C2}-table-container{color:var(--jt-label-secondary);font-size:11px}
.${C2}-table-cell{display:flex;align-items:center;gap:5px;width:100%;min-width:0;padding:0;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;text-align:left;cursor:pointer}
.${C2}-table-cell:hover{color:var(--jt-label-primary)}
.${C2}-table-cell-kind{flex:none;color:var(--jt-brand-primary);font-weight:600}
.${C2}-table-cell-count{flex:none;color:var(--jt-label-secondary)}
.${C2}-table-cell-preview{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.72}
.${C2}-table-detail{position:absolute;inset:0;z-index:6;display:flex;justify-content:flex-end;background:color-mix(in srgb,var(--jt-bg-base) 35%,transparent)}
.${C2}-detail-panel{display:flex;flex-direction:column;width:min(520px,94%);height:100%;min-height:0;background:var(--jt-bg-base);border-left:1px solid var(--jt-border-l1);box-shadow:-8px 0 24px rgba(0,0,0,.16)}
.${C2}-detail-head{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);min-width:0}
.${C2}-detail-title{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;font-size:12px;font-weight:600}
.${C2}-detail-path{font-weight:400;font-size:10.5px;color:var(--jt-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${C2}-detail-actions{flex:none;display:flex;align-items:center;gap:4px}
.${C2}-detail-json{flex:1 1 auto;min-height:0;margin:0;padding:12px 14px;overflow:auto;font-family:inherit;font-size:12px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:2}
.${C2}-table-empty{color:var(--jt-label-tertiary)}
.${C2}-table-foot{flex:none;display:flex;align-items:center;gap:8px;padding:5px 10px;border-top:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:11px;color:var(--jt-label-secondary)}
.${C2}-table-truncated{color:var(--jt-label-tertiary);font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
`;
    }
    core.styles.add(featureCss2(C2));
    const stopMode = core.viewModes.add({
      id: "table",
      order: 20,
      label: (context) => context.t("viewTable"),
      title: (context) => context.t("viewTable"),
      icon: () => tableGlyph(),
      available: () => !!pluginTableCandidate(core),
      unavailableReason: (context) => context.t("tableUnavailable"),
      enter: () => {
        const candidate = pluginTableCandidate(core);
        if (!candidate) return;
        const selected = core.getSelectedNode();
        if (!selected || selected.id !== candidate.id) {
          const tree = core.getTree();
          if (tree) core.selectPath(nodePath2(tree, candidate));
        }
      },
      render: (context) => h8(TableViewMode, {
        tree: context.tree,
        core,
        t: context.t,
        onExit: context.exit,
        filter: context.filter
      })
    });
    const stopRowAction = core.rowActions.add({
      id: "table-view-row",
      when: (currentCore, node) => {
        const tree = currentCore.getTree();
        return !!tree && !!node && cachedIsObjectArray(tree, node);
      },
      render: (context) => h8(TableRowButton, {
        core,
        node: context.node,
        t: context.t
      })
    });
    return () => {
      try {
        stopRowAction();
      } catch (error) {
      }
      try {
        stopMode();
      } catch (error) {
      }
    };
  }
};

// src/client/result-kit.js
var import_react = __toESM(require("react"), 1);
var h = import_react.default.createElement;
function paneTitle(entry, context) {
  const value = typeof entry.title === "function" ? entry.title(context) : entry.title;
  if (typeof value === "string" && value) return value;
  if (typeof entry.label === "string" && entry.label) return entry.label;
  return entry.id || "";
}
function ResultPanel(props) {
  const C2 = props.classNamePrefix || "json-tree-kit";
  const {
    id,
    title,
    icon,
    summary,
    actions,
    toolbar,
    children,
    empty,
    emptyText,
    status,
    statusError,
    statusAttrs,
    onClose,
    closeAttrs,
    className,
    bodyClassName,
    panelAttrs,
    bodyAttrs,
    bodyRef
  } = props;
  const rootAttrs = Object.assign(
    {
      className: C2 + "-resultpanel" + (className ? " " + className : ""),
      "data-result-panel": id || "true",
      "data-json-tree-result": id || "true",
      "aria-label": typeof title === "string" ? title : void 0
    },
    panelAttrs || {}
  );
  const summaryList = Array.isArray(summary) ? summary : summary != null ? [summary] : [];
  const actionList = Array.isArray(actions) ? actions : actions != null ? [actions] : [];
  const closeProps = Object.assign(
    {
      type: "button",
      className: C2 + "-resultclose",
      "data-result-close": "true",
      title: "Close",
      "aria-label": "Close",
      onClick: onClose
    },
    closeAttrs || {}
  );
  const hasHeader = title != null || icon != null || summaryList.length > 0 || actionList.length > 0 || onClose;
  const hasFooter = status !== void 0;
  return h(
    "section",
    rootAttrs,
    hasHeader ? h(
      "div",
      { className: C2 + "-resulthead" },
      icon != null ? h("span", { className: C2 + "-resultbadge", "aria-hidden": "true" }, icon) : null,
      title != null ? h("span", { className: C2 + "-resulttitle" }, title) : null,
      summaryList.length > 0 ? h("span", { className: C2 + "-resultsummary" }, summaryList) : null,
      h("span", { className: C2 + "-resultspacer" }),
      actionList.length > 0 ? h("span", { className: C2 + "-resultactions" }, actionList) : null,
      onClose ? h("button", closeProps, "×") : null
    ) : null,
    toolbar != null ? h("div", { className: C2 + "-resultbar" }, toolbar) : null,
    h(
      "div",
      {
        className: C2 + "-resultbody" + (bodyClassName ? " " + bodyClassName : ""),
        "data-result-body": "true",
        ref: bodyRef,
        ...bodyAttrs || {}
      },
      empty ? h("div", { className: C2 + "-resultempty", "data-result-empty": "true" }, emptyText) : children
    ),
    hasFooter ? h(
      "div",
      { className: C2 + "-resultfoot" },
      h(
        "span",
        Object.assign(
          {
            className: C2 + "-resultstatus",
            role: "status",
            "aria-live": "polite",
            "data-error": statusError ? "true" : "false"
          },
          statusAttrs || {}
        ),
        status
      )
    ) : null
  );
}
function ResultPane(props) {
  const { C: C2, entry, context, active, uid } = props;
  const paneContext = Object.assign({}, context, { core: entry.core, panel: true, resultActive: active });
  let content = null;
  if (typeof entry.render === "function") {
    try {
      content = entry.render(paneContext);
    } catch (error) {
      if (context && typeof context.onError === "function") context.onError(entry.owner || "page", error);
    }
  }
  return h(
    "div",
    {
      className: C2 + "-resultpane",
      role: "tabpanel",
      id: C2 + "-result-pane-" + uid + "-" + entry.id,
      "aria-labelledby": C2 + "-result-tab-" + uid + "-" + entry.id,
      hidden: !active,
      "data-result-pane": entry.id,
      "data-active": active ? "true" : "false"
    },
    content
  );
}
function ResultDock(props) {
  const C2 = props.classNamePrefix || "json-tree-kit";
  const { controller, entries, context, t } = props;
  const translate = typeof t === "function" ? t : (key2) => key2;
  const state = import_react.default.useSyncExternalStore(controller.subscribe, controller.getState, controller.getState);
  const dockRef = import_react.default.useRef(null);
  const mountedRef = import_react.default.useRef(/* @__PURE__ */ new Set());
  const uid = typeof import_react.default.useId === "function" ? import_react.default.useId() : "0";
  const list = Array.isArray(entries) ? entries : [];
  const ids = list.map((entry) => entry.id);
  const idsKey = ids.join("\0");
  const existing = state.activeId && list.some((entry) => entry.id === state.activeId) ? state.activeId : null;
  const fallback = list.find((entry) => entry.default === true) || list[0] || null;
  const activeId = existing || (fallback ? fallback.id : null);
  const collapsed = state.collapsed || !activeId;
  import_react.default.useEffect(() => {
    if (typeof controller.reconcile === "function") controller.reconcile(ids);
  }, [idsKey, controller]);
  if (list.length === 0) return null;
  if (activeId) mountedRef.current.add(activeId);
  const toggleCollapsed = () => {
    if (!state.activeId && activeId) controller.activate(activeId);
    else controller.toggle();
  };
  const maxDockHeight = () => {
    const dock = dockRef.current;
    const root = dock && dock.parentElement;
    if (!root || !root.clientHeight) return 900;
    const treeScroll = Array.from(root.children).find((child) => child.classList.contains(C2 + "-scroll"));
    if (!treeScroll) return Math.max(120, root.clientHeight - 120);
    let chromeHeight = 0;
    for (const child of Array.from(root.children)) {
      if (child === dock || child === treeScroll || child.tagName === "STYLE") continue;
      const childStyle = window.getComputedStyle(child);
      if (childStyle.position === "absolute" || childStyle.position === "fixed" || childStyle.display === "none")
        continue;
      chromeHeight += child.getBoundingClientRect().height + (parseFloat(childStyle.marginTop) || 0) + (parseFloat(childStyle.marginBottom) || 0);
    }
    return Math.max(120, Math.floor(root.clientHeight - chromeHeight - 120));
  };
  const onResizeStart = (event) => {
    if (event.button != null && event.button !== 0) return;
    const dock = dockRef.current;
    if (!dock) return;
    if (typeof event.preventDefault === "function") event.preventDefault();
    const startY = event.clientY;
    let startHeight = dock.getBoundingClientRect ? dock.getBoundingClientRect().height : 0;
    if (!startHeight) startHeight = dock.clientHeight || state.height || 220;
    const maxHeight = maxDockHeight();
    const move = (moveEvent) => {
      const next = startHeight + (startY - moveEvent.clientY);
      controller.setHeight(Math.max(96, Math.min(maxHeight, next)));
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  };
  const onResizeKey = (event) => {
    const key2 = event.key;
    if (key2 !== "ArrowUp" && key2 !== "ArrowDown" && key2 !== "Home" && key2 !== "End") return;
    if (typeof event.preventDefault === "function") event.preventDefault();
    if (collapsed) {
      if (key2 === "ArrowUp" || key2 === "Home" || key2 === "End") controller.expand();
      return;
    }
    const dock = dockRef.current;
    const current = dock && (dock.clientHeight || dock.getBoundingClientRect && dock.getBoundingClientRect().height) || state.height || 220;
    const maxHeight = maxDockHeight();
    if (key2 === "ArrowUp") controller.setHeight(Math.min(maxHeight, current + 24));
    else if (key2 === "ArrowDown") controller.setHeight(current <= 120 ? 96 : current - 24);
    else if (key2 === "Home") controller.setHeight(96);
    else if (key2 === "End") controller.setHeight(maxHeight);
  };
  const onTabKeyDown = (event, index) => {
    let next = -1;
    if (event.key === "ArrowRight") next = (index + 1) % list.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + list.length) % list.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = list.length - 1;
    if (next < 0) return;
    if (typeof event.preventDefault === "function") event.preventDefault();
    controller.activate(list[next].id);
    const bar = event.currentTarget && event.currentTarget.parentElement;
    const buttons = bar ? bar.querySelectorAll('[role="tab"]') : [];
    if (buttons[next] && typeof buttons[next].focus === "function") buttons[next].focus();
  };
  const tabs = list.map((entry, index) => {
    const title = paneTitle(entry, Object.assign({}, context, { core: entry.core }));
    const selected = entry.id === activeId;
    return h(
      "button",
      {
        key: entry.id,
        type: "button",
        role: "tab",
        id: C2 + "-result-tab-" + uid + "-" + entry.id,
        className: C2 + "-resulttab",
        "aria-selected": selected ? "true" : "false",
        "aria-controls": C2 + "-result-pane-" + uid + "-" + entry.id,
        tabIndex: selected ? 0 : -1,
        "data-result-tab": entry.id,
        title,
        onClick: () => {
          if (selected && collapsed) controller.expand();
          else controller.activate(entry.id);
        },
        onKeyDown: (event) => onTabKeyDown(event, index)
      },
      title
    );
  });
  const panes = list.filter((entry) => mountedRef.current.has(entry.id)).map(
    (entry) => h(ResultPane, {
      key: entry.id,
      C: C2,
      entry,
      context,
      active: entry.id === activeId && !collapsed,
      uid
    })
  );
  const style = !collapsed && state.height != null ? { height: state.height + "px" } : void 0;
  return h(
    "section",
    {
      ref: dockRef,
      className: C2 + "-resultdock",
      role: "region",
      "aria-label": translate("resultDock"),
      "data-result-dock": "true",
      "data-active-result": activeId || "",
      "data-collapsed": collapsed ? "true" : "false",
      style
    },
    h("div", {
      className: C2 + "-resultdockresizer",
      role: "separator",
      "aria-orientation": "horizontal",
      "aria-label": translate("resultResize"),
      "aria-valuenow": Math.round(state.height || 220),
      tabIndex: 0,
      title: translate("resultResize"),
      "data-result-resizer": "true",
      onPointerDown: onResizeStart,
      onDoubleClick: () => controller.setHeight(null),
      onKeyDown: onResizeKey
    }),
    h(
      "div",
      { className: C2 + "-resultdockbar" },
      h("div", { className: C2 + "-resulttabs", role: "tablist", "aria-label": translate("resultDock") }, tabs),
      h("span", { className: C2 + "-resultspacer" }),
      h(
        "button",
        {
          type: "button",
          className: C2 + "-resulttoggle",
          "data-result-toggle": "true",
          "aria-expanded": collapsed ? "false" : "true",
          title: translate(collapsed ? "resultExpand" : "resultCollapse"),
          "aria-label": translate(collapsed ? "resultExpand" : "resultCollapse"),
          onClick: toggleCollapsed
        },
        collapsed ? "▴" : "▾"
      )
    ),
    panes.length > 0 ? panes : null
  );
}

// plugins/search.js
var search_default = {
  id: "search",
  title: { zh: "搜索筛选", en: "Search & filter" },
  description: {
    zh: "按关键词搜索键、值或路径，并在树中高亮、定位匹配结果",
    en: "Search keys, values or paths and highlight or jump to matches in the tree"
  },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const { useState, useEffect, useRef } = core.React;
    function isContainer3(node) {
      return node.kind === "object" || node.kind === "array";
    }
    function nodePath3(tree, node) {
      const chain = [];
      let current = node;
      while (current && current.parentId >= 0) {
        chain.push(current);
        current = tree.nodes[current.parentId];
      }
      chain.reverse();
      let out = "";
      for (let i = 0; i < chain.length; i++) {
        const item = chain[i];
        if (item.inArray) {
          out += "[" + item.key + "]";
        } else {
          const key2 = String(item.key);
          if (/^[A-Za-z_$][\w$]*$/.test(key2)) out += (out ? "." : "") + key2;
          else out += "[" + JSON.stringify(key2) + "]";
        }
      }
      return out || "$";
    }
    function primitiveText2(node) {
      if (node.kind === "string") return JSON.stringify(node.value);
      if (node.kind === "null") return "null";
      return String(node.value);
    }
    function usePluginStore(controller2) {
      const [, force] = useState(0);
      useEffect(() => {
        let active = true;
        const unsubscribe = controller2.subscribe(() => {
          if (active) force((value) => value + 1);
        });
        return () => {
          active = false;
          if (typeof unsubscribe === "function") unsubscribe();
        };
      }, [controller2]);
      return controller2.getState();
    }
    const SEARCH_SLICE_MS = 8;
    const SEARCH_TIME_CHECK_MASK = 1023;
    const now = () => typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
    function createSearchScan(tree, options) {
      const needle = options.query.trim();
      if (!tree || !needle) {
        return { immediate: { needle, matches: null, error: false, matchIds: [], resultRows: [] } };
      }
      let re = null;
      if (options.useRegex) {
        try {
          re = new RegExp(needle, options.caseSensitive ? "" : "i");
        } catch (error) {
          return { immediate: { needle, matches: /* @__PURE__ */ new Set(), error: true, matchIds: [], resultRows: [] } };
        }
      }
      const lowerNeedle = options.caseSensitive ? needle : needle.toLowerCase();
      const test = (value) => {
        if (re) {
          re.lastIndex = 0;
          return re.test(value);
        }
        return (options.caseSensitive ? value : value.toLowerCase()).indexOf(lowerNeedle) >= 0;
      };
      const nodes = tree.nodes;
      const found = /* @__PURE__ */ new Set();
      const matchIds = [];
      const resultRows = [];
      let index = 0;
      let finished = false;
      const step = (budgetMs) => {
        const started = now();
        let checked = 0;
        while (index < nodes.length) {
          const node = nodes[index];
          index += 1;
          if (node.parentId >= 0) {
            const keyText = String(node.key);
            const valueText = isContainer3(node) ? null : String(node.value);
            let hit;
            if (options.scope === "keys") hit = test(keyText);
            else if (options.scope === "values") hit = valueText !== null ? test(valueText) : false;
            else if (options.scope === "path") hit = test(nodePath3(tree, node));
            else hit = test(keyText) || valueText !== null && test(valueText);
            if (hit) {
              found.add(node.id);
              matchIds.push(node.id);
              if (resultRows.length < 200) {
                resultRows.push({
                  id: node.id,
                  path: nodePath3(tree, node),
                  value: isContainer3(node) ? node.preview || (node.kind === "array" ? "[]" : "{}") : primitiveText2(node)
                });
              }
            }
          }
          checked += 1;
          if ((checked & SEARCH_TIME_CHECK_MASK) === 0 && now() - started >= budgetMs) break;
        }
        if (index >= nodes.length) finished = true;
        return finished;
      };
      const result = () => ({ needle, matches: found, error: false, matchIds, resultRows });
      return { step, result };
    }
    function createPluginSearch(core2) {
      const listeners = /* @__PURE__ */ new Set();
      let envTree = core2.getTree();
      let envKey = core2.getStorageKey();
      const initial = envKey ? core2.getSavedState() : null;
      const state = {
        query: initial && typeof initial.query === "string" ? initial.query : "",
        scope: initial && (initial.scope === "keys" || initial.scope === "values" || initial.scope === "path") ? initial.scope : "all",
        caseSensitive: !!(initial && initial.caseSensitive),
        useRegex: !!(initial && initial.useRegex),
        activeIndex: initial && typeof initial.activeMatch === "number" && initial.activeMatch >= 0 ? initial.activeMatch : 0,
        needle: "",
        matches: null,
        error: false,
        matchIds: [],
        resultRows: [],
        activeId: null
      };
      let focused = null;
      let destroyed = false;
      let controller2 = null;
      let filterDisposer = null;
      let scanJob = 0;
      let scanTimer = null;
      let lastSignature = null;
      const searchSignature = () => JSON.stringify([state.query.trim(), state.scope, state.caseSensitive, state.useRegex]);
      const cancelScan = () => {
        scanJob += 1;
        if (scanTimer) {
          clearTimeout(scanTimer);
          scanTimer = null;
        }
      };
      const activeIdOf = (matchIds, index) => matchIds.length ? matchIds[Math.min(Math.max(index, 0), matchIds.length - 1)] : null;
      const emit = () => {
        if (destroyed) return;
        for (const listener of Array.from(listeners)) {
          try {
            listener();
          } catch (error) {
          }
        }
      };
      const pushFilter = () => {
        if (destroyed) return;
        if (filterDisposer) {
          filterDisposer();
          filterDisposer = null;
        }
        if (state.matches == null) {
          return;
        }
        filterDisposer = core2.filters.add({
          matches: state.matches,
          activeId: state.activeId,
          emptyText: state.error ? core2.translate("regexInvalid") : "",
          needle: state.needle,
          caseSensitive: state.caseSensitive,
          useRegex: state.useRegex,
          onReveal: (id) => {
            if (controller2) controller2.setActiveId(id);
          }
        });
      };
      const applyResult = (result, persist, signature) => {
        lastSignature = signature;
        state.needle = result.needle;
        state.matches = result.matches;
        state.error = result.error;
        state.matchIds = result.matchIds;
        state.resultRows = result.resultRows;
        state.activeId = result.matches ? activeIdOf(result.matchIds, state.activeIndex) : null;
        if (envTree) pushFilter();
        if (persist) {
          core2.patchState({
            query: state.query,
            scope: state.scope,
            caseSensitive: state.caseSensitive,
            useRegex: state.useRegex,
            activeMatch: state.activeIndex
          });
        }
        emit();
      };
      const refreshSelection = (persist) => {
        state.activeId = state.matches ? activeIdOf(state.matchIds, state.activeIndex) : null;
        if (envTree) pushFilter();
        if (persist) {
          core2.patchState({
            query: state.query,
            scope: state.scope,
            caseSensitive: state.caseSensitive,
            useRegex: state.useRegex,
            activeMatch: state.activeIndex
          });
        }
        emit();
      };
      const startScan = (persist) => {
        cancelScan();
        const job = scanJob;
        const signature = searchSignature();
        const scan = createSearchScan(envTree, state);
        if (scan.immediate) {
          applyResult(scan.immediate, persist, signature);
          return;
        }
        scanTimer = null;
        const run = () => {
          scanTimer = null;
          if (destroyed || job !== scanJob) return;
          if (scan.step(SEARCH_SLICE_MS)) {
            applyResult(scan.result(), persist, signature);
            return;
          }
          scanTimer = setTimeout(run, 0);
        };
        run();
      };
      const recompute = (persist) => {
        if (searchSignature() === lastSignature) refreshSelection(persist);
        else startScan(persist);
      };
      const loadSaved2 = () => {
        const saved = core2.getSavedState();
        state.query = saved && typeof saved.query === "string" ? saved.query : "";
        state.scope = saved && (saved.scope === "keys" || saved.scope === "values" || saved.scope === "path") ? saved.scope : "all";
        state.caseSensitive = !!(saved && saved.caseSensitive);
        state.useRegex = !!(saved && saved.useRegex);
        state.activeIndex = saved && typeof saved.activeMatch === "number" && saved.activeMatch >= 0 ? saved.activeMatch : 0;
        lastSignature = null;
        startScan(false);
      };
      if (envTree) startScan(false);
      controller2 = {
        getState: () => state,
        subscribe: (listener) => {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
        setEnvironment: (nextTree, nextKey) => {
          if (destroyed) return;
          if (nextTree === envTree && nextKey === envKey) return;
          envTree = nextTree;
          envKey = nextKey;
          loadSaved2();
        },
        /* Typing only updates the input's state; the expensive filter/recompute
           is deferred by the toolbar's debounce and applied via update(). */
        setQueryInput: (query) => {
          if (destroyed) return;
          if (state.query === query) return;
          state.query = query;
          emit();
        },
        update: (patch) => {
          if (destroyed || !patch) return;
          const previousNeedle = state.query.trim();
          if (typeof patch.query === "string") state.query = patch.query;
          if (patch.scope === "all" || patch.scope === "keys" || patch.scope === "values" || patch.scope === "path")
            state.scope = patch.scope;
          if (typeof patch.caseSensitive === "boolean") state.caseSensitive = patch.caseSensitive;
          if (typeof patch.useRegex === "boolean") state.useRegex = patch.useRegex;
          const nextNeedle = state.query.trim();
          if (nextNeedle !== previousNeedle) {
            state.activeIndex = 0;
            core2.filters.resetOpen();
          }
          recompute(true);
        },
        step: (delta) => {
          if (destroyed || state.matchIds.length === 0) return;
          const total = state.matchIds.length;
          state.activeIndex = (state.activeIndex + delta + total) % total;
          recompute(true);
        },
        setActiveId: (id) => {
          if (destroyed) return;
          const index = state.matchIds.indexOf(id);
          if (index < 0 || index === state.activeIndex) return;
          state.activeIndex = index;
          recompute(true);
        },
        focus: () => {
          if (typeof focused === "function") focused();
        },
        setFocus: (handler) => {
          focused = typeof handler === "function" ? handler : null;
        },
        destroy: () => {
          destroyed = true;
          cancelScan();
          focused = null;
          listeners.clear();
          if (envTree) {
            if (filterDisposer) {
              try {
                filterDisposer();
              } catch (error) {
              }
              filterDisposer = null;
            }
          }
        }
      };
      return controller2;
    }
    function SearchToolbar({ core: core2, controller: controller2 }) {
      const state = usePluginStore(controller2);
      const inputRef = useRef(null);
      const rootRef = useRef(null);
      const [optionsOpen, setOptionsOpen] = useState(false);
      const envTree = core2.getTree();
      const envKey = core2.getStorageKey();
      const timerRef = useRef(null);
      const flushPending = () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
      };
      useEffect(() => flushPending, []);
      useEffect(() => {
        controller2.setEnvironment(envTree, envKey);
      }, [controller2, envTree, envKey]);
      useEffect(() => {
        controller2.setFocus(() => {
          const el = inputRef.current;
          if (el && typeof el.focus === "function") el.focus();
        });
        return () => controller2.setFocus(null);
      }, [controller2]);
      useEffect(() => {
        if (!optionsOpen) return void 0;
        const onPointer = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOptionsOpen(false);
        };
        const onKey = (event) => {
          if (event.key === "Escape") setOptionsOpen(false);
        };
        document.addEventListener("mousedown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
          document.removeEventListener("mousedown", onPointer);
          document.removeEventListener("keydown", onKey);
        };
      }, [optionsOpen]);
      const change = (value, immediate) => {
        controller2.setQueryInput(value);
        flushPending();
        if (immediate) {
          controller2.update({ query: value });
          core2.scrollToTop();
          return;
        }
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          controller2.update({ query: value });
          core2.scrollToTop();
        }, 140);
      };
      return h8(
        "div",
        { className: C2 + "-search", ref: rootRef },
        h8("input", {
          ref: inputRef,
          "data-json-tree-search": "true",
          value: state.query,
          spellCheck: false,
          placeholder: core2.translate("filter"),
          "aria-label": core2.translate("filter"),
          onChange: (event) => change(event.target.value),
          onKeyDown: (event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              flushPending();
              controller2.update({ query: state.query });
              controller2.step(event.shiftKey ? -1 : 1);
            } else if (event.key === "Escape") {
              event.preventDefault();
              change("", true);
            }
          }
        }),
        state.matchIds.length > 0 ? h8(
          "span",
          { className: C2 + "-count" },
          Math.min(state.activeIndex, state.matchIds.length - 1) + 1 + "/" + state.matchIds.length
        ) : null,
        state.query ? h8(
          "button",
          {
            type: "button",
            className: C2 + "-clear",
            "aria-label": "clear",
            onClick: () => change("", true)
          },
          "×"
        ) : null,
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-searchoptionsbtn",
            title: core2.translate("searchOptions"),
            "aria-label": core2.translate("searchOptions"),
            "aria-haspopup": "dialog",
            "aria-expanded": optionsOpen ? "true" : "false",
            "data-active": optionsOpen || state.caseSensitive || state.useRegex || state.scope !== "all" ? "true" : "false",
            "data-search-options": "true",
            onClick: () => setOptionsOpen((value) => !value)
          },
          h8(
            "svg",
            { width: 12, height: 12, viewBox: "0 0 16 16", fill: "none", "aria-hidden": true },
            h8("path", {
              d: "M2.5 4h11M2.5 8h11M2.5 12h11",
              stroke: "currentColor",
              strokeWidth: 1.4,
              strokeLinecap: "round"
            }),
            h8("circle", { cx: 6, cy: 4, r: 1.6, fill: "var(--jt-bg-base)", stroke: "currentColor", strokeWidth: 1.2 }),
            h8("circle", {
              cx: 10.5,
              cy: 8,
              r: 1.6,
              fill: "var(--jt-bg-base)",
              stroke: "currentColor",
              strokeWidth: 1.2
            }),
            h8("circle", {
              cx: 5.5,
              cy: 12,
              r: 1.6,
              fill: "var(--jt-bg-base)",
              stroke: "currentColor",
              strokeWidth: 1.2
            })
          )
        ),
        optionsOpen ? h8(
          "div",
          {
            className: C2 + "-searchoptions",
            "data-search-options-panel": "true",
            role: "dialog",
            "aria-label": core2.translate("searchOptions")
          },
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-toggle",
              title: core2.translate("matchCase"),
              "aria-label": core2.translate("matchCase"),
              "aria-pressed": state.caseSensitive ? "true" : "false",
              "data-active": state.caseSensitive ? "true" : "false",
              onClick: () => {
                flushPending();
                controller2.update({ caseSensitive: !state.caseSensitive });
              }
            },
            "Aa"
          ),
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-toggle",
              title: core2.translate("useRegex"),
              "aria-label": core2.translate("useRegex"),
              "aria-pressed": state.useRegex ? "true" : "false",
              "data-active": state.useRegex ? "true" : "false",
              onClick: () => {
                flushPending();
                controller2.update({ useRegex: !state.useRegex });
              }
            },
            ".*"
          ),
          h8(
            "select",
            {
              className: C2 + "-scope",
              value: state.scope,
              title: core2.translate("scope"),
              "aria-label": core2.translate("scope"),
              onChange: (event) => {
                flushPending();
                controller2.update({ scope: event.target.value });
              }
            },
            h8("option", { value: "all" }, core2.translate("scopeAll")),
            h8("option", { value: "keys" }, core2.translate("scopeKeys")),
            h8("option", { value: "values" }, core2.translate("scopeValues")),
            h8("option", { value: "path" }, core2.translate("scopePath"))
          )
        ) : null
      );
    }
    function SearchResultsPanel({ core: core2, controller: controller2 }) {
      const state = usePluginStore(controller2);
      const title = core2.translate("searchResults");
      const className = C2 + "-searchresultpanel";
      const panelAttrs = { "data-json-tree-search-results": "true" };
      if (!state.needle) {
        return h8(ResultPanel, {
          id: "search",
          title,
          className,
          panelAttrs: Object.assign({}, panelAttrs, { "data-search-empty": "true" }),
          empty: true,
          emptyText: core2.translate("searchEmpty")
        });
      }
      if (state.error) {
        return h8(ResultPanel, {
          id: "search",
          title,
          className,
          panelAttrs: Object.assign({}, panelAttrs, { "data-search-error": "true" }),
          empty: true,
          emptyText: core2.translate("regexInvalid")
        });
      }
      const count = state.matches ? state.matches.size : state.resultRows.length;
      return h8(
        ResultPanel,
        {
          id: "search",
          title,
          summary: h8(
            "span",
            { key: "count", "data-search-result-count": "true" },
            count + " " + core2.translate("results")
          ),
          className,
          panelAttrs
        },
        state.resultRows.length === 0 ? h8("div", { className: C2 + "-searchmsg", "data-search-no-match": "true" }, core2.translate("noMatch")) : h8(
          "div",
          { className: C2 + "-results" },
          state.resultRows.map(
            (item) => h8(
              "button",
              {
                key: item.id,
                type: "button",
                className: C2 + "-result",
                "data-active": item.id === state.activeId ? "true" : "false",
                onClick: () => {
                  controller2.setActiveId(item.id);
                  core2.selectPath(item.path);
                }
              },
              h8("span", { className: C2 + "-result-path" }, item.path),
              h8("span", { className: C2 + "-result-val" }, item.value)
            )
          ),
          state.matches && state.matches.size > state.resultRows.length ? h8(
            "div",
            {
              key: "more",
              className: C2 + "-searchmsg " + C2 + "-searchmore",
              "data-search-more": "true"
            },
            core2.translate("resultsTruncated").replace("{shown}", state.resultRows.length).replace("{total}", state.matches.size)
          ) : null
        )
      );
    }
    function featureCss2(prefix) {
      return `
.${C2}-search{position:relative;display:flex;align-items:center;gap:4px;flex:1 1 140px;min-width:0;max-width:260px;height:24px;padding:0 4px 0 8px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base)}
.${C2}-search:focus-within{border-color:var(--jt-brand-primary)}
.${C2}-search input{flex:1 1 auto;min-width:0;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:12px}
.${C2}-search input::placeholder{color:var(--jt-state-idle-primary)}
.${C2}-scope{appearance:none;-webkit-appearance:none;-moz-appearance:none;flex:none;height:20px;max-width:72px;margin-left:2px;padding:0 14px 0 6px;border:0;border-radius:4px;background-color:transparent;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath d='M2.2 3.8 5 6.6l2.8-2.8' fill='none' stroke='%238a919e' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 3px center;background-size:10px 10px;color:var(--jt-label-secondary);font:inherit;font-size:11px;line-height:20px;outline:none;cursor:pointer}
.${C2}-scope:hover{background-color:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C2}-scope:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-2px}
.${C2}-scope option{background:var(--jt-bg-base);color:var(--jt-label-primary)}
.${C2}-toggle{flex:none;height:20px;min-width:22px;padding:0 4px;border:1px solid transparent;border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10px;line-height:1;cursor:pointer}
.${C2}-toggle:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C2}-toggle[data-active="true"]{color:var(--jt-label-primary);background:var(--jt-interactive-bg-active);border-color:var(--jt-border-l1)}
.${C2}-clear{flex:none;border:0;background:transparent;color:var(--jt-label-secondary);cursor:pointer;padding:0 2px;font-size:14px;line-height:1;border-radius:4px}
.${C2}-clear:hover{color:var(--jt-label-primary)}
.${C2}-searchoptionsbtn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:22px;height:20px;padding:0;border:1px solid transparent;border-radius:4px;background:transparent;color:var(--jt-label-secondary);cursor:pointer}
.${C2}-searchoptionsbtn:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C2}-searchoptionsbtn[data-active="true"]{color:var(--jt-brand-primary);background:var(--jt-interactive-bg-active);border-color:var(--jt-border-l1)}
.${C2}-searchoptions{position:absolute;top:calc(100% + 6px);right:0;z-index:45;display:flex;align-items:center;gap:4px;padding:6px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);white-space:nowrap}
.${C2}-results{display:flex;flex-direction:column;gap:1px;min-width:0}
.${C2}-searchmore{flex:none;border-top:1px solid var(--jt-border-l1);color:var(--jt-label-tertiary);padding:4px 6px}
.${C2}-result{display:flex;align-items:baseline;gap:8px;width:100%;border:0;background:transparent;color:inherit;font:inherit;font-size:11px;padding:2px 6px;border-radius:4px;cursor:pointer;text-align:left}
.${C2}-result:hover{background:var(--jt-bg-layer-2)}
.${C2}-result[data-active="true"]{background:var(--jt-interactive-bg-active)}
.${C2}-result-path{flex:none;max-width:55%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-brand-primary)}
.${C2}-result-val{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-secondary)}
.${C2}-searchmsg{color:var(--jt-label-secondary);font-size:11px;line-height:1.5;padding:4px 2px}
.${C2}-count{flex:none;padding:0 4px;color:var(--jt-label-secondary);font-size:11px;font-variant-numeric:tabular-nums}
`;
    }
    core.styles.add(featureCss2(C2));
    const controller = createPluginSearch(core);
    const stopSearchFocus = core.keybindings.add({
      id: "search-focus",
      key: "f",
      ctrl: true,
      handler: (coreApi, event) => {
        const root = event && event.currentTarget;
        if (!root || typeof root.querySelector !== "function") return false;
        const input = root.querySelector('[data-json-tree-search="true"]');
        if (!input || typeof input.focus !== "function") return false;
        input.focus();
        if (typeof input.select === "function") input.select();
        return true;
      }
    });
    const stopToolbar = core.toolbar.add({
      id: "search-box",
      group: "find",
      order: 10,
      collapsible: false,
      render: () => h8(SearchToolbar, { core, controller })
    });
    const stopResults = core.results.add({
      id: "search",
      order: 40,
      title: () => core.translate("searchResults"),
      render: () => h8(SearchResultsPanel, { core, controller })
    });
    let wasShowingResults = false;
    const syncResultsActivation = () => {
      const state = controller.getState();
      const showing = !!state.needle && (state.error || state.resultRows.length > 0);
      const becameVisible = showing && !wasShowingResults;
      wasShowingResults = showing;
      if (!becameVisible) return;
      const dock = core.results;
      if (!dock || typeof dock.getState !== "function" || typeof dock.activate !== "function") return;
      const before = dock.getState();
      if (!before || before.activeId === "search") return;
      const entries = typeof dock.getEntries === "function" ? dock.getEntries() || [] : [];
      const activeEntry = before.activeId ? entries.find((entry) => entry.id === before.activeId) : null;
      if (before.activeId && !(activeEntry && activeEntry.default === true)) return;
      const collapsedBefore = !!before.collapsed;
      dock.activate("search");
      if (collapsedBefore) dock.collapse();
    };
    const stopResultsSync = controller.subscribe(syncResultsActivation);
    syncResultsActivation();
    return () => {
      try {
        stopResultsSync();
      } catch (error) {
      }
      try {
        stopResults();
      } catch (error) {
      }
      try {
        stopSearchFocus();
      } catch (error) {
      }
      try {
        stopToolbar();
      } catch (error) {
      }
      controller.destroy();
    };
  }
};

// plugins/copy-value.js
var copy_value_default = {
  id: "copy-value",
  title: { zh: "复制值", en: "Copy value" },
  description: { zh: "复制选中节点对应的 JSON 值", en: "Copy the JSON value of the selected node" },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const { useState, useEffect, useRef } = core.React;
    function isContainer3(node) {
      return node.kind === "object" || node.kind === "array";
    }
    function copyGlyph() {
      return h8(
        "svg",
        { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", "aria-hidden": true },
        h8("rect", {
          x: 4.2,
          y: 4.2,
          width: 6,
          height: 6,
          rx: 1.2,
          stroke: "currentColor",
          strokeWidth: 1.2
        }),
        h8("path", {
          d: "M7.8 4.2V3.4A1.4 1.4 0 0 0 6.4 2H3.4A1.4 1.4 0 0 0 2 3.4v3A1.4 1.4 0 0 0 3.4 7.8h.8",
          stroke: "currentColor",
          strokeWidth: 1.2,
          strokeLinecap: "round"
        })
      );
    }
    function checkGlyph() {
      return h8(
        "svg",
        { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", "aria-hidden": true },
        h8("path", {
          d: "M2.5 6.4 5 8.9 9.5 3.4",
          stroke: "currentColor",
          strokeWidth: 1.5,
          strokeLinecap: "round",
          strokeLinejoin: "round"
        })
      );
    }
    function CopyRowValueButton({ core: core2, node, t }) {
      const [copied, setCopied] = useState(false);
      const timerRef = useRef(null);
      useEffect(
        () => () => {
          if (timerRef.current) clearTimeout(timerRef.current);
        },
        []
      );
      const label = (t || core2.translate)("copyValue");
      return h8(
        "button",
        {
          type: "button",
          className: C2 + "-copyv",
          title: label,
          "aria-label": label,
          tabIndex: -1,
          onClick: (event) => {
            if (event && typeof event.stopPropagation === "function") event.stopPropagation();
            const branch = isContainer3(node);
            const payload = branch ? JSON.stringify(node.value, null, 2) : node.kind === "string" ? node.value : String(node.value);
            if (!core2.copy(payload)) return;
            setCopied(true);
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => setCopied(false), 1200);
          }
        },
        copied ? checkGlyph() : copyGlyph()
      );
    }
    function featureCss2(prefix) {
      return `
.${C2}-copyv{flex:none;align-self:flex-start;margin-top:1px;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;margin-left:2px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-secondary);cursor:pointer;opacity:0;transition:opacity .12s ease,background-color .12s ease,color .12s ease}
.${C2}-row:hover .${C2}-copyv,.${C2}-row:focus-within .${C2}-copyv,.${C2}-row[data-copied="true"] .${C2}-copyv{opacity:1}
.${C2}-copyv:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C2}-copyv:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-1px}
`;
    }
    core.styles.add(featureCss2(C2));
    const stopRow = core.rowActions.add({
      id: "copy-value",
      render: (context) => h8(CopyRowValueButton, { core, node: context.node, t: context.t })
    });
    return () => {
      try {
        stopRow();
      } catch (error) {
      }
    };
  }
};

// plugins/copy-path.js
var copy_path_default = {
  id: "copy-path",
  title: { zh: "复制路径", en: "Copy path" },
  description: { zh: "复制选中节点的 JSON 路径", en: "Copy the JSON path of the selected node" },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const { useState, useEffect } = core.React;
    function CopyPathButton({ core: core2 }) {
      const [copied, setCopied] = useState(false);
      useEffect(() => {
        if (!copied) return void 0;
        const timer = setTimeout(() => setCopied(false), 1400);
        return () => clearTimeout(timer);
      }, [copied]);
      return h8(
        "button",
        {
          type: "button",
          className: C2 + "-copy",
          onClick: () => {
            if (core2.copy(core2.getSelectedPath())) setCopied(true);
          }
        },
        copied ? core2.translate("copied") : core2.translate("copy")
      );
    }
    return core.footer.add({
      id: "copy-path",
      when: () => !!core.getSelectedNode(),
      render: () => h8(CopyPathButton, { core })
    });
  }
};

// plugins/locate-source.js
var locate_source_default = {
  id: "locate-source",
  title: { zh: "定位源码", en: "Locate in source" },
  description: {
    zh: "在源码编辑器中跳转到选中节点所在的行和列",
    en: "Jump to the selected node line and column in the source editor"
  },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    function LocateSourceButton({ core: core2 }) {
      return h8(
        "button",
        {
          type: "button",
          className: C2 + "-copy",
          title: core2.translate("locateSource"),
          onClick: () => {
            core2.locateSource();
          }
        },
        core2.translate("locateSource")
      );
    }
    return core.footer.add({
      id: "locate-source",
      when: () => !!core.getSelectedNode() && core.canLocateSource(),
      render: () => h8(LocateSourceButton, { core })
    });
  }
};

// plugins/source-editor.js
var MESSAGES = {
  en: {
    seTitle: "Source",
    seHint: "Edit JSON source; the tree updates as you type.",
    sePlaceholder: "JSON source…",
    seLines: "lines"
  },
  zh: {
    seTitle: "源码编辑",
    seHint: "直接编辑 JSON 源码，树视图会随输入更新。",
    sePlaceholder: "JSON 源码…",
    seLines: "行"
  }
};
function hostTextEditor() {
  try {
    const scope = typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : null;
    const exports = scope && scope.__dshJsonTreeEditorExports__;
    return exports && typeof exports.TextEditor === "function" ? exports.TextEditor : null;
  } catch (error) {
    return null;
  }
}
var source_editor_default = {
  id: "source-editor",
  title: { zh: "源码编辑", en: "Source editor" },
  description: {
    zh: "在树视图和可编辑源码之间切换，修改内容实时同步到树",
    en: "Switch between the tree and editable source; edits sync back to the tree"
  },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const React10 = core.React;
    const { useCallback, useEffect, useRef, useState } = React10;
    core.locale.add(MESSAGES);
    core.styles.add(`
.${C2}-source{display:flex;flex-direction:column;height:100%;min-height:0;background:var(--jt-bg-base);color:var(--jt-label-primary)}
.${C2}-sourcebar{flex:none;display:flex;align-items:center;gap:8px;padding:5px 8px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:11px;color:var(--jt-label-secondary)}
.${C2}-sourcetext{flex:1 1 auto;min-height:220px;width:100%;box-sizing:border-box;resize:none;border:0;outline:none;padding:10px 12px;background:var(--jt-bg-base);color:var(--jt-label-primary);font-family:var(--jt-font-mono);font-size:12.5px;line-height:1.55;tab-size:2;white-space:pre;overflow:auto}
`);
    function SourceEditor({ context }) {
      const initial = typeof context.text === "string" ? context.text : "";
      const [value, setValue] = useState(initial);
      const valueRef = useRef(initial);
      const areaRef = useRef(null);
      const lastExternal = useRef(initial);
      useEffect(() => {
        if (context.text !== lastExternal.current && context.text !== valueRef.current) {
          lastExternal.current = typeof context.text === "string" ? context.text : "";
          valueRef.current = lastExternal.current;
          setValue(lastExternal.current);
        }
      }, [context.text]);
      useEffect(() => {
        if (context.line === void 0 && context.offset === void 0) return;
        const area = areaRef.current;
        if (!area) return;
        const currentText = valueRef.current || "";
        let start = -1;
        if (typeof context.offset === "number" && Number.isFinite(context.offset)) {
          start = context.offset;
        } else if (typeof context.line === "number" && Number.isFinite(context.line)) {
          const lines2 = currentText.split("\n");
          const targetLine = Math.max(0, Math.min(Math.floor(context.line) - 1, Math.max(0, lines2.length - 1)));
          let position = 0;
          for (let i = 0; i < targetLine; i++) position += lines2[i].length + 1;
          const column = typeof context.column === "number" && Number.isFinite(context.column) ? Math.max(0, Math.floor(context.column) - 1) : 0;
          start = position + Math.min(column, lines2[targetLine] ? lines2[targetLine].length : 0);
        }
        if (start >= 0) {
          start = Math.max(0, Math.min(Math.floor(start), currentText.length));
          if (typeof area.focus === "function") {
            try {
              area.focus({ preventScroll: true });
            } catch (error) {
              area.focus();
            }
          }
          if (typeof area.setSelectionRange === "function") area.setSelectionRange(start, start);
          const lineIndex = currentText.slice(0, start).split("\n").length - 1;
          let lineHeight = 19;
          try {
            const computed = typeof getComputedStyle === "function" ? getComputedStyle(area) : null;
            const parsed = computed ? parseFloat(computed.lineHeight) : NaN;
            if (Number.isFinite(parsed) && parsed > 0) lineHeight = parsed;
          } catch (error) {
          }
          const viewport = area.clientHeight || 0;
          area.scrollTop = Math.max(0, lineIndex * lineHeight - Math.max(0, (viewport - lineHeight) / 2));
        }
        if (typeof context.onLineConsumed === "function" && context.line !== void 0) context.onLineConsumed();
      }, [context.line, context.column, context.offset]);
      const onChange = useCallback(
        (next) => {
          const text2 = typeof next === "string" ? next : "";
          valueRef.current = text2;
          setValue(text2);
          if (typeof context.onSourceSaved === "function") {
            context.onSourceSaved(text2, Date.now());
          }
        },
        [context.onSourceSaved]
      );
      const HostTextEditor = hostTextEditor();
      if (HostTextEditor) {
        return h8(
          "div",
          { className: C2 + "-source", "data-source-editor": "host" },
          h8(HostTextEditor, {
            content: value,
            language: "json",
            line: context.line,
            offset: context.offset,
            onChange: (next) => onChange(next)
          })
        );
      }
      const lines = value ? value.split("\n").length : 0;
      return h8(
        "div",
        { className: C2 + "-source", "data-source-editor": "builtin" },
        h8(
          "div",
          { className: C2 + "-sourcebar" },
          h8("span", null, core.translate("seHint")),
          h8("span", null, String(lines) + " " + core.translate("seLines"))
        ),
        h8("textarea", {
          ref: areaRef,
          className: C2 + "-sourcetext",
          "data-source-textarea": "true",
          "aria-label": core.translate("seTitle"),
          spellCheck: false,
          placeholder: core.translate("sePlaceholder"),
          value,
          onChange: (event) => onChange(event && event.target ? event.target.value : "")
        })
      );
    }
    core.modes.add({
      id: "source",
      order: 30,
      label: () => core.translate("viewSource"),
      title: () => core.translate("viewSource"),
      icon: () => h8(
        "svg",
        { width: 12, height: 12, viewBox: "0 0 16 16", fill: "none", "aria-hidden": true },
        h8("path", {
          d: "M5.5 3.5 1.8 8l3.7 4.5M10.5 3.5 14.2 8l-3.7 4.5M9.2 2.8 6.8 13.2",
          stroke: "currentColor",
          strokeWidth: 1.35,
          strokeLinecap: "round",
          strokeLinejoin: "round"
        })
      ),
      available: () => true,
      render: (context) => h8(SourceEditor, { key: context && context.text ? "src" : "empty", context })
    });
  }
};

// plugins/shortcuts.js
var shortcuts_default = {
  id: "shortcuts",
  title: { zh: "快捷键导航", en: "Keyboard navigation" },
  description: {
    zh: "用方向键、Home/End、Enter 和空格在树中移动、展开或折叠节点",
    en: "Use arrow keys, Home/End, Enter and Space to move, expand or collapse nodes in the tree"
  },
  activate(core) {
    const isTextInput = (event) => {
      const target = event && event.target;
      const tag = target && typeof target.tagName === "string" ? target.tagName.toUpperCase() : "";
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || target && target.isContentEditable)
        return true;
      return !!(target && typeof target.closest === "function" && target.closest("button"));
    };
    const visibleIds = (coreApi) => {
      const ids = typeof coreApi.getVisibleNodeIds === "function" ? coreApi.getVisibleNodeIds() : [];
      return Array.isArray(ids) ? ids : [];
    };
    const isContainer3 = (node) => !!node && (node.kind === "object" || node.kind === "array");
    const currentOf = (coreApi) => {
      const node = coreApi.getSelectedNode ? coreApi.getSelectedNode() : null;
      const tree = coreApi.getTree ? coreApi.getTree() : null;
      if (!node || !tree || !tree.nodes) return null;
      return tree.nodes[node.id] || null;
    };
    const move = (direction) => (coreApi, event) => {
      if (isTextInput(event)) return false;
      if (!coreApi.getTree || !coreApi.getTree()) return false;
      const ids = visibleIds(coreApi);
      if (ids.length === 0) return false;
      const current = currentOf(coreApi);
      const index = current ? ids.indexOf(current.id) : -1;
      let next;
      if (direction === "first") next = 0;
      else if (direction === "last") next = ids.length - 1;
      else if (direction === "down") next = index < 0 ? 0 : Math.min(ids.length - 1, index + 1);
      else next = index < 0 ? ids.length - 1 : Math.max(0, index - 1);
      return coreApi.selectNode(ids[next], true) !== false;
    };
    const expandOrEnter = (coreApi, event) => {
      if (isTextInput(event)) return false;
      const current = currentOf(coreApi);
      if (!isContainer3(current) || current.childCount === 0) return false;
      if (!coreApi.isNodeOpen(current.id)) {
        coreApi.toggleNode(current.id);
        return true;
      }
      const child = current.childIds && current.childIds[0];
      if (child == null) return false;
      return coreApi.selectNode(child, true) !== false;
    };
    const collapseOrParent = (coreApi, event) => {
      if (isTextInput(event)) return false;
      const current = currentOf(coreApi);
      if (!current) return false;
      if (isContainer3(current) && current.childCount > 0 && coreApi.isNodeOpen(current.id)) {
        coreApi.toggleNode(current.id);
        return true;
      }
      if (current.parentId >= 0) return coreApi.selectNode(current.parentId, true) !== false;
      return false;
    };
    const toggleCurrent = (coreApi, event) => {
      if (isTextInput(event)) return false;
      const current = currentOf(coreApi);
      if (!isContainer3(current) || current.childCount === 0) return false;
      coreApi.toggleNode(current.id);
      return true;
    };
    const bindings = [
      ["tree-nav-down", "ArrowDown", move("down")],
      ["tree-nav-up", "ArrowUp", move("up")],
      ["tree-nav-first", "Home", move("first")],
      ["tree-nav-last", "End", move("last")],
      ["tree-nav-expand", "ArrowRight", expandOrEnter],
      ["tree-nav-collapse", "ArrowLeft", collapseOrParent],
      ["tree-nav-toggle-enter", "Enter", toggleCurrent],
      ["tree-nav-toggle-space", " ", toggleCurrent]
    ];
    const stops = bindings.map(([id, key2, handler]) => core.keybindings.add({ id, key: key2, handler }));
    return () => {
      for (const stop of stops) {
        try {
          stop();
        } catch (error) {
        }
      }
    };
  }
};

// plugins/expand-controls.js
var expand_controls_default = {
  id: "expand-controls",
  title: { zh: "展开控制", en: "Expand controls" },
  description: {
    zh: "在一个工具栏菜单中提供全部展开、全部折叠和展开到指定层级",
    en: "Provides expand all, collapse all and expand-to-level in one toolbar menu"
  },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const React10 = core.React;
    const stopStyles = core.styles.add(`
.${C2}-expandmenu{position:relative;display:inline-flex}
.${C2}-expandpopover{position:absolute;top:calc(100% + 4px);left:0;z-index:40;min-width:150px;padding:4px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);display:flex;flex-direction:column;gap:2px}
.${C2}-expanditem{display:flex;align-items:center;gap:6px;width:100%;padding:6px 8px;border:0;border-radius:5px;background:transparent;color:var(--jt-label-primary);font:inherit;font-size:12px;line-height:1.2;text-align:left;white-space:nowrap;cursor:pointer}
.${C2}-expanditem:hover,.${C2}-expanditem:focus-visible{background:var(--jt-bg-layer-2);outline:none}
.${C2}-expanditem:focus-visible{box-shadow:inset 0 0 0 1px var(--jt-brand-primary)}
.${C2}-expandsep{height:1px;margin:3px 4px;background:var(--jt-border-l1)}
.${C2}-expandhead{padding:5px 8px 2px;color:var(--jt-label-secondary);font-size:10.5px;line-height:1.2;white-space:nowrap}
.${C2}-expandlevels{display:flex;gap:4px;padding:2px 4px 4px}
.${C2}-expandlevels .${C2}-expanditem{flex:1 1 auto;justify-content:center;padding:4px 6px;font-variant-numeric:tabular-nums}
`);
    function expandGlyph() {
      return h8(
        "svg",
        { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", "aria-hidden": true },
        h8("path", {
          d: "M2.2 4.2 6 1.2l3.8 3M2.2 7.8 6 10.8l3.8-3",
          stroke: "currentColor",
          strokeWidth: 1.3,
          strokeLinecap: "round",
          strokeLinejoin: "round"
        })
      );
    }
    function ExpandMenu() {
      const [open, setOpen] = React10.useState(false);
      const rootRef = React10.useRef(null);
      React10.useEffect(() => {
        if (!open) return void 0;
        const onPointer = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
        };
        const onKey = (event) => {
          if (event.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
          document.removeEventListener("mousedown", onPointer);
          document.removeEventListener("keydown", onKey);
        };
      }, [open]);
      const run = (action) => {
        setOpen(false);
        action();
      };
      const label = core.translate("expandControls");
      const levelLabel = (level) => core.translate("expandTo") + " " + level + " " + core.translate("levelUnit");
      const caret = h8(
        "svg",
        { width: 10, height: 10, viewBox: "0 0 12 12", fill: "none", "aria-hidden": true },
        h8("path", {
          d: "M2.5 4.5 6 8l3.5-3.5",
          stroke: "currentColor",
          strokeWidth: 1.4,
          strokeLinecap: "round",
          strokeLinejoin: "round"
        })
      );
      return h8(
        "div",
        { className: C2 + "-expandmenu", ref: rootRef },
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-btn",
            title: label,
            "aria-label": label,
            "aria-haspopup": "menu",
            "aria-expanded": open ? "true" : "false",
            "data-active": open ? "true" : "false",
            onClick: () => setOpen((value) => !value)
          },
          expandGlyph(),
          h8("span", { className: C2 + "-btn-label" }, label),
          caret
        ),
        open ? h8(
          "div",
          { className: C2 + "-expandpopover", role: "menu", "aria-label": label },
          h8(
            "button",
            {
              type: "button",
              role: "menuitem",
              className: C2 + "-expanditem",
              onClick: () => run(() => core.expandAll())
            },
            core.translate("expandAll")
          ),
          h8(
            "button",
            {
              type: "button",
              role: "menuitem",
              className: C2 + "-expanditem",
              onClick: () => run(() => core.collapseAll())
            },
            core.translate("collapseAll")
          ),
          h8("div", { className: C2 + "-expandsep", role: "separator" }),
          h8("div", { className: C2 + "-expandhead" }, core.translate("expandTo")),
          h8(
            "div",
            { className: C2 + "-expandlevels", role: "group", "aria-label": core.translate("expandTo") },
            [1, 2, 3, 4].map(
              (level) => h8(
                "button",
                {
                  key: level,
                  type: "button",
                  role: "menuitem",
                  className: C2 + "-expanditem",
                  title: levelLabel(level),
                  "aria-label": levelLabel(level),
                  onClick: () => run(() => core.expandToLevel(level))
                },
                String(level)
              )
            )
          )
        ) : null
      );
    }
    const stopToolbar = core.toolbar.add({
      id: "expand-controls",
      group: "tree",
      order: 10,
      collapsible: true,
      render: () => h8(ExpandMenu)
    });
    return () => {
      try {
        stopToolbar();
      } catch (error) {
      }
      try {
        stopStyles();
      } catch (error) {
      }
    };
  }
};

// plugins/sort-keys.js
var sort_keys_default = {
  id: "sort-keys",
  title: { zh: "键名排序", en: "Sort keys" },
  description: {
    zh: "按字母顺序对对象的键排序，可切换升序、降序和原始顺序",
    en: "Sort object keys alphabetically, cycling ascending, descending and original order"
  },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const React10 = core.React;
    const state = { mode: 0 };
    function compareKeys(a, b) {
      return a.localeCompare(b, void 0, { sensitivity: "base", numeric: true });
    }
    function sortTree(tree) {
      if (!tree || !Array.isArray(tree.nodes)) return tree;
      const nodes = tree.nodes.slice();
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (!node || node.kind === "array" || !Array.isArray(node.childIds) || node.childIds.length < 2) continue;
        const sorted = node.childIds.slice().sort((a, b) => {
          const ka = String(nodes[a] ? nodes[a].key : "");
          const kb = String(nodes[b] ? nodes[b].key : "");
          const order = compareKeys(ka, kb);
          return state.mode === 2 ? -order : order;
        });
        nodes[i] = Object.assign({}, node, { childIds: sorted });
      }
      return Object.assign({}, tree, { nodes });
    }
    function sortGlyph() {
      return h8(
        "svg",
        { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", "aria-hidden": true },
        h8("path", {
          d: "M3 2v8M3 2 1.6 3.4M3 2l1.4 1.4M7 3h3M7 6h2M7 9h1",
          stroke: "currentColor",
          strokeWidth: 1.2,
          strokeLinecap: "round",
          strokeLinejoin: "round"
        })
      );
    }
    const labels = () => [core.translate("sortOff"), core.translate("sortAsc"), core.translate("sortDesc")];
    function SortKeysButton() {
      const [mode, setMode] = React10.useState(state.mode);
      const title = (mode === 0 ? core.translate("sortKeys") : labels()[mode]) + " · " + labels()[mode];
      return h8(
        "button",
        {
          type: "button",
          className: C2 + "-btn",
          title,
          "aria-label": title,
          "aria-pressed": mode !== 0 ? "true" : "false",
          "data-active": mode !== 0 ? "true" : "false",
          onClick: () => {
            const next = (mode + 1) % 3;
            state.mode = next;
            setMode(next);
            core.refreshTree();
          }
        },
        sortGlyph(),
        h8("span", { className: C2 + "-btn-label" }, mode === 0 ? core.translate("sortKeys") : labels()[mode])
      );
    }
    const transform = (tree) => state.mode === 0 ? tree : sortTree(tree);
    const stopTransform = core.treeTransforms.add(transform);
    const stopToolbar = core.toolbar.add({
      id: "sort-keys",
      group: "tree",
      order: 20,
      collapsible: true,
      render: () => h8(SortKeysButton)
    });
    return () => {
      try {
        stopTransform();
      } catch (error) {
      }
      try {
        stopToolbar();
      } catch (error) {
      }
    };
  }
};

// plugins/rainbow-brackets.js
var rainbow_brackets_default = {
  id: "rainbow-brackets",
  title: { zh: "彩虹括号", en: "Rainbow brackets" },
  description: {
    zh: "按嵌套层级给树视图和表格详情中的花括号、方括号着色，成对开闭的括号颜色相同",
    en: "Colours curly and square brackets by nesting depth in the tree view and table details, so matching open/close pairs share a colour"
  },
  activate(core) {
    const C2 = core.prefix;
    const LIGHT = ["#e45649", "#b76b00", "#2f8f3f", "#0b72b5", "#9c3fb0", "#00838f"];
    const DARK = ["#e06c75", "#d19a66", "#e5c07b", "#98c379", "#61afef", "#c678dd"];
    const MAX_DEPTH = 60;
    const rules = [];
    for (let colorIndex = 0; colorIndex < LIGHT.length; colorIndex++) {
      const rowSelectors = [];
      const detailSelectors = [];
      for (let depth = colorIndex; depth < MAX_DEPTH; depth += LIGHT.length) {
        rowSelectors.push("." + C2 + '-row[data-depth="' + depth + '"]');
        detailSelectors.push("." + C2 + '-punct[data-bracket-depth="' + depth + '"]');
      }
      const darkPrefix = "body[data-ds-dark-theme] ";
      rules.push(rowSelectors.join(",") + "{--jt-rainbow:" + LIGHT[colorIndex] + "}");
      rules.push(detailSelectors.join(",") + "{--jt-rainbow:" + LIGHT[colorIndex] + "}");
      rules.push(darkPrefix + rowSelectors.join("," + darkPrefix) + "{--jt-rainbow:" + DARK[colorIndex] + "}");
      rules.push(darkPrefix + detailSelectors.join("," + darkPrefix) + "{--jt-rainbow:" + DARK[colorIndex] + "}");
    }
    rules.push("." + C2 + "-row ." + C2 + "-brace{color:var(--jt-rainbow,var(--jt-punct))}");
    rules.push("." + C2 + "-punct[data-bracket-depth]{color:var(--jt-rainbow,var(--jt-punct))}");
    const stopStyles = core.styles.add(rules.join("\n"));
    return () => {
      try {
        stopStyles();
      } catch (error) {
      }
    };
  }
};

// src/models/key-summary-templates.js
var DEFAULT_TEMPLATE_ID = "builtin-common";
var BUILTIN_TEMPLATES = [
  {
    id: "builtin-common",
    name: "通用关键字段",
    builtin: true,
    default: true,
    match: { fileName: [], rootKeys: [], rootType: "" },
    rules: [
      {
        id: "common-id",
        label: "标识",
        pattern: "id|.*Id|.*_id|.*ID|uuid|guid",
        target: "key",
        mode: "full",
        enabled: true
      },
      {
        id: "common-name",
        label: "名称/标题",
        pattern: "name|title|label|displayName|nickname|username|description",
        target: "key",
        mode: "full",
        enabled: true
      },
      {
        id: "common-status",
        label: "状态/类型",
        pattern: "status|state|type|kind|mode|stage|result",
        target: "key",
        mode: "full",
        enabled: true
      },
      {
        id: "common-number",
        label: "数量/金额",
        pattern: "count|total|amount|price|quantity|sum|balance",
        target: "key",
        mode: "full",
        enabled: true
      },
      {
        id: "common-time",
        label: "时间",
        pattern: ".*(?:[Tt]ime|[Dd]ate|At|_at)$",
        target: "key",
        mode: "full",
        enabled: true
      },
      {
        id: "common-message",
        label: "消息/编码",
        pattern: "error|errors|message|msg|code",
        target: "key",
        mode: "full",
        enabled: true
      }
    ]
  },
  {
    id: "builtin-api",
    name: "接口响应",
    builtin: true,
    match: {
      fileName: [],
      rootKeys: ["code", "message", "msg", "data", "success", "status", "error", "errors"],
      rootType: ""
    },
    rules: [
      {
        id: "api-code",
        label: "响应码/状态",
        pattern: "code|status|success|ok",
        target: "key",
        mode: "full",
        enabled: true
      },
      {
        id: "api-message",
        label: "提示信息",
        pattern: "message|msg|error|errors|detail|details",
        target: "key",
        mode: "full",
        enabled: true
      },
      {
        id: "api-page",
        label: "分页信息",
        pattern: "total|page|pageSize|pageNum|limit|offset|hasMore|totalCount|totalPages",
        target: "key",
        mode: "full",
        enabled: true
      },
      {
        id: "api-item",
        label: "数据项关键字段",
        pattern: "\\[\\d+\\]\\.(?:id|name|title|status|type|count|total|price|amount)$",
        target: "path",
        mode: "contains",
        enabled: true
      }
    ]
  },
  {
    id: "builtin-list",
    name: "列表字段",
    builtin: true,
    match: { fileName: [], rootKeys: [], rootType: "array" },
    rules: [
      {
        id: "list-id",
        label: "标识/名称",
        pattern: "\\[\\d+\\]\\.(?:id|uuid|key|name|title)$",
        target: "path",
        mode: "contains",
        enabled: true
      },
      {
        id: "list-status",
        label: "状态/类型",
        pattern: "\\[\\d+\\]\\.(?:status|state|type|kind)$",
        target: "path",
        mode: "contains",
        enabled: true
      },
      {
        id: "list-number",
        label: "数值",
        pattern: "\\[\\d+\\]\\.(?:price|amount|count|total|quantity|value|score)$",
        target: "path",
        mode: "contains",
        enabled: true
      },
      {
        id: "list-time",
        label: "时间",
        pattern: "\\[\\d+\\]\\.(?:[A-Za-z_]*(?:[Tt]ime|[Dd]ate)|[A-Za-z_]+At)$",
        target: "path",
        mode: "contains",
        enabled: true
      }
    ]
  },
  {
    id: "builtin-config",
    name: "配置摘要",
    builtin: true,
    match: { fileName: ["package.json", "*config*.json", "*.config.*", "tsconfig*.json"], rootKeys: [], rootType: "" },
    rules: [
      {
        id: "config-name",
        label: "名称/版本",
        pattern: "name|version|description|type|private|main|module|types|packageManager",
        target: "key",
        mode: "full",
        enabled: true
      },
      {
        id: "config-scripts",
        label: "脚本",
        pattern: "^\\$\\.scripts\\.[^.]+$",
        target: "path",
        mode: "full",
        enabled: true
      },
      {
        id: "config-runtime",
        label: "运行配置",
        pattern: "port|host|hostname|baseUrl|baseURL|url|env|mode|target|outDir|entry",
        target: "key",
        mode: "full",
        enabled: true
      }
    ]
  }
];

// src/models/key-summary-model.js
var KEY_SUMMARY_STORE = "json-tree-kit:key-summary:v1";
var KEY_SUMMARY_FORMAT = "dsh-json-key-summary";
var FILE_KEY_PREFIX = "json-tree-kit:";
var DEFAULT_MAX_HITS = 50;
var BUILTIN_IDS = new Set(BUILTIN_TEMPLATES.map((template) => template.id));
function canonicalPath(tree, node) {
  const path = nodePath(tree, node);
  if (!path || path === "$") return "$";
  return path.charAt(0) === "[" ? "$" + path : "$." + path;
}
function valuePreview(node, maxLength = 120) {
  if (!node) return "";
  if (node.kind === "object" || node.kind === "array") return null;
  let text2;
  if (node.kind === "string") text2 = JSON.stringify(node.value);
  else if (node.kind === "null") text2 = "null";
  else text2 = String(node.value);
  if (typeof text2 !== "string") text2 = String(text2);
  if (!Number.isFinite(maxLength) || maxLength < 1) return text2;
  return text2.length > maxLength ? text2.slice(0, maxLength - 1) + "…" : text2;
}
function normalizeRule(raw, index = 0) {
  const rule = raw && typeof raw === "object" ? raw : {};
  const pattern = typeof rule.pattern === "string" ? rule.pattern : typeof rule.regex === "string" ? rule.regex : "";
  return {
    id: typeof rule.id === "string" && rule.id ? rule.id : "rule-" + (index + 1),
    label: typeof rule.label === "string" ? rule.label : "",
    pattern,
    target: rule.target === "key" ? "key" : "path",
    mode: rule.mode === "contains" ? "contains" : "full",
    syntax: rule.syntax === "path" ? "path" : "regex",
    enabled: rule.enabled !== false
  };
}
function normalizeTemplate(raw, index = 0) {
  const template = raw && typeof raw === "object" ? raw : {};
  const match = template.match && typeof template.match === "object" ? template.match : {};
  const fileName = Array.isArray(match.fileName) ? match.fileName : typeof match.fileName === "string" ? [match.fileName] : [];
  const rootKeys = Array.isArray(match.rootKeys) ? match.rootKeys : [];
  const rootType = match.rootType === "array" || match.rootType === "object" ? match.rootType : "";
  const name = typeof template.name === "string" && template.name.trim() ? template.name.trim() : "Template " + (index + 1);
  return {
    id: typeof template.id === "string" && template.id ? template.id : "template-" + (index + 1),
    name,
    builtin: false,
    default: false,
    match: {
      fileName: fileName.map(String).map((value) => value.trim()).filter(Boolean),
      rootKeys: rootKeys.map(String).map((value) => value.trim()).filter(Boolean),
      rootType
    },
    rules: Array.isArray(template.rules) ? template.rules.map(normalizeRule) : []
  };
}
function nextTemplateId(used) {
  let n = 1;
  while (used && used.has("user-" + n)) n += 1;
  return "user-" + n;
}
function normalizeStore(raw) {
  const out = { templates: [], files: {}, deletedBuiltins: [] };
  if (!raw || typeof raw !== "object") return out;
  if (Array.isArray(raw.deletedBuiltins)) {
    const seen = /* @__PURE__ */ new Set();
    for (const id of raw.deletedBuiltins) {
      if (typeof id !== "string" || !BUILTIN_IDS.has(id) || seen.has(id)) continue;
      seen.add(id);
      out.deletedBuiltins.push(id);
    }
  }
  const used = new Set(BUILTIN_IDS);
  const templates = Array.isArray(raw.templates) ? raw.templates : [];
  for (let i = 0; i < templates.length; i += 1) {
    const source = templates[i];
    if (!source || typeof source !== "object" || source.builtin === true) continue;
    const template = normalizeTemplate(source, i);
    if (BUILTIN_IDS.has(template.id)) continue;
    if (used.has(template.id)) template.id = nextTemplateId(used);
    used.add(template.id);
    out.templates.push(template);
  }
  if (raw.files && typeof raw.files === "object") {
    for (const fileKey of Object.keys(raw.files)) {
      const entry = raw.files[fileKey];
      if (!entry || typeof entry !== "object") continue;
      const next = {};
      if (typeof entry.templateId === "string") next.templateId = entry.templateId;
      if (Array.isArray(entry.rules)) next.rules = entry.rules.map(normalizeRule);
      if (next.templateId !== void 0 || next.rules !== void 0) out.files[fileKey] = next;
    }
  }
  return out;
}
function allTemplates(store) {
  const userTemplates = store && Array.isArray(store.templates) ? store.templates : [];
  const deleted = new Set(
    store && Array.isArray(store.deletedBuiltins) ? store.deletedBuiltins.filter((id) => BUILTIN_IDS.has(id)) : []
  );
  return BUILTIN_TEMPLATES.filter((template) => !deleted.has(template.id)).concat(userTemplates);
}
function deleteTemplateFromStore(store, templateId) {
  const base = normalizeStore(store);
  const target = allTemplates(base).find((template) => template.id === templateId);
  if (!target) return { ok: false, store: base };
  const deletedBuiltins = base.deletedBuiltins.slice();
  let templates = base.templates;
  if (target.builtin) {
    if (!BUILTIN_IDS.has(templateId) || deletedBuiltins.includes(templateId)) return { ok: false, store: base };
    deletedBuiltins.push(templateId);
  } else {
    templates = templates.filter((template) => template.id !== templateId);
  }
  const files = {};
  for (const key2 of Object.keys(base.files)) {
    const entry = base.files[key2];
    if (entry && entry.templateId === templateId) {
      const next = Object.assign({}, entry);
      delete next.templateId;
      if (next.rules) files[key2] = next;
      continue;
    }
    files[key2] = entry;
  }
  return { ok: true, store: { templates, files, deletedBuiltins } };
}
function fileKeyFromStorageKey(storageKey, prefix = FILE_KEY_PREFIX) {
  const key2 = typeof storageKey === "string" ? storageKey : "";
  const head = typeof prefix === "string" ? prefix : "";
  const stripped = head && key2.indexOf(head) === 0 ? key2.slice(head.length) : key2;
  return stripped || "untitled";
}
function fileMeta(fileKey, tree) {
  const key2 = String(fileKey || "untitled");
  const parts = key2.split(/[\\/]/);
  const fileName = parts[parts.length - 1] || "";
  let rootType = "";
  let rootKeys = [];
  const root = tree && Array.isArray(tree.nodes) ? tree.nodes[tree.rootId] : null;
  if (root) {
    rootType = root.kind;
    if (root.kind === "object" && Array.isArray(root.childIds)) {
      rootKeys = root.childIds.map((id) => String(tree.nodes[id].key));
    }
  }
  return { fileName, rootType, rootKeys };
}
function globToRegExp(glob) {
  const source = String(glob).trim().replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".");
  return new RegExp("^" + source + "$", "i");
}
function matchFileName(patterns, fileName) {
  if (!patterns || patterns.length === 0) return true;
  const name = String(fileName || "");
  return patterns.some((pattern) => {
    try {
      return globToRegExp(pattern).test(name);
    } catch (error) {
      return false;
    }
  });
}
function templateScore(template, meta) {
  const match = template && template.match;
  if (!match) return 0;
  let score = 0;
  const fileName = Array.isArray(match.fileName) ? match.fileName : [];
  if (fileName.length) {
    if (!meta || !matchFileName(fileName, meta.fileName)) return -1;
    score += 3;
  }
  const rootKeys = Array.isArray(match.rootKeys) ? match.rootKeys : [];
  if (rootKeys.length) {
    const keys = meta && Array.isArray(meta.rootKeys) ? meta.rootKeys : [];
    if (!rootKeys.some((key2) => keys.indexOf(key2) !== -1)) return -1;
    score += 2;
  }
  if (match.rootType) {
    if (!meta || meta.rootType !== match.rootType) return -1;
    score += 1;
  }
  return score;
}
function hasCriteria(template) {
  const match = template && template.match;
  return !!(match && (Array.isArray(match.fileName) && match.fileName.length > 0 || Array.isArray(match.rootKeys) && match.rootKeys.length > 0 || match.rootType));
}
function autoTemplate(templates, meta) {
  const list = Array.isArray(templates) ? templates : [];
  let best = null;
  let bestScore = 0;
  for (const template of list) {
    if (!hasCriteria(template)) continue;
    const score = templateScore(template, meta);
    if (score > bestScore) {
      best = template;
      bestScore = score;
    }
  }
  if (best) return best;
  return list.find((template) => template.default) || list.find((template) => template.id === DEFAULT_TEMPLATE_ID) || list[0] || null;
}
function resolveFileConfig(store, fileKey, meta) {
  const templates = allTemplates(store);
  const entry = store && store.files ? store.files[fileKey] : null;
  const explicitTemplateId = entry && typeof entry.templateId === "string" ? entry.templateId : "";
  const selected = explicitTemplateId ? templates.find((template2) => template2.id === explicitTemplateId) || null : null;
  const auto = autoTemplate(templates, meta);
  const custom = !!(entry && Array.isArray(entry.rules));
  const template = selected || auto;
  return {
    templates,
    custom,
    explicitTemplateId: selected ? explicitTemplateId : "",
    template,
    autoTemplate: auto,
    autoMatched: !selected,
    rules: custom ? entry.rules : template ? template.rules : []
  };
}
function compileRule(rule) {
  const pattern = rule && typeof rule.pattern === "string" ? rule.pattern : "";
  if (!pattern.trim()) return { regex: null, error: "empty pattern" };
  if (rule && rule.syntax === "path") {
    const parsed = parsePathExpression(pattern);
    if (parsed.error) return { regex: null, segments: null, error: parsed.error };
    return { regex: null, segments: parsed.segments, error: "" };
  }
  const source = rule && rule.mode === "contains" ? pattern : "^(?:" + pattern + ")$";
  try {
    return { regex: new RegExp(source), error: "" };
  } catch (error) {
    return { regex: null, error: error && error.message ? error.message : "invalid regular expression" };
  }
}
function resolvePathExpression(tree, segments) {
  if (!tree || !Array.isArray(tree.nodes) || !Array.isArray(segments) || segments.length === 0) return [];
  if (tree.nodes[tree.rootId] == null) return [];
  let current = [tree.rootId];
  for (const segment2 of segments) {
    const next = [];
    const seen = /* @__PURE__ */ new Set();
    const push = (id) => {
      if (!seen.has(id)) {
        seen.add(id);
        next.push(id);
      }
    };
    for (const id of current) {
      const node = tree.nodes[id];
      if (!node || !Array.isArray(node.childIds)) continue;
      const children = node.childIds.map((childId) => tree.nodes[childId]).filter(Boolean);
      if (segment2.kind === "any") {
        for (const child of children) push(child.id);
      } else if (segment2.kind === "key") {
        for (const name of segment2.names) {
          for (const child of children) {
            if (!child.inArray && String(child.key) === name) push(child.id);
          }
        }
      } else if (segment2.kind === "index") {
        const byIndex = /* @__PURE__ */ new Map();
        for (const child of children) {
          if (child.inArray) byIndex.set(Number(child.key), child.id);
        }
        for (const index of segment2.indexes) {
          if (byIndex.has(index)) push(byIndex.get(index));
        }
      }
    }
    current = next;
    if (current.length === 0) break;
  }
  return current;
}
function materializePartial(part) {
  if (!part || !part.partial) return part ? part.value : void 0;
  if (part.kind === "array") {
    const keys = Array.from(part.entries.keys()).sort((a, b) => Number(a) - Number(b));
    return keys.map((key2) => materializePartial(part.entries.get(key2)));
  }
  const out = {};
  for (const [key2, child] of part.entries) out[key2] = materializePartial(child);
  return out;
}
function projectRuleSummary(tree, hits) {
  if (!tree || !Array.isArray(tree.nodes) || !Array.isArray(hits) || hits.length === 0) return null;
  const nodes = tree.nodes;
  const unique = [];
  const seenIds = /* @__PURE__ */ new Set();
  for (const hit of hits) {
    if (!hit || seenIds.has(hit.nodeId)) continue;
    const node = nodes[hit.nodeId];
    if (!node) continue;
    seenIds.add(hit.nodeId);
    unique.push(node);
  }
  if (unique.length === 0) return null;
  const chains = unique.map((node) => {
    const chain = [];
    let current = node;
    while (current) {
      chain.push(current);
      if (current.parentId >= 0) current = nodes[current.parentId];
      else break;
    }
    chain.reverse();
    return chain;
  });
  let common = 0;
  const minLength = Math.min.apply(
    null,
    chains.map((chain) => chain.length)
  );
  while (common < minLength && chains.every((chain) => chain[common].id === chains[0][common].id)) common += 1;
  if (common === 0) return null;
  const lca = chains[0][common - 1];
  const path = canonicalPath(tree, lca);
  const matched = unique.length;
  const selectedIds = new Set(unique.map((node) => node.id));
  if (selectedIds.has(lca.id) || lca.kind !== "object" && lca.kind !== "array") {
    return { nodeId: lca.id, path, value: lca.value, matched };
  }
  const rootContainer = { partial: true, kind: lca.kind, entries: /* @__PURE__ */ new Map() };
  for (let i = 0; i < unique.length; i += 1) {
    const chain = chains[i];
    let covered = false;
    for (let k = 0; k < chain.length - 1; k += 1) {
      if (selectedIds.has(chain[k].id)) {
        covered = true;
        break;
      }
    }
    if (covered) continue;
    const relative = chain.slice(common);
    if (relative.length === 0) continue;
    let current = rootContainer;
    for (let k = 0; k < relative.length; k += 1) {
      const childNode = relative[k];
      const key2 = childNode.inArray ? Number(childNode.key) : String(childNode.key);
      const last = k === relative.length - 1;
      if (last) {
        current.entries.set(key2, { partial: false, value: childNode.value });
      } else {
        const nextNode = relative[k + 1];
        const nextKind = nextNode.inArray ? "array" : "object";
        let entry = current.entries.get(key2);
        if (!entry || !entry.partial || entry.kind !== nextKind) {
          entry = { partial: true, kind: nextKind, entries: /* @__PURE__ */ new Map() };
          current.entries.set(key2, entry);
        }
        current = entry;
      }
    }
  }
  return { nodeId: lca.id, path, value: materializePartial(rootContainer), matched };
}
function splitBracketEntries(inner) {
  const entries = [];
  let i = 0;
  while (i < inner.length) {
    while (i < inner.length && /\s/.test(inner[i])) i += 1;
    if (i >= inner.length) break;
    let value = "";
    let quoted = false;
    const first = inner[i];
    if (first === '"' || first === "'") {
      quoted = true;
      const quote = first;
      i += 1;
      let closed = false;
      while (i < inner.length) {
        const ch = inner[i];
        if (ch === "\\" && i + 1 < inner.length) {
          value += inner[i + 1];
          i += 2;
          continue;
        }
        if (ch === quote) {
          i += 1;
          closed = true;
          break;
        }
        value += ch;
        i += 1;
      }
      if (!closed) return { error: "unterminated quote in path expression" };
    } else {
      const start = i;
      while (i < inner.length && inner[i] !== "|") i += 1;
      value = inner.slice(start, i).trim();
    }
    while (i < inner.length && /\s/.test(inner[i])) i += 1;
    if (i < inner.length) {
      if (inner[i] !== "|") return { error: "expected | between path alternatives" };
      i += 1;
      if (i >= inner.length) return { error: "empty path alternative" };
    }
    if (value === "") return { error: "empty path alternative" };
    entries.push({ value, quoted });
  }
  if (entries.length === 0) return { error: "empty bracket in path expression" };
  return { entries };
}
function parsePathExpression(expression) {
  const raw = typeof expression === "string" ? expression.trim() : "";
  if (!raw) return { segments: [], error: "empty path expression" };
  let i = 0;
  if (raw[i] === "$") {
    i += 1;
    if (i < raw.length && raw[i] !== "." && raw[i] !== "[") {
      return { segments: [], error: "expected . or [ after $" };
    }
  }
  const segments = [];
  const parseKey = () => {
    const start = i;
    while (i < raw.length && raw[i] !== "." && raw[i] !== "[") i += 1;
    const name = raw.slice(start, i).trim();
    if (!name) return { error: "empty path segment" };
    if (name === "*" && name.length === 1) segments.push({ kind: "any" });
    else segments.push({ kind: "key", names: [name] });
    return null;
  };
  while (i < raw.length) {
    if (raw[i] === ".") {
      i += 1;
      if (i >= raw.length) return { segments: [], error: "path expression ends with ." };
      if (raw[i] === "[") continue;
      if (raw[i] === ".") return { segments: [], error: "empty path segment" };
      const error = parseKey();
      if (error) return { segments: [], error: error.error };
      continue;
    }
    if (raw[i] === "[") {
      let j = i + 1;
      let quote = null;
      while (j < raw.length) {
        const ch = raw[j];
        if (quote) {
          if (ch === "\\") {
            j += 2;
            continue;
          }
          if (ch === quote) quote = null;
          j += 1;
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          j += 1;
          continue;
        }
        if (ch === "]") break;
        j += 1;
      }
      if (j >= raw.length) return { segments: [], error: "unclosed [ in path expression" };
      const parsed = splitBracketEntries(raw.slice(i + 1, j));
      if (parsed.error) return { segments: [], error: parsed.error };
      const entries = parsed.entries;
      if (entries.length === 1 && !entries[0].quoted && entries[0].value === "*") {
        segments.push({ kind: "any" });
      } else if (entries.some((entry) => !entry.quoted && entry.value === "*")) {
        return { segments: [], error: "wildcard * must be used alone in brackets" };
      } else if (entries.every((entry) => !entry.quoted && /^\d+$/.test(entry.value))) {
        segments.push({ kind: "index", indexes: entries.map((entry) => Number(entry.value)) });
      } else {
        segments.push({ kind: "key", names: entries.map((entry) => entry.value) });
      }
      i = j + 1;
      continue;
    }
    if (segments.length === 0) {
      if (raw[i] === "$") return { segments: [], error: "unexpected $ in path expression" };
      const error = parseKey();
      if (error) return { segments: [], error: error.error };
      continue;
    }
    return { segments: [], error: "expected . or [ in path expression" };
  }
  if (segments.length === 0) return { segments: [], error: "empty path expression" };
  return { segments, error: "" };
}
function evaluateKeySummary(tree, rules, options = {}) {
  const list = Array.isArray(rules) ? rules : [];
  const requested = options && Number.isFinite(options.maxHits) && options.maxHits > 0 ? Math.floor(options.maxHits) : DEFAULT_MAX_HITS;
  const prepared = list.map((raw, index) => {
    const rule = raw && typeof raw === "object" ? raw : {};
    const compiled = rule.enabled === false ? { regex: null, segments: null, error: "" } : compileRule(rule);
    return {
      rule,
      index,
      syntax: rule.syntax === "path" ? "path" : "regex",
      regex: compiled.regex,
      segments: compiled.segments || null,
      error: compiled.error
    };
  });
  const invalid = [];
  const groups = prepared.map((entry, index) => ({
    ruleIndex: index,
    ruleId: typeof entry.rule.id === "string" && entry.rule.id ? entry.rule.id : "rule-" + (index + 1),
    label: typeof entry.rule.label === "string" ? entry.rule.label : "",
    pattern: typeof entry.rule.pattern === "string" ? entry.rule.pattern : "",
    syntax: entry.syntax,
    target: entry.rule.target === "key" ? "key" : "path",
    mode: entry.rule.mode === "contains" ? "contains" : "full",
    enabled: entry.rule.enabled !== false,
    hits: [],
    total: 0
  }));
  for (const entry of prepared) {
    if (entry.error) invalid.push({ index: entry.index, ruleId: groups[entry.index].ruleId, message: entry.error });
  }
  const nodes = tree && Array.isArray(tree.nodes) ? tree.nodes : [];
  const pathCache = /* @__PURE__ */ new Map();
  const pathOf = (node) => {
    let path = pathCache.get(node.id);
    if (path === void 0) {
      path = canonicalPath(tree, node);
      pathCache.set(node.id, path);
    }
    return path;
  };
  const makeHit = (node) => ({
    nodeId: node.id,
    path: pathOf(node),
    key: String(node.key),
    kind: node.kind,
    childCount: node.childCount,
    preview: valuePreview(node)
  });
  for (const entry of prepared) {
    if (entry.error || entry.rule.enabled === false) continue;
    const group = groups[entry.index];
    if (entry.syntax === "path") {
      const ids = resolvePathExpression(tree, entry.segments);
      group.total = ids.length;
      for (const id of ids) {
        if (group.hits.length >= requested) break;
        const node = nodes[id];
        if (node) group.hits.push(makeHit(node));
      }
      continue;
    }
    if (!entry.regex) continue;
    for (const node of nodes) {
      if (!node || node.parentId < 0) continue;
      let candidate;
      if (entry.rule.target === "key") {
        if (node.inArray) continue;
        candidate = String(node.key);
      } else {
        candidate = pathOf(node);
      }
      if (!entry.regex.test(candidate)) continue;
      group.total += 1;
      if (group.hits.length < requested) group.hits.push(makeHit(node));
    }
  }
  const visible = [];
  for (const group of groups) {
    if (group.total === 0) continue;
    const projection = projectRuleSummary(tree, group.hits);
    visible.push(Object.assign({}, group, { projection }));
  }
  let totalHits = 0;
  for (const group of visible) totalHits += group.total;
  return {
    groups: visible,
    invalid,
    totalHits,
    truncated: visible.some((group) => group.total > group.hits.length),
    maxHits: requested
  };
}
function cleanRule(rule) {
  const normalized = normalizeRule(rule);
  return {
    label: normalized.label,
    pattern: normalized.pattern,
    target: normalized.target,
    mode: normalized.mode,
    syntax: normalized.syntax,
    enabled: normalized.enabled
  };
}
function rulesSignature(rules) {
  const list = Array.isArray(rules) ? rules : [];
  return JSON.stringify(
    list.map((rule) => {
      const normalized = cleanRule(rule);
      return [
        normalized.label,
        normalized.pattern,
        normalized.target,
        normalized.mode,
        normalized.syntax,
        normalized.enabled
      ];
    })
  );
}
function buildExportPayload(store, currentName, currentRules) {
  const storeTemplates = (store && Array.isArray(store.templates) ? store.templates : []).map((template, index) => {
    const normalized = normalizeTemplate(template, index);
    return {
      name: normalized.name,
      match: normalized.match,
      rules: normalized.rules.map(cleanRule)
    };
  });
  const rules = Array.isArray(currentRules) ? currentRules.map(cleanRule) : [];
  const name = typeof currentName === "string" && currentName.trim() ? currentName.trim() : "Template";
  const current = {
    name,
    match: { fileName: [], rootKeys: [], rootType: "" },
    rules
  };
  const signature = rulesSignature(rules);
  const duplicate = storeTemplates.some((template) => rulesSignature(template.rules) === signature);
  const templates = duplicate ? storeTemplates : storeTemplates.concat([current]);
  return { format: KEY_SUMMARY_FORMAT, version: 1, templates };
}
function parseImportPayload(input) {
  let payload = input;
  if (typeof input === "string") {
    try {
      payload = JSON.parse(input);
    } catch (error) {
      return { ok: false, error: "invalid-json", templates: [], skippedEntries: 0 };
    }
  }
  const entries = [];
  if (Array.isArray(payload)) {
    for (const entry of payload) entries.push(entry);
  } else if (payload && typeof payload === "object") {
    if (typeof payload.format === "string" && payload.format !== KEY_SUMMARY_FORMAT) {
      return { ok: false, error: "unsupported-format", templates: [], skippedEntries: 0 };
    }
    if (Array.isArray(payload.templates)) {
      for (const entry of payload.templates) entries.push(entry);
    }
    if (payload.template && typeof payload.template === "object") entries.push(payload.template);
    if (Array.isArray(payload.rules)) {
      entries.push({ name: payload.name, match: payload.match, rules: payload.rules });
    }
  } else {
    return { ok: false, error: "invalid-format", templates: [], skippedEntries: 0 };
  }
  const templates = [];
  let skippedEntries = 0;
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    if (!entry || typeof entry !== "object" || !Array.isArray(entry.rules)) {
      skippedEntries += 1;
      continue;
    }
    templates.push(normalizeTemplate(entry, i));
  }
  if (templates.length === 0) {
    return { ok: false, error: entries.length ? "no-templates" : "empty", templates: [], skippedEntries };
  }
  return { ok: true, templates, skippedEntries };
}
function uniqueTemplateName(name, templates) {
  if (!templates.some((template) => template.name === name)) return name;
  let n = 2;
  while (templates.some((template) => template.name === name + " (" + n + ")")) n += 1;
  return name + " (" + n + ")";
}
function importIntoStore(store, input) {
  const parsed = parseImportPayload(input);
  if (!parsed.ok) return { ok: false, error: parsed.error, store, imported: [], skipped: 0 };
  const base = normalizeStore(store);
  const used = new Set(BUILTIN_IDS);
  for (const template of base.templates) used.add(template.id);
  const templates = base.templates.slice();
  const imported = [];
  let skipped = parsed.skippedEntries || 0;
  for (const source of parsed.templates) {
    const signature = rulesSignature(source.rules);
    const duplicate = templates.some(
      (template2) => template2.name === source.name && rulesSignature(template2.rules) === signature
    );
    if (duplicate) {
      skipped += 1;
      continue;
    }
    const id = nextTemplateId(used);
    used.add(id);
    const template = {
      id,
      name: uniqueTemplateName(source.name, templates),
      builtin: false,
      default: false,
      match: source.match,
      rules: source.rules
    };
    templates.push(template);
    imported.push(template);
  }
  if (imported.length === 0 && skipped === 0) {
    return { ok: false, error: "empty", store, imported: [], skipped: 0 };
  }
  return {
    ok: true,
    store: {
      templates,
      files: Object.assign({}, base.files),
      deletedBuiltins: base.deletedBuiltins.slice()
    },
    imported,
    skipped
  };
}

// src/client/compact-json-tree.js
function createCompactJsonTree({ h: h8, C: C2, React: React10 }) {
  const { useEffect, useMemo, useState } = React10;
  function chevron2() {
    return h8(
      "svg",
      { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", "aria-hidden": true },
      h8("path", {
        d: "M4.5 2.5 8 6l-3.5 3.5",
        stroke: "currentColor",
        strokeWidth: 1.4,
        strokeLinecap: "round",
        strokeLinejoin: "round"
      })
    );
  }
  function initialOpenIds(tree, depth) {
    if (depth == null) return defaultExpanded(tree);
    const next = /* @__PURE__ */ new Set([tree.rootId]);
    for (let i = 0; i < tree.nodes.length; i++) {
      const node = tree.nodes[i];
      if (node.depth <= depth && isContainer(node)) next.add(node.id);
    }
    return next;
  }
  return function CompactJsonTree({
    value,
    ariaLabel,
    className,
    fallbackClassName,
    fallbackText,
    nodeLimit = 2e3,
    defaultOpenDepth,
    treeAttributes,
    fallbackAttributes
  }) {
    const tree = useMemo(() => buildTree(value), [value]);
    const [openIds, setOpenIds] = useState(() => initialOpenIds(tree, defaultOpenDepth));
    useEffect(() => {
      setOpenIds(initialOpenIds(tree, defaultOpenDepth));
    }, [tree, defaultOpenDepth]);
    const rows = useMemo(() => computeRows(tree, null, openIds), [tree, openIds]);
    const plainJson = useMemo(() => {
      try {
        const text2 = JSON.stringify(value);
        return typeof text2 === "string" ? text2 : "";
      } catch (error) {
        return "";
      }
    }, [value]);
    if (tree.nodes.length > nodeLimit) {
      const text2 = typeof fallbackText === "string" ? fallbackText : JSON.stringify(value, null, 2);
      return h8(
        "pre",
        Object.assign({}, fallbackAttributes || {}, {
          className: fallbackClassName,
          "data-json": plainJson
        }),
        text2
      );
    }
    const toggle = (id) => {
      setOpenIds((previous) => {
        const next = new Set(previous);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    };
    const rendered = rows.map((row) => {
      if (row.isClose) {
        const closeOf = row.closeOf;
        const bracket = (closeOf.kind === "array" ? "]" : "}") + (row.comma ? "," : "");
        return h8(
          "div",
          {
            key: row.id,
            className: C2 + "-row",
            "data-depth": row.depth,
            "data-branch": "false",
            "data-close": "true",
            "aria-hidden": "true",
            role: "presentation",
            style: { paddingLeft: 10 + row.depth * 14 + 18 + "px" }
          },
          row.depth > 0 ? h8("span", { className: C2 + "-guides", style: { left: "10px", width: row.depth * 14 + "px" } }) : null,
          h8("span", { className: C2 + "-punct " + C2 + "-brace" }, bracket)
        );
      }
      const node = row;
      const branch = isContainer(node);
      const expandable = branch && node.childCount > 0;
      const open = expandable && openIds.has(node.id);
      const parent = node.parentId >= 0 ? tree.nodes[node.parentId] : null;
      const comma = !!parent && parent.childIds[parent.childIds.length - 1] !== node.id;
      const labelNode = node.parentId < 0 ? null : node.inArray ? [
        h8("span", { key: "k", className: C2 + "-index" }, String(node.key)),
        h8("span", { key: "c", className: C2 + "-colon" }, ":")
      ] : [
        h8("span", { key: "k", className: C2 + "-key" }, JSON.stringify(node.key)),
        h8("span", { key: "c", className: C2 + "-colon" }, ":")
      ];
      const commaSpan = comma ? h8("span", { key: "m", className: C2 + "-punct" }, ",") : null;
      let body;
      if (branch) {
        const bracket = node.kind === "array" ? ["[", "]"] : ["{", "}"];
        if (!expandable) {
          body = [
            h8("span", { key: "b", className: C2 + "-punct " + C2 + "-brace" }, bracket[0]),
            h8("span", { key: "e", className: C2 + "-punct " + C2 + "-brace" }, bracket[1]),
            commaSpan
          ];
        } else if (open) {
          body = [h8("span", { key: "b", className: C2 + "-punct " + C2 + "-brace" }, bracket[0])];
        } else {
          body = [
            h8("span", { key: "b", className: C2 + "-punct " + C2 + "-brace" }, bracket[0]),
            h8("span", { key: "d", className: C2 + "-punct" }, "…"),
            h8("span", { key: "e", className: C2 + "-punct " + C2 + "-brace" }, bracket[1]),
            commaSpan,
            h8("span", { key: "n", className: C2 + "-count" }, String(node.childCount)),
            node.childCount > 0 ? h8("span", { key: "p", className: C2 + "-preview" }, node.preview) : null
          ];
        }
      } else {
        body = [
          h8(
            "span",
            {
              key: "v",
              className: C2 + "-prim",
              "data-kind": node.kind,
              title: node.kind === "string" ? node.value : void 0
            },
            primitiveText(node)
          ),
          commaSpan
        ];
      }
      return h8(
        "div",
        {
          key: node.id,
          className: C2 + "-row",
          "data-depth": node.depth,
          "data-branch": expandable ? "true" : "false",
          "data-open": expandable && open ? "true" : "false",
          role: "treeitem",
          "aria-level": node.depth + 1,
          "aria-expanded": expandable ? open ? "true" : "false" : void 0,
          tabIndex: expandable ? 0 : -1,
          style: { paddingLeft: 10 + node.depth * 14 + "px" },
          onClick: expandable ? () => toggle(node.id) : void 0,
          onKeyDown: expandable ? (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              toggle(node.id);
            }
          } : void 0
        },
        node.depth > 0 ? h8("span", { className: C2 + "-guides", style: { left: "10px", width: node.depth * 14 + "px" } }) : null,
        h8("span", { className: C2 + "-chev", "aria-hidden": true }, expandable ? chevron2() : null),
        labelNode,
        h8("span", { className: C2 + "-value" }, body),
        h8("span", { className: C2 + "-fill" })
      );
    });
    return h8(
      "div",
      Object.assign({}, treeAttributes || {}, {
        className,
        "data-json": plainJson,
        role: "tree",
        "aria-label": ariaLabel
      }),
      rendered
    );
  };
}

// plugins/key-summary/helpers.js
function featureCss(C2) {
  const p = "." + C2 + "-ks";
  return [
    p + "{font-size:12px;line-height:1.5}",
    p + "-count{font-weight:400;color:var(--jt-label-tertiary,#888)}",
    p + "-configbtn{border:1px solid var(--jt-border-l1,#ccc);background:transparent;color:var(--jt-label-secondary,#555);border-radius:4px;padding:1px 8px;font:inherit;cursor:pointer;white-space:nowrap}",
    p + "-configbtn:hover{color:var(--jt-label-primary,#222);border-color:var(--jt-border-l2,#aaa)}",
    p + '-configbtn[aria-expanded="true"]{color:var(--jt-brand-primary,#2563eb);border-color:var(--jt-brand-primary,#2563eb);background:color-mix(in srgb,var(--jt-brand-primary,#2563eb) 12%,transparent)}',
    p + "-configbtn:focus-visible," + p + "-btn:focus-visible{outline:2px solid var(--jt-brand-primary,#2563eb);outline-offset:1px}",
    p + "-body{padding:0 10px 8px;display:flex;flex-direction:column;gap:6px}",
    p + "-group{display:flex;flex-direction:column;gap:1px}",
    p + "-grouplabel{display:flex;gap:6px;align-items:baseline;padding-top:4px;color:var(--jt-label-secondary,#555);font-weight:600}",
    p + "-more{font-weight:400;color:var(--jt-label-tertiary,#888)}",
    p + "-hit{display:flex;flex-direction:column;gap:2px;padding:2px 0}",
    p + "-hitpath{border:0;background:transparent;color:var(--jt-brand-primary,#2563eb);font:inherit;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;text-align:left;padding:0;cursor:pointer;overflow-wrap:anywhere}",
    p + "-hitpath:hover{text-decoration:underline}",
    p + "-hitjson{margin:0;padding:4px 6px;border:1px solid var(--jt-border-l1,rgba(127,127,127,.2));border-radius:4px;background:var(--jt-bg-layer-2,transparent);color:var(--jt-label-primary,#222);font:inherit;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto}",
    p + "-rulelist{display:flex;flex-direction:column;gap:2px}",
    p + "-rulesection{display:flex;flex-direction:column;border-top:1px dashed var(--jt-border-l1,rgba(127,127,127,.2))}",
    p + "-rulehead{display:flex;align-items:center;gap:6px;width:100%;border:0;background:transparent;color:inherit;font:inherit;text-align:left;padding:4px 2px;cursor:pointer}",
    p + "-rulehead:hover{background:var(--jt-interactive-bg-active,rgba(127,127,127,.12))}",
    p + "-rulelabel{font-weight:600;color:var(--jt-label-secondary,#555);overflow-wrap:anywhere}",
    p + "-rulecount{font-weight:400;color:var(--jt-label-tertiary,#888)}",
    p + "-rulebadge{font-size:11px;font-weight:400;color:#b45309}",
    p + "-rulebody{display:flex;flex-direction:column;gap:2px;padding:0 4px 6px 16px}",
    p + "-empty{padding:2px 0;color:var(--jt-label-tertiary,#888)}",
    p + "-warn{padding:2px 0;color:#b45309}",
    p + "-editor{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid var(--jt-border-l1,rgba(127,127,127,.25));border-radius:6px;background:var(--jt-bg-layer-2,transparent)}",
    p + "-row{display:flex;flex-wrap:wrap;gap:4px;align-items:center}",
    p + "-select," + p + "-input{font:inherit;color:var(--jt-label-primary,#222);background:var(--jt-bg-base,transparent);border:1px solid var(--jt-border-l1,#ccc);border-radius:4px;padding:2px 6px;min-width:0}",
    p + "-input{width:110px}",
    p + "-pattern{flex:1 1 180px;width:auto;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}",
    p + "-rule{display:flex;flex-direction:column;gap:2px;padding:4px 0;border-top:1px dashed var(--jt-border-l1,rgba(127,127,127,.2))}",
    p + '-rule[data-invalid="true"] ' + p + "-pattern{border-color:#dc2626}",
    p + "-error{color:#dc2626;font-size:11px}",
    p + '-status[data-kind="error"]{color:#dc2626}',
    p + '-status[data-kind="ok"]{color:var(--jt-label-tertiary,#777)}',
    p + "-matchhint{font-size:11px;color:var(--jt-label-tertiary,#888)}",
    p + "-matchinput{width:auto;flex:1 1 160px}",
    p + "-matchreadonly{display:flex;flex-direction:column;gap:3px;padding:4px 0;min-width:0}",
    p + "-matchitem{display:flex;gap:6px;align-items:baseline;min-width:0;font-size:12px;line-height:1.5}",
    p + "-matchlabel{flex:0 0 auto;white-space:nowrap;color:var(--jt-label-tertiary,#888)}",
    p + "-matchvalue{min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--jt-label-primary,#222);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}",
    p + "-btn{border:1px solid var(--jt-border-l1,#ccc);background:transparent;color:var(--jt-label-secondary,#555);border-radius:4px;padding:1px 8px;font:inherit;cursor:pointer}",
    p + "-btn:hover:not(:disabled){color:var(--jt-label-primary,#222);border-color:var(--jt-border-l2,#aaa)}",
    p + "-btn:disabled{opacity:.45;cursor:default}",
    p + "-iconbtn{border:0;background:transparent;color:var(--jt-label-tertiary,#888);font:inherit;font-size:14px;line-height:1;padding:1px 4px;cursor:pointer}"
  ].join("\n");
}
function tryDownload(fileName, text2) {
  try {
    if (typeof document === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined" || typeof URL.createObjectURL !== "function")
      return false;
    const url = URL.createObjectURL(new Blob([text2], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (typeof URL.revokeObjectURL === "function") setTimeout(() => URL.revokeObjectURL(url), 1e3);
    return true;
  } catch (error) {
    return false;
  }
}
function summaryStoreKey(core) {
  return core && typeof core.getPluginStorageKey === "function" ? core.getPluginStorageKey("key-summary:v1") : KEY_SUMMARY_STORE;
}
function loadConfig(core) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return normalizeStore(null);
    const raw = window.localStorage.getItem(summaryStoreKey(core));
    return raw ? normalizeStore(JSON.parse(raw)) : normalizeStore(null);
  } catch (error) {
    return normalizeStore(null);
  }
}
function askTemplateName(core, defaultName) {
  if (typeof window === "undefined" || typeof window.prompt !== "function") return defaultName;
  try {
    const value = window.prompt(core.translate("ksTemplateName"), defaultName);
    if (value === null) return null;
    const trimmed = typeof value === "string" ? value.trim() : "";
    return trimmed || defaultName;
  } catch (error) {
    return defaultName;
  }
}
function statusText(core, status) {
  let text2 = core.translate(status.key);
  if (status.params) {
    for (const name of Object.keys(status.params)) {
      text2 = text2.split("{" + name + "}").join(String(status.params[name]));
    }
  }
  return text2;
}
function formatProjectedJson(projection) {
  let text2;
  try {
    if (projection) text2 = JSON.stringify(projection.value, null, 2);
  } catch (error) {
    text2 = void 0;
  }
  if (typeof text2 !== "string") text2 = "";
  const limit = 4e3;
  return text2.length > limit ? text2.slice(0, limit) + "\n…" : text2;
}

// plugins/key-summary/controller.js
function createController(core) {
  const listeners = /* @__PURE__ */ new Set();
  const state = { config: loadConfig(core), settingsOpen: false, status: null };
  let ruleSeq = 0;
  const getState = () => state;
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const emit = () => {
    for (const listener of Array.from(listeners)) listener();
  };
  const save = () => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(
          summaryStoreKey(core),
          JSON.stringify({
            version: 1,
            templates: state.config.templates,
            files: state.config.files,
            deletedBuiltins: state.config.deletedBuiltins || []
          })
        );
        return true;
      }
    } catch (error) {
      return false;
    }
    return false;
  };
  const commit = (config, status) => {
    state.config = {
      templates: Array.isArray(config.templates) ? config.templates : state.config.templates,
      files: config.files && typeof config.files === "object" ? config.files : state.config.files,
      deletedBuiltins: Array.isArray(config.deletedBuiltins) ? config.deletedBuiltins : state.config.deletedBuiltins || []
    };
    if (!save()) state.status = { kind: "error", key: "ksStorageError", params: null };
    else if (status) state.status = status;
    else state.status = null;
    emit();
  };
  const writeFileRules = (fileKey, rules, templateId) => {
    const userTemplateIndex = state.config.templates.findIndex((template) => template.id === templateId);
    if (userTemplateIndex !== -1) {
      const templates = state.config.templates.map(
        (template, index) => index === userTemplateIndex ? normalizeTemplate(Object.assign({}, template, { rules }), index) : template
      );
      const files2 = Object.assign({}, state.config.files, { [fileKey]: { templateId } });
      commit({ templates, files: files2 });
      return;
    }
    const entry = Object.assign({}, state.config.files[fileKey] || {});
    if (templateId) entry.templateId = templateId;
    else delete entry.templateId;
    entry.rules = rules.map(normalizeRule);
    const files = Object.assign({}, state.config.files);
    files[fileKey] = entry;
    commit({ templates: state.config.templates, files });
  };
  return {
    getState,
    subscribe,
    setSettingsOpen(open) {
      state.settingsOpen = !!open;
      emit();
    },
    applyTemplate(fileKey, templateId) {
      const files = Object.assign({}, state.config.files);
      if (templateId) files[fileKey] = { templateId };
      else delete files[fileKey];
      commit({ templates: state.config.templates, files });
    },
    updateRule(fileKey, rules, index, patch, templateId) {
      const next = rules.map((rule, i) => i === index ? Object.assign({}, rule, patch) : rule);
      writeFileRules(fileKey, next, templateId);
    },
    addRule(fileKey, rules, templateId) {
      ruleSeq += 1;
      const rule = {
        id: "rule-" + Date.now().toString(36) + "-" + ruleSeq,
        label: "",
        pattern: "",
        syntax: "regex",
        target: "path",
        mode: "full",
        enabled: true
      };
      writeFileRules(fileKey, rules.concat([rule]), templateId);
    },
    removeRule(fileKey, rules, index, templateId) {
      writeFileRules(
        fileKey,
        rules.filter((rule, i) => i !== index),
        templateId
      );
    },
    updateTemplate(templateId, patch) {
      const templates = state.config.templates.map(
        (template, index) => template.id === templateId ? normalizeTemplate(Object.assign({}, template, patch), index) : template
      );
      commit({ templates, files: state.config.files });
    },
    createTemplate(fileKey, name) {
      const used = new Set(allTemplates(state.config).map((template2) => template2.id));
      const id = nextTemplateId(used);
      const template = normalizeTemplate(
        {
          id,
          name: name || core.translate("ksNewTemplateDefault"),
          match: { fileName: [], rootKeys: [], rootType: "" },
          rules: []
        },
        state.config.templates.length
      );
      const files = Object.assign({}, state.config.files, { [fileKey]: { templateId: id } });
      commit(
        { templates: state.config.templates.concat([template]), files },
        { kind: "ok", key: "ksCreatedTemplate", params: { name: template.name } }
      );
      return template;
    },
    saveAsTemplate(fileKey, name, rules) {
      const used = new Set(allTemplates(state.config).map((template2) => template2.id));
      const id = nextTemplateId(used);
      const template = {
        id,
        name: name || "Template",
        builtin: false,
        default: false,
        match: { fileName: [], rootKeys: [], rootType: "" },
        rules: rules.map(normalizeRule)
      };
      const files = Object.assign({}, state.config.files, { [fileKey]: { templateId: id } });
      commit(
        { templates: state.config.templates.concat([template]), files },
        { kind: "ok", key: "ksSavedTemplate", params: { name: template.name } }
      );
      return template;
    },
    deleteTemplate(fileKey, templateId) {
      const result = deleteTemplateFromStore(state.config, templateId);
      if (!result.ok) return;
      commit(result.store, { kind: "ok", key: "ksDeletedTemplate", params: null });
    },
    restoreBuiltins() {
      if (!Array.isArray(state.config.deletedBuiltins) || state.config.deletedBuiltins.length === 0) return;
      commit(
        { templates: state.config.templates, files: state.config.files, deletedBuiltins: [] },
        { kind: "ok", key: "ksRestoredBuiltins", params: null }
      );
    },
    importText(fileKey, text2) {
      const result = importIntoStore(state.config, text2);
      if (!result.ok) {
        state.status = { kind: "error", key: "ksImportFailed", params: null };
        emit();
        return result;
      }
      const files = Object.assign({}, result.store.files);
      if (result.imported.length) files[fileKey] = { templateId: result.imported[0].id };
      const key2 = result.skipped > 0 ? "ksImportedSkipped" : "ksImported";
      commit(
        { templates: result.store.templates, files, deletedBuiltins: result.store.deletedBuiltins },
        { kind: "ok", key: key2, params: { n: result.imported.length, skipped: result.skipped } }
      );
      return result;
    },
    importFile(fileKey, file) {
      if (!file) return Promise.resolve(null);
      let read;
      try {
        if (typeof file.text === "function") {
          read = file.text();
        } else if (typeof FileReader !== "undefined") {
          read = new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => reject(reader.error);
            reader.readAsText(file);
          });
        } else {
          state.status = { kind: "error", key: "ksImportFailed", params: null };
          emit();
          return Promise.resolve(null);
        }
      } catch (error) {
        state.status = { kind: "error", key: "ksImportFailed", params: null };
        emit();
        return Promise.resolve(null);
      }
      return Promise.resolve(read).then(
        (text2) => this.importText(fileKey, text2),
        () => {
          state.status = { kind: "error", key: "ksImportFailed", params: null };
          emit();
          return null;
        }
      );
    },
    exportCurrent(currentName, rules) {
      const payload = buildExportPayload(state.config, currentName, rules);
      const text2 = JSON.stringify(payload, null, 2);
      const downloaded = tryDownload("key-summary-templates.json", text2);
      const copied = downloaded ? false : core.copy(text2);
      if (!downloaded && !copied) {
        state.status = { kind: "error", key: "ksExportFailed", params: null };
        emit();
        return false;
      }
      state.status = { kind: "ok", key: downloaded ? "ksExported" : "ksExportedCopy", params: null };
      emit();
      return true;
    }
  };
}

// plugins/key-summary.js
var evaluationCache = /* @__PURE__ */ new WeakMap();
var EMPTY_EVALUATION = { groups: [], invalid: [], totalHits: 0, truncated: false, maxHits: 50 };
function cachedEvaluation(tree, rules) {
  const signature = rulesSignature(rules);
  const cached = evaluationCache.get(tree);
  if (cached && cached.signature === signature) return cached.value;
  const value = evaluateKeySummary(tree, rules);
  evaluationCache.set(tree, { signature, value });
  return value;
}
var MESSAGES2 = {
  en: {
    ksTitle: "Key info",
    ksHits: "{n} matches",
    ksNoHits: "No key info matched",
    ksConfigure: "Configure",
    ksItems: "items",
    ksMore: "{n} more not shown",
    ksInvalidRules: "{n} rule(s) have an invalid matching expression and were skipped",
    ksRuleHits: "{n} matches",
    ksToggleSummary: "Toggle summary",
    ksUntitledRule: "Untitled rule",
    ksRuleDisabled: "Rule disabled",
    ksTemplate: "Template",
    ksAuto: "Auto-match",
    ksNone: "No template",
    ksBuiltin: "built-in",
    ksNewTemplate: "New template",
    ksNewTemplateDefault: "New template",
    ksCreatedTemplate: "Created template: {name}",
    ksSaveTemplate: "Save as template",
    ksDeleteTemplate: "Delete template",
    ksNoTemplateToDelete: "No template to delete",
    ksRestoreBuiltins: "Reset built-in templates",
    ksRestoredBuiltins: "Built-in templates reset",
    ksResetTemplate: "Reset to template",
    ksImport: "Import",
    ksExport: "Export",
    ksImportFile: "Choose a template JSON file",
    ksAddRule: "Add rule",
    ksNoRules: 'No rules yet. Click "Add rule" to start.',
    ksRuleEnabled: "Enable rule",
    ksRuleLabel: "Label",
    ksRulePattern: "Regular expression",
    ksRulePath: "Path expression",
    ksRuleSyntax: "Match syntax",
    ksSyntaxRegex: "Regular expression",
    ksSyntaxPath: "Path expression",
    ksRuleTarget: "Match against",
    ksTargetPath: "Path",
    ksTargetKey: "Key",
    ksRuleMode: "Match mode",
    ksModeFull: "Full match",
    ksModeContains: "Contains",
    ksMatchFileNames: "Match file names (comma separated keywords)",
    ksMatchRootKeys: "Match root keys (comma separated)",
    ksMatchRootType: "Match root type",
    ksMatchAny: "Any root type",
    ksMatchObject: "Object root",
    ksMatchArray: "Array root",
    ksMatchFileNamesShort: "Match file names",
    ksMatchRootKeysShort: "Match root keys",
    ksMatchRootTypeShort: "Root type",
    ksUnrestricted: "Any",
    ksBuiltinMatchHint: "Built-in match conditions (read-only)",
    ksRemoveRule: "Remove rule",
    ksInvalidRegex: "Invalid regular expression — skipped",
    ksInvalidPath: "Invalid path expression — skipped",
    ksTemplateName: "Template name",
    ksDefaultName: "My template",
    ksCustomCopySuffix: " (custom)",
    ksSavedTemplate: "Saved template: {name}",
    ksDeletedTemplate: "Template deleted",
    ksImportFailed: "Import failed: could not read template configuration",
    ksImported: "Imported {n} template(s)",
    ksImportedSkipped: "Imported {n} template(s), skipped {skipped} duplicate(s)",
    ksExported: "Template configuration exported",
    ksExportedCopy: "Template configuration copied to clipboard",
    ksExportFailed: "Export failed",
    ksStorageError: "Could not save configuration to browser storage",
    ksReveal: "Click to reveal in tree",
    ksClose: "Collapse key info"
  },
  zh: {
    ksTitle: "关键信息",
    ksHits: "{n} 项命中",
    ksNoHits: "未命中关键信息",
    ksConfigure: "配置",
    ksItems: "项",
    ksMore: "另有 {n} 项未显示",
    ksInvalidRules: "{n} 条规则的匹配表达式无效，已跳过",
    ksRuleHits: "{n} 项命中",
    ksToggleSummary: "展开或收起摘要",
    ksUntitledRule: "未命名规则",
    ksRuleDisabled: "规则已停用",
    ksTemplate: "模板",
    ksAuto: "自动匹配",
    ksNone: "无模板",
    ksBuiltin: "内置",
    ksNewTemplate: "新增模板",
    ksNewTemplateDefault: "新建模板",
    ksCreatedTemplate: "已新增模板：{name}",
    ksSaveTemplate: "保存为模板",
    ksDeleteTemplate: "删除模板",
    ksNoTemplateToDelete: "没有可删除的模板",
    ksRestoreBuiltins: "重置内置模板",
    ksRestoredBuiltins: "内置模板已重置",
    ksResetTemplate: "恢复模板",
    ksImport: "导入",
    ksExport: "导出",
    ksImportFile: "选择模板 JSON 文件",
    ksAddRule: "添加规则",
    ksNoRules: "暂无规则，点击“添加规则”开始配置",
    ksRuleEnabled: "启用规则",
    ksRuleLabel: "标签",
    ksRulePattern: "正则表达式",
    ksRulePath: "路径表达式",
    ksRuleSyntax: "匹配语法",
    ksSyntaxRegex: "正则表达式",
    ksSyntaxPath: "路径表达式",
    ksRuleTarget: "匹配对象",
    ksTargetPath: "路径",
    ksTargetKey: "键名",
    ksRuleMode: "匹配方式",
    ksModeFull: "整串匹配",
    ksModeContains: "包含匹配",
    ksMatchFileNames: "匹配文件名（逗号分隔的关键词）",
    ksMatchRootKeys: "匹配顶层键（逗号分隔）",
    ksMatchRootType: "匹配根类型",
    ksMatchAny: "任意根类型",
    ksMatchObject: "对象根",
    ksMatchArray: "数组根",
    ksMatchFileNamesShort: "匹配文件名",
    ksMatchRootKeysShort: "匹配顶层键",
    ksMatchRootTypeShort: "根类型",
    ksUnrestricted: "不限",
    ksBuiltinMatchHint: "内置模板匹配条件（只读）",
    ksRemoveRule: "删除规则",
    ksInvalidRegex: "无效正则表达式，已跳过",
    ksInvalidPath: "无效路径表达式，已跳过",
    ksTemplateName: "模板名称",
    ksDefaultName: "我的模板",
    ksCustomCopySuffix: "（自定义）",
    ksSavedTemplate: "已保存模板：{name}",
    ksDeletedTemplate: "已删除模板",
    ksImportFailed: "导入失败：无法读取模板配置",
    ksImported: "已导入 {n} 个模板",
    ksImportedSkipped: "已导入 {n} 个模板，跳过 {skipped} 个重复项",
    ksExported: "已导出模板配置",
    ksExportedCopy: "已复制模板配置到剪贴板",
    ksExportFailed: "导出失败",
    ksStorageError: "无法保存配置到浏览器存储",
    ksReveal: "点击在树中定位",
    ksClose: "收起关键信息"
  }
};
var key_summary_default = {
  id: "key-summary",
  title: { zh: "关键信息摘要", en: "Key info summary" },
  description: {
    zh: "用正则或路径表达式提取 JSON 关键信息并聚合为结构化 JSON 摘要，摘要 JSON 可展开折叠；支持按文件或结构模板、手动新建/保存/删除模板、内置模板删除与重置、导入导出",
    en: "Extract key information with regex or path expression rules and aggregate matched fields into interactive structured JSON summaries; supports per-file/structure templates, manual template creation, deletion and restoration of built-in templates, and import/export"
  },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const React10 = core.React;
    const { useState, useEffect, useMemo, useRef } = React10;
    const CompactJsonTree = createCompactJsonTree({ h: h8, C: C2, React: React10 });
    function useController(controller2) {
      const [, force] = useState(0);
      useEffect(() => {
        let active = true;
        const unsubscribe = controller2.subscribe(() => {
          if (active) force((value) => value + 1);
        });
        return () => {
          active = false;
          if (typeof unsubscribe === "function") unsubscribe();
        };
      }, [controller2]);
      return controller2.getState();
    }
    function TemplateMatchFields({ template, onChange, readOnly = false }) {
      const splitList = (value) => String(value || "").split(",").map((part) => part.trim()).filter(Boolean);
      const [fileNames, setFileNames] = useState((template.match && template.match.fileName || []).join(", "));
      const [rootKeys, setRootKeys] = useState((template.match && template.match.rootKeys || []).join(", "));
      useEffect(() => {
        setFileNames((template.match && template.match.fileName || []).join(", "));
        setRootKeys((template.match && template.match.rootKeys || []).join(", "));
      }, [template.id]);
      if (readOnly) {
        const rootType = template.match && template.match.rootType || "";
        const rootTypeText = rootType === "array" ? core.translate("ksMatchArray") : rootType === "object" ? core.translate("ksMatchObject") : core.translate("ksMatchAny");
        return h8(
          "div",
          { className: C2 + "-ks-matchreadonly" },
          h8(
            "div",
            { className: C2 + "-ks-matchitem" },
            h8("span", { className: C2 + "-ks-matchlabel" }, core.translate("ksMatchFileNamesShort")),
            h8(
              "span",
              { className: C2 + "-ks-matchvalue", "data-match-field": "fileName" },
              fileNames || core.translate("ksUnrestricted")
            )
          ),
          h8(
            "div",
            { className: C2 + "-ks-matchitem" },
            h8("span", { className: C2 + "-ks-matchlabel" }, core.translate("ksMatchRootKeysShort")),
            h8(
              "span",
              { className: C2 + "-ks-matchvalue", "data-match-field": "rootKeys" },
              rootKeys || core.translate("ksUnrestricted")
            )
          ),
          h8(
            "div",
            { className: C2 + "-ks-matchitem" },
            h8("span", { className: C2 + "-ks-matchlabel" }, core.translate("ksMatchRootTypeShort")),
            h8("span", { className: C2 + "-ks-matchvalue", "data-match-field": "rootType" }, rootTypeText)
          ),
          h8("span", { className: C2 + "-ks-matchhint" }, core.translate("ksBuiltinMatchHint"))
        );
      }
      return h8(
        "div",
        { className: C2 + "-ks-row " + C2 + "-ks-match" },
        h8("input", {
          type: "text",
          className: C2 + "-ks-input " + C2 + "-ks-matchinput",
          value: fileNames,
          placeholder: core.translate("ksMatchFileNames"),
          title: core.translate("ksMatchFileNames"),
          "aria-label": core.translate("ksMatchFileNames"),
          spellCheck: false,
          readOnly,
          "aria-readonly": readOnly ? "true" : void 0,
          onChange: (event) => {
            if (readOnly) return;
            setFileNames(event.target.value);
            onChange({ fileName: splitList(event.target.value) });
          }
        }),
        h8("input", {
          type: "text",
          className: C2 + "-ks-input " + C2 + "-ks-matchinput",
          value: rootKeys,
          placeholder: core.translate("ksMatchRootKeys"),
          title: core.translate("ksMatchRootKeys"),
          "aria-label": core.translate("ksMatchRootKeys"),
          spellCheck: false,
          readOnly,
          "aria-readonly": readOnly ? "true" : void 0,
          onChange: (event) => {
            if (readOnly) return;
            setRootKeys(event.target.value);
            onChange({ rootKeys: splitList(event.target.value) });
          }
        }),
        h8(
          "select",
          {
            className: C2 + "-ks-select",
            value: template.match && template.match.rootType || "",
            title: core.translate("ksMatchRootType"),
            "aria-label": core.translate("ksMatchRootType"),
            disabled: readOnly,
            onChange: (event) => {
              if (readOnly) return;
              onChange({ rootType: event.target.value });
            }
          },
          h8("option", { value: "" }, core.translate("ksMatchAny")),
          h8("option", { value: "object" }, core.translate("ksMatchObject")),
          h8("option", { value: "array" }, core.translate("ksMatchArray"))
        ),
        readOnly ? h8("span", { className: C2 + "-ks-matchhint" }, core.translate("ksBuiltinMatchHint")) : null
      );
    }
    function KeySummaryPanel({ controller: controller2, context }) {
      const state = useController(controller2);
      const tree = context && context.tree ? context.tree : core.getTree();
      const storageKey = context && typeof context.storageKey === "string" ? context.storageKey : core.getStorageKey();
      const fileKey = fileKeyFromStorageKey(storageKey, core.storagePrefix || void 0);
      const meta = useMemo(() => fileMeta(fileKey, tree), [fileKey, tree]);
      const resolved = useMemo(() => resolveFileConfig(state.config, fileKey, meta), [state.config, fileKey, meta]);
      const rules = resolved.rules;
      const effectiveTemplateId = resolved.template ? resolved.template.id : "";
      const active = !!(context && context.resultActive);
      const evaluation = useMemo(
        () => active ? cachedEvaluation(tree, rules) : EMPTY_EVALUATION,
        [tree, rules, active]
      );
      const fileInputRef = useRef(null);
      const [openRules, setOpenRules] = useState({});
      const ruleKeyOf = (rule, index) => rule && rule.id ? String(rule.id) : "rule-index-" + index;
      const toggleRule = (rule, index) => {
        const key2 = ruleKeyOf(rule, index);
        setOpenRules((prev) => Object.assign({}, prev, { [key2]: !prev[key2] }));
      };
      const groupByRuleIndex = useMemo(() => {
        const map = /* @__PURE__ */ new Map();
        for (const group of evaluation.groups) map.set(group.ruleIndex, group);
        return map;
      }, [evaluation]);
      const invalidByRuleIndex = useMemo(() => {
        const map = /* @__PURE__ */ new Map();
        for (const invalid of evaluation.invalid) map.set(invalid.index, invalid);
        return map;
      }, [evaluation]);
      const ruleSyntaxOf = (rule) => rule && rule.syntax === "path" ? "path" : "regex";
      const invalidMessageOf = (rule) => core.translate(ruleSyntaxOf(rule) === "path" ? "ksInvalidPath" : "ksInvalidRegex");
      const SUMMARY_TREE_NODE_LIMIT = 2e3;
      function SummaryJsonTree({ value, label }) {
        return h8(CompactJsonTree, {
          value,
          ariaLabel: label || core.translate("ksTitle"),
          className: C2 + "-ks-hitjson " + C2 + "-ks-summarytree",
          fallbackClassName: C2 + "-ks-hitjson",
          fallbackText: formatProjectedJson({ value }),
          nodeLimit: SUMMARY_TREE_NODE_LIMIT
        });
      }
      const renderRuleBody = (rule, index, includeInvalid = true) => {
        if (invalidByRuleIndex.has(index)) {
          return includeInvalid ? h8("div", { className: C2 + "-ks-error", role: "alert" }, invalidMessageOf(rule)) : null;
        }
        const group = groupByRuleIndex.get(index);
        if (!group || group.total === 0) {
          return h8(
            "div",
            { className: C2 + "-ks-empty" },
            rule.enabled === false ? core.translate("ksRuleDisabled") : core.translate("ksNoHits")
          );
        }
        const projection = group.projection;
        if (!projection) {
          return h8("div", { className: C2 + "-ks-empty" }, core.translate("ksNoHits"));
        }
        const nodes = [
          h8(
            "div",
            {
              key: "summary",
              className: C2 + "-ks-hit",
              "data-path": projection.path
            },
            h8(
              "button",
              {
                type: "button",
                className: C2 + "-ks-hitpath",
                title: projection.path + "\n" + core.translate("ksReveal"),
                onClick: () => core.selectPath(projection.path)
              },
              projection.path
            ),
            h8(SummaryJsonTree, { value: projection.value, label: projection.path })
          )
        ];
        if (group.total > group.hits.length) {
          nodes.push(
            h8(
              "div",
              { key: "more", className: C2 + "-ks-more" },
              core.translate("ksMore").replace("{n}", group.total - group.hits.length)
            )
          );
        }
        return h8("div", { className: C2 + "-ks-rulebody" }, nodes);
      };
      const statusNode = state.status ? h8(
        "div",
        {
          className: C2 + "-ks-status",
          "data-kind": state.status.kind,
          role: state.status.kind === "error" ? "alert" : "status"
        },
        statusText(core, state.status)
      ) : null;
      const templateSelect = h8(
        "select",
        {
          className: C2 + "-ks-select",
          "aria-label": core.translate("ksTemplate"),
          title: core.translate("ksTemplate"),
          value: resolved.explicitTemplateId,
          onChange: (event) => controller2.applyTemplate(fileKey, event.target.value)
        },
        h8(
          "option",
          { value: "" },
          core.translate("ksAuto") + " (" + (resolved.autoTemplate ? resolved.autoTemplate.name : core.translate("ksNone")) + ")"
        ),
        resolved.templates.map(
          (template) => h8(
            "option",
            { key: template.id, value: template.id },
            template.name + (template.builtin ? " · " + core.translate("ksBuiltin") : "")
          )
        )
      );
      const canDelete = !!resolved.template;
      const matchTemplate = resolved.template || null;
      const matchReadOnly = !!(matchTemplate && matchTemplate.builtin);
      const matchRow = matchTemplate ? h8(TemplateMatchFields, {
        template: matchTemplate,
        readOnly: matchReadOnly,
        onChange: (patch) => {
          if (matchReadOnly) return;
          controller2.updateTemplate(matchTemplate.id, {
            match: Object.assign({}, matchTemplate.match, patch)
          });
        }
      }) : null;
      const toolbar = h8(
        "div",
        { className: C2 + "-ks-row" },
        templateSelect,
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-ks-btn",
            onClick: () => {
              const name = askTemplateName(core, core.translate("ksNewTemplateDefault"));
              if (name) controller2.createTemplate(fileKey, name);
            }
          },
          core.translate("ksNewTemplate")
        ),
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-ks-btn",
            onClick: () => {
              const defaultName = resolved.template ? resolved.template.name + core.translate("ksCustomCopySuffix") : core.translate("ksDefaultName");
              const name = askTemplateName(core, defaultName);
              if (name) controller2.saveAsTemplate(fileKey, name, rules);
            }
          },
          core.translate("ksSaveTemplate")
        ),
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-ks-btn",
            disabled: !canDelete,
            title: canDelete ? core.translate("ksDeleteTemplate") : core.translate("ksNoTemplateToDelete"),
            onClick: () => {
              if (canDelete) controller2.deleteTemplate(fileKey, resolved.template.id);
            }
          },
          core.translate("ksDeleteTemplate")
        ),
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-ks-btn",
            disabled: !(Array.isArray(state.config.deletedBuiltins) && state.config.deletedBuiltins.length > 0),
            title: core.translate("ksRestoreBuiltins"),
            onClick: () => controller2.restoreBuiltins()
          },
          core.translate("ksRestoreBuiltins")
        ),
        resolved.custom ? h8(
          "button",
          {
            type: "button",
            className: C2 + "-ks-btn",
            onClick: () => controller2.applyTemplate(fileKey, resolved.explicitTemplateId || "")
          },
          core.translate("ksResetTemplate")
        ) : null,
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-ks-btn",
            onClick: () => {
              if (fileInputRef.current) fileInputRef.current.click();
            }
          },
          core.translate("ksImport")
        ),
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-ks-btn",
            onClick: () => controller2.exportCurrent(resolved.template ? resolved.template.name : "key-summary", rules)
          },
          core.translate("ksExport")
        ),
        h8("input", {
          ref: fileInputRef,
          type: "file",
          accept: ".json,application/json",
          className: C2 + "-ks-fileinput",
          "aria-label": core.translate("ksImportFile"),
          style: { display: "none" },
          onChange: (event) => {
            const input = event.target;
            const file = input.files && input.files[0];
            if (file) controller2.importFile(fileKey, file);
            input.value = "";
          }
        })
      );
      const ruleRows = rules.length === 0 ? h8("div", { className: C2 + "-ks-empty" }, core.translate("ksNoRules")) : rules.map((rule, index) => {
        const compiled = rule.enabled === false ? { error: "" } : compileRule(rule);
        const invalid = !!compiled.error;
        const open = !!openRules[ruleKeyOf(rule, index)];
        const syntax = ruleSyntaxOf(rule);
        const patternLabel = core.translate(syntax === "path" ? "ksRulePath" : "ksRulePattern");
        return h8(
          "div",
          {
            key: rule.id || "rule-" + index,
            className: C2 + "-ks-rule",
            "data-invalid": invalid ? "true" : "false",
            "data-rule-index": index
          },
          h8(
            "div",
            { className: C2 + "-ks-row" },
            h8(
              "button",
              {
                type: "button",
                className: C2 + "-ks-iconbtn",
                "aria-expanded": open ? "true" : "false",
                "aria-label": core.translate("ksToggleSummary"),
                title: core.translate("ksToggleSummary"),
                onClick: () => toggleRule(rule, index)
              },
              open ? "▾" : "▸"
            ),
            h8("input", {
              type: "checkbox",
              checked: rule.enabled !== false,
              title: core.translate("ksRuleEnabled"),
              "aria-label": core.translate("ksRuleEnabled"),
              onChange: (event) => controller2.updateRule(
                fileKey,
                rules,
                index,
                { enabled: event.target.checked },
                effectiveTemplateId
              )
            }),
            h8("input", {
              type: "text",
              className: C2 + "-ks-input",
              value: rule.label,
              placeholder: core.translate("ksRuleLabel"),
              title: core.translate("ksRuleLabel"),
              "aria-label": core.translate("ksRuleLabel"),
              onChange: (event) => controller2.updateRule(fileKey, rules, index, { label: event.target.value }, effectiveTemplateId)
            }),
            h8(
              "select",
              {
                className: C2 + "-ks-select",
                value: syntax,
                title: core.translate("ksRuleSyntax"),
                "aria-label": core.translate("ksRuleSyntax"),
                onChange: (event) => {
                  const nextSyntax = event.target.value === "path" ? "path" : "regex";
                  const patch = nextSyntax === "path" ? { syntax: nextSyntax, target: "path", mode: "full" } : { syntax: nextSyntax };
                  controller2.updateRule(fileKey, rules, index, patch, effectiveTemplateId);
                }
              },
              h8("option", { value: "regex" }, core.translate("ksSyntaxRegex")),
              h8("option", { value: "path" }, core.translate("ksSyntaxPath"))
            ),
            h8("input", {
              type: "text",
              className: C2 + "-ks-input " + C2 + "-ks-pattern",
              value: rule.pattern,
              placeholder: patternLabel,
              title: patternLabel,
              "aria-label": patternLabel,
              spellCheck: false,
              onChange: (event) => controller2.updateRule(
                fileKey,
                rules,
                index,
                { pattern: event.target.value },
                effectiveTemplateId
              )
            }),
            h8(
              "select",
              {
                className: C2 + "-ks-select",
                value: rule.target,
                title: core.translate("ksRuleTarget"),
                "aria-label": core.translate("ksRuleTarget"),
                disabled: syntax === "path",
                onChange: (event) => controller2.updateRule(
                  fileKey,
                  rules,
                  index,
                  { target: event.target.value },
                  effectiveTemplateId
                )
              },
              h8("option", { value: "path" }, core.translate("ksTargetPath")),
              h8("option", { value: "key" }, core.translate("ksTargetKey"))
            ),
            h8(
              "select",
              {
                className: C2 + "-ks-select",
                value: rule.mode,
                title: core.translate("ksRuleMode"),
                "aria-label": core.translate("ksRuleMode"),
                disabled: syntax === "path",
                onChange: (event) => controller2.updateRule(fileKey, rules, index, { mode: event.target.value }, effectiveTemplateId)
              },
              h8("option", { value: "full" }, core.translate("ksModeFull")),
              h8("option", { value: "contains" }, core.translate("ksModeContains"))
            ),
            h8(
              "button",
              {
                type: "button",
                className: C2 + "-ks-iconbtn",
                title: core.translate("ksRemoveRule"),
                "aria-label": core.translate("ksRemoveRule"),
                onClick: () => controller2.removeRule(fileKey, rules, index, effectiveTemplateId)
              },
              "×"
            )
          ),
          invalid ? h8("div", { className: C2 + "-ks-error", role: "alert" }, invalidMessageOf(rule)) : null,
          open ? renderRuleBody(rule, index, false) : null
        );
      });
      const editor = state.settingsOpen ? h8(
        "div",
        { className: C2 + "-ks-editor" },
        toolbar,
        matchRow,
        ruleRows,
        h8(
          "div",
          { className: C2 + "-ks-row" },
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-ks-btn",
              onClick: () => controller2.addRule(fileKey, rules, effectiveTemplateId)
            },
            core.translate("ksAddRule")
          )
        )
      ) : null;
      const renderRuleSection = (rule, index) => {
        const key2 = ruleKeyOf(rule, index);
        const open = !!openRules[key2];
        const group = groupByRuleIndex.get(index);
        const total = group ? group.total : 0;
        const invalid = invalidByRuleIndex.has(index);
        return h8(
          "div",
          {
            key: key2 + "-" + index,
            className: C2 + "-ks-rulesection",
            "data-rule-index": index,
            "data-invalid": invalid ? "true" : "false"
          },
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-ks-rulehead",
              "aria-expanded": open ? "true" : "false",
              onClick: () => toggleRule(rule, index)
            },
            h8("span", { "aria-hidden": "true" }, open ? "▾" : "▸"),
            h8(
              "span",
              { className: C2 + "-ks-rulelabel" },
              rule.label || rule.pattern || core.translate("ksUntitledRule")
            ),
            h8("span", { className: C2 + "-ks-rulecount" }, core.translate("ksRuleHits").replace("{n}", total)),
            invalid ? h8("span", { className: C2 + "-ks-rulebadge" }, invalidMessageOf(rule)) : null,
            rule.enabled === false ? h8("span", { className: C2 + "-ks-rulebadge" }, core.translate("ksRuleDisabled")) : null
          ),
          open ? renderRuleBody(rule, index) : null
        );
      };
      const summaryView = state.settingsOpen ? null : h8(
        "div",
        { className: C2 + "-ks-summary" },
        evaluation.invalid.length > 0 ? h8(
          "div",
          { className: C2 + "-ks-warn", role: "note" },
          core.translate("ksInvalidRules").replace("{n}", evaluation.invalid.length)
        ) : null,
        rules.length === 0 ? h8("div", { className: C2 + "-ks-empty" }, core.translate("ksNoRules")) : h8("div", { className: C2 + "-ks-rulelist" }, rules.map(renderRuleSection))
      );
      return h8(
        ResultPanel,
        {
          id: "key-summary",
          className: C2 + "-ks",
          title: core.translate("ksTitle"),
          summary: active ? h8("span", { className: C2 + "-ks-count" }, core.translate("ksHits").replace("{n}", evaluation.totalHits)) : null,
          actions: h8(
            "button",
            {
              type: "button",
              className: C2 + "-ks-configbtn",
              "aria-expanded": state.settingsOpen ? "true" : "false",
              "data-key-summary-configure": "true",
              onClick: () => controller2.setSettingsOpen(!state.settingsOpen)
            },
            core.translate("ksConfigure")
          ),
          onClose: () => core.results.collapse(),
          closeAttrs: {
            title: core.translate("ksClose"),
            "aria-label": core.translate("ksClose"),
            "data-key-summary-close": "true"
          },
          bodyClassName: C2 + "-ks-body",
          panelAttrs: { id: C2 + "-key-summary-panel", "data-key-summary": "true" }
        },
        statusNode,
        editor,
        summaryView
      );
    }
    const controller = createController(core);
    core.locale.add(MESSAGES2);
    core.styles.add(featureCss(C2));
    core.results.add({
      id: "key-summary",
      order: 50,
      title: () => core.translate("ksTitle"),
      render: (context) => h8(KeySummaryPanel, { controller, context })
    });
    function KeySummaryButton({ context }) {
      const state = useController(controller);
      const dockState = React10.useSyncExternalStore(
        core.results.subscribe,
        core.results.getState,
        core.results.getState
      );
      const isOpen = dockState.activeId === "key-summary" && !dockState.collapsed;
      const tree = context && context.tree ? context.tree : core.getTree();
      const storageKey = context && typeof context.storageKey === "string" ? context.storageKey : core.getStorageKey();
      const fileKey = fileKeyFromStorageKey(storageKey, core.storagePrefix || void 0);
      const meta = useMemo(() => fileMeta(fileKey, tree), [fileKey, tree]);
      const resolved = useMemo(() => resolveFileConfig(state.config, fileKey, meta), [state.config, fileKey, meta]);
      const evaluation = useMemo(
        () => isOpen ? cachedEvaluation(tree, resolved.rules) : null,
        [tree, resolved.rules, isOpen]
      );
      const hits = evaluation ? evaluation.totalHits : 0;
      const label = core.translate("ksTitle");
      const count = hits > 0 ? core.translate("ksHits").replace("{n}", hits) : "";
      return h8(
        "button",
        {
          type: "button",
          className: C2 + "-btn",
          title: count ? label + " · " + count : label,
          "aria-label": count ? label + " · " + count : label,
          "aria-pressed": isOpen ? "true" : "false",
          "aria-expanded": isOpen ? "true" : "false",
          "aria-controls": C2 + "-key-summary-panel",
          "data-active": isOpen ? "true" : "false",
          "data-key-summary-toggle": "true",
          onClick: () => {
            if (isOpen) core.results.collapse();
            else core.results.activate("key-summary");
          }
        },
        h8(
          "svg",
          { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", "aria-hidden": true },
          h8("path", { d: "M2 2.5h8M2 6h8M2 9.5h5", stroke: "currentColor", strokeWidth: 1.25, strokeLinecap: "round" }),
          h8("circle", { cx: 9.5, cy: 9.5, r: 1.2, fill: "currentColor" })
        ),
        h8("span", { className: C2 + "-btn-label" }, label),
        count ? h8("span", { className: C2 + "-ks-count" }, count) : null
      );
    }
    core.toolbar.add({
      id: "key-summary-toggle",
      group: "more",
      order: 40,
      collapsible: true,
      render: (context) => h8(KeySummaryButton, { context })
    });
  }
};

// src/client/query-model.js
var import_json52 = __toESM(require_dist(), 1);
var IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
var MAX_RESULTS = 2e3;
var MAX_VISITS = 5e4;
function parseLooseDocument(text2) {
  if (typeof text2 !== "string") return { ok: false, error: "No document text" };
  const source = text2.replace(/^\uFEFF/, "");
  if (!source.trim()) return { ok: false, error: "Empty document" };
  try {
    return { ok: true, value: JSON.parse(source), format: "json" };
  } catch (error) {
  }
  try {
    const errors = [];
    const value = parse2(source, errors, { allowTrailingComma: true });
    if (errors.length === 0) return { ok: true, value, format: "jsonc" };
  } catch (error) {
  }
  try {
    return { ok: true, value: import_json52.default.parse(source), format: "json5" };
  } catch (error) {
  }
  const lines = source.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length > 1) {
    try {
      return { ok: true, value: lines.map((line) => JSON.parse(line)), format: "jsonl" };
    } catch (error) {
    }
  }
  return { ok: false, error: "Unable to parse this document as JSON, JSONC, JSON5 or JSONL" };
}
function appendKey(base, key2) {
  return base + (IDENT.test(key2) ? "." + key2 : "[" + JSON.stringify(key2) + "]");
}
function appendIndex(base, index) {
  return base + "[" + index + "]";
}
function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
var QueryError = class extends Error {
};
var ALLOWED_REGEX_FLAGS = "imsu";
var REGEX_FUNCTIONS = ["match", "search"];
var CALL_FUNCTIONS = ["length", "size", "count", ...REGEX_FUNCTIONS];
function readRegexLiteral(s, pos) {
  let i = pos + 1;
  let pattern = "";
  let inClass = false;
  while (i < s.length) {
    const ch = s[i];
    if (ch === "\\") {
      if (i + 1 >= s.length) break;
      pattern += ch + s[i + 1];
      i += 2;
      continue;
    }
    if (ch === "\n" || ch === "\r") throw new QueryError("Unterminated regular expression");
    if (ch === "[") inClass = true;
    else if (ch === "]") inClass = false;
    else if (ch === "/" && !inClass) {
      i++;
      let flags = "";
      while (i < s.length && /[A-Za-z]/.test(s[i])) flags += s[i++];
      return { pattern, flags, next: i };
    }
    pattern += ch;
    i++;
  }
  throw new QueryError("Unterminated regular expression");
}
function compileRegex(pattern, flags, full) {
  for (const flag of flags) {
    if (!ALLOWED_REGEX_FLAGS.includes(flag)) {
      throw new QueryError('Unsupported regular expression flag "' + flag + '" (use i, m, s or u)');
    }
  }
  try {
    return new RegExp(full ? "^(?:" + pattern + ")$" : pattern, flags);
  } catch (error) {
    const message = error && error.message ? error.message : String(error);
    throw new QueryError(
      /^Invalid regular expression/i.test(message) ? message : "Invalid regular expression: " + message
    );
  }
}
function regexFromNode(node, full) {
  if (node.type === "regex") return compileRegex(node.pattern, node.flags, full);
  if (node.type === "literal" && typeof node.value === "string") return compileRegex(node.value, "", full);
  return null;
}
function readString(s, pos) {
  const quote = s[pos];
  let out = "";
  let i = pos + 1;
  while (i < s.length) {
    const ch = s[i];
    if (ch === quote) return { value: out, next: i + 1 };
    if (ch !== "\\") {
      out += ch;
      i++;
      continue;
    }
    i++;
    if (i >= s.length) break;
    const esc = s[i++];
    if (esc === "n") out += "\n";
    else if (esc === "r") out += "\r";
    else if (esc === "t") out += "	";
    else if (esc === "b") out += "\b";
    else if (esc === "f") out += "\f";
    else if (esc === "u") {
      const hex = s.slice(i, i + 4);
      if (!/^[0-9a-fA-F]{4}$/.test(hex)) throw new QueryError("Invalid unicode escape");
      out += String.fromCharCode(parseInt(hex, 16));
      i += 4;
    } else out += esc;
  }
  throw new QueryError("Unterminated string literal");
}
function readName(s, pos) {
  let end = pos;
  while (end < s.length && !".[]".includes(s[end]) && !/\s/.test(s[end])) end++;
  return { name: s.slice(pos, end), end };
}
function findBracketEnd(s, open) {
  let depth = 0;
  let quote = null;
  for (let i = open + 1; i < s.length; i++) {
    const ch = s[i];
    if (quote) {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "/") {
      i = readRegexLiteral(s, i).next - 1;
      continue;
    }
    if (ch === "[" || ch === "(") {
      depth++;
      continue;
    }
    if (ch === ")" && depth > 0) {
      depth--;
      continue;
    }
    if (ch === "]") {
      if (depth === 0) return i;
      depth--;
    }
  }
  throw new QueryError("Unclosed [");
}
function splitTopLevel(src) {
  const parts = [];
  let start = 0;
  let depth = 0;
  let quote = null;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "/") {
      i = readRegexLiteral(src, i).next - 1;
      continue;
    }
    if (ch === "(" || ch === "[") {
      depth++;
      continue;
    }
    if (ch === ")" || ch === "]") {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (ch === "," && depth === 0) {
      parts.push(src.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(src.slice(start));
  return parts;
}
function tokenizeFilter(src) {
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (["&&", "||", "==", "!=", "<=", ">=", "=~", "!~"].includes(two)) {
      tokens.push({ type: "op", value: two });
      i += 2;
      continue;
    }
    if (ch === "<" || ch === ">") {
      tokens.push({ type: "op", value: ch });
      i++;
      continue;
    }
    if ("!()@.[],".includes(ch)) {
      tokens.push({ type: "punct", value: ch });
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const read = readString(src, i);
      tokens.push({ type: "literal", value: read.value });
      i = read.next;
      continue;
    }
    if (ch === "/") {
      const read = readRegexLiteral(src, i);
      tokens.push({ type: "regex", pattern: read.pattern, flags: read.flags });
      i = read.next;
      continue;
    }
    if (/[0-9-]/.test(ch) && (ch !== "-" || /[0-9]/.test(src[i + 1] || ""))) {
      const match = /^-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(src.slice(i));
      if (!match) throw new QueryError("Invalid number at " + (i + 1));
      tokens.push({ type: "literal", value: Number(match[0]) });
      i += match[0].length;
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let end = i;
      while (end < src.length && /[A-Za-z0-9_$]/.test(src[end])) end++;
      const word = src.slice(i, end);
      if (word === "true") tokens.push({ type: "literal", value: true });
      else if (word === "false") tokens.push({ type: "literal", value: false });
      else if (word === "null") tokens.push({ type: "literal", value: null });
      else tokens.push({ type: "name", value: word });
      i = end;
      continue;
    }
    throw new QueryError('Unexpected character "' + ch + '" in filter');
  }
  return tokens;
}
function parseFilter(src) {
  const tokens = tokenizeFilter(src);
  let index = 0;
  const peek = () => tokens[index];
  const consume = (type, value) => {
    const tok = tokens[index];
    if (tok && tok.type === type && (value == null || tok.value === value)) {
      index++;
      return true;
    }
    return false;
  };
  const expect = (type, value) => {
    if (!consume(type, value)) throw new QueryError('Expected "' + value + '" in filter');
  };
  function parseOr() {
    let left = parseAnd();
    while (consume("op", "||")) left = { type: "binary", op: "||", left, right: parseAnd() };
    return left;
  }
  function parseAnd() {
    let left = parseComparison();
    while (consume("op", "&&")) left = { type: "binary", op: "&&", left, right: parseComparison() };
    return left;
  }
  function parseComparison() {
    let left = parseUnary();
    const tok = peek();
    if (tok && tok.type === "op" && ["==", "!=", "<", "<=", ">", ">=", "=~", "!~"].includes(tok.value)) {
      index++;
      const right = parseUnary();
      if (tok.value === "=~" || tok.value === "!~") {
        const regex2 = regexFromNode(right, false);
        if (!regex2) {
          throw new QueryError(
            'Operator "' + tok.value + '" needs a regular expression or string pattern on the right'
          );
        }
        left = { type: "compare", op: tok.value, left, right, regex: regex2 };
      } else left = { type: "compare", op: tok.value, left, right };
    }
    return left;
  }
  function parseUnary() {
    if (consume("punct", "!")) return { type: "not", arg: parseUnary() };
    return parsePrimary();
  }
  function parsePrimary() {
    if (consume("punct", "(")) {
      const inner = parseOr();
      expect("punct", ")");
      return inner;
    }
    if (consume("punct", "@")) {
      return parseRef(false);
    }
    if (peek() && peek().type === "name" && peek().value === "$") {
      index++;
      return parseRef(true);
    }
    const tok = peek();
    if (tok && tok.type === "name" && peekAt(1) && peekAt(1).type === "punct" && peekAt(1).value === "(") {
      index++;
      return buildCall(tok.value, parseArgs(), null);
    }
    if (tok && tok.type === "regex") {
      index++;
      return { type: "regex", pattern: tok.pattern, flags: tok.flags };
    }
    if (tok && tok.type === "literal") {
      index++;
      return { type: "literal", value: tok.value };
    }
    throw new QueryError("Unexpected token in filter expression");
  }
  function peekAt(offset) {
    return tokens[index + offset];
  }
  function parseArgs() {
    expect("punct", "(");
    const args = [];
    if (consume("punct", ")")) return args;
    while (true) {
      args.push(parseOr());
      if (consume("punct", ")")) break;
      expect("punct", ",");
    }
    return args;
  }
  function buildCall(name, args, base) {
    if (!CALL_FUNCTIONS.includes(name)) {
      throw new QueryError('Unknown function "' + name + '" (supported: ' + CALL_FUNCTIONS.join(", ") + ")");
    }
    const finalArgs = base ? [base, ...args] : args;
    const isRegexFn = REGEX_FUNCTIONS.includes(name);
    const expected = isRegexFn ? 2 : 1;
    if (finalArgs.length !== expected) {
      throw new QueryError('Function "' + name + '" expects ' + expected + " argument(s)");
    }
    if (isRegexFn) {
      const regex2 = regexFromNode(finalArgs[1], name === "match");
      if (!regex2) {
        throw new QueryError(
          'Function "' + name + '" needs a regular expression or string pattern as its second argument'
        );
      }
      return { type: "call", name, args: [finalArgs[0]], regex: regex2 };
    }
    return { type: "call", name, args: finalArgs };
  }
  function parseRef(root) {
    const marker = root ? "$" : "@";
    const segments = [];
    while (true) {
      if (consume("punct", ".")) {
        const tok = peek();
        if (tok && (tok.type === "name" || tok.type === "literal" && typeof tok.value === "string")) {
          index++;
          if (tok.type === "name" && peek() && peek().type === "punct" && peek().value === "(") {
            return buildCall(
              tok.value,
              parseArgs(),
              root ? { type: "ref", root: true, segments } : { type: "ref", segments }
            );
          }
          segments.push({ kind: "key", key: tok.value });
        } else {
          throw new QueryError("Expected property name after " + marker + ".");
        }
      } else if (peek() && peek().type === "punct" && peek().value === "[") {
        index++;
        const content = [];
        let depth = 1;
        while (index < tokens.length && depth > 0) {
          const tok = tokens[index++];
          if (tok.type === "punct" && tok.value === "[") depth++;
          if (tok.type === "punct" && tok.value === "]") {
            depth--;
            if (depth === 0) break;
          }
          content.push(tok);
        }
        if (content.length !== 1) throw new QueryError("Invalid subscript in filter path");
        const only = content[0];
        if (only.type === "literal" && (typeof only.value === "string" || typeof only.value === "number")) {
          segments.push({ kind: "key", key: String(only.value) });
        } else throw new QueryError("Invalid subscript in filter path");
      } else break;
    }
    return root ? { type: "ref", root: true, segments } : { type: "ref", segments };
  }
  const ast = parseOr();
  if (index < tokens.length) throw new QueryError("Unexpected trailing token in filter");
  return ast;
}
function compareValues(op, left, right) {
  if (op === "==") return left === right || left == null && right == null;
  if (op === "!=") return !(left === right || left == null && right == null);
  if (left == null || right == null) return false;
  if (op === "<") return left < right;
  if (op === "<=") return left <= right;
  if (op === ">") return left > right;
  if (op === ">=") return left >= right;
  return false;
}
function evalFilter(node, candidate, root) {
  switch (node.type) {
    case "literal":
      return Boolean(node.value);
    case "ref": {
      return resolveRef(node, candidate, root);
    }
    case "call":
      return evalCall(node, candidate, root);
    case "not":
      return !truthyFilter(node.arg, candidate, root);
    case "binary": {
      if (node.op === "&&")
        return truthyFilter(node.left, candidate, root) && truthyFilter(node.right, candidate, root);
      return truthyFilter(node.left, candidate, root) || truthyFilter(node.right, candidate, root);
    }
    case "compare": {
      if (node.regex) {
        const left2 = filterOperand(node.left, candidate, root);
        if (!left2.found) return node.op === "!~";
        const matched = typeof left2.value === "string" && node.regex.test(left2.value);
        return node.op === "=~" ? matched : !matched;
      }
      const left = filterOperand(node.left, candidate, root);
      const right = filterOperand(node.right, candidate, root);
      if (isOperandNode(node.left) && !left.found) return node.op === "!=";
      if (isOperandNode(node.right) && !right.found) return node.op === "!=";
      return compareValues(node.op, left.value, right.value);
    }
    default:
      return false;
  }
}
function isOperandNode(node) {
  return node.type === "ref" || node.type === "call";
}
function resolveRef(node, candidate, root) {
  let value = node.root ? root : candidate;
  for (const seg of node.segments) {
    if (value == null || typeof value !== "object") return { found: false, value: void 0 };
    if (Array.isArray(value)) {
      const idx = Number(seg.key);
      if (!Number.isInteger(idx) || idx < 0 || idx >= value.length) return { found: false, value: void 0 };
      value = value[idx];
    } else {
      if (!Object.prototype.hasOwnProperty.call(value, seg.key)) return { found: false, value: void 0 };
      value = value[seg.key];
    }
  }
  return { found: true, value };
}
function evalCall(node, candidate, root) {
  const arg = filterOperand(node.args[0], candidate, root);
  const value = arg.value;
  if (node.name === "match" || node.name === "search") {
    if (!arg.found || typeof value !== "string") return { found: true, value: false };
    return { found: true, value: node.regex.test(value) };
  }
  if (!arg.found) return { found: false, value: void 0 };
  if (typeof value === "string") return { found: true, value: Array.from(value).length };
  if (Array.isArray(value)) return { found: true, value: value.length };
  if (isPlainObject(value)) return { found: true, value: Object.keys(value).length };
  return { found: false, value: void 0 };
}
function truthyFilter(node, candidate, root) {
  if (isOperandNode(node)) {
    const result = evalFilter(node, candidate, root);
    return result.found ? Boolean(result.value) : false;
  }
  return Boolean(evalFilter(node, candidate, root));
}
function filterOperand(node, candidate, root) {
  if (isOperandNode(node)) return evalFilter(node, candidate, root);
  if (node.type === "literal") return { found: true, value: node.value };
  return { found: true, value: Boolean(evalFilter(node, candidate, root)) };
}
function parseBracketSelector(s, open) {
  const close = findBracketEnd(s, open);
  const inner = s.slice(open + 1, close).trim();
  if (!inner) throw new QueryError("Empty [] selector");
  const next = close + 1;
  if (inner === "*") return { segment: { kind: "wildcard" }, next };
  if (inner.startsWith("?")) {
    let expr = inner.slice(1).trim();
    if (expr.startsWith("(")) {
      let depth = 0;
      let end = -1;
      let quote = null;
      for (let i = 0; i < expr.length; i++) {
        const ch = expr[i];
        if (quote) {
          if (ch === "\\") {
            i++;
            continue;
          }
          if (ch === quote) quote = null;
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          continue;
        }
        if (ch === "/") {
          i = readRegexLiteral(expr, i).next - 1;
          continue;
        }
        if (ch === "(") depth++;
        else if (ch === ")") {
          depth--;
          if (depth === 0) {
            end = i;
            break;
          }
        }
      }
      if (end === expr.length - 1) expr = expr.slice(1, -1).trim();
    }
    return { segment: { kind: "filter", predicate: parseFilter(expr) }, next };
  }
  const parts = splitTopLevel(inner).map((part) => part.trim());
  if (parts.length > 1) {
    const selectors = parts.map((part) => parseScalarSelector(part));
    return { segment: { kind: "union", selectors }, next };
  }
  return { segment: parseScalarSelector(inner), next };
}
function parseScalarSelector(part) {
  if (!part) throw new QueryError("Empty selector");
  if (part[0] === '"' || part[0] === "'") {
    const read = readString(part, 0);
    if (read.next !== part.length) throw new QueryError("Unexpected characters after quoted key");
    return { kind: "key", key: read.value };
  }
  if (/^-?\d+$/.test(part)) return { kind: "index", index: Number(part) };
  if (/^-?\d*:-?\d*(?::-?\d*)?$/.test(part)) {
    const bits = part.split(":");
    const num = (text2) => text2 == null || text2 === "" ? null : Number(text2);
    return { kind: "slice", start: num(bits[0]), end: num(bits[1]), step: num(bits[2]) };
  }
  if (part === "*") return { kind: "wildcard" };
  throw new QueryError('Invalid selector "' + part + '"');
}
function parseQuery(expression) {
  const source = String(expression == null ? "" : expression).trim();
  if (!source) throw new QueryError("查询表达式为空");
  if (source[0] !== "$") throw new QueryError("查询必须以 $ 开头");
  let i = 1;
  const segments = [];
  while (i < source.length) {
    const ch = source[i];
    if (ch === ".") {
      const recursive = source[i + 1] === ".";
      i += recursive ? 2 : 1;
      if (source[i] === "[") {
        const parsed = parseBracketSelector(source, i);
        i = parsed.next;
        segments.push(recursive ? { kind: "descendant", selector: parsed.segment } : parsed.segment);
        continue;
      }
      const { name, end } = readName(source, i);
      if (!name) throw new QueryError("Expected property name at " + (i + 1));
      i = end;
      const selector = name === "*" ? { kind: "wildcard" } : { kind: "key", key: name };
      segments.push(recursive ? { kind: "descendant", selector } : selector);
      continue;
    }
    if (ch === "[") {
      const parsed = parseBracketSelector(source, i);
      segments.push(parsed.segment);
      i = parsed.next;
      continue;
    }
    throw new QueryError('Unexpected character "' + ch + '" at ' + (i + 1));
  }
  if (segments.length === 0) return [];
  return segments;
}
function descendantKeyMatches(item, selector, out, counter) {
  const value = item.value;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      if (counter.count++ >= MAX_VISITS || out.length >= MAX_RESULTS) return;
      const childPath = appendIndex(item.path, i);
      if (selector.kind === "wildcard") out.push({ value: value[i], path: childPath });
      if (value[i] !== null && typeof value[i] === "object")
        descendantKeyMatches({ value: value[i], path: childPath }, selector, out, counter);
    }
    return;
  }
  if (!isPlainObject(value)) return;
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i++) {
    if (counter.count++ >= MAX_VISITS || out.length >= MAX_RESULTS) return;
    const key2 = keys[i];
    const childPath = appendKey(item.path, key2);
    if (selector.kind === "wildcard" || key2 === selector.key) out.push({ value: value[key2], path: childPath });
    if (value[key2] !== null && typeof value[key2] === "object") {
      descendantKeyMatches({ value: value[key2], path: childPath }, selector, out, counter);
    }
  }
}
function sliceIndexes(length, start, end, step) {
  const out = [];
  const stride = step == null ? 1 : step;
  if (!Number.isInteger(stride) || stride === 0) return out;
  if (stride > 0) {
    const from = start == null ? 0 : start < 0 ? Math.max(0, length + start) : Math.min(start, length);
    const to = end == null ? length : end < 0 ? Math.max(0, length + end) : Math.min(end, length);
    for (let i = from; i < to; i += stride) out.push(i);
  } else {
    const from = start == null ? length - 1 : start < 0 ? length + start : Math.min(start, length - 1);
    const to = end == null ? -1 : end < 0 ? length + end : Math.min(end, length - 1);
    for (let i = from; i > to && i >= 0; i += stride) out.push(i);
  }
  return out;
}
function applySelector(node, selector, out, counter, root) {
  const value = node.value;
  switch (selector.kind) {
    case "key": {
      if (isPlainObject(value) && Object.prototype.hasOwnProperty.call(value, selector.key)) {
        out.push({ value: value[selector.key], path: appendKey(node.path, selector.key) });
      }
      break;
    }
    case "index": {
      if (!Array.isArray(value)) break;
      const index = selector.index < 0 ? value.length + selector.index : selector.index;
      if (index >= 0 && index < value.length) out.push({ value: value[index], path: appendIndex(node.path, index) });
      break;
    }
    case "wildcard": {
      if (Array.isArray(value)) {
        for (let i = 0; i < value.length && out.length < MAX_RESULTS; i++) {
          out.push({ value: value[i], path: appendIndex(node.path, i) });
        }
      } else if (isPlainObject(value)) {
        const keys = Object.keys(value);
        for (let i = 0; i < keys.length && out.length < MAX_RESULTS; i++) {
          out.push({ value: value[keys[i]], path: appendKey(node.path, keys[i]) });
        }
      }
      break;
    }
    case "slice": {
      if (!Array.isArray(value)) break;
      const indexes = sliceIndexes(value.length, selector.start, selector.end, selector.step);
      for (let i = 0; i < indexes.length && out.length < MAX_RESULTS; i++) {
        out.push({ value: value[indexes[i]], path: appendIndex(node.path, indexes[i]) });
      }
      break;
    }
    case "union": {
      for (const sub of selector.selectors) applySelector(node, sub, out, counter, root);
      break;
    }
    case "filter": {
      const entries = [];
      if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i++) entries.push({ child: value[i], path: appendIndex(node.path, i) });
      } else if (isPlainObject(value)) {
        for (const key2 of Object.keys(value)) entries.push({ child: value[key2], path: appendKey(node.path, key2) });
      }
      for (const entry of entries) {
        if (out.length >= MAX_RESULTS || counter.count++ >= MAX_VISITS) break;
        if (truthyFilter(selector.predicate, entry.child, root)) out.push({ value: entry.child, path: entry.path });
      }
      break;
    }
    default:
      break;
  }
}
function descendantApply(item, selector, out, counter, root, limit) {
  if (out.length >= limit || counter.count >= MAX_VISITS) return;
  applySelector(item, selector, out, counter, root);
  const value = item.value;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      if (out.length >= limit || counter.count++ >= MAX_VISITS) return;
      descendantApply({ value: value[i], path: appendIndex(item.path, i) }, selector, out, counter, root, limit);
    }
  } else if (isPlainObject(value)) {
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i++) {
      if (out.length >= limit || counter.count++ >= MAX_VISITS) return;
      descendantApply(
        { value: value[keys[i]], path: appendKey(item.path, keys[i]) },
        selector,
        out,
        counter,
        root,
        limit
      );
    }
  }
}
function evaluateJsonPath(root, expression, options = {}) {
  let segments;
  try {
    segments = parseQuery(expression);
  } catch (error) {
    return { ok: false, error: error && error.message ? error.message : String(error) };
  }
  const limit = Number.isFinite(options.limit) && options.limit > 0 ? Math.floor(options.limit) : MAX_RESULTS;
  const counter = { count: 0 };
  let nodes = [{ value: root, path: "$" }];
  let truncated = false;
  for (const segment2 of segments) {
    const next = [];
    if (segment2.kind === "descendant") {
      for (const node of nodes) {
        const before = next.length;
        if (segment2.selector.kind === "wildcard" || segment2.selector.kind === "key") {
          descendantKeyMatches(node, segment2.selector, next, counter);
        } else {
          descendantApply(node, segment2.selector, next, counter, root, limit);
        }
        if (next.length >= limit) {
          if (next.length > limit) next.length = limit;
          truncated = true;
          break;
        }
        if (next.length - before >= limit) {
          truncated = true;
          break;
        }
        if (counter.count >= MAX_VISITS) {
          truncated = true;
          break;
        }
      }
    } else {
      for (const node of nodes) {
        applySelector(node, segment2, next, counter, root);
        if (next.length >= limit) {
          if (next.length > limit) next.length = limit;
          truncated = true;
          break;
        }
        if (counter.count >= MAX_VISITS) {
          truncated = true;
          break;
        }
      }
    }
    nodes = next;
    if (nodes.length === 0) break;
  }
  const seen = /* @__PURE__ */ new Set();
  const matches = [];
  for (const node of nodes) {
    if (seen.has(node.path)) continue;
    seen.add(node.path);
    matches.push(node);
    if (matches.length >= limit) {
      truncated = true;
      break;
    }
  }
  return { ok: true, matches, truncated };
}
function parseQueryAst(expression) {
  try {
    return { ok: true, segments: parseQuery(expression) };
  } catch (error) {
    return { ok: false, error: error && error.message ? error.message : String(error) };
  }
}

// src/models/query-table-model.js
var QUERY_TABLE_MAX_DEPTH = 4;
var QUERY_TABLE_MAX_COLUMNS = 100;
var QUERY_TABLE_MAX_ROWS = 200;
var IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
var QUERY_TABLE_VALUE_COLUMN = "@value";
function isPlainObject2(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function columnLabel2(path) {
  let out = "";
  for (let i = 0; i < path.length; i++) {
    const key2 = path[i];
    if (IDENTIFIER.test(key2)) out += (out ? "." : "") + key2;
    else out += "[" + JSON.stringify(key2) + "]";
  }
  return out;
}
function columnId2(path) {
  return "p:" + JSON.stringify(path);
}
function flattenObject(value, prefix, depth, maxDepth, out) {
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i++) {
    const key2 = keys[i];
    const child = value[key2];
    const path = prefix.concat(key2);
    if (depth < maxDepth && isPlainObject2(child) && Object.keys(child).length > 0) {
      flattenObject(child, path, depth + 1, maxDepth, out);
    } else {
      out.push({ path, value: child });
    }
  }
}
function positiveInteger(value, fallback) {
  return Number.isInteger(value) && value > 0 ? value : fallback;
}
function buildQueryTable(matches, options) {
  if (!Array.isArray(matches) || matches.length === 0) return null;
  const maxDepth = positiveInteger(options && options.maxDepth, QUERY_TABLE_MAX_DEPTH);
  const maxColumns = positiveInteger(options && options.maxColumns, QUERY_TABLE_MAX_COLUMNS);
  const maxRows = positiveInteger(options && options.maxRows, QUERY_TABLE_MAX_ROWS);
  const sources = [];
  let hasArrayMatch = false;
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const path = match && typeof match.path === "string" ? match.path : "";
    const value = match ? match.value : void 0;
    if (Array.isArray(value)) {
      hasArrayMatch = true;
      for (let j = 0; j < value.length; j++) {
        sources.push({ path: path + "[" + j + "]", value: value[j] });
      }
    } else {
      sources.push({ path, value });
    }
  }
  if (sources.length === 0) return null;
  let hasObjectRow = false;
  for (let i = 0; i < sources.length; i++) {
    if (isPlainObject2(sources[i].value)) {
      hasObjectRow = true;
      break;
    }
  }
  if (!hasObjectRow && !hasArrayMatch) return null;
  const columns = [];
  const columnById = /* @__PURE__ */ new Map();
  let truncatedColumns = false;
  function ensureColumn(path, synthetic) {
    const id = synthetic ? QUERY_TABLE_VALUE_COLUMN : columnId2(path);
    const existing = columnById.get(id);
    if (existing) return existing;
    if (columns.length >= maxColumns) {
      truncatedColumns = true;
      return null;
    }
    const column = synthetic ? { id, path: [], label: "value", synthetic: true } : { id, path: path.slice(), label: columnLabel2(path) };
    columns.push(column);
    columnById.set(id, column);
    return column;
  }
  const rowSources = sources.slice(0, maxRows);
  const rows = [];
  const nonObjectRowIndexes = [];
  for (let i = 0; i < rowSources.length; i++) {
    const source = rowSources[i];
    const cells = /* @__PURE__ */ new Map();
    if (isPlainObject2(source.value)) {
      const entries = [];
      flattenObject(source.value, [], 1, maxDepth, entries);
      for (let j = 0; j < entries.length; j++) {
        const entry = entries[j];
        const column = ensureColumn(entry.path, false);
        if (column && entry.value !== void 0) cells.set(column.id, entry.value);
      }
    } else if (source.value !== void 0) {
      nonObjectRowIndexes.push({ row: i, value: source.value });
    }
    rows.push({ index: i, path: source.path, value: source.value, cells });
  }
  if (nonObjectRowIndexes.length > 0) {
    const valueColumn = ensureColumn([], true);
    if (valueColumn) {
      for (let i = 0; i < nonObjectRowIndexes.length; i++) {
        const item = nonObjectRowIndexes[i];
        rows[item.row].cells.set(valueColumn.id, item.value);
      }
    }
  }
  return {
    columns,
    rows,
    rowCount: sources.length,
    truncatedRows: sources.length > maxRows,
    truncatedColumns
  };
}

// plugins/query.js
var MESSAGES3 = {
  en: {
    qryLabel: "Query",
    qryPlaceholder: "JSONPath, e.g. $.items[?(@.price > 10)].name",
    qryTitle: "JSONPath query",
    qryEmpty: "Enter a JSONPath query in the toolbar to see results here.",
    qryMatches: "matches",
    qryNoMatch: "No matches",
    qryError: "Query error",
    qryTruncated: "Only the first matches are shown",
    qryViewLabel: "Result display",
    qryViewTree: "Tree",
    qryViewTable: "Table",
    qryTablePath: "Path",
    qryTableValue: "value",
    qryTableRows: "rows",
    qryTableRowsTruncated: "Only the first rows are shown",
    qryTableColsTruncated: "Only the first columns are shown",
    qryClear: "Clear query",
    qryCopyPath: "Copy JSONPath",
    qryGenerate: "Generate JSONPath",
    qryGenOperator: "Operator",
    qryGenValue: "Value",
    qryGenNumberPlaceholder: "e.g. 100",
    qryGenStringPlaceholder: "Enter text to compare",
    qryGenValueInvalid: "Enter a valid number",
    qryGenReturn: "Return",
    qryGenModeValue: "Values only",
    qryGenModeElement: "Whole elements",
    qryGenPreview: "Generated JSONPath",
    qryGenApply: "Apply",
    qryGenCancel: "Cancel",
    qryHelp: "JSONPath syntax help",
    qryHelpTitle: "JSONPath syntax & features",
    qryHelpRoot: "Root & keys",
    qryHelpArrays: "Arrays & slices",
    qryHelpUnion: "Union",
    qryHelpRecursive: "Recursive descent",
    qryHelpFilter: "Filter",
    qryHelpRefs: "Filter references",
    qryHelpOperators: "Comparisons & logic",
    qryHelpLiterals: "Literals",
    qryHelpNote: "Expressions start with $. Inside filters, @ is the current node and $ refers to the document root.",
    qryHelpExt: "Extended syntax — supported",
    qryHelpSupported: "Supported",
    qryHelpRegexTitle: "Regex filters",
    qryHelpRegexHint: "=~ matches and !~ does not; the right side is /pattern/flags or a string pattern. Flags: i, m, s, u. Only string values match.",
    qryHelpFunctionTitle: "Functions",
    qryHelpFunctionHint: "length / size / count work on strings, arrays and objects; match tests the whole string, search tests a substring.",
    qryHelpRootRefTitle: "Root reference inside filters",
    qryHelpRootRefHint: '$.maxPrice, $["key"] or $[0] reads from the document root; compare it with @ fields or pass it to a function.',
    qryHelpRecursiveTitle: "Filters / indexes directly after ..",
    qryHelpRecursiveHint: "Put a filter, index, slice or union right after ..; it is applied to the node itself and every descendant.",
    qryHelpLimitsNote: "Limits: 2000 results / 50000 visits; the list shows at most 200. Unknown functions, invalid regexes and flags outside i/m/s/u report an error."
  },
  zh: {
    qryLabel: "查询",
    qryPlaceholder: "JSONPath，例如 $.items[?(@.price > 10)].name",
    qryTitle: "JSONPath 查询",
    qryEmpty: "在顶部输入 JSONPath 查询后，在这里查看结果。",
    qryMatches: "个匹配",
    qryNoMatch: "无匹配结果",
    qryError: "查询错误",
    qryTruncated: "仅显示前部分匹配",
    qryViewLabel: "结果展示方式",
    qryViewTree: "树",
    qryViewTable: "表格",
    qryTablePath: "路径",
    qryTableValue: "值",
    qryTableRows: "行",
    qryTableRowsTruncated: "仅显示前部分行",
    qryTableColsTruncated: "仅显示前部分列",
    qryClear: "清除查询",
    qryCopyPath: "复制 JSONPath",
    qryGenerate: "生成JSONPath",
    qryGenOperator: "运算符",
    qryGenValue: "比较值",
    qryGenNumberPlaceholder: "例如 100",
    qryGenStringPlaceholder: "输入要比较的文本",
    qryGenValueInvalid: "请输入有效的数字",
    qryGenReturn: "返回内容",
    qryGenModeValue: "仅返回值",
    qryGenModeElement: "整个数组元素",
    qryGenPreview: "生成的 JSONPath",
    qryGenApply: "应用",
    qryGenCancel: "取消",
    qryHelp: "JSONPath 语法帮助",
    qryHelpTitle: "JSONPath 语法与功能",
    qryHelpRoot: "根与键",
    qryHelpArrays: "数组与切片",
    qryHelpUnion: "联合选择",
    qryHelpRecursive: "递归下降",
    qryHelpFilter: "过滤",
    qryHelpRefs: "过滤内引用",
    qryHelpOperators: "比较与逻辑",
    qryHelpLiterals: "字面量",
    qryHelpNote: "表达式以 $ 开头；过滤器内 @ 指向当前节点，$ 指向文档根。",
    qryHelpExt: "扩展语法（已支持）",
    qryHelpSupported: "已支持",
    qryHelpRegexTitle: "正则过滤",
    qryHelpRegexHint: "=~ 匹配、!~ 不匹配；右侧写 /pattern/flags 或字符串模式。可用标志 i、m、s、u，仅字符串值参与匹配。",
    qryHelpFunctionTitle: "函数",
    qryHelpFunctionHint: "length / size / count 接受字符串、数组或对象；match 要求整串匹配，search 匹配子串。",
    qryHelpRootRefTitle: "过滤器内引用根",
    qryHelpRootRefHint: '$.maxPrice、$["key"]、$[0] 读取文档根；可与 @ 字段比较，也可作为函数参数。',
    qryHelpRecursiveTitle: "递归后直接接过滤 / 下标",
    qryHelpRecursiveHint: "在 .. 后可直接写过滤、下标、切片或联合；它会对当前节点及其所有后代逐个应用该选择器。",
    qryHelpLimitsNote: "上限：2000 条结果 / 50000 次访问；列表最多显示 200 条。未知函数、非法正则以及 i/m/s/u 之外的标志会直接报错。"
  }
};
var DISPLAY_LIMIT = 200;
var HELP_GROUPS = [
  { label: "qryHelpRoot", items: ["$", "$.key", "$['key']", '$["key"]', "$.*"] },
  { label: "qryHelpArrays", items: ["[0]", "[-1]", "[*]", "[0:2]", "[::2]", "[::-1]"] },
  { label: "qryHelpUnion", items: ["[0,2]", "['a','b']"] },
  { label: "qryHelpRecursive", items: ["..key", "..*", "..['key']", "..[?(...)]", "..[0]", "..[0:2]"] },
  { label: "qryHelpFilter", items: ["[?(@.price > 10)]", "[?(@.active)]", "[?(@.a && !@.b)]"] },
  { label: "qryHelpRefs", items: ["@", "@.field", "@['field']", "@[0]"] },
  { label: "qryHelpOperators", items: ["==", "!=", "<", "<=", ">", ">=", "=~", "!~", "&&", "||", "!", "( )"] },
  { label: "qryHelpLiterals", items: ["'text'", '"text"', "10", "-1.5", "true", "false", "null"] }
];
var HELP_EXTENSIONS = [
  {
    id: "regex",
    title: "qryHelpRegexTitle",
    examples: ["@.title =~ /^A/", "@.title !~ /draft/i"],
    hint: "qryHelpRegexHint"
  },
  {
    id: "function",
    title: "qryHelpFunctionTitle",
    examples: ["length(@.tags) > 0", "@.tags.length()", "match(@.name, /^A.*/)", "search(@.name, /Ada/)"],
    hint: "qryHelpFunctionHint"
  },
  {
    id: "root-ref",
    title: "qryHelpRootRefTitle",
    examples: ["@.price < $.maxPrice"],
    hint: "qryHelpRootRefHint"
  },
  {
    id: "recursive",
    title: "qryHelpRecursiveTitle",
    examples: ["$..[?(@.price < 10)]", "$..[0]", "$..[0:2]"],
    hint: "qryHelpRecursiveHint"
  }
];
function asJsonPath(path) {
  if (!path) return "";
  if (path === "$" || path.startsWith("$.") || path.startsWith("$[")) return path;
  return path.startsWith("[") ? "$" + path : "$." + path;
}
var IDENTIFIER2 = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
function pathFromSegments(segments) {
  let out = "";
  for (const segment2 of segments) {
    if (segment2.kind === "key") {
      out += IDENTIFIER2.test(segment2.key) ? "." + segment2.key : "[" + JSON.stringify(segment2.key) + "]";
    } else if (segment2.kind === "index") {
      out += "[" + segment2.index + "]";
    } else {
      return null;
    }
  }
  return out;
}
function filterTarget(path) {
  const normalized = asJsonPath(path);
  if (!normalized) return null;
  const parsed = parseQueryAst(normalized);
  if (!parsed.ok) return null;
  const segments = parsed.segments;
  let arrayIndex = -1;
  for (let i = 0; i < segments.length; i++) {
    const kind = segments[i].kind;
    if (kind === "index") arrayIndex = i;
    else if (kind !== "key") return null;
  }
  if (arrayIndex === -1) return null;
  const prefixText = pathFromSegments(segments.slice(0, arrayIndex));
  const relativeText = pathFromSegments(segments.slice(arrayIndex + 1));
  if (prefixText == null || relativeText == null) return null;
  return {
    prefix: "$" + prefixText,
    relative: relativeText,
    relativeRef: "@" + relativeText
  };
}
function isScalarKind(kind) {
  return kind === "number" || kind === "string" || kind === "boolean" || kind === "null";
}
function operatorsFor(kind) {
  return kind === "number" || kind === "string" ? [">", ">=", "<", "<=", "==", "!="] : ["==", "!="];
}
function defaultOperator(kind) {
  return kind === "number" ? ">" : "==";
}
function literalFor(kind, text2, booleanText) {
  if (kind === "number") {
    const trimmed = String(text2 == null ? "" : text2).trim();
    if (!trimmed) return null;
    const number = Number(trimmed);
    return Number.isFinite(number) ? String(number) : null;
  }
  if (kind === "string") return JSON.stringify(String(text2 == null ? "" : text2));
  if (kind === "boolean") return booleanText === "false" ? "false" : "true";
  if (kind === "null") return "null";
  return null;
}
function buildFilterExpression(target, operator, literal, mode) {
  const expression = target.prefix + "[?(" + target.relativeRef + " " + operator + " " + literal + ")]";
  return mode === "element" ? expression : expression + target.relative;
}
var query_default = {
  id: "query",
  title: { zh: "JSONPath 查询", en: "JSONPath query" },
  description: {
    zh: "用 JSONPath 查询当前 JSON，以 JSON 数组列出匹配节点的路径和值",
    en: "Query the current JSON with JSONPath and list matched paths and values as JSON"
  },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const React10 = core.React;
    const { useEffect, useMemo, useRef, useState } = React10;
    const CompactJsonTree = createCompactJsonTree({ h: h8, C: C2, React: React10 });
    const disposeLocale = core.locale.add(MESSAGES3);
    const stopStyles = core.styles.add(`
.${C2}-querybox{position:relative;display:flex;align-items:center;gap:4px;flex:1 1 220px;min-width:160px;max-width:360px;height:24px;padding:0 4px 0 8px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base)}
.${C2}-querybox:focus-within{border-color:var(--jt-brand-primary)}
.${C2}-querybox input{flex:1 1 auto;min-width:0;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:12px}
.${C2}-querybox input::placeholder{color:var(--jt-state-idle-primary)}
.${C2}-queryclear,.${C2}-queryhelp{flex:none;background:transparent;color:var(--jt-label-secondary);cursor:pointer;line-height:1}
.${C2}-queryclear{border:0;border-radius:4px;padding:0 2px;font-size:14px}
.${C2}-queryhelp{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;padding:0;border:1px solid var(--jt-border-l1);border-radius:50%;background:var(--jt-bg-base)}
.${C2}-queryhelp svg{display:block}
.${C2}-queryclear:hover,.${C2}-queryhelp:hover,.${C2}-queryhelp[aria-expanded="true"]{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C2}-queryhelp:hover,.${C2}-queryhelp[aria-expanded="true"]{border-color:var(--jt-brand-primary)}
.${C2}-queryclear:focus-visible,.${C2}-queryhelp:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C2}-queryhelpbody{position:absolute;top:calc(100% + 6px);right:0;z-index:40;width:min(340px,calc(100vw - 24px));max-height:min(380px,60vh);overflow:auto;padding:8px 10px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);color:var(--jt-label-primary);font-size:11px;line-height:1.45;text-align:left;white-space:normal}
.${C2}-queryhelptitle{font-size:11.5px;font-weight:600;margin-bottom:6px}
.${C2}-queryhelpintro{margin:-2px 0 6px;color:var(--jt-label-secondary);font-size:10.5px}
.${C2}-queryhelpgroup{display:flex;gap:8px;padding:2px 0}
.${C2}-queryhelpname{flex:none;width:92px;color:var(--jt-label-secondary)}
.${C2}-queryhelpexamples{display:flex;flex-wrap:wrap;gap:3px 4px;min-width:0}
.${C2}-queryhelpcode{padding:0 3px;border-radius:3px;background:var(--jt-bg-layer-2);color:var(--jt-brand-primary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;white-space:pre}
.${C2}-queryhelpext{margin-top:8px;padding-top:6px;border-top:1px solid var(--jt-border-l1)}
.${C2}-queryhelpext-title{margin-bottom:2px}
.${C2}-queryhelpextitem{display:flex;flex-direction:column;gap:2px;padding:4px 0}
.${C2}-queryhelpextitem+.${C2}-queryhelpextitem{border-top:1px dashed var(--jt-border-l1)}
.${C2}-queryhelpextname{font-size:11px;font-weight:600;color:var(--jt-label-primary)}
.${C2}-queryhelpextsamples{display:flex;flex-wrap:wrap;gap:2px 8px;align-items:center;min-width:0}
.${C2}-queryhelpitem{display:inline-flex;align-items:center;gap:3px;min-width:0;max-width:100%}
.${C2}-queryhelpmark{flex:none;font-size:10px;line-height:1.2}
.${C2}-queryhelpmark[data-mark="good"]{color:var(--jt-state-success-primary,#2da44e)}
.${C2}-queryhelptexthint{font-size:10.5px;line-height:1.45;color:var(--jt-label-secondary)}
.${C2}-queryhelpnote{margin-top:6px;padding-top:6px;border-top:1px solid var(--jt-border-l1);color:var(--jt-label-secondary);font-size:10.5px}
.${C2}-querybody{padding:4px 6px 6px}
.${C2}-querytree{margin-top:0;padding:4px 0;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);overflow:hidden}
.${C2}-querygen{position:relative;display:inline-flex;flex:none}
.${C2}-querygenbody{position:absolute;bottom:calc(100% + 6px);right:0;z-index:40;width:min(340px,calc(100vw - 24px));padding:9px 10px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);color:var(--jt-label-primary);font-size:11px;line-height:1.45;text-align:left;white-space:normal}
.${C2}-querygentitle{font-size:11.5px;font-weight:600;margin-bottom:6px}
.${C2}-querygenrow{display:flex;align-items:center;gap:6px;margin:5px 0}
.${C2}-querygenlabel{flex:none;width:68px;color:var(--jt-label-secondary)}
.${C2}-querygenselect,.${C2}-querygeninput{flex:1 1 auto;min-width:0;height:24px;padding:0 6px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:11px}
.${C2}-querygenselect:focus-visible,.${C2}-querygeninput:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C2}-querygenmodes{display:flex;flex:1 1 auto;gap:4px;min-width:0}
.${C2}-querygenmode{flex:1 1 auto;height:24px;padding:0 6px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);color:var(--jt-label-secondary);font:inherit;font-size:11px;cursor:pointer;white-space:nowrap}
.${C2}-querygenmode:hover{color:var(--jt-label-primary)}
.${C2}-querygenmode[aria-pressed="true"]{border-color:var(--jt-brand-primary);background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C2}-querygenpreview{margin-top:6px;padding-top:6px;border-top:1px solid var(--jt-border-l1)}
.${C2}-querygencode{display:block;margin-top:3px;padding:4px 6px;border-radius:5px;background:var(--jt-bg-layer-2);color:var(--jt-brand-primary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;line-height:1.4;word-break:break-all;max-height:90px;overflow:auto;white-space:pre-wrap}
.${C2}-querygenerror{margin-top:3px;color:var(--jt-state-error-primary);font-size:10.5px}
.${C2}-querygenactions{display:flex;justify-content:flex-end;gap:6px;margin-top:7px}
.${C2}-querygenbtn{height:24px;padding:0 9px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:11px;cursor:pointer}
.${C2}-querygenbtn[data-primary="true"]{border-color:var(--jt-brand-primary);background:var(--jt-interactive-bg-active)}
.${C2}-querygenbtn:disabled{opacity:.45;cursor:default}
.${C2}-querygenbtn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C2}-queryjson{margin:0;padding:6px 8px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);color:var(--jt-label-primary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}
.${C2}-querymsg{padding:6px 6px 4px;color:var(--jt-label-secondary)}
.${C2}-querymsg[data-error="true"]{color:var(--jt-state-error-primary)}
.${C2}-queryviews{flex:none;margin-left:auto;display:inline-flex;align-items:stretch;border:1px solid var(--jt-border-l1);border-radius:5px;overflow:hidden;background:var(--jt-bg-base)}
.${C2}-queryview{height:20px;padding:0 8px;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;line-height:20px;cursor:pointer;white-space:nowrap}
.${C2}-queryview+.${C2}-queryview{border-left:1px solid var(--jt-border-l1)}
.${C2}-queryview:hover{color:var(--jt-label-primary)}
.${C2}-queryview[aria-pressed="true"]{background:var(--jt-interactive-bg-active);color:var(--jt-label-primary)}
.${C2}-queryview:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-2px}
.${C2}-querytablewrap{width:max-content;min-width:100%;box-sizing:border-box;overflow:visible;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base)}
.${C2}-querytable{border-collapse:separate;border-spacing:0;width:max-content;min-width:100%;font-size:10.5px;line-height:1.5}
.${C2}-querytable th{position:sticky;top:0;z-index:2;padding:4px 8px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);color:var(--jt-label-secondary);font-weight:600;text-align:left;white-space:nowrap}
.${C2}-querytable td{max-width:280px;padding:3px 8px;border-bottom:1px solid var(--jt-border-l1);color:var(--jt-label-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:top}
.${C2}-querytable tbody tr:last-child td{border-bottom:0}
.${C2}-querytable tbody tr:hover td{background:var(--jt-bg-layer-2)}
.${C2}-querytable td[data-missing="true"]{color:var(--jt-state-idle-primary)}
.${C2}-querytable td[data-kind="number"]{font-variant-numeric:tabular-nums}
.${C2}-querytable-path{display:inline-block;max-width:240px;padding:0;border:0;background:transparent;color:var(--jt-brand-primary);font:inherit;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;text-align:left;vertical-align:bottom;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.${C2}-querytable-path:hover{text-decoration:underline}
.${C2}-querytable-path:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C2}-querytablenote{padding:3px 8px 1px;color:var(--jt-label-secondary);font-size:10.5px}
`);
    let envKey = null;
    const state = { query: "" };
    const listeners = /* @__PURE__ */ new Set();
    const emit = () => {
      for (const listener of Array.from(listeners)) {
        try {
          listener();
        } catch (error) {
        }
      }
    };
    const store = {
      getQuery: () => state.query,
      setQuery(value) {
        const next = String(value == null ? "" : value);
        if (state.query !== next) {
          state.query = next;
          emit();
          core.patchState({ query: next });
        }
        if (next.trim()) store.open();
      },
      open() {
        if (core.results && typeof core.results.activate === "function") {
          core.results.activate("query");
        }
      },
      subscribe(listener) {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
      refresh() {
        const key2 = typeof core.getStorageKey() === "string" ? core.getStorageKey() : "";
        if (key2 === envKey) return;
        envKey = key2;
        const saved = core.getSavedState();
        const next = saved && typeof saved.query === "string" ? saved.query : "";
        if (next !== state.query) {
          state.query = next;
          emit();
        }
      }
    };
    function useQuery() {
      const [query, setQuery] = useState(store.getQuery);
      useEffect(() => store.subscribe(() => setQuery(store.getQuery())), []);
      return query;
    }
    function QueryBox({ context }) {
      const query = useQuery();
      const [helpOpen, setHelpOpen] = useState(false);
      const rootRef = useRef(null);
      useEffect(() => store.refresh(), [context.storageKey]);
      useEffect(() => {
        if (!helpOpen) return void 0;
        const onPointer = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setHelpOpen(false);
        };
        const onKey = (event) => {
          if (event.key === "Escape") setHelpOpen(false);
        };
        document.addEventListener("mousedown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
          document.removeEventListener("mousedown", onPointer);
          document.removeEventListener("keydown", onKey);
        };
      }, [helpOpen]);
      return h8(
        "div",
        { className: C2 + "-querybox", ref: rootRef },
        h8("input", {
          type: "text",
          "data-json-tree-query-input": "true",
          value: query,
          spellCheck: false,
          placeholder: core.translate("qryPlaceholder"),
          "aria-label": core.translate("qryTitle"),
          onChange: (event) => store.setQuery(event.target.value),
          onKeyDown: (event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              if (helpOpen) {
                setHelpOpen(false);
                return;
              }
              store.setQuery("");
            }
          }
        }),
        query ? h8(
          "button",
          {
            type: "button",
            className: C2 + "-queryclear",
            title: core.translate("qryClear"),
            "aria-label": core.translate("qryClear"),
            onClick: () => store.setQuery("")
          },
          "×"
        ) : null,
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-queryhelp",
            "data-json-tree-query-help": "true",
            title: core.translate("qryHelp"),
            "aria-label": core.translate("qryHelp"),
            "aria-haspopup": "dialog",
            "aria-expanded": helpOpen ? "true" : "false",
            onClick: () => setHelpOpen((value) => !value)
          },
          h8(
            "svg",
            {
              width: 12,
              height: 12,
              viewBox: "0 0 16 16",
              fill: "none",
              "aria-hidden": true
            },
            h8("path", {
              d: "M5.8 6.1a2.2 2.2 0 1 1 3.7 1.6c-.8.6-1.5 1.1-1.5 2.1",
              stroke: "currentColor",
              strokeWidth: 1.5,
              strokeLinecap: "round",
              strokeLinejoin: "round"
            }),
            h8("circle", { cx: 8, cy: 12.1, r: 0.85, fill: "currentColor" })
          )
        ),
        helpOpen ? h8(
          "div",
          {
            className: C2 + "-queryhelpbody",
            "data-json-tree-query-help-panel": "true",
            role: "dialog",
            "aria-label": core.translate("qryHelpTitle")
          },
          h8("div", { className: C2 + "-queryhelptitle" }, core.translate("qryHelpTitle")),
          h8("div", { className: C2 + "-queryhelpintro" }, core.translate("qryHelpNote")),
          HELP_GROUPS.map(
            (group) => h8(
              "div",
              { key: group.label, className: C2 + "-queryhelpgroup" },
              h8("span", { className: C2 + "-queryhelpname" }, core.translate(group.label)),
              h8(
                "span",
                { className: C2 + "-queryhelpexamples" },
                group.items.map(
                  (item, index) => h8(
                    "code",
                    {
                      key: index,
                      className: C2 + "-queryhelpcode"
                    },
                    item
                  )
                )
              )
            )
          ),
          h8(
            "div",
            {
              className: C2 + "-queryhelpext",
              "data-json-tree-query-help-ext": "true"
            },
            h8(
              "div",
              { className: C2 + "-queryhelptitle " + C2 + "-queryhelpext-title" },
              core.translate("qryHelpExt")
            ),
            HELP_EXTENSIONS.map(
              (extension) => h8(
                "div",
                {
                  key: extension.id,
                  className: C2 + "-queryhelpextitem",
                  "data-query-help-ext": extension.id
                },
                h8("div", { className: C2 + "-queryhelpextname" }, core.translate(extension.title)),
                h8(
                  "div",
                  { className: C2 + "-queryhelpextsamples" },
                  extension.examples.map(
                    (code, index) => h8(
                      "span",
                      { key: "example-" + String(index), className: C2 + "-queryhelpitem" },
                      h8(
                        "span",
                        {
                          className: C2 + "-queryhelpmark",
                          "data-mark": "good",
                          "aria-hidden": "true"
                        },
                        "✓"
                      ),
                      h8(
                        "code",
                        {
                          className: C2 + "-queryhelpcode",
                          "data-query-help-example": "true",
                          "aria-label": core.translate("qryHelpSupported") + ": " + code,
                          title: core.translate("qryHelpSupported")
                        },
                        code
                      )
                    )
                  )
                ),
                h8("div", { className: C2 + "-queryhelptexthint" }, core.translate(extension.hint))
              )
            )
          ),
          h8("div", { className: C2 + "-queryhelpnote" }, core.translate("qryHelpLimitsNote"))
        ) : null
      );
    }
    function QueryResultTree({ value, json }) {
      return h8(CompactJsonTree, {
        value,
        ariaLabel: core.translate("qryTitle"),
        className: C2 + "-querytree",
        fallbackClassName: C2 + "-queryjson",
        fallbackText: json,
        nodeLimit: 5e4,
        defaultOpenDepth: 1,
        treeAttributes: {
          "data-json-tree-query-json": "true",
          "data-json-tree-query-tree": "true"
        },
        fallbackAttributes: {
          "data-json-tree-query-json": "true"
        }
      });
    }
    function queryTableCellText(value) {
      if (value === null) return "null";
      if (typeof value === "string") return JSON.stringify(value);
      if (typeof value === "number" || typeof value === "boolean") return String(value);
      try {
        const compact = JSON.stringify(value);
        return compact == null ? String(value) : compact;
      } catch (error) {
        return String(value);
      }
    }
    function queryTableCellTitle(value) {
      if (value === null) return "null";
      if (typeof value === "string") return value;
      if (typeof value === "number" || typeof value === "boolean") return String(value);
      try {
        const pretty = JSON.stringify(value, null, 2);
        return pretty == null ? String(value) : pretty;
      } catch (error) {
        return "";
      }
    }
    function queryTableCellKind(value) {
      if (value === null) return "null";
      if (Array.isArray(value)) return "array";
      return typeof value;
    }
    function QueryResultTable({ table }) {
      const head = h8(
        "thead",
        null,
        h8(
          "tr",
          null,
          h8("th", { scope: "col", "data-query-table-path": "true" }, core.translate("qryTablePath")),
          table.columns.map(
            (column) => h8(
              "th",
              {
                key: column.id,
                scope: "col",
                title: column.label,
                "data-query-table-column": column.label
              },
              column.synthetic ? core.translate("qryTableValue") : column.label
            )
          )
        )
      );
      const body = h8(
        "tbody",
        null,
        table.rows.map(
          (row) => h8(
            "tr",
            {
              key: row.index,
              "data-query-table-row": String(row.index)
            },
            h8(
              "td",
              null,
              h8(
                "button",
                {
                  type: "button",
                  className: C2 + "-querytable-path",
                  title: row.path || "$",
                  "data-query-path": row.path || "$",
                  onClick: () => core.selectPath(row.path || "$")
                },
                row.path || "$"
              )
            ),
            table.columns.map((column) => {
              if (!row.cells.has(column.id)) {
                return h8("td", { key: column.id, "data-missing": "true" }, "—");
              }
              const value = row.cells.get(column.id);
              return h8(
                "td",
                {
                  key: column.id,
                  title: queryTableCellTitle(value),
                  "data-kind": queryTableCellKind(value)
                },
                queryTableCellText(value)
              );
            })
          )
        )
      );
      const notes = [];
      if (table.truncatedRows) notes.push(core.translate("qryTableRowsTruncated"));
      if (table.truncatedColumns) notes.push(core.translate("qryTableColsTruncated"));
      return h8(
        "div",
        { className: C2 + "-querytableresult", "data-json-tree-query-table": "true" },
        h8("div", { className: C2 + "-querytablewrap" }, h8("table", { className: C2 + "-querytable" }, head, body)),
        notes.length ? h8("div", { className: C2 + "-querytablenote", "data-query-table-truncated": "true" }, notes.join(" · ")) : null
      );
    }
    function QueryPanel({ context }) {
      const query = useQuery();
      const tree = context.tree;
      const rootValue = tree && tree.nodes && tree.nodes[tree.rootId] ? tree.nodes[tree.rootId].value : void 0;
      const result = useMemo(() => {
        const expression = query.trim();
        if (!expression || !tree) return null;
        return evaluateJsonPath(rootValue, expression);
      }, [query, rootValue, tree]);
      const resultValue = useMemo(() => {
        if (!result || !result.ok) return [];
        return result.matches.slice(0, DISPLAY_LIMIT).map((match) => ({ path: match.path, value: match.value }));
      }, [result]);
      const table = useMemo(() => {
        if (!result || !result.ok) return null;
        return buildQueryTable(resultValue);
      }, [result, resultValue]);
      const [view, setView] = useState("tree");
      const title = core.translate("qryTitle");
      if (!result) {
        return h8(ResultPanel, {
          id: "query",
          title,
          empty: true,
          emptyText: core.translate("qryEmpty"),
          panelAttrs: { "data-json-tree-query": "true", "data-query-empty": "true" },
          bodyClassName: C2 + "-querybody"
        });
      }
      if (!result.ok) {
        return h8(
          ResultPanel,
          {
            id: "query",
            title,
            panelAttrs: { "data-json-tree-query": "true", "data-query-error": "true" },
            bodyClassName: C2 + "-querybody"
          },
          h8(
            "div",
            { className: C2 + "-querymsg", "data-error": "true", role: "alert" },
            core.translate("qryError") + ": " + result.error
          )
        );
      }
      const matches = result.matches;
      const more = result.truncated || matches.length > DISPLAY_LIMIT;
      const showTable = view === "table" && !!table;
      const json = JSON.stringify(resultValue, null, 2);
      const viewSwitch = table ? h8(
        "span",
        { className: C2 + "-queryviews", role: "group", "aria-label": core.translate("qryViewLabel") },
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-queryview",
            "data-json-tree-query-view": "tree",
            "aria-pressed": showTable ? "false" : "true",
            onClick: () => setView("tree")
          },
          core.translate("qryViewTree")
        ),
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-queryview",
            "data-json-tree-query-view": "table",
            "aria-pressed": showTable ? "true" : "false",
            onClick: () => setView("table")
          },
          core.translate("qryViewTable")
        )
      ) : null;
      const summary = [
        h8(
          "span",
          { key: "matches", "data-query-match-count": "true" },
          matches.length + " " + core.translate("qryMatches")
        ),
        showTable ? h8(
          "span",
          { key: "rows", "data-query-table-rows": "true" },
          table.rowCount + " " + core.translate("qryTableRows")
        ) : null,
        more ? h8("span", { key: "more" }, core.translate("qryTruncated")) : null
      ];
      return h8(
        ResultPanel,
        {
          id: "query",
          title,
          summary,
          actions: viewSwitch,
          bodyClassName: C2 + "-querybody",
          panelAttrs: {
            "data-json-tree-query": "true",
            "data-query-view": showTable ? "table" : "tree"
          }
        },
        matches.length === 0 ? h8("div", { className: C2 + "-querymsg", "data-error": "false" }, core.translate("qryNoMatch")) : showTable ? h8(QueryResultTable, { table }) : h8(QueryResultTree, { value: resultValue, json })
      );
    }
    function CopyJsonPathButton() {
      const [copied, setCopied] = useState(false);
      useEffect(() => {
        if (!copied) return void 0;
        const timer = setTimeout(() => setCopied(false), 1400);
        return () => clearTimeout(timer);
      }, [copied]);
      const label = core.translate("qryCopyPath");
      return h8(
        "button",
        {
          type: "button",
          className: C2 + "-copy",
          "data-json-tree-query-copy-jsonpath": "true",
          title: label,
          "aria-label": label,
          onClick: () => {
            const path = asJsonPath(core.getSelectedPath());
            if (path && core.copy(path)) setCopied(true);
          }
        },
        copied ? core.translate("copied") : label
      );
    }
    function GenerateJsonPathAction() {
      const selected = core.getSelectedNode();
      const selectedPath = core.getSelectedPath();
      const kind = selected && isScalarKind(selected.kind) ? selected.kind : "";
      const target = kind ? filterTarget(selectedPath) : null;
      const allowedOps = operatorsFor(kind);
      const fallbackOp = defaultOperator(kind);
      const [open, setOpen] = useState(false);
      const [operator, setOperator] = useState(fallbackOp);
      const [text2, setText] = useState("");
      const [booleanText, setBooleanText] = useState(selected && selected.value === false ? "false" : "true");
      const [mode, setMode] = useState("value");
      const rootRef = useRef(null);
      useEffect(() => {
        setOpen(false);
        setOperator(defaultOperator(kind));
        setText("");
        setBooleanText(selected && selected.value === false ? "false" : "true");
        setMode("value");
      }, [selectedPath, kind]);
      useEffect(() => {
        if (!open) return void 0;
        const onPointer = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
        };
        const onKey = (event) => {
          if (event.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
          document.removeEventListener("mousedown", onPointer);
          document.removeEventListener("keydown", onKey);
        };
      }, [open]);
      if (!target || !kind) return null;
      const activeOp = allowedOps.includes(operator) ? operator : fallbackOp;
      const literal = literalFor(kind, text2, booleanText);
      const expression = literal == null ? "" : buildFilterExpression(target, activeOp, literal, mode);
      const invalidNumber = kind === "number" && text2.trim() !== "" && literal == null;
      const label = core.translate("qryGenerate");
      const valueInput = kind === "number" || kind === "string" ? h8("input", {
        type: kind === "number" ? "number" : "text",
        step: kind === "number" ? "any" : void 0,
        className: C2 + "-querygeninput",
        "data-json-tree-generate-value": "true",
        "aria-label": core.translate("qryGenValue"),
        value: text2,
        placeholder: core.translate(kind === "number" ? "qryGenNumberPlaceholder" : "qryGenStringPlaceholder"),
        onChange: (event) => setText(event.target.value)
      }) : kind === "boolean" ? h8(
        "select",
        {
          className: C2 + "-querygenselect",
          "data-json-tree-generate-value": "true",
          "aria-label": core.translate("qryGenValue"),
          value: booleanText,
          onChange: (event) => setBooleanText(event.target.value)
        },
        h8("option", { value: "true" }, "true"),
        h8("option", { value: "false" }, "false")
      ) : null;
      return h8(
        "div",
        { className: C2 + "-querygen", ref: rootRef },
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-copy",
            "data-json-tree-generate-jsonpath": "true",
            title: label,
            "aria-label": label,
            "aria-haspopup": "dialog",
            "aria-expanded": open ? "true" : "false",
            onClick: () => setOpen((value) => !value)
          },
          label
        ),
        open ? h8(
          "div",
          {
            className: C2 + "-querygenbody",
            "data-json-tree-generate-panel": "true",
            role: "dialog",
            "aria-label": label
          },
          h8("div", { className: C2 + "-querygentitle" }, label),
          h8(
            "div",
            { className: C2 + "-querygenrow" },
            h8("span", { className: C2 + "-querygenlabel" }, core.translate("qryGenOperator")),
            h8(
              "select",
              {
                className: C2 + "-querygenselect",
                "data-json-tree-generate-op": "true",
                "aria-label": core.translate("qryGenOperator"),
                value: activeOp,
                onChange: (event) => setOperator(event.target.value)
              },
              allowedOps.map((op) => h8("option", { key: op, value: op }, op))
            )
          ),
          valueInput ? h8(
            "div",
            { className: C2 + "-querygenrow" },
            h8("span", { className: C2 + "-querygenlabel" }, core.translate("qryGenValue")),
            valueInput
          ) : null,
          invalidNumber ? h8("div", { className: C2 + "-querygenerror" }, core.translate("qryGenValueInvalid")) : null,
          h8(
            "div",
            { className: C2 + "-querygenrow" },
            h8("span", { className: C2 + "-querygenlabel" }, core.translate("qryGenReturn")),
            h8(
              "div",
              {
                className: C2 + "-querygenmodes",
                role: "group",
                "aria-label": core.translate("qryGenReturn")
              },
              h8(
                "button",
                {
                  type: "button",
                  className: C2 + "-querygenmode",
                  "data-json-tree-generate-mode": "value",
                  "aria-pressed": mode === "value" ? "true" : "false",
                  onClick: () => setMode("value")
                },
                core.translate("qryGenModeValue")
              ),
              h8(
                "button",
                {
                  type: "button",
                  className: C2 + "-querygenmode",
                  "data-json-tree-generate-mode": "element",
                  "aria-pressed": mode === "element" ? "true" : "false",
                  onClick: () => setMode("element")
                },
                core.translate("qryGenModeElement")
              )
            )
          ),
          h8(
            "div",
            { className: C2 + "-querygenpreview" },
            h8("div", { className: C2 + "-querygenlabel" }, core.translate("qryGenPreview")),
            h8(
              "code",
              {
                className: C2 + "-querygencode",
                "data-json-tree-generate-preview": "true"
              },
              expression || "—"
            )
          ),
          h8(
            "div",
            { className: C2 + "-querygenactions" },
            h8(
              "button",
              {
                type: "button",
                className: C2 + "-querygenbtn",
                "data-json-tree-generate-cancel": "true",
                onClick: () => setOpen(false)
              },
              core.translate("qryGenCancel")
            ),
            h8(
              "button",
              {
                type: "button",
                className: C2 + "-querygenbtn",
                "data-json-tree-generate-apply": "true",
                "data-primary": "true",
                disabled: !expression,
                onClick: () => {
                  if (!expression) return;
                  if (typeof core.setFindMode === "function") core.setFindMode("query");
                  store.setQuery(expression);
                  setOpen(false);
                }
              },
              core.translate("qryGenApply")
            )
          )
        ) : null
      );
    }
    const stopToolbar = core.toolbar.add({
      id: "query-box",
      group: "find",
      order: 20,
      collapsible: false,
      render: (context) => h8(QueryBox, { key: context.storageKey || "query", context })
    });
    const stopPanel = core.results.add({
      id: "query",
      order: 20,
      title: () => core.translate("qryTitle"),
      render: (context) => h8(QueryPanel, { context })
    });
    const stopFooter = core.footer.add({
      id: "query-copy-jsonpath",
      when: () => !!core.getSelectedNode(),
      render: () => h8(CopyJsonPathButton)
    });
    const stopGenerateFooter = core.footer.add({
      id: "query-generate-jsonpath",
      when: () => {
        const node = core.getSelectedNode();
        return !!node && isScalarKind(node.kind) && !!filterTarget(core.getSelectedPath());
      },
      render: () => h8(GenerateJsonPathAction)
    });
    return () => {
      try {
        stopToolbar();
      } catch (error) {
      }
      try {
        stopPanel();
      } catch (error) {
      }
      try {
        stopFooter();
      } catch (error) {
      }
      try {
        stopGenerateFooter();
      } catch (error) {
      }
      try {
        stopStyles();
      } catch (error) {
      }
      try {
        disposeLocale();
      } catch (error) {
      }
    };
  }
};

// src/client/export-model.js
function toJson(value, mode = "pretty") {
  return mode === "minified" ? JSON.stringify(value) : JSON.stringify(value, null, 2);
}
function isPlainObject3(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function jsonlLine(value) {
  const line = JSON.stringify(value);
  return line === void 0 ? "null" : line;
}
function toJsonl(value) {
  return Array.isArray(value) ? value.map(jsonlLine).join("\n") : jsonlLine(value);
}
function delimitedCell(value, delimiter) {
  if (value === null || value === void 0) return "";
  let text2;
  if (typeof value === "object") text2 = JSON.stringify(value);
  else text2 = String(value);
  if (text2.includes(delimiter) || /["\r\n]/.test(text2)) return '"' + text2.replace(/"/g, '""') + '"';
  return text2;
}
function delimitedLine(cells, delimiter) {
  return cells.map((cell) => delimitedCell(cell, delimiter)).join(delimiter);
}
function flattenEnabled(options) {
  if (typeof options === "boolean") return options;
  if (!options || typeof options !== "object") return false;
  return !!(options.flattenNested || options.flattenNestedObjects || options.flattenObjects || options.flatten);
}
var ARRAY_JOIN = " | ";
function isRecordArray(value) {
  return Array.isArray(value) && value.length > 0 && value.every(isPlainObject3);
}
function flattenArrayCell(items) {
  if (items.length === 0) return "";
  if (items.every((item) => item === null || typeof item !== "object")) {
    return items.map((item) => item === null ? "null" : String(item)).join(ARRAY_JOIN);
  }
  return JSON.stringify(items);
}
function flattenObjectRows(value, prefix) {
  let rows = [{}];
  for (const key2 of Object.keys(value)) {
    const path = prefix ? prefix + "." + key2 : key2;
    const child = value[key2];
    let branches;
    if (isPlainObject3(child) && Object.keys(child).length > 0) {
      branches = flattenObjectRows(child, path);
    } else if (isRecordArray(child)) {
      branches = [];
      for (const item of child) {
        const expanded = flattenObjectRows(item, path);
        for (const row of expanded) branches.push(row);
      }
    } else if (Array.isArray(child)) {
      branches = [{ [path]: flattenArrayCell(child) }];
    } else {
      branches = [{ [path]: child }];
    }
    const next = [];
    for (const row of rows) {
      for (const branch of branches) next.push(Object.assign({}, row, branch));
    }
    rows = next;
  }
  return rows;
}
function flattenInputRows(value) {
  const rows = [];
  for (const item of value) {
    const expanded = flattenObjectRows(item, "");
    for (const row of expanded) rows.push(row);
  }
  return rows;
}
function flatTableLines(rows, delimiter) {
  const columns = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of rows) {
    for (const key2 of Object.keys(item)) {
      if (!seen.has(key2)) {
        seen.add(key2);
        columns.push(key2);
      }
    }
  }
  if (columns.length === 0) return { columns: [], csv: "" };
  const lines = [delimitedLine(columns, delimiter)];
  for (const item of rows)
    lines.push(
      delimitedLine(
        columns.map((key2) => item[key2]),
        delimiter
      )
    );
  return { columns, csv: lines.join("\n") };
}
function toDelimited(value, delimiter, options) {
  const label = delimiter === "	" ? "TSV" : "CSV";
  const flatten = flattenEnabled(options);
  if (Array.isArray(value)) {
    if (value.length === 0) return { ok: true, csv: "", columns: [] };
    if (value.every((item) => isPlainObject3(item))) {
      const rows = flatten ? flattenInputRows(value) : value;
      const table = flatTableLines(rows, delimiter);
      return { ok: true, csv: table.csv, columns: table.columns };
    }
    if (value.every((item) => !Array.isArray(item) && !(item !== null && typeof item === "object"))) {
      return { ok: true, csv: value.map((item) => delimitedCell(item, delimiter)).join("\n"), columns: [] };
    }
    if (value.every((item) => Array.isArray(item))) {
      const width = value.reduce((max2, row) => Math.max(max2, row.length), 0);
      const lines = value.map(
        (row) => delimitedLine(
          Array.from({ length: width }, (_, i) => row[i]),
          delimiter
        )
      );
      return { ok: true, csv: lines.join("\n"), columns: [] };
    }
    return {
      ok: false,
      error: label + " export supports an array of objects, an array of arrays or an array of values"
    };
  }
  if (isPlainObject3(value)) {
    const rows = flatten ? flattenObjectRows(value, "") : [value];
    const table = flatTableLines(rows, delimiter);
    return { ok: true, csv: table.csv, columns: table.columns };
  }
  return { ok: false, error: label + " export needs an object or an array" };
}
function toCsv(value, options = {}) {
  const result = toDelimited(value, ",", options);
  if (result.ok) Object.defineProperty(result, "text", { value: result.csv, enumerable: false });
  return result;
}
function toTsv(value, options = {}) {
  const result = toDelimited(value, "	", options);
  if (result.ok) {
    Object.defineProperty(result, "tsv", { value: result.csv, enumerable: false });
    Object.defineProperty(result, "text", { value: result.csv, enumerable: false });
  }
  return result;
}
function yamlKey(key2) {
  return /^[A-Za-z_$][A-Za-z0-9_$-]*$/.test(key2) ? key2 : JSON.stringify(key2);
}
function yamlScalar(value) {
  if (value === null || value === void 0) return "null";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "null";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "string") return JSON.stringify(value);
  return JSON.stringify(value);
}
function isEmptyContainer(value) {
  if (Array.isArray(value)) return value.length === 0;
  if (isPlainObject3(value)) return Object.keys(value).length === 0;
  return false;
}
function isScalar(value) {
  return value === null || typeof value !== "object" || isEmptyContainer(value);
}
function yamlInline(value) {
  if (Array.isArray(value)) return "[]";
  if (isPlainObject3(value)) return "{}";
  return yamlScalar(value);
}
function yamlLines(value, indent, lines) {
  const pad = "  ".repeat(indent);
  if (Array.isArray(value)) {
    if (value.length === 0) {
      lines.push(pad + "[]");
      return;
    }
    for (const item of value) {
      if (isPlainObject3(item)) {
        const keys = Object.keys(item);
        if (keys.length === 0) {
          lines.push(pad + "- {}");
          continue;
        }
        const first = keys[0];
        if (isScalar(item[first])) {
          lines.push(pad + "- " + yamlKey(first) + ": " + yamlInline(item[first]));
          for (let i = 1; i < keys.length; i++) yamlKeyLine(item[keys[i]], keys[i], indent + 1, lines);
        } else {
          lines.push(pad + "- " + yamlKey(first) + ":");
          yamlLines(item[first], indent + 2, lines);
          for (let i = 1; i < keys.length; i++) yamlKeyLine(item[keys[i]], keys[i], indent + 1, lines);
        }
      } else if (Array.isArray(item)) {
        if (item.length === 0) {
          lines.push(pad + "- []");
          continue;
        }
        lines.push(pad + "-");
        yamlLines(item, indent + 1, lines);
      } else {
        lines.push(pad + "- " + yamlScalar(item));
      }
    }
    return;
  }
  if (isPlainObject3(value)) {
    const keys = Object.keys(value);
    if (keys.length === 0) {
      lines.push(pad + "{}");
      return;
    }
    for (const key2 of keys) yamlKeyLine(value[key2], key2, indent, lines);
    return;
  }
  lines.push(pad + yamlScalar(value));
}
function yamlKeyLine(value, key2, indent, lines) {
  const pad = "  ".repeat(indent);
  if (isScalar(value)) {
    lines.push(pad + yamlKey(key2) + ": " + yamlInline(value));
    return;
  }
  lines.push(pad + yamlKey(key2) + ":");
  yamlLines(value, indent + 1, lines);
}
function toYaml(value) {
  if (isScalar(value)) return yamlInline(value) + "\n";
  const lines = [];
  yamlLines(value, 0, lines);
  return lines.join("\n") + "\n";
}
function serializeForExport(value, format2, options = {}) {
  if (value === void 0) return { ok: false, error: "No value to export" };
  switch (format2) {
    case "json-pretty":
      return { ok: true, text: toJson(value, "pretty"), extension: "json", mime: "application/json" };
    case "json-min":
      return { ok: true, text: toJson(value, "minified"), extension: "json", mime: "application/json" };
    case "jsonl":
      return { ok: true, text: toJsonl(value), extension: "jsonl", mime: "application/x-ndjson" };
    case "ndjson":
      return { ok: true, text: toJsonl(value), extension: "ndjson", mime: "application/x-ndjson" };
    case "csv": {
      const result = toCsv(value, options);
      if (!result.ok) return result;
      return { ok: true, text: result.csv, extension: "csv", mime: "text/csv" };
    }
    case "tsv": {
      const result = toTsv(value, options);
      if (!result.ok) return result;
      return { ok: true, text: result.csv, extension: "tsv", mime: "text/tab-separated-values" };
    }
    case "yaml":
      return { ok: true, text: toYaml(value), extension: "yaml", mime: "text/yaml" };
    default:
      return { ok: false, error: "Unsupported export format" };
  }
}

// plugins/export.js
var MESSAGES4 = {
  en: {
    expTitle: "Export",
    expScope: "Scope",
    expScopeDoc: "Whole document",
    expScopeSelection: "Selected subtree",
    expScopeQuery: "JSONPath results",
    expScopeTable: "Table filtered & sorted rows",
    expFormat: "Format",
    expPretty: "JSON (formatted)",
    expMin: "JSON (minified)",
    expJsonl: "JSONL (one value per line)",
    expNdjson: "NDJSON",
    expCsv: "CSV table",
    expTsv: "TSV table",
    expYaml: "YAML",
    expFlatten: "Flatten nested objects into columns",
    expCopy: "Copy",
    expDownload: "Download",
    expCopied: "Copied",
    expDownloaded: "Downloaded",
    expDownloadFailedCopied: "Download unavailable — copied to clipboard",
    expError: "Export failed",
    expNoSelection: "select a tree node first",
    expQueryEmpty: "enter a JSONPath query first",
    expQueryError: "JSONPath error: {error}",
    expNoTable: "open the table view first",
    expCsvScopeHint: "CSV/TSV need array or table rows, not a single object or scalar. Use JSON/YAML, select an array, or choose the Table scope while the table view is open.",
    expCsvNeedsTable: "needs array/table scope",
    expCsvScopeError: "CSV/TSV need array or table data; single objects and scalars are not supported"
  },
  zh: {
    expTitle: "导出",
    expScope: "导出范围",
    expScopeDoc: "整份文档",
    expScopeSelection: "选中子树",
    expScopeQuery: "JSONPath 查询结果",
    expScopeTable: "表格当前筛选/排序结果",
    expFormat: "导出格式",
    expPretty: "JSON（格式化）",
    expMin: "JSON（压缩）",
    expJsonl: "JSONL（每行一个值）",
    expNdjson: "NDJSON",
    expCsv: "CSV 表格",
    expTsv: "TSV 表格",
    expYaml: "YAML",
    expFlatten: "嵌套对象拍平为列",
    expCopy: "复制",
    expDownload: "下载",
    expCopied: "已复制",
    expDownloaded: "已下载",
    expDownloadFailedCopied: "当前环境无法下载，已复制到剪贴板",
    expError: "导出失败",
    expNoSelection: "请先选中一个树节点",
    expQueryEmpty: "请先输入 JSONPath 查询",
    expQueryError: "JSONPath 查询出错：{error}",
    expNoTable: "请先打开表格视图",
    expCsvScopeHint: "CSV/TSV 仅适用于数组或表格行，不支持单个对象或标量。请改用 JSON/YAML，或在树中选中数组；在表格视图中选择“表格当前筛选/排序结果”范围后导出。",
    expCsvNeedsTable: "需数组/表格范围",
    expCsvScopeError: "CSV/TSV 仅适用于数组或表格数据，不支持单个对象或标量"
  }
};
var FORMATS = [
  { id: "json-pretty", labelKey: "expPretty", ext: "json", mime: "application/json" },
  { id: "json-min", labelKey: "expMin", ext: "json", mime: "application/json" },
  { id: "jsonl", labelKey: "expJsonl", ext: "jsonl", mime: "application/x-ndjson" },
  { id: "ndjson", labelKey: "expNdjson", ext: "ndjson", mime: "application/x-ndjson" },
  { id: "csv", labelKey: "expCsv", ext: "csv", mime: "text/csv" },
  { id: "tsv", labelKey: "expTsv", ext: "tsv", mime: "text/tab-separated-values" },
  { id: "yaml", labelKey: "expYaml", ext: "yaml", mime: "application/yaml" }
];
var SCOPES = [
  { id: "document", labelKey: "expScopeDoc" },
  { id: "selection", labelKey: "expScopeSelection" },
  { id: "query", labelKey: "expScopeQuery" },
  { id: "table", labelKey: "expScopeTable" }
];
function allowsDelimitedScope(scope, rootValue, selectedNode) {
  if (scope === "query" || scope === "table") return true;
  if (scope === "selection") return Boolean(selectedNode && Array.isArray(selectedNode.value));
  return Array.isArray(rootValue);
}
function tryDownload2(fileName, text2, mime) {
  try {
    if (typeof document === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined" || typeof URL.createObjectURL !== "function")
      return false;
    const url = URL.createObjectURL(new Blob([text2], { type: mime + ";charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (typeof URL.revokeObjectURL === "function") setTimeout(() => URL.revokeObjectURL(url), 1e3);
    return true;
  } catch (error) {
    return false;
  }
}
function fileBase(context, core) {
  let source = typeof context.storageKey === "string" && context.storageKey ? context.storageKey : "";
  if (!source && typeof core.getStorageKey === "function") source = String(core.getStorageKey() || "");
  const clean = source.split(/[\\/]/).pop() || "document.json";
  const base = clean.replace(/\.(json|jsonc|json5|jsonl|ndjson)$/i, "");
  return base || "document";
}
var export_default = {
  id: "export",
  title: { zh: "导出 / 转换", en: "Export / convert" },
  description: {
    zh: "把整份文档、选中子树、JSONPath 查询结果或表格当前筛选/排序结果导出为 JSON、JSONL/NDJSON、CSV/TSV 或 YAML；CSV/TSV 仅用于数组或表格范围，CSV 可拍平嵌套对象，支持复制或下载。TypeScript 类型与 JSON Schema 请使用“类型生成”面板",
    en: "Export the whole document, selected subtree, JSONPath results or current filtered/sorted table rows as JSON, JSONL/NDJSON, CSV/TSV or YAML; CSV/TSV are limited to array or table scopes, with nested-object flattening for CSV, via copy or download. Use the Type generation panel for TypeScript types and JSON Schema"
  },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const React10 = core.React;
    const { useEffect, useRef, useState } = React10;
    const disposeLocale = core.locale.add(MESSAGES4);
    const stopStyles = core.styles.add(`
.${C2}-exportmenu{position:relative;display:inline-flex}
.${C2}-exportpopover{position:absolute;top:calc(100% + 6px);right:0;z-index:50;width:min(320px,calc(100vw - 24px));padding:8px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);box-sizing:border-box}
.${C2}-exportpopover[hidden]{display:none}
.${C2}-exportbar{flex:none;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:4px 8px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:11px}
.${C2}-exportpopover .${C2}-exportbar{display:flex;flex-direction:column;align-items:stretch;flex-wrap:nowrap;gap:6px;padding:0;border:0;background:transparent}
.${C2}-exportpopover .${C2}-exportbar select{width:100%;height:26px;padding:0 6px}
.${C2}-exportpopover .${C2}-exportbtn{height:26px}
.${C2}-exportpopover .${C2}-exportstatus{max-width:100%;white-space:normal}
.${C2}-exportpopover .${C2}-exportlabel{color:var(--jt-label-secondary);font-size:10.5px}
.${C2}-exportbar select{height:22px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:inherit;font:inherit;font-size:11px;padding:0 4px}
.${C2}-exportbtn{height:22px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;cursor:pointer;white-space:nowrap}
.${C2}-exportbtn:hover{color:var(--jt-label-primary);border-color:var(--jt-border-l2,var(--jt-border-l1))}
.${C2}-exportbtn:disabled{opacity:.45;cursor:default}
.${C2}-exportstatus{color:var(--jt-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:260px}
.${C2}-exportstatus[data-error="true"]{color:var(--jt-state-error-primary)}
.${C2}-exportcheck{display:inline-flex;align-items:center;gap:3px;color:var(--jt-label-secondary);white-space:nowrap;cursor:pointer;user-select:none}
.${C2}-exportcheck input{margin:0;accent-color:var(--jt-brand-primary)}
`);
    function ExportBar({ context }) {
      const [format2, setFormat] = useState("json-pretty");
      const [scope, setScope] = useState("document");
      const [flatten, setFlatten] = useState(false);
      const [status, setStatus] = useState(null);
      const [error, setError] = useState("");
      const tree = context.tree;
      const rootValue = tree && tree.nodes && tree.nodes[tree.rootId] ? tree.nodes[tree.rootId].value : void 0;
      const selectedNode = core.getSelectedNode() || context.selectedNode;
      const delimitedAllowed = allowsDelimitedScope(scope, rootValue, selectedNode);
      useEffect(() => {
        if (delimitedAllowed || format2 !== "csv" && format2 !== "tsv") return;
        setFormat("json-pretty");
        setStatus(null);
        setError("");
      }, [delimitedAllowed, format2]);
      if (!tree) return null;
      const spec = FORMATS.find((entry) => entry.id === format2) || FORMATS[0];
      const flattenAvailable = format2 === "csv" && delimitedAllowed && scope !== "table";
      const formatTitle = delimitedAllowed ? core.translate("expFormat") : core.translate("expFormat") + " — " + core.translate("expCsvScopeHint");
      const resolveValue = () => {
        if (scope === "selection") {
          if (!selectedNode) return { ok: false, error: core.translate("expNoSelection") };
          return { ok: true, value: selectedNode.value };
        }
        if (scope === "query") {
          const saved = core.getSavedState();
          const expression = saved && typeof saved.query === "string" ? saved.query.trim() : "";
          if (!expression) return { ok: false, error: core.translate("expQueryEmpty") };
          const result = evaluateJsonPath(rootValue, expression);
          if (!result || !result.ok) {
            return {
              ok: false,
              error: core.translate("expQueryError").split("{error}").join(result && result.error ? result.error : "")
            };
          }
          return {
            ok: true,
            value: result.matches.map((match) => ({ path: match.path, value: match.value }))
          };
        }
        if (scope === "table") {
          const data = readViewData(tree, "table");
          if (!data || !Array.isArray(data.rows)) return { ok: false, error: core.translate("expNoTable") };
          if ((format2 === "csv" || format2 === "tsv") && Array.isArray(data.tableRows)) {
            const delimiterFormat = format2 === "tsv" ? "tsv" : "csv";
            return {
              ok: true,
              tableText: serializeTableRows(data.tableRows, data.columns, delimiterFormat),
              extension: delimiterFormat,
              mime: delimiterFormat === "tsv" ? "text/tab-separated-values" : "text/csv"
            };
          }
          return { ok: true, value: data.rows };
        }
        return { ok: true, value: rootValue };
      };
      const serialize = () => {
        try {
          const resolved = resolveValue();
          if (!resolved.ok) {
            setError(resolved.error || "");
            setStatus({ ok: false, key: "expError" });
            return null;
          }
          const tableText = typeof resolved.tableText === "string";
          if (!tableText && (format2 === "csv" || format2 === "tsv") && !Array.isArray(resolved.value)) {
            setError(core.translate("expCsvScopeError"));
            setStatus({ ok: false, key: "expError" });
            return null;
          }
          const result = tableText ? {
            ok: true,
            text: resolved.tableText,
            extension: resolved.extension,
            mime: resolved.mime
          } : serializeForExport(resolved.value, format2, flattenAvailable ? { flattenNested: flatten } : {});
          if (!result || !result.ok) {
            setError(result && result.error ? String(result.error) : "");
            setStatus({ ok: false, key: "expError" });
            return null;
          }
          setError("");
          return result;
        } catch (serializeError) {
          setError(serializeError && serializeError.message ? String(serializeError.message) : "");
          setStatus({ ok: false, key: "expError" });
          return null;
        }
      };
      const handleCopy = () => {
        const result = serialize();
        if (!result) return;
        const ok = core.copy(result.text);
        setStatus({ ok, key: ok ? "expCopied" : "expError" });
      };
      const handleDownload = () => {
        const result = serialize();
        if (!result) return;
        const fileName = fileBase(context, core) + "." + (result.extension || spec.ext);
        const downloaded = tryDownload2(fileName, result.text, result.mime || spec.mime);
        if (downloaded) {
          setStatus({ ok: true, key: "expDownloaded" });
          return;
        }
        const copied = core.copy(result.text);
        setStatus({ ok: copied, key: copied ? "expDownloadFailedCopied" : "expError" });
      };
      return h8(
        "div",
        { className: C2 + "-exportbar", "data-json-tree-export": "true" },
        h8("span", { className: C2 + "-exportlabel" }, core.translate("expTitle")),
        h8(
          "select",
          {
            value: scope,
            "data-export-scope": "true",
            "aria-label": core.translate("expScope"),
            title: core.translate("expScope"),
            onChange: (event) => {
              const nextScope = event.target.value;
              if (!allowsDelimitedScope(nextScope, rootValue, selectedNode) && (format2 === "csv" || format2 === "tsv")) {
                setFormat("json-pretty");
              }
              setScope(nextScope);
              setStatus(null);
              setError("");
            }
          },
          SCOPES.map((entry) => h8("option", { key: entry.id, value: entry.id }, core.translate(entry.labelKey)))
        ),
        h8(
          "select",
          {
            value: format2,
            "data-export-format": "true",
            "aria-label": core.translate("expFormat"),
            title: formatTitle,
            onChange: (event) => {
              const nextFormat = event.target.value;
              if (!delimitedAllowed && (nextFormat === "csv" || nextFormat === "tsv")) return;
              setFormat(nextFormat);
              setStatus(null);
              setError("");
            }
          },
          FORMATS.map((entry) => {
            const delimited = entry.id === "csv" || entry.id === "tsv";
            const unavailable = delimited && !delimitedAllowed;
            return h8(
              "option",
              {
                key: entry.id,
                value: entry.id,
                disabled: unavailable,
                title: unavailable ? core.translate("expCsvScopeHint") : void 0
              },
              core.translate(entry.labelKey) + (unavailable ? " — " + core.translate("expCsvNeedsTable") : "")
            );
          })
        ),
        flattenAvailable ? h8(
          "label",
          {
            className: C2 + "-exportcheck",
            title: core.translate("expFlatten")
          },
          h8("input", {
            type: "checkbox",
            "data-export-flatten": "true",
            checked: flatten,
            "aria-label": core.translate("expFlatten"),
            onChange: (event) => {
              setFlatten(event.target.checked);
              setStatus(null);
              setError("");
            }
          }),
          h8("span", null, core.translate("expFlatten"))
        ) : null,
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-exportbtn",
            "data-export-copy": "true",
            onClick: handleCopy
          },
          core.translate("expCopy")
        ),
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-exportbtn",
            "data-export-download": "true",
            onClick: handleDownload
          },
          core.translate("expDownload")
        ),
        status && !status.ok && error ? h8(
          "span",
          { className: C2 + "-exportstatus", "data-error": "true", role: "alert" },
          core.translate("expError") + ": " + error
        ) : null,
        status ? h8(
          "span",
          { className: C2 + "-exportstatus", "data-error": status.ok ? "false" : "true", role: "status" },
          core.translate(status.key)
        ) : null
      );
    }
    function ExportMenu({ context }) {
      const [open, setOpen] = useState(false);
      const rootRef = useRef(null);
      useEffect(() => {
        if (!open) return void 0;
        const onPointer = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
        };
        const onKey = (event) => {
          if (event.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
          document.removeEventListener("mousedown", onPointer);
          document.removeEventListener("keydown", onKey);
        };
      }, [open]);
      const title = core.translate("expTitle");
      return h8(
        "div",
        { className: C2 + "-exportmenu", ref: rootRef },
        h8(
          "button",
          {
            type: "button",
            className: C2 + "-btn",
            "data-export-toggle": "true",
            title,
            "aria-label": title,
            "aria-haspopup": "dialog",
            "aria-expanded": open ? "true" : "false",
            "data-active": open ? "true" : "false",
            onClick: () => setOpen((value) => !value)
          },
          h8(
            "svg",
            { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", "aria-hidden": true },
            h8("path", {
              d: "M6 1.5v6M3.6 5.3 6 7.7l2.4-2.4M2 9.3v1.2h8V9.3",
              stroke: "currentColor",
              strokeWidth: 1.25,
              strokeLinecap: "round",
              strokeLinejoin: "round"
            })
          ),
          h8("span", { className: C2 + "-btn-label" }, title)
        ),
        h8(
          "div",
          { className: C2 + "-exportpopover", role: "dialog", "aria-label": title, hidden: !open },
          h8(ExportBar, { context })
        )
      );
    }
    const stopToolbar = core.toolbar.add({
      id: "export-menu",
      group: "actions",
      order: 10,
      collapsible: false,
      render: (context) => h8(ExportMenu, { context })
    });
    return () => {
      try {
        stopToolbar();
      } catch (error) {
      }
      try {
        stopStyles();
      } catch (error) {
      }
      try {
        disposeLocale();
      } catch (error) {
      }
    };
  }
};

// src/client/strings-model.js
function decodeBase64(raw) {
  if (typeof raw !== "string") return null;
  let text2 = raw.trim().replace(/\s+/g, "");
  if (text2.length < 8 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(text2)) return null;
  text2 = text2.replace(/-/g, "+").replace(/_/g, "/");
  while (text2.length % 4 !== 0) text2 += "=";
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(text2)) return null;
  let bytes;
  try {
    const binary = atob(text2);
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  } catch (error) {
    return null;
  }
  if (bytes.length === 0) return null;
  let decoded;
  try {
    decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch (error) {
    return null;
  }
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(decoded)) return null;
  return decoded;
}
var CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
function bytesToText(bytes) {
  if (!bytes || bytes.length === 0) return null;
  let decoded;
  try {
    decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch (error) {
    return null;
  }
  if (!decoded || CONTROL_CHARS.test(decoded)) return null;
  return decoded;
}
function decodeHex(raw) {
  if (typeof raw !== "string") return null;
  const text2 = raw.trim().replace(/^0[xX]/, "");
  if (!text2) return null;
  let hex;
  if (/^[0-9A-Fa-f]+$/.test(text2)) {
    if (text2.length < 4 || text2.length % 2 !== 0) return null;
    hex = text2;
  } else if (/^[0-9A-Fa-f]{2}(?:[\s:]+[0-9A-Fa-f]{2})+$/.test(text2)) {
    hex = text2.replace(/[\s:]+/g, "");
  } else return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return bytesToText(bytes);
}
var SIMPLE_ESCAPES = {
  '"': '"',
  "'": "'",
  "\\": "\\",
  "/": "/",
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "	",
  v: "\v"
};
var STRONG_ESCAPE = /\\(?:["']|u[0-9A-Fa-f]{4}|x[0-9A-Fa-f]{2})/;
var HEX4 = /^[0-9A-Fa-f]{4}$/;
var HEX2 = /^[0-9A-Fa-f]{2}$/;
function unescapeText(raw) {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    if (i + 1 >= raw.length) return null;
    const next = raw[++i];
    if (Object.prototype.hasOwnProperty.call(SIMPLE_ESCAPES, next)) {
      out += SIMPLE_ESCAPES[next];
      continue;
    }
    if (next === "u" || next === "x") {
      const size = next === "u" ? 4 : 2;
      const hex = raw.slice(i + 1, i + 1 + size);
      if (!(next === "u" ? HEX4 : HEX2).test(hex)) return null;
      out += String.fromCharCode(parseInt(hex, 16));
      i += size;
      continue;
    }
    return null;
  }
  return out;
}
function decodeEscaped(raw) {
  if (typeof raw !== "string") return null;
  const text2 = raw.trim();
  if (text2.length >= 2 && text2[0] === '"' && text2[text2.length - 1] === '"') {
    try {
      const parsed = JSON.parse(text2);
      if (typeof parsed === "string" && parsed !== "" && parsed !== text2) return parsed;
    } catch (error) {
    }
  }
  if (text2.indexOf("\\") < 0 || !STRONG_ESCAPE.test(text2)) return null;
  const decoded = unescapeText(text2);
  if (!decoded || decoded === text2) return null;
  return decoded;
}
var NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  copy: "©",
  reg: "®",
  trade: "™",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  laquo: "«",
  raquo: "»",
  times: "×",
  divide: "÷",
  middot: "·",
  bull: "•",
  deg: "°",
  euro: "€",
  pound: "£",
  yen: "¥",
  cent: "¢",
  larr: "←",
  rarr: "→",
  uarr: "↑",
  darr: "↓",
  ensp: " ",
  emsp: " ",
  thinsp: " ",
  zwj: "‍",
  zwnj: "‌"
};
function decodeHtmlEntities(raw) {
  if (typeof raw !== "string" || raw.indexOf("&") < 0) return null;
  let changed = false;
  const decoded = raw.replace(/&(?:#(\d+)|#[xX]([0-9A-Fa-f]+)|([A-Za-z][A-Za-z0-9]*));/g, (match, dec, hex, name) => {
    if (dec !== void 0 || hex !== void 0) {
      const code = dec !== void 0 ? Number(dec) : parseInt(hex, 16);
      if (!Number.isInteger(code) || code <= 0 || code > 1114111) return match;
      if (code >= 55296 && code <= 57343) return match;
      if (code < 32 && code !== 9 && code !== 10 || code === 127) return match;
      changed = true;
      return String.fromCodePoint(code);
    }
    const key2 = name.toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, key2)) return match;
    changed = true;
    return NAMED_ENTITIES[key2];
  });
  return changed && decoded !== raw ? decoded : null;
}
var QUERY_KEY = /^[A-Za-z0-9_.~%+[\]-]+$/;
function decodeQueryComponent(part) {
  try {
    return decodeURIComponent(part.replace(/\+/g, " "));
  } catch (error) {
    return null;
  }
}
function queryCandidate(text2) {
  const trimmed = text2.trim();
  if (!trimmed) return null;
  const url = /^[A-Za-z][A-Za-z0-9+.-]*:\/\/[^?#\s]*\?([^#]*)$/.exec(trimmed);
  if (url) return { query: url[1], bare: false };
  if (trimmed[0] === "?") return { query: trimmed.slice(1).split("#")[0], bare: false };
  if (/\s/.test(trimmed) || trimmed.indexOf("=") < 0) return null;
  if (!/[&%]/.test(trimmed)) return null;
  const body = trimmed.replace(/&+$/, "");
  if (!/^[A-Za-z0-9_.~%+[\]-]+=[^&]*(?:&[A-Za-z0-9_.~%+[\]-]+=?[^&]*)*$/.test(body)) return null;
  return { query: body, bare: true };
}
function parseQuery2(text2) {
  const candidate = queryCandidate(text2);
  if (!candidate || !candidate.query) return null;
  const map = /* @__PURE__ */ new Map();
  let count = 0;
  for (const part of candidate.query.split("&")) {
    if (!part) continue;
    const eq = part.indexOf("=");
    const rawKey = eq < 0 ? part : part.slice(0, eq);
    if (!rawKey) continue;
    if (candidate.bare && !QUERY_KEY.test(rawKey)) return null;
    const key2 = decodeQueryComponent(rawKey);
    const value = decodeQueryComponent(eq < 0 ? "" : part.slice(eq + 1));
    if (key2 === null || value === null) return null;
    count += 1;
    if (map.has(key2)) {
      const previous = map.get(key2);
      if (Array.isArray(previous)) previous.push(value);
      else map.set(key2, [previous, value]);
    } else map.set(key2, value);
  }
  if (count === 0) return null;
  return { kind: "query", params: Object.fromEntries(map) };
}
function jsonObjectText(text2) {
  if (typeof text2 !== "string") return void 0;
  const trimmed = text2.trim();
  if (!/^[[{]/.test(trimmed)) return void 0;
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed !== null && typeof parsed === "object") return parsed;
  } catch (error) {
  }
  return void 0;
}
function base64ByteLength(raw) {
  if (typeof raw !== "string") return null;
  let text2 = raw.replace(/\s+/g, "");
  if (!text2 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(text2)) return null;
  text2 = text2.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  if (text2.length % 4 === 1) return null;
  return Math.floor(text2.length * 3 / 4);
}
function isTextMime(mime) {
  return /^text\//i.test(mime) || /(?:json|xml|javascript|ecmascript|yaml|csv|x-www-form-urlencoded)/i.test(mime);
}
function parseDataUri(raw) {
  if (typeof raw !== "string") return null;
  const match = /^data:([^,]*),(.*)$/is.exec(raw.trim());
  if (!match) return null;
  const meta = match[1];
  const payload = match[2];
  if (!payload) return null;
  const parts = meta.split(";");
  let base64 = false;
  if (parts.length > 1 && parts[parts.length - 1].trim().toLowerCase() === "base64") {
    base64 = true;
    parts.pop();
  }
  const mimeRaw = (parts.shift() || "").trim().toLowerCase();
  const mime = /^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/i.test(mimeRaw) ? mimeRaw : "text/plain";
  const analysis = { kind: "dataUri", mime, base64 };
  if (base64) {
    const byteLength = base64ByteLength(payload);
    if (!byteLength) return null;
    analysis.byteLength = byteLength;
    if (isTextMime(mime)) {
      const text2 = decodeBase64(payload);
      if (text2 !== null) analysis.text = text2;
    }
  } else {
    let text2;
    try {
      text2 = decodeURIComponent(payload);
    } catch (error) {
      return null;
    }
    if (!text2) return null;
    analysis.byteLength = new TextEncoder().encode(text2).length;
    if (!CONTROL_CHARS.test(text2)) analysis.text = text2;
  }
  if (analysis.text !== void 0) {
    const json = jsonObjectText(analysis.text);
    if (json !== void 0) analysis.json = json;
  }
  return analysis;
}
function decodeUrl(raw) {
  if (typeof raw !== "string" || raw.indexOf("%") < 0) return null;
  try {
    const decoded = decodeURIComponent(raw);
    return decoded !== raw ? decoded : null;
  } catch (error) {
    return null;
  }
}
function parseJwt(raw, now = Date.now()) {
  if (typeof raw !== "string") return null;
  const text2 = raw.trim();
  const parts = text2.split(".");
  if (parts.length !== 3 || !parts[0] || !parts[1]) return null;
  let headerText;
  let payloadText;
  try {
    headerText = decodeBase64(parts[0]);
    payloadText = decodeBase64(parts[1]);
  } catch (error) {
    return null;
  }
  if (!headerText || !payloadText) return null;
  let header;
  let payload;
  try {
    header = JSON.parse(headerText);
    payload = JSON.parse(payloadText);
  } catch (error) {
    return null;
  }
  if (!header || typeof header !== "object" || Array.isArray(header)) return null;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
  if (typeof header.alg !== "string" && typeof header.typ !== "string") return null;
  const result = { header, payload, signature: parts[2] || "", headerText, payloadText };
  if (typeof payload.exp === "number" && Number.isFinite(payload.exp)) {
    result.expiresAt = new Date(payload.exp * 1e3).toISOString();
    result.expired = payload.exp * 1e3 <= now;
  }
  if (typeof payload.iat === "number" && Number.isFinite(payload.iat)) {
    result.issuedAt = new Date(payload.iat * 1e3).toISOString();
  }
  if (typeof payload.nbf === "number" && Number.isFinite(payload.nbf)) {
    result.notBefore = new Date(payload.nbf * 1e3).toISOString();
  }
  return result;
}
function buildTimestamp(seconds, ms) {
  const numericMs = Math.floor(ms);
  if (!Number.isFinite(numericMs)) return null;
  const date = new Date(numericMs);
  if (Number.isNaN(date.getTime())) return null;
  const year = date.getUTCFullYear();
  if (year < 1970 || year > 2200) return null;
  return { seconds: Math.floor(seconds), ms: numericMs, iso: date.toISOString() };
}
function parseTimestamp(value) {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    if (value >= 1e12 && value < 1e14) return buildTimestamp(value / 1e3, value);
    if (value >= 1e9 && value < 1e10) return buildTimestamp(value, value * 1e3);
    if (value >= 1e15 && value < 1e16) return buildTimestamp(value / 1e6, Math.floor(value / 1e3));
    return null;
  }
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const digits = trimmed.length;
  if (digits !== 10 && digits !== 13 && digits !== 16 && digits !== 19) return null;
  const big = BigInt(trimmed);
  const ms = digits === 10 ? big * 1000n : big / (digits === 13 ? 1n : digits === 16 ? 1000n : 1000000n);
  const seconds = big / (digits === 10 ? 1n : digits === 13 ? 1000n : digits === 16 ? 1000000n : 1000000000n);
  return buildTimestamp(Number(seconds), Number(ms));
}
var ISO_EXTENDED = /^(\d{4})-(\d{2})-(\d{2})(?:[Tt ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|z|[+-]\d{2}:?\d{2})?)?$/;
var ISO_BASIC = /^(\d{4})(\d{2})(\d{2})[Tt](\d{2})(\d{2})(\d{2})(?:\.(\d+))?(Z|z|[+-]\d{2}:?\d{2})?$/;
var DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function validCalendarDate(year, month, day) {
  if (month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const maxDay = month === 2 && leap ? 29 : DAYS_IN_MONTH[month - 1];
  return day <= maxDay;
}
function validClock(hour, minute, second, zone) {
  if (hour > 23 || minute > 59 || second > 59) return false;
  if (!zone || zone === "Z" || zone === "z") return true;
  const offset = /^[+-](\d{2}):?(\d{2})$/.exec(zone);
  return Boolean(offset) && Number(offset[1]) <= 23 && Number(offset[2]) <= 59;
}
function parseIsoDate(raw) {
  if (typeof raw !== "string") return null;
  const text2 = raw.trim();
  let normalized;
  if (ISO_EXTENDED.test(text2)) {
    const match = ISO_EXTENDED.exec(text2);
    if (!validCalendarDate(Number(match[1]), Number(match[2]), Number(match[3]))) return null;
    if (match[4] !== void 0 && !validClock(Number(match[4]), Number(match[5]), match[6] === void 0 ? 0 : Number(match[6]), match[8]))
      return null;
    normalized = text2.replace("t", "T").replace(/z$/, "Z");
  } else {
    const match = ISO_BASIC.exec(text2);
    if (!match) return null;
    if (!validCalendarDate(Number(match[1]), Number(match[2]), Number(match[3]))) return null;
    if (!validClock(Number(match[4]), Number(match[5]), Number(match[6]), match[8])) return null;
    normalized = match[1] + "-" + match[2] + "-" + match[3] + "T" + match[4] + ":" + match[5] + ":" + match[6] + (match[7] ? "." + match[7] : "") + (match[8] ? match[8].toUpperCase() : "");
  }
  const ms = Date.parse(normalized);
  if (!Number.isFinite(ms)) return null;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return null;
  return { seconds: Math.floor(ms / 1e3), ms, iso: date.toISOString() };
}
var MAX_DECODE_DEPTH = 3;
function analysisFingerprint(item) {
  switch (item.kind) {
    case "json":
      return "json:" + JSON.stringify(item.value);
    case "query":
      return "query:" + JSON.stringify(item.params);
    case "jwt":
      return "jwt:" + item.payloadText;
    case "dataUri":
      return "dataUri:" + item.mime + ":" + (item.text === void 0 ? item.byteLength : item.text);
    case "timestamp":
    case "isoDate":
      return item.kind + ":" + item.iso;
    default:
      return item.kind + ":" + String(item.text === void 0 ? "" : item.text);
  }
}
function analyzeString(raw, now, depth, seen) {
  const analyses = [];
  if (typeof raw !== "string") return analyses;
  const trimmed = raw.trim();
  if (!trimmed || seen.has(trimmed)) return analyses;
  seen.add(trimmed);
  const json = jsonObjectText(trimmed);
  if (json !== void 0) {
    analyses.push({ kind: "json", value: json });
    return analyses;
  }
  const jwt = parseJwt(trimmed, now);
  if (jwt) {
    analyses.push({ kind: "jwt", ...jwt });
    return analyses;
  }
  const timestamp = parseTimestamp(trimmed);
  if (timestamp) analyses.push({ kind: "timestamp", ...timestamp });
  const isoDate = parseIsoDate(trimmed);
  if (isoDate) analyses.push({ kind: "isoDate", ...isoDate });
  const looksLikeTime = Boolean(timestamp || isoDate);
  const dataUri = parseDataUri(trimmed);
  if (dataUri) {
    analyses.push(dataUri);
    return analyses;
  }
  const addNested = (text2, skipKinds) => {
    if (depth >= MAX_DECODE_DEPTH) return;
    for (const item of analyzeString(text2, now, depth + 1, seen)) {
      if (!skipKinds || !skipKinds.includes(item.kind)) analyses.push(item);
    }
  };
  const escaped = decodeEscaped(trimmed);
  if (escaped !== null) {
    analyses.push({ kind: "escaped", text: escaped });
    addNested(escaped);
  }
  const html2 = decodeHtmlEntities(trimmed);
  if (html2 !== null) {
    analyses.push({ kind: "html", text: html2 });
    addNested(html2);
  }
  if (!looksLikeTime) {
    const base64 = decodeBase64(trimmed);
    if (base64 !== null && base64 !== trimmed) {
      const analysis = { kind: "base64", text: base64 };
      const nestedJson = jsonObjectText(base64);
      if (nestedJson !== void 0) analysis.json = nestedJson;
      analyses.push(analysis);
      addNested(base64, ["json"]);
    }
    const hex = decodeHex(trimmed);
    if (hex !== null && hex !== trimmed) {
      const analysis = { kind: "hex", text: hex };
      const nestedJson = jsonObjectText(hex);
      if (nestedJson !== void 0) analysis.json = nestedJson;
      analyses.push(analysis);
      addNested(hex, ["json"]);
    }
  }
  const url = decodeUrl(trimmed);
  if (url !== null) {
    analyses.push({ kind: "url", text: url });
    addNested(url);
  }
  const query = parseQuery2(trimmed);
  if (query) analyses.push(query);
  return analyses;
}
function analyzeLiteral(value, now = Date.now()) {
  if (typeof value === "number") {
    const timestamp = parseTimestamp(value);
    return timestamp ? [{ kind: "timestamp", ...timestamp }] : [];
  }
  if (typeof value !== "string") return [];
  const seen = /* @__PURE__ */ new Set();
  const fingerprints = /* @__PURE__ */ new Set();
  const results = [];
  for (const item of analyzeString(value, now, 0, seen)) {
    const fingerprint = analysisFingerprint(item);
    if (fingerprints.has(fingerprint)) continue;
    fingerprints.add(fingerprint);
    results.push(item);
  }
  return results;
}

// plugins/strings.js
var MESSAGES5 = {
  en: {
    srmTitle: "Selected value helpers",
    srmTimestamp: "Timestamp",
    srmIso: "ISO date",
    srmJwt: "JWT",
    srmJson: "Embedded JSON",
    srmBase64: "Base64",
    srmUrl: "URL decoded",
    srmHex: "Hex",
    srmHtml: "HTML entities",
    srmEscaped: "Unescaped",
    srmQuery: "Query params",
    srmDataUri: "Data URI",
    srmDecoded: "Decoded",
    srmExpired: "expired",
    srmExpires: "expires",
    srmIssuedAt: "Issued at",
    srmNotBefore: "Not before",
    srmNone: "Nothing to decode",
    srmHint: "Select a string or number to inspect decoded results",
    srmCopy: "Copy",
    srmCopied: "Copied",
    srmCopyJson: "Copy JSON",
    srmSortByChar: "Sort keys"
  },
  zh: {
    srmTitle: "选中值解析",
    srmTimestamp: "时间戳",
    srmIso: "ISO 时间",
    srmJwt: "JWT",
    srmJson: "内嵌 JSON",
    srmBase64: "Base64",
    srmUrl: "URL 解码",
    srmHex: "Hex",
    srmHtml: "HTML 实体",
    srmEscaped: "反转义",
    srmQuery: "查询参数",
    srmDataUri: "Data URI",
    srmDecoded: "解码内容",
    srmExpired: "已过期",
    srmExpires: "过期时间",
    srmIssuedAt: "签发时间",
    srmNotBefore: "生效时间",
    srmNone: "无可解析内容",
    srmHint: "选中字符串或数字后，在此查看解析结果",
    srmCopy: "复制",
    srmCopied: "已复制",
    srmCopyJson: "复制完整 JSON",
    srmSortByChar: "按字符排序"
  }
};
var PREVIEW_LIMIT = 400;
var TEXT_LABELS = {
  base64: "srmBase64",
  url: "srmUrl",
  hex: "srmHex",
  html: "srmHtml",
  escaped: "srmEscaped"
};
function clip(text2, limit = PREVIEW_LIMIT) {
  const value = String(text2 == null ? "" : text2);
  return value.length > limit ? value.slice(0, limit - 1) + "…" : value;
}
function buildRows(analysis) {
  const rows = [];
  if (analysis.kind === "jwt") {
    rows.push({
      key: "jwt",
      labelKey: "srmJwt",
      jsonValue: analysis.payload,
      copyText: JSON.stringify(analysis.payload, null, 2)
    });
    if (analysis.expiresAt) {
      rows.push({
        key: "jwt-exp",
        labelKey: analysis.expired ? "srmExpired" : "srmExpires",
        text: analysis.expiresAt,
        copyText: analysis.expiresAt
      });
    }
    if (analysis.issuedAt) {
      rows.push({ key: "jwt-iat", labelKey: "srmIssuedAt", text: analysis.issuedAt, copyText: analysis.issuedAt });
    }
    if (analysis.notBefore) {
      rows.push({ key: "jwt-nbf", labelKey: "srmNotBefore", text: analysis.notBefore, copyText: analysis.notBefore });
    }
    return rows;
  }
  if (analysis.kind === "timestamp") {
    const text3 = analysis.iso + "  ·  " + analysis.seconds + "s / " + analysis.ms + "ms";
    rows.push({ key: "ts", labelKey: "srmTimestamp", text: text3, copyText: text3 });
    return rows;
  }
  if (analysis.kind === "isoDate") {
    const text3 = analysis.iso + "  ·  " + analysis.seconds + "s / " + analysis.ms + "ms";
    rows.push({ key: "iso", labelKey: "srmIso", text: text3, copyText: text3 });
    return rows;
  }
  if (analysis.kind === "json") {
    rows.push({
      key: "json",
      labelKey: "srmJson",
      jsonValue: analysis.value,
      copyText: JSON.stringify(analysis.value, null, 2)
    });
    return rows;
  }
  if (analysis.kind === "query") {
    rows.push({
      key: "query",
      labelKey: "srmQuery",
      jsonValue: analysis.params,
      copyText: JSON.stringify(analysis.params, null, 2)
    });
    return rows;
  }
  if (analysis.kind === "dataUri") {
    const meta = analysis.mime + " · " + (analysis.base64 ? "Base64" : "URL") + " · " + analysis.byteLength + " B";
    rows.push({ key: "datauri-meta", labelKey: "srmDataUri", text: meta, copyText: meta });
    if (analysis.text !== void 0) {
      rows.push({ key: "datauri-text", labelKey: "srmDecoded", text: clip(analysis.text), copyText: analysis.text });
    }
    if (analysis.json !== void 0) {
      rows.push({
        key: "datauri-json",
        labelKey: "srmJson",
        jsonValue: analysis.json,
        copyText: JSON.stringify(analysis.json, null, 2)
      });
    }
    return rows;
  }
  const text2 = String(analysis.text == null ? "" : analysis.text);
  const preview = clip(text2);
  rows.push({
    key: analysis.kind,
    labelKey: TEXT_LABELS[analysis.kind] || "srmDecoded",
    text: preview,
    copyText: text2
  });
  if ((analysis.kind === "base64" || analysis.kind === "hex") && analysis.json !== void 0) {
    rows.push({
      key: analysis.kind + "-json",
      labelKey: "srmJson",
      jsonValue: analysis.json,
      copyText: JSON.stringify(analysis.json, null, 2)
    });
  }
  return rows;
}
function sortTreeByKeys(tree) {
  if (!tree || !Array.isArray(tree.nodes)) return tree;
  const nodes = tree.nodes.slice();
  let changed = false;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (!node || node.kind !== "object" || !Array.isArray(node.childIds) || node.childIds.length < 2) continue;
    const sorted = node.childIds.slice().sort((idA, idB) => {
      const keyA = String(nodes[idA] ? nodes[idA].key : "");
      const keyB = String(nodes[idB] ? nodes[idB].key : "");
      return keyA < keyB ? -1 : keyA > keyB ? 1 : 0;
    });
    let differs = false;
    for (let j = 0; j < sorted.length; j++) {
      if (sorted[j] !== node.childIds[j]) {
        differs = true;
        break;
      }
    }
    if (differs) {
      nodes[i] = Object.assign({}, node, { childIds: sorted });
      changed = true;
    }
  }
  return changed ? Object.assign({}, tree, { nodes }) : tree;
}
function embeddedPath(tree, node) {
  const path = nodePath(tree, node);
  if (path === "$") return "$";
  return "$" + (path.charAt(0) === "[" ? path : "." + path);
}
var strings_default = {
  id: "strings",
  title: { zh: "字符串解析", en: "String decoders" },
  description: {
    zh: "选中字符串时自动解析 Base64、URL 与 Hex 编码、转义文本、HTML 实体、内嵌 JSON、查询参数、Data URI、JWT 与时间戳",
    en: "Decode Base64, URL and Hex encodings, escaped text, HTML entities, embedded JSON, query params, Data URIs, JWT and timestamps for selected string values"
  },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const React10 = core.React;
    const { useEffect, useMemo, useRef, useState } = React10;
    const disposeLocale = core.locale.add(MESSAGES5);
    const stopStyles = core.styles.add(`
.${C2}-strbody{padding:2px 10px 8px}
.${C2}-strempty{display:flex;align-items:center;justify-content:center;min-height:100%;padding:4px 8px;box-sizing:border-box;color:var(--jt-label-tertiary);font-size:10.5px;line-height:1.5;text-align:center}
.${C2}-strrow{display:flex;align-items:flex-start;gap:8px;padding:3px 0;border-top:1px dashed var(--jt-border-l1)}
.${C2}-strrow:first-of-type{border-top:0}
.${C2}-strlabel{flex:none;min-width:70px;color:var(--jt-label-secondary);white-space:nowrap}
.${C2}-strvalue{flex:1 1 auto;min-width:0;white-space:pre-wrap;word-break:break-all;font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:10.5px;color:var(--jt-label-primary)}
.${C2}-strcopy{flex:none;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;cursor:pointer;padding:0 2px}
.${C2}-strcopy:hover{color:var(--jt-label-primary)}
.${C2}-strjson{flex:1 1 auto;min-width:0;border:1px solid var(--jt-border-l1);border-radius:4px;overflow:hidden;background:var(--jt-bg-base)}
.${C2}-strjsontools{display:flex;align-items:center;gap:4px;flex-wrap:wrap;padding:3px 5px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C2}-strjsonbtn{height:20px;padding:0 5px;border:1px solid var(--jt-border-l1);border-radius:3px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10px;cursor:pointer;white-space:nowrap}
.${C2}-strjsonbtn:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C2}-strjsonbtn[data-active="true"]{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C2}-strjsonbody{overflow:visible;padding:4px 0;font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:10.5px;line-height:1.55}
.${C2}-strjsonrow{display:flex;align-items:flex-start;gap:3px;min-height:17px;padding:0 6px;white-space:pre-wrap;word-break:break-all}
.${C2}-strjsonrow:hover{background:var(--jt-bg-layer-2)}
.${C2}-strjsoncaret{flex:none;width:14px;height:17px;padding:0;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:9px;line-height:17px;cursor:pointer;text-align:center}
.${C2}-strjsonpad{flex:none;width:14px}
.${C2}-strjsonkey{color:var(--jt-key,#e45649)}
.${C2}-strjsonidx{color:var(--jt-label-secondary);font-variant-numeric:tabular-nums}
.${C2}-strjsonpunct{color:var(--jt-punct,#abb2bf)}
.${C2}-strjsonval{color:var(--jt-label-primary)}
.${C2}-strjsonval[data-kind="string"]{color:var(--jt-str,#50a14f)}
.${C2}-strjsonval[data-kind="number"]{color:var(--jt-num,#986801);font-variant-numeric:tabular-nums}
.${C2}-strjsonval[data-kind="boolean"]{color:var(--jt-bool,#0184bc)}
.${C2}-strjsonval[data-kind="null"]{color:var(--jt-null,#a626a4)}
.${C2}-strjsoncount{color:var(--jt-label-tertiary);font-size:9.5px}
`);
    function EmbeddedJson({ value }) {
      const tree = useMemo(() => buildTree(value), [value]);
      const [expanded, setExpanded] = useState(() => defaultExpanded(tree));
      const [copied, setCopied] = useState(null);
      const [sortByChar, setSortByChar] = useState(false);
      const displayTree = useMemo(() => sortByChar ? sortTreeByKeys(tree) : tree, [tree, sortByChar]);
      const resetRef = useRef(tree);
      if (resetRef.current !== tree) {
        resetRef.current = tree;
        setExpanded(defaultExpanded(tree));
        setCopied(null);
      }
      const toggle = (id) => {
        setExpanded((previous) => {
          const next = new Set(previous);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        });
      };
      const copy = (key2, text2) => {
        if (core.copy(text2)) setCopied(key2);
      };
      const rows = [];
      const walk = (id, isLast) => {
        const node = displayTree.nodes[id];
        const path = embeddedPath(displayTree, node);
        const branch = node.kind === "object" || node.kind === "array";
        const expandable = branch && node.childCount > 0;
        const open = expandable && expanded.has(id);
        const bracket = node.kind === "array" ? ["[", "]"] : ["{", "}"];
        const paddingLeft = 6 + node.depth * 12 + "px";
        let body;
        if (branch) {
          body = expandable && open ? [h8("span", { key: "open", className: C2 + "-strjsonpunct" }, bracket[0])] : [
            h8("span", { key: "open", className: C2 + "-strjsonpunct" }, bracket[0]),
            h8("span", { key: "dots", className: C2 + "-strjsonpunct" }, expandable ? "…" : ""),
            h8("span", { key: "close", className: C2 + "-strjsonpunct" }, bracket[1]),
            expandable ? h8("span", { key: "count", className: C2 + "-strjsoncount" }, " " + node.childCount) : null,
            !isLast && !open ? h8("span", { key: "comma", className: C2 + "-strjsonpunct" }, ",") : null
          ];
        } else {
          body = [
            h8(
              "span",
              {
                key: "val",
                className: C2 + "-strjsonval",
                "data-kind": node.kind,
                title: node.kind === "string" ? node.value : void 0
              },
              primitiveText(node)
            ),
            !isLast ? h8("span", { key: "comma", className: C2 + "-strjsonpunct" }, ",") : null
          ];
        }
        const keyLabel = node.parentId < 0 ? null : node.inArray ? h8("span", { key: "key", className: C2 + "-strjsonidx" }, String(node.key)) : h8("span", { key: "key", className: C2 + "-strjsonkey" }, JSON.stringify(node.key));
        rows.push(
          h8(
            "div",
            {
              key: "n" + id,
              className: C2 + "-strjsonrow",
              "data-json-embedded-node": path,
              "data-json-embedded-key": node.parentId < 0 ? "$" : String(node.key),
              "data-json-embedded-depth": node.depth,
              style: { paddingLeft }
            },
            expandable ? h8(
              "button",
              {
                type: "button",
                className: C2 + "-strjsoncaret",
                "data-str-json-toggle": "true",
                "aria-expanded": open ? "true" : "false",
                onClick: () => toggle(id)
              },
              open ? "▾" : "▸"
            ) : h8("span", { className: C2 + "-strjsonpad" }),
            keyLabel,
            keyLabel ? h8("span", { className: C2 + "-strjsonpunct" }, ":") : null,
            h8("span", { className: C2 + "-strjsonval" }, body)
          )
        );
        if (open) {
          for (let i = 0; i < node.childIds.length; i++) {
            walk(node.childIds[i], i === node.childIds.length - 1);
          }
          rows.push(
            h8(
              "div",
              {
                key: "c" + id,
                className: C2 + "-strjsonrow",
                "data-json-embedded-close": path,
                style: { paddingLeft }
              },
              h8("span", { className: C2 + "-strjsonpad" }),
              h8("span", { className: C2 + "-strjsonpunct" }, bracket[1]),
              !isLast ? h8("span", { className: C2 + "-strjsonpunct" }, ",") : null
            )
          );
        }
      };
      walk(displayTree.rootId, true);
      const fullText = JSON.stringify(value, null, 2);
      return h8(
        "div",
        { className: C2 + "-strjson", "data-json-embedded-tree": "true" },
        h8(
          "div",
          { className: C2 + "-strjsontools" },
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-strjsonbtn",
              "data-str-json-sort-keys": "true",
              "aria-pressed": sortByChar ? "true" : "false",
              "data-active": sortByChar ? "true" : "false",
              onClick: () => setSortByChar((previous) => !previous)
            },
            core.translate("srmSortByChar")
          ),
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-strjsonbtn",
              "data-str-json-copy-all": "true",
              onClick: () => copy("all", fullText)
            },
            copied === "all" ? "✓ " + core.translate("srmCopied") : core.translate("srmCopyJson")
          )
        ),
        h8("div", { className: C2 + "-strjsonbody", role: "tree" }, rows)
      );
    }
    function StringsPanel({ context }) {
      const [copiedKey, setCopiedKey] = useState(null);
      const bodyRef = useRef(null);
      const node = context.selectedNode;
      const value = node ? node.value : void 0;
      const hasScalar = typeof value === "string" || typeof value === "number";
      const analyses = useMemo(() => {
        if (!hasScalar) return [];
        return analyzeLiteral(value);
      }, [value, hasScalar]);
      useEffect(() => {
        setCopiedKey(null);
        if (bodyRef.current) bodyRef.current.scrollTop = 0;
      }, [value, context.selected]);
      const rows = [];
      for (const analysis of analyses) {
        for (const row of buildRows(analysis)) rows.push(Object.assign({ copyText: row.text }, row));
      }
      const title = core.translate("srmTitle");
      const empty = rows.length === 0;
      return h8(
        ResultPanel,
        {
          id: "strings",
          title,
          panelAttrs: {
            "data-json-tree-strings": "true",
            "data-strings-empty": empty ? "true" : "false",
            role: "region",
            "aria-label": title
          },
          bodyClassName: C2 + "-strbody",
          bodyAttrs: { "data-json-tree-strings-body": "true" },
          bodyRef
        },
        empty ? h8(
          "div",
          { className: C2 + "-strempty", "data-strings-empty-hint": "true" },
          core.translate(hasScalar ? "srmNone" : "srmHint")
        ) : rows.map(
          (row, index) => h8(
            "div",
            { className: C2 + "-strrow", key: row.key + ":" + index, "data-string-kind": row.key },
            h8("span", { className: C2 + "-strlabel" }, core.translate(row.labelKey)),
            row.jsonValue !== void 0 ? h8(EmbeddedJson, { value: row.jsonValue }) : h8("span", { className: C2 + "-strvalue" }, row.text),
            row.jsonValue !== void 0 ? null : h8(
              "button",
              {
                type: "button",
                className: C2 + "-strcopy",
                onClick: () => {
                  if (core.copy(row.copyText)) setCopiedKey(row.key);
                }
              },
              copiedKey === row.key ? core.translate("srmCopied") : core.translate("srmCopy")
            )
          )
        )
      );
    }
    const stopPanel = core.results.add({
      id: "strings",
      order: 10,
      default: true,
      title: () => core.translate("srmTitle"),
      render: (context) => h8(StringsPanel, { context })
    });
    return () => {
      try {
        stopPanel();
      } catch (error) {
      }
      try {
        stopStyles();
      } catch (error) {
      }
      try {
        disposeLocale();
      } catch (error) {
      }
    };
  }
};

// node_modules/.pnpm/diff@9.0.0/node_modules/diff/libesm/diff/base.js
var Diff = class {
  diff(oldStr, newStr, options = {}) {
    let callback;
    if (typeof options === "function") {
      callback = options;
      options = {};
    } else if ("callback" in options) {
      callback = options.callback;
    }
    const oldString = this.castInput(oldStr, options);
    const newString = this.castInput(newStr, options);
    const oldTokens = this.removeEmpty(this.tokenize(oldString, options));
    const newTokens = this.removeEmpty(this.tokenize(newString, options));
    return this.diffWithOptionsObj(oldTokens, newTokens, options, callback);
  }
  diffWithOptionsObj(oldTokens, newTokens, options, callback) {
    var _a;
    const done = (value) => {
      value = this.postProcess(value, options);
      if (callback) {
        setTimeout(function() {
          callback(value);
        }, 0);
        return void 0;
      } else {
        return value;
      }
    };
    const newLen = newTokens.length, oldLen = oldTokens.length;
    let editLength = 1;
    let maxEditLength = newLen + oldLen;
    if (options.maxEditLength != null) {
      maxEditLength = Math.min(maxEditLength, options.maxEditLength);
    }
    const maxExecutionTime = (_a = options.timeout) !== null && _a !== void 0 ? _a : Infinity;
    const abortAfterTimestamp = Date.now() + maxExecutionTime;
    const bestPath = [{ oldPos: -1, lastComponent: void 0 }];
    let newPos = this.extractCommon(bestPath[0], newTokens, oldTokens, 0, options);
    if (bestPath[0].oldPos + 1 >= oldLen && newPos + 1 >= newLen) {
      return done(this.buildValues(bestPath[0].lastComponent, newTokens, oldTokens));
    }
    let minDiagonalToConsider = -Infinity, maxDiagonalToConsider = Infinity;
    const execEditLength = () => {
      for (let diagonalPath = Math.max(minDiagonalToConsider, -editLength); diagonalPath <= Math.min(maxDiagonalToConsider, editLength); diagonalPath += 2) {
        let basePath;
        const removePath = bestPath[diagonalPath - 1], addPath = bestPath[diagonalPath + 1];
        if (removePath) {
          bestPath[diagonalPath - 1] = void 0;
        }
        let canAdd = false;
        if (addPath) {
          const addPathNewPos = addPath.oldPos - diagonalPath;
          canAdd = addPath && 0 <= addPathNewPos && addPathNewPos < newLen;
        }
        const canRemove = removePath && removePath.oldPos + 1 < oldLen;
        if (!canAdd && !canRemove) {
          bestPath[diagonalPath] = void 0;
          continue;
        }
        if (!canRemove || canAdd && removePath.oldPos < addPath.oldPos) {
          basePath = this.addToPath(addPath, true, false, 0, options);
        } else {
          basePath = this.addToPath(removePath, false, true, 1, options);
        }
        newPos = this.extractCommon(basePath, newTokens, oldTokens, diagonalPath, options);
        if (basePath.oldPos + 1 >= oldLen && newPos + 1 >= newLen) {
          return done(this.buildValues(basePath.lastComponent, newTokens, oldTokens)) || true;
        } else {
          bestPath[diagonalPath] = basePath;
          if (basePath.oldPos + 1 >= oldLen) {
            maxDiagonalToConsider = Math.min(maxDiagonalToConsider, diagonalPath - 1);
          }
          if (newPos + 1 >= newLen) {
            minDiagonalToConsider = Math.max(minDiagonalToConsider, diagonalPath + 1);
          }
        }
      }
      editLength++;
    };
    if (callback) {
      (function exec() {
        setTimeout(function() {
          if (editLength > maxEditLength || Date.now() > abortAfterTimestamp) {
            return callback(void 0);
          }
          if (!execEditLength()) {
            exec();
          }
        }, 0);
      })();
    } else {
      while (editLength <= maxEditLength && Date.now() <= abortAfterTimestamp) {
        const ret = execEditLength();
        if (ret) {
          return ret;
        }
      }
    }
  }
  addToPath(path, added, removed, oldPosInc, options) {
    const last = path.lastComponent;
    if (last && !options.oneChangePerToken && last.added === added && last.removed === removed) {
      return {
        oldPos: path.oldPos + oldPosInc,
        lastComponent: { count: last.count + 1, added, removed, previousComponent: last.previousComponent }
      };
    } else {
      return {
        oldPos: path.oldPos + oldPosInc,
        lastComponent: { count: 1, added, removed, previousComponent: last }
      };
    }
  }
  extractCommon(basePath, newTokens, oldTokens, diagonalPath, options) {
    const newLen = newTokens.length, oldLen = oldTokens.length;
    let oldPos = basePath.oldPos, newPos = oldPos - diagonalPath, commonCount = 0;
    while (newPos + 1 < newLen && oldPos + 1 < oldLen && this.equals(oldTokens[oldPos + 1], newTokens[newPos + 1], options)) {
      newPos++;
      oldPos++;
      commonCount++;
      if (options.oneChangePerToken) {
        basePath.lastComponent = { count: 1, previousComponent: basePath.lastComponent, added: false, removed: false };
      }
    }
    if (commonCount && !options.oneChangePerToken) {
      basePath.lastComponent = { count: commonCount, previousComponent: basePath.lastComponent, added: false, removed: false };
    }
    basePath.oldPos = oldPos;
    return newPos;
  }
  equals(left, right, options) {
    if (options.comparator) {
      return options.comparator(left, right);
    } else {
      return left === right || !!options.ignoreCase && left.toLowerCase() === right.toLowerCase();
    }
  }
  removeEmpty(array) {
    const ret = [];
    for (let i = 0; i < array.length; i++) {
      if (array[i]) {
        ret.push(array[i]);
      }
    }
    return ret;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  castInput(value, options) {
    return value;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  tokenize(value, options) {
    return Array.from(value);
  }
  join(chars) {
    return chars.join("");
  }
  postProcess(changeObjects, options) {
    return changeObjects;
  }
  get useLongestToken() {
    return false;
  }
  buildValues(lastComponent, newTokens, oldTokens) {
    const components = [];
    let nextComponent;
    while (lastComponent) {
      components.push(lastComponent);
      nextComponent = lastComponent.previousComponent;
      delete lastComponent.previousComponent;
      lastComponent = nextComponent;
    }
    components.reverse();
    const componentLen = components.length;
    let componentPos = 0, newPos = 0, oldPos = 0;
    for (; componentPos < componentLen; componentPos++) {
      const component = components[componentPos];
      if (!component.removed) {
        if (!component.added && this.useLongestToken) {
          let value = newTokens.slice(newPos, newPos + component.count);
          value = value.map(function(value2, i) {
            const oldValue = oldTokens[oldPos + i];
            return oldValue.length > value2.length ? oldValue : value2;
          });
          component.value = this.join(value);
        } else {
          component.value = this.join(newTokens.slice(newPos, newPos + component.count));
        }
        newPos += component.count;
        if (!component.added) {
          oldPos += component.count;
        }
      } else {
        component.value = this.join(oldTokens.slice(oldPos, oldPos + component.count));
        oldPos += component.count;
      }
    }
    return components;
  }
};

// node_modules/.pnpm/diff@9.0.0/node_modules/diff/libesm/diff/character.js
var CharacterDiff = class extends Diff {
};
var characterDiff = new CharacterDiff();
function diffChars(oldStr, newStr, options) {
  return characterDiff.diff(oldStr, newStr, options);
}

// node_modules/.pnpm/diff@9.0.0/node_modules/diff/libesm/util/string.js
function longestCommonPrefix(str1, str2) {
  let i;
  for (i = 0; i < str1.length && i < str2.length; i++) {
    if (str1[i] != str2[i]) {
      return str1.slice(0, i);
    }
  }
  return str1.slice(0, i);
}
function longestCommonSuffix(str1, str2) {
  let i;
  if (!str1 || !str2 || str1[str1.length - 1] != str2[str2.length - 1]) {
    return "";
  }
  for (i = 0; i < str1.length && i < str2.length; i++) {
    if (str1[str1.length - (i + 1)] != str2[str2.length - (i + 1)]) {
      return str1.slice(-i);
    }
  }
  return str1.slice(-i);
}
function replacePrefix(string, oldPrefix, newPrefix) {
  if (string.slice(0, oldPrefix.length) != oldPrefix) {
    throw Error(`string ${JSON.stringify(string)} doesn't start with prefix ${JSON.stringify(oldPrefix)}; this is a bug`);
  }
  return newPrefix + string.slice(oldPrefix.length);
}
function replaceSuffix(string, oldSuffix, newSuffix) {
  if (!oldSuffix) {
    return string + newSuffix;
  }
  if (string.slice(-oldSuffix.length) != oldSuffix) {
    throw Error(`string ${JSON.stringify(string)} doesn't end with suffix ${JSON.stringify(oldSuffix)}; this is a bug`);
  }
  return string.slice(0, -oldSuffix.length) + newSuffix;
}
function removePrefix(string, oldPrefix) {
  return replacePrefix(string, oldPrefix, "");
}
function removeSuffix(string, oldSuffix) {
  return replaceSuffix(string, oldSuffix, "");
}
function maximumOverlap(string1, string2) {
  return string2.slice(0, overlapCount(string1, string2));
}
function overlapCount(a, b) {
  let startA = 0;
  if (a.length > b.length) {
    startA = a.length - b.length;
  }
  let endB = b.length;
  if (a.length < b.length) {
    endB = a.length;
  }
  const map = Array(endB);
  let k = 0;
  map[0] = 0;
  for (let j = 1; j < endB; j++) {
    if (b[j] == b[k]) {
      map[j] = map[k];
    } else {
      map[j] = k;
    }
    while (k > 0 && b[j] != b[k]) {
      k = map[k];
    }
    if (b[j] == b[k]) {
      k++;
    }
  }
  k = 0;
  for (let i = startA; i < a.length; i++) {
    while (k > 0 && a[i] != b[k]) {
      k = map[k];
    }
    if (a[i] == b[k]) {
      k++;
    }
  }
  return k;
}
function segment(string, segmenter) {
  const parts = [];
  for (const segmentObj of Array.from(segmenter.segment(string))) {
    const segment2 = segmentObj.segment;
    if (parts.length && /\s/.test(parts[parts.length - 1]) && /\s/.test(segment2)) {
      parts[parts.length - 1] += segment2;
    } else {
      parts.push(segment2);
    }
  }
  return parts;
}
function trailingWs(string, segmenter) {
  if (segmenter) {
    return leadingAndTrailingWs(string, segmenter)[1];
  }
  let i;
  for (i = string.length - 1; i >= 0; i--) {
    if (!string[i].match(/\s/)) {
      break;
    }
  }
  return string.substring(i + 1);
}
function leadingWs(string, segmenter) {
  if (segmenter) {
    return leadingAndTrailingWs(string, segmenter)[0];
  }
  const match = string.match(/^\s*/);
  return match ? match[0] : "";
}
function leadingAndTrailingWs(string, segmenter) {
  if (!segmenter) {
    return [leadingWs(string), trailingWs(string)];
  }
  if (segmenter.resolvedOptions().granularity != "word") {
    throw new Error('The segmenter passed must have a granularity of "word"');
  }
  const segments = segment(string, segmenter);
  const firstSeg = segments[0];
  const lastSeg = segments[segments.length - 1];
  const head = /\s/.test(firstSeg) ? firstSeg : "";
  const tail = /\s/.test(lastSeg) ? lastSeg : "";
  return [head, tail];
}

// node_modules/.pnpm/diff@9.0.0/node_modules/diff/libesm/diff/word.js
var extendedWordChars = "a-zA-Z0-9_\\u{AD}\\u{C0}-\\u{D6}\\u{D8}-\\u{F6}\\u{F8}-\\u{2C6}\\u{2C8}-\\u{2D7}\\u{2DE}-\\u{2FF}\\u{1E00}-\\u{1EFF}";
var tokenizeIncludingWhitespace = new RegExp(`[${extendedWordChars}]+|\\s+|[^${extendedWordChars}]`, "ug");
var WordDiff = class extends Diff {
  equals(left, right, options) {
    if (options.ignoreCase) {
      left = left.toLowerCase();
      right = right.toLowerCase();
    }
    return left.trim() === right.trim();
  }
  tokenize(value, options = {}) {
    let parts;
    if (options.intlSegmenter) {
      const segmenter = options.intlSegmenter;
      if (segmenter.resolvedOptions().granularity != "word") {
        throw new Error('The segmenter passed must have a granularity of "word"');
      }
      parts = segment(value, segmenter);
    } else {
      parts = value.match(tokenizeIncludingWhitespace) || [];
    }
    const tokens = [];
    let prevPart = null;
    parts.forEach((part) => {
      if (/\s/.test(part)) {
        if (prevPart == null) {
          tokens.push(part);
        } else {
          tokens.push(tokens.pop() + part);
        }
      } else if (prevPart != null && /\s/.test(prevPart)) {
        if (tokens[tokens.length - 1] == prevPart) {
          tokens.push(tokens.pop() + part);
        } else {
          tokens.push(prevPart + part);
        }
      } else {
        tokens.push(part);
      }
      prevPart = part;
    });
    return tokens;
  }
  join(tokens) {
    return tokens.map((token, i) => {
      if (i == 0) {
        return token;
      } else {
        return token.replace(/^\s+/, "");
      }
    }).join("");
  }
  postProcess(changes, options) {
    if (!changes || options.oneChangePerToken) {
      return changes;
    }
    let lastKeep = null;
    let insertion = null;
    let deletion = null;
    changes.forEach((change) => {
      if (change.added) {
        insertion = change;
      } else if (change.removed) {
        deletion = change;
      } else {
        if (insertion || deletion) {
          dedupeWhitespaceInChangeObjects(lastKeep, deletion, insertion, change, options.intlSegmenter);
        }
        lastKeep = change;
        insertion = null;
        deletion = null;
      }
    });
    if (insertion || deletion) {
      dedupeWhitespaceInChangeObjects(lastKeep, deletion, insertion, null, options.intlSegmenter);
    }
    return changes;
  }
};
var wordDiff = new WordDiff();
function dedupeWhitespaceInChangeObjects(startKeep, deletion, insertion, endKeep, segmenter) {
  if (deletion && insertion) {
    const [oldWsPrefix, oldWsSuffix] = leadingAndTrailingWs(deletion.value, segmenter);
    const [newWsPrefix, newWsSuffix] = leadingAndTrailingWs(insertion.value, segmenter);
    if (startKeep) {
      const commonWsPrefix = longestCommonPrefix(oldWsPrefix, newWsPrefix);
      startKeep.value = replaceSuffix(startKeep.value, newWsPrefix, commonWsPrefix);
      deletion.value = removePrefix(deletion.value, commonWsPrefix);
      insertion.value = removePrefix(insertion.value, commonWsPrefix);
    }
    if (endKeep) {
      const commonWsSuffix = longestCommonSuffix(oldWsSuffix, newWsSuffix);
      endKeep.value = replacePrefix(endKeep.value, newWsSuffix, commonWsSuffix);
      deletion.value = removeSuffix(deletion.value, commonWsSuffix);
      insertion.value = removeSuffix(insertion.value, commonWsSuffix);
    }
  } else if (insertion) {
    if (startKeep) {
      const ws = leadingWs(insertion.value, segmenter);
      insertion.value = insertion.value.substring(ws.length);
    }
    if (endKeep) {
      const ws = leadingWs(endKeep.value, segmenter);
      endKeep.value = endKeep.value.substring(ws.length);
    }
  } else if (startKeep && endKeep) {
    const newWsFull = leadingWs(endKeep.value, segmenter), [delWsStart, delWsEnd] = leadingAndTrailingWs(deletion.value, segmenter);
    const newWsStart = longestCommonPrefix(newWsFull, delWsStart);
    deletion.value = removePrefix(deletion.value, newWsStart);
    const newWsEnd = longestCommonSuffix(removePrefix(newWsFull, newWsStart), delWsEnd);
    deletion.value = removeSuffix(deletion.value, newWsEnd);
    endKeep.value = replacePrefix(endKeep.value, newWsFull, newWsEnd);
    startKeep.value = replaceSuffix(startKeep.value, newWsFull, newWsFull.slice(0, newWsFull.length - newWsEnd.length));
  } else if (endKeep) {
    const endKeepWsPrefix = leadingWs(endKeep.value, segmenter);
    const deletionWsSuffix = trailingWs(deletion.value, segmenter);
    const overlap = maximumOverlap(deletionWsSuffix, endKeepWsPrefix);
    deletion.value = removeSuffix(deletion.value, overlap);
  } else if (startKeep) {
    const startKeepWsSuffix = trailingWs(startKeep.value, segmenter);
    const deletionWsPrefix = leadingWs(deletion.value, segmenter);
    const overlap = maximumOverlap(startKeepWsSuffix, deletionWsPrefix);
    deletion.value = removePrefix(deletion.value, overlap);
  }
}
var WordsWithSpaceDiff = class extends Diff {
  tokenize(value) {
    const regex2 = new RegExp(`(\\r?\\n)|[${extendedWordChars}]+|[^\\S\\n\\r]+|[^${extendedWordChars}]`, "ug");
    return value.match(regex2) || [];
  }
};
var wordsWithSpaceDiff = new WordsWithSpaceDiff();
function diffWordsWithSpace(oldStr, newStr, options) {
  return wordsWithSpaceDiff.diff(oldStr, newStr, options);
}

// node_modules/.pnpm/diff@9.0.0/node_modules/diff/libesm/diff/line.js
var LineDiff = class extends Diff {
  constructor() {
    super(...arguments);
    this.tokenize = tokenize;
  }
  equals(left, right, options) {
    if (options.ignoreWhitespace) {
      if (!options.newlineIsToken || !left.includes("\n")) {
        left = left.trim();
      }
      if (!options.newlineIsToken || !right.includes("\n")) {
        right = right.trim();
      }
    } else if (options.ignoreNewlineAtEof && !options.newlineIsToken) {
      if (left.endsWith("\n")) {
        left = left.slice(0, -1);
      }
      if (right.endsWith("\n")) {
        right = right.slice(0, -1);
      }
    }
    return super.equals(left, right, options);
  }
};
var lineDiff = new LineDiff();
function diffLines(oldStr, newStr, options) {
  return lineDiff.diff(oldStr, newStr, options);
}
function tokenize(value, options) {
  if (options.stripTrailingCr) {
    value = value.replace(/\r\n/g, "\n");
  }
  const retLines = [], linesAndNewlines = value.split(/(\n|\r\n)/);
  if (!linesAndNewlines[linesAndNewlines.length - 1]) {
    linesAndNewlines.pop();
  }
  for (let i = 0; i < linesAndNewlines.length; i++) {
    const line = linesAndNewlines[i];
    if (i % 2 && !options.newlineIsToken) {
      retLines[retLines.length - 1] += line;
    } else {
      retLines.push(line);
    }
  }
  return retLines;
}

// node_modules/.pnpm/diff@9.0.0/node_modules/diff/libesm/patch/create.js
function needsQuoting(s) {
  for (let i = 0; i < s.length; i++) {
    if (s[i] < " " || s[i] > "~" || s[i] === '"' || s[i] === "\\") {
      return true;
    }
  }
  return false;
}
function quoteFileNameIfNeeded(s) {
  if (!needsQuoting(s)) {
    return s;
  }
  let result = '"';
  const bytes = new TextEncoder().encode(s);
  let i = 0;
  while (i < bytes.length) {
    const b = bytes[i];
    if (b === 7) {
      result += "\\a";
    } else if (b === 8) {
      result += "\\b";
    } else if (b === 9) {
      result += "\\t";
    } else if (b === 10) {
      result += "\\n";
    } else if (b === 11) {
      result += "\\v";
    } else if (b === 12) {
      result += "\\f";
    } else if (b === 13) {
      result += "\\r";
    } else if (b === 34) {
      result += '\\"';
    } else if (b === 92) {
      result += "\\\\";
    } else if (b >= 32 && b <= 126) {
      result += String.fromCharCode(b);
    } else {
      result += "\\" + b.toString(8).padStart(3, "0");
    }
    i++;
  }
  result += '"';
  return result;
}
var INCLUDE_HEADERS = {
  includeIndex: true,
  includeUnderline: true,
  includeFileHeaders: true
};
function structuredPatch(oldFileName, newFileName, oldStr, newStr, oldHeader, newHeader, options) {
  let optionsObj;
  if (!options) {
    optionsObj = {};
  } else if (typeof options === "function") {
    optionsObj = { callback: options };
  } else {
    optionsObj = options;
  }
  if (typeof optionsObj.context === "undefined") {
    optionsObj.context = 4;
  }
  const context = optionsObj.context;
  if (optionsObj.newlineIsToken) {
    throw new Error("newlineIsToken may not be used with patch-generation functions, only with diffing functions");
  }
  if (!optionsObj.callback) {
    return diffLinesResultToPatch(diffLines(oldStr, newStr, optionsObj));
  } else {
    const { callback } = optionsObj;
    diffLines(oldStr, newStr, Object.assign(Object.assign({}, optionsObj), { callback: (diff) => {
      const patch = diffLinesResultToPatch(diff);
      callback(patch);
    } }));
  }
  function diffLinesResultToPatch(diff) {
    if (!diff) {
      return;
    }
    diff.push({ value: "", lines: [] });
    function contextLines(lines) {
      return lines.map(function(entry) {
        return " " + entry;
      });
    }
    const hunks = [];
    let oldRangeStart = 0, newRangeStart = 0, curRange = [], oldLine = 1, newLine = 1;
    for (let i = 0; i < diff.length; i++) {
      const current = diff[i], lines = current.lines || splitLines(current.value);
      current.lines = lines;
      if (current.added || current.removed) {
        if (!oldRangeStart) {
          const prev = diff[i - 1];
          oldRangeStart = oldLine;
          newRangeStart = newLine;
          if (prev) {
            curRange = context > 0 ? contextLines(prev.lines.slice(-context)) : [];
            oldRangeStart -= curRange.length;
            newRangeStart -= curRange.length;
          }
        }
        for (const line of lines) {
          curRange.push((current.added ? "+" : "-") + line);
        }
        if (current.added) {
          newLine += lines.length;
        } else {
          oldLine += lines.length;
        }
      } else {
        if (oldRangeStart) {
          if (lines.length <= context * 2 && i < diff.length - 2) {
            for (const line of contextLines(lines)) {
              curRange.push(line);
            }
          } else {
            const contextSize = Math.min(lines.length, context);
            for (const line of contextLines(lines.slice(0, contextSize))) {
              curRange.push(line);
            }
            const hunk = {
              oldStart: oldRangeStart,
              oldLines: oldLine - oldRangeStart + contextSize,
              newStart: newRangeStart,
              newLines: newLine - newRangeStart + contextSize,
              lines: curRange
            };
            hunks.push(hunk);
            oldRangeStart = 0;
            newRangeStart = 0;
            curRange = [];
          }
        }
        oldLine += lines.length;
        newLine += lines.length;
      }
    }
    for (const hunk of hunks) {
      for (let i = 0; i < hunk.lines.length; i++) {
        if (hunk.lines[i].endsWith("\n")) {
          hunk.lines[i] = hunk.lines[i].slice(0, -1);
        } else {
          hunk.lines.splice(i + 1, 0, "\\ No newline at end of file");
          i++;
        }
      }
    }
    return {
      oldFileName,
      newFileName,
      oldHeader,
      newHeader,
      hunks
    };
  }
}
function formatPatch(patch, headerOptions) {
  var _a, _b, _c, _d, _e, _f;
  if (!headerOptions) {
    headerOptions = INCLUDE_HEADERS;
  }
  if (Array.isArray(patch)) {
    if (patch.length > 1 && !headerOptions.includeFileHeaders && !patch.every((p) => p.isGit)) {
      throw new Error("Cannot omit file headers on a multi-file patch. (The result would be unparseable; how would a tool trying to apply the patch know which changes are to which file?)");
    }
    return patch.map((p) => formatPatch(p, headerOptions)).join("\n");
  }
  const ret = [];
  if (patch.isGit) {
    headerOptions = INCLUDE_HEADERS;
    if (!patch.oldFileName) {
      throw new Error("oldFileName must be specified for Git patches");
    }
    if (!patch.newFileName) {
      throw new Error("newFileName must be specified for Git patches");
    }
    let gitOldName = patch.oldFileName;
    let gitNewName = patch.newFileName;
    if (patch.isCreate && gitOldName === "/dev/null") {
      gitOldName = gitNewName.replace(/^b\//, "a/");
    } else if (patch.isDelete && gitNewName === "/dev/null") {
      gitNewName = gitOldName.replace(/^a\//, "b/");
    }
    ret.push("diff --git " + quoteFileNameIfNeeded(gitOldName) + " " + quoteFileNameIfNeeded(gitNewName));
    if (patch.isDelete) {
      ret.push("deleted file mode " + ((_a = patch.oldMode) !== null && _a !== void 0 ? _a : "100644"));
    }
    if (patch.isCreate) {
      ret.push("new file mode " + ((_b = patch.newMode) !== null && _b !== void 0 ? _b : "100644"));
    }
    if (patch.oldMode && patch.newMode && !patch.isDelete && !patch.isCreate) {
      ret.push("old mode " + patch.oldMode);
      ret.push("new mode " + patch.newMode);
    }
    if (patch.isRename) {
      ret.push("rename from " + quoteFileNameIfNeeded(((_c = patch.oldFileName) !== null && _c !== void 0 ? _c : "").replace(/^a\//, "")));
      ret.push("rename to " + quoteFileNameIfNeeded(((_d = patch.newFileName) !== null && _d !== void 0 ? _d : "").replace(/^b\//, "")));
    }
    if (patch.isCopy) {
      ret.push("copy from " + quoteFileNameIfNeeded(((_e = patch.oldFileName) !== null && _e !== void 0 ? _e : "").replace(/^a\//, "")));
      ret.push("copy to " + quoteFileNameIfNeeded(((_f = patch.newFileName) !== null && _f !== void 0 ? _f : "").replace(/^b\//, "")));
    }
  } else {
    if (headerOptions.includeIndex && patch.oldFileName == patch.newFileName && patch.oldFileName !== void 0) {
      ret.push("Index: " + patch.oldFileName);
    }
    if (headerOptions.includeUnderline) {
      ret.push("===================================================================");
    }
  }
  const hasHunks = patch.hunks.length > 0;
  if (headerOptions.includeFileHeaders && patch.oldFileName !== void 0 && patch.newFileName !== void 0 && (!patch.isGit || hasHunks)) {
    ret.push("--- " + quoteFileNameIfNeeded(patch.oldFileName) + (patch.oldHeader ? "	" + patch.oldHeader : ""));
    ret.push("+++ " + quoteFileNameIfNeeded(patch.newFileName) + (patch.newHeader ? "	" + patch.newHeader : ""));
  }
  for (let i = 0; i < patch.hunks.length; i++) {
    const hunk = patch.hunks[i];
    const oldStart = hunk.oldLines === 0 ? hunk.oldStart - 1 : hunk.oldStart;
    const newStart = hunk.newLines === 0 ? hunk.newStart - 1 : hunk.newStart;
    ret.push("@@ -" + oldStart + "," + hunk.oldLines + " +" + newStart + "," + hunk.newLines + " @@");
    for (const line of hunk.lines) {
      ret.push(line);
    }
  }
  return ret.join("\n") + "\n";
}
function createTwoFilesPatch(oldFileName, newFileName, oldStr, newStr, oldHeader, newHeader, options) {
  if (typeof options === "function") {
    options = { callback: options };
  }
  if (!(options === null || options === void 0 ? void 0 : options.callback)) {
    const patchObj = structuredPatch(oldFileName, newFileName, oldStr, newStr, oldHeader, newHeader, options);
    if (!patchObj) {
      return;
    }
    return formatPatch(patchObj, options === null || options === void 0 ? void 0 : options.headerOptions);
  } else {
    const { callback } = options;
    structuredPatch(oldFileName, newFileName, oldStr, newStr, oldHeader, newHeader, Object.assign(Object.assign({}, options), { callback: (patchObj) => {
      if (!patchObj) {
        callback(void 0);
      } else {
        callback(formatPatch(patchObj, options.headerOptions));
      }
    } }));
  }
}
function splitLines(text2) {
  const hasTrailingNl = text2.endsWith("\n");
  const result = text2.split("\n").map((line) => line + "\n");
  if (hasTrailingNl) {
    result.pop();
  } else {
    result.push(result.pop().slice(0, -1));
  }
  return result;
}

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/diff-header-names.js
var quotedAtStart = /^"(?:[^"\\]|\\.)*"/;
var wholeQuoted = /^"(?:[^"\\]|\\.)*"$/;
var lineTerminator = /[\n\r\u2028\u2029]/;
function isUnquotedName(text2, from, to, { prefixed, devNull: devNull2 }) {
  if (devNull2 && to - from === 9 && text2.startsWith("/dev/null", from))
    return true;
  if (!prefixed)
    return to > from;
  return to - from > 2 && "abciow".includes(text2[from]) && text2[from + 1] === "/";
}
function isName(name, pattern) {
  return wholeQuoted.test(name) || !name.includes('"') && isUnquotedName(name, 0, name.length, pattern);
}
function splitNames(names, separator2, pattern) {
  var _a;
  if (names.startsWith('"')) {
    const first = (_a = quotedAtStart.exec(names)) === null || _a === void 0 ? void 0 : _a[0];
    if (first === void 0 || !names.startsWith(separator2, first.length))
      return null;
    const second = names.slice(first.length + separator2.length);
    return isName(second, pattern) ? [first, second] : null;
  }
  const quote = names.indexOf('"');
  if (quote !== -1) {
    const firstEnd = quote - separator2.length;
    if (firstEnd < 0 || !names.startsWith(separator2, firstEnd))
      return null;
    const second = names.slice(quote);
    return isUnquotedName(names, 0, firstEnd, pattern) && wholeQuoted.test(second) ? [names.slice(0, firstEnd), second] : null;
  }
  for (let at = names.lastIndexOf(separator2); at !== -1; at = at > 0 ? names.lastIndexOf(separator2, at - 1) : -1) {
    if (isUnquotedName(names, at + separator2.length, names.length, pattern) && isUnquotedName(names, 0, at, pattern)) {
      return [names.slice(0, at), names.slice(at + separator2.length)];
    }
  }
  return null;
}
function splitGitDiffStart(line) {
  const start = "diff --git ";
  return line.startsWith(start) ? splitNames(line.slice(start.length), " ", { prefixed: true }) : null;
}
function binaryFilesNames(line) {
  const start = "Binary files ";
  const end = " differ";
  return line.startsWith(start) && line.endsWith(end) && line.length >= start.length + end.length ? line.slice(start.length, line.length - end.length) : null;
}
var binarySeparator = " and ";
var devNull = "/dev/null";
var gitPrefixLength = 2;
function splitBinaryFiles(line, prefixed) {
  const names = binaryFilesNames(line);
  return names === null ? null : splitNames(names, binarySeparator, { prefixed });
}
function isGitPrefix(text2, at) {
  return "abciow".includes(text2[at]) && text2[at + 1] === "/";
}
function stripGitPrefix(name) {
  return name.length > gitPrefixLength && isGitPrefix(name, 0) ? name.slice(gitPrefixLength) : name;
}
function hasPrefix(text2, at, prefix) {
  return prefix ? text2.startsWith(prefix, at) : isGitPrefix(text2, at);
}
function splitConfiguredPrefixes(names, { srcPrefix, dstPrefix }) {
  if (!srcPrefix && !dstPrefix)
    return null;
  const srcLength = srcPrefix ? srcPrefix.length : gitPrefixLength;
  const dstLength = dstPrefix ? dstPrefix.length : gitPrefixLength;
  const pathLength = (names.length - binarySeparator.length - srcLength - dstLength) / 2;
  if (!Number.isInteger(pathLength) || pathLength <= 0)
    return null;
  const separatorAt = srcLength + pathLength;
  const dstAt = separatorAt + binarySeparator.length;
  if (!hasPrefix(names, 0, srcPrefix) || !names.startsWith(binarySeparator, separatorAt))
    return null;
  if (!hasPrefix(names, dstAt, dstPrefix))
    return null;
  if (names.slice(srcLength, separatorAt) !== names.slice(dstAt + dstLength))
    return null;
  return [names.slice(0, separatorAt), names.slice(dstAt)];
}
function splitSamePath(names) {
  const middle = (names.length - binarySeparator.length) / 2;
  if (!Number.isInteger(middle) || !names.startsWith(binarySeparator, middle))
    return null;
  const [oldName, newName] = [names.slice(0, middle), names.slice(middle + binarySeparator.length)];
  return stripGitPrefix(oldName) === stripGitPrefix(newName) ? [oldName, newName] : null;
}
function splitGitBinaryNames(names, prefixes) {
  var _a;
  if (names.startsWith(devNull + binarySeparator)) {
    return [devNull, names.slice(devNull.length + binarySeparator.length)];
  }
  if (names.endsWith(binarySeparator + devNull)) {
    return [names.slice(0, -(binarySeparator.length + devNull.length)), devNull];
  }
  return (_a = splitConfiguredPrefixes(names, prefixes)) !== null && _a !== void 0 ? _a : splitSamePath(names);
}
function splitGitBinaryFiles(line, prefixes) {
  var _a;
  const names = binaryFilesNames(line);
  if (names === null)
    return null;
  const gitNames = names.includes('"') ? null : splitGitBinaryNames(names, prefixes);
  return (_a = gitNames !== null && gitNames !== void 0 ? gitNames : splitNames(names, binarySeparator, { prefixed: true, devNull: true })) !== null && _a !== void 0 ? _a : splitNames(names, binarySeparator, { prefixed: false, devNull: true });
}
function zFunction(text2) {
  const z = new Array(text2.length).fill(0);
  let left = 0;
  let right = 0;
  for (let i = 1; i < text2.length; i++) {
    if (i < right)
      z[i] = Math.min(right - i, z[i - left]);
    while (i + z[i] < text2.length && text2[z[i]] === text2[i + z[i]])
      z[i]++;
    if (i + z[i] > right) {
      left = i;
      right = i + z[i];
    }
  }
  return z;
}
function splitUnixBinaryFilenames(line) {
  const names = binaryFilesNames(line);
  if (names === null || names.length === 0 || lineTerminator.test(names))
    return null;
  const separator2 = " and ";
  const z = zFunction(names.split("").reverse().join(""));
  let best = null;
  let bestSuffix = -1;
  for (let at = names.indexOf(separator2); at !== -1; at = names.indexOf(separator2, at + 1)) {
    const newNameLength = names.length - at - separator2.length;
    const shared = at === 0 ? 0 : z[names.length - at];
    const suffix = Math.min(shared, at, newNameLength);
    if (suffix >= bestSuffix) {
      best = [names.slice(0, at), names.slice(at + separator2.length)];
      bestSuffix = suffix;
    }
  }
  return best;
}
var timestampAfterSpace = /\s\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(?:\.\d+)? [+-]\d{4}/g;
var whitespace = /\s/;
function stripTimestamp(path) {
  let lastTerminator = -1;
  for (let i = path.length - 1; i >= 0; i--) {
    if (lineTerminator.test(path[i])) {
      lastTerminator = i;
      break;
    }
  }
  timestampAfterSpace.lastIndex = Math.max(0, lastTerminator);
  const match = timestampAfterSpace.exec(path);
  if (match === null)
    return path;
  let start = match.index;
  while (start > 0 && whitespace.test(path[start - 1]))
    start--;
  return path.slice(0, start);
}

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/types.js
var LineType;
(function(LineType2) {
  LineType2["INSERT"] = "insert";
  LineType2["DELETE"] = "delete";
  LineType2["CONTEXT"] = "context";
})(LineType || (LineType = {}));
var OutputFormatType = {
  LINE_BY_LINE: "line-by-line",
  SIDE_BY_SIDE: "side-by-side"
};
var LineMatchingType = {
  LINES: "lines",
  WORDS: "words",
  NONE: "none"
};
var DiffStyleType = {
  WORD: "word",
  CHAR: "char"
};
var ColorSchemeType;
(function(ColorSchemeType2) {
  ColorSchemeType2["AUTO"] = "auto";
  ColorSchemeType2["DARK"] = "dark";
  ColorSchemeType2["LIGHT"] = "light";
})(ColorSchemeType || (ColorSchemeType = {}));

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/diff-parser.js
function getExtension(filename, language) {
  const filenameParts = filename.split(".");
  return filenameParts.length > 1 ? filenameParts[filenameParts.length - 1] : language;
}
function startsWithAny(str, prefixes) {
  return prefixes.reduce((startsWith, prefix) => startsWith || str.startsWith(prefix), false);
}
var isGitFileHeader = (line) => line.startsWith("diff --git") || line.startsWith("diff --combined") || line.startsWith("diff --cc");
var formatPatchEnvelope = /^From (?:[0-9a-f]{40}|[0-9a-f]{64}) Mon Sep 17 00:00:00 2001$/;
var carriageReturn = 13;
function splitDiffLines(diffInput) {
  var _a;
  const firstLineBreak = (_a = /\r\n|\r|\n/.exec(diffInput)) === null || _a === void 0 ? void 0 : _a[0];
  if (firstLineBreak === "\r") {
    const lines = diffInput.split(/\r\n?|\n/);
    return { rawLines: lines, diffLines: lines };
  }
  const pieces = diffInput.split("\n");
  if (!diffInput.includes("\r"))
    return { rawLines: pieces, diffLines: pieces };
  const droppedCarriageReturns = firstLineBreak === "\r\n" ? 1 : 0;
  const lastPiece = pieces.length - 1;
  const contentEnds = pieces.map((piece, index) => index < lastPiece ? contentEnd(piece) : piece.length);
  const rawEnd = (piece, index) => Math.max(contentEnds[index], piece.length - droppedCarriageReturns);
  if (pieces.some((piece, index) => endsLineAtCarriageReturn(piece, contentEnds[index]))) {
    const lines = { rawLines: [], diffLines: [] };
    pieces.forEach((piece, index) => splitAtCarriageReturns(piece, contentEnds[index], rawEnd(piece, index), lines));
    return lines;
  }
  const diffLines2 = pieces.map((piece, index) => sliceUpTo(piece, contentEnds[index]));
  const rawLines = pieces.map((piece, index) => {
    const end = rawEnd(piece, index);
    return end === contentEnds[index] ? diffLines2[index] : sliceUpTo(piece, end);
  });
  return { rawLines, diffLines: diffLines2 };
}
function contentEnd(piece) {
  let end = piece.length;
  while (end > 0 && piece.charCodeAt(end - 1) === carriageReturn)
    end--;
  return end;
}
function endsLineAtCarriageReturn(piece, contentEnd2) {
  const at = piece.indexOf("\r");
  return at !== -1 && at < contentEnd2;
}
function sliceUpTo(piece, end) {
  return end === piece.length ? piece : piece.slice(0, end);
}
function splitAtCarriageReturns(piece, contentEnd2, rawEnd, lines) {
  let lineStart = 0;
  for (let at = piece.indexOf("\r"); at !== -1 && at < contentEnd2; at = piece.indexOf("\r", at + 1)) {
    const line = piece.slice(lineStart, at);
    lines.rawLines.push(line);
    lines.diffLines.push(line);
    lineStart = at + 1;
  }
  lines.rawLines.push(piece.slice(lineStart, rawEnd));
  lines.diffLines.push(piece.slice(lineStart, contentEnd2));
}
var gitEscapes = {
  a: "\x07",
  b: "\b",
  t: "	",
  n: "\n",
  v: "\v",
  f: "\f",
  r: "\r",
  '"': '"',
  "\\": "\\"
};
function isQuotedFilename(filename) {
  return filename.length >= 2 && filename.startsWith('"') && filename.endsWith('"');
}
function unquoteFilename(filename) {
  if (!isQuotedFilename(filename))
    return filename;
  return filename.slice(1, -1).replace(/(?:\\[0-3][0-7]{2})+|\\([abtnvfr"\\])/g, (escaped, char) => {
    if (char !== void 0)
      return gitEscapes[char];
    const utf8 = escaped.replace(/\\([0-3][0-7]{2})/g, (_, octal) => `%${parseInt(octal, 8).toString(16).padStart(2, "0")}`);
    try {
      return decodeURIComponent(utf8);
    } catch (_a) {
      return escaped;
    }
  });
}
var baseDiffFilenamePrefixes = ["a/", "b/", "i/", "w/", "c/", "o/"];
function getFilename(path, extraPrefix) {
  const prefixes = extraPrefix !== void 0 ? [...baseDiffFilenamePrefixes, extraPrefix] : baseDiffFilenamePrefixes;
  const filename = unquoteFilename(path);
  const matchingPrefix = prefixes.find((p) => filename.startsWith(p));
  return matchingPrefix ? filename.slice(matchingPrefix.length) : filename;
}
function getHeaderFilename(line, isGitDiff, extraPrefix) {
  let path = line.slice(4);
  if (path.endsWith("	")) {
    path = path.slice(0, -1);
  } else if (!isGitDiff && !isQuotedFilename(path)) {
    const tab = path.indexOf("	");
    if (tab !== -1)
      path = path.slice(0, tab);
    path = stripTimestamp(path);
  }
  return getFilename(path, extraPrefix);
}
function parse3(diffInput, config = {}) {
  const files = [];
  let currentFile = null;
  let currentBlock = null;
  let oldLine = null;
  let oldLine2 = null;
  let newLine = null;
  let oldLinesLeft = null;
  let newLinesLeft = null;
  let possibleOldName = null;
  let possibleNewName = null;
  const oldFileNameHeader = "--- ";
  const newFileNameHeader = "+++ ";
  const hunkHeaderPrefix = "@@";
  const oldMode = /^old mode (\d{6})/;
  const newMode = /^new mode (\d{6})/;
  const deletedFileMode = /^deleted file mode (\d{6})/;
  const newFileMode = /^new file mode (\d{6})/;
  const copyFrom = /^copy from (.+)/;
  const copyTo = /^copy to (.+)/;
  const renameFrom = /^rename from (.+)/;
  const renameTo = /^rename to (.+)/;
  const similarityIndex = /^similarity index (\d+)%/;
  const dissimilarityIndex = /^dissimilarity index (\d+)%/;
  const index = /^index ([\da-z]+)\.\.([\da-z]+)\s*(\d{6})?/;
  const binaryDiff = /^GIT binary patch/;
  const combinedDiffStart = /^diff --(?:cc|combined) (.+)/;
  const combinedIndex = /^index ([\da-z]+),([\da-z]+)\.\.([\da-z]+)/;
  const combinedMode = /^mode (\d{6}),(\d{6})\.\.(\d{6})/;
  const combinedNewFile = /^new file mode (\d{6})/;
  const combinedDeletedFile = /^deleted file mode (\d{6}),(\d{6})/;
  const { rawLines, diffLines: diffLines2 } = splitDiffLines(diffInput);
  const isFormatPatch = formatPatchEnvelope.test(diffLines2[0]);
  let inPatchSignature = false;
  function saveBlock() {
    if (currentBlock !== null && currentFile !== null) {
      currentFile.blocks.push(currentBlock);
      currentBlock = null;
    }
  }
  function saveFile() {
    if (currentFile !== null) {
      if (!currentFile.oldName && possibleOldName !== null) {
        currentFile.oldName = possibleOldName;
      }
      if (!currentFile.newName && possibleNewName !== null) {
        currentFile.newName = possibleNewName;
      }
      if (currentFile.newName) {
        files.push(currentFile);
        currentFile = null;
      }
    }
    possibleOldName = null;
    possibleNewName = null;
  }
  function startFile() {
    saveBlock();
    saveFile();
    currentFile = {
      blocks: [],
      deletedLines: 0,
      addedLines: 0
    };
  }
  function startBlock(line) {
    saveBlock();
    let values;
    if (currentFile !== null) {
      oldLinesLeft = null;
      newLinesLeft = null;
      if (values = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@.*/.exec(line)) {
        currentFile.isCombined = false;
        oldLine = parseInt(values[1], 10);
        newLine = parseInt(values[3], 10);
        if (isFormatPatch) {
          oldLinesLeft = values[2] === void 0 ? 1 : parseInt(values[2], 10);
          newLinesLeft = values[4] === void 0 ? 1 : parseInt(values[4], 10);
        }
      } else if (values = /^@@@ -(\d+)(?:,\d+)? -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@@.*/.exec(line)) {
        currentFile.isCombined = true;
        oldLine = parseInt(values[1], 10);
        oldLine2 = parseInt(values[2], 10);
        newLine = parseInt(values[3], 10);
      } else {
        if (line.startsWith(hunkHeaderPrefix)) {
          console.error("Failed to parse lines, starting in 0!");
        }
        oldLine = 0;
        newLine = 0;
        currentFile.isCombined = false;
      }
    }
    currentBlock = {
      lines: [],
      oldStartLine: oldLine,
      oldStartLine2: oldLine2,
      newStartLine: newLine,
      header: line
    };
  }
  function createLine(line) {
    if (currentFile === null || currentBlock === null || oldLine === null || newLine === null)
      return;
    const currentLine = {
      content: line
    };
    const addedPrefixes = currentFile.isCombined ? ["+ ", " +", "++"] : ["+"];
    const deletedPrefixes = currentFile.isCombined ? ["- ", " -", "--"] : ["-"];
    const isAdded = startsWithAny(line, addedPrefixes);
    const isDeleted = !isAdded && startsWithAny(line, deletedPrefixes);
    if (oldLinesLeft !== null && newLinesLeft !== null) {
      if (!isAdded)
        oldLinesLeft--;
      if (!isDeleted)
        newLinesLeft--;
    }
    if (isAdded) {
      currentFile.addedLines++;
      currentLine.type = LineType.INSERT;
      currentLine.oldNumber = void 0;
      currentLine.newNumber = newLine++;
    } else if (isDeleted) {
      currentFile.deletedLines++;
      currentLine.type = LineType.DELETE;
      currentLine.oldNumber = oldLine++;
      currentLine.newNumber = void 0;
    } else {
      currentLine.type = LineType.CONTEXT;
      currentLine.oldNumber = oldLine++;
      currentLine.newNumber = newLine++;
    }
    currentBlock.lines.push(currentLine);
  }
  let hunkHeaderScan = { from: -1, until: -1, found: false };
  function existHunkHeader(lineIdx) {
    if (lineIdx >= hunkHeaderScan.from && lineIdx < hunkHeaderScan.until)
      return hunkHeaderScan.found;
    let idx = lineIdx + 1;
    let found = false;
    while (idx < diffLines2.length - 3) {
      if (isGitFileHeader(diffLines2[idx])) {
        break;
      }
      if (diffLines2[idx].startsWith(oldFileNameHeader) && diffLines2[idx + 1].startsWith(newFileNameHeader) && diffLines2[idx + 2].startsWith(hunkHeaderPrefix)) {
        found = true;
        break;
      }
      idx++;
    }
    hunkHeaderScan = { from: lineIdx, until: idx, found };
    return found;
  }
  diffLines2.forEach((line, lineIndex) => {
    if (isFormatPatch && formatPatchEnvelope.test(line)) {
      saveBlock();
      saveFile();
      inPatchSignature = false;
      return;
    }
    if (inPatchSignature)
      return;
    if (isFormatPatch && line === "-- " && (currentFile === null || currentFile === void 0 ? void 0 : currentFile.isGitDiff) && (!currentBlock || oldLinesLeft === 0 && newLinesLeft === 0)) {
      inPatchSignature = true;
      return;
    }
    if (line.startsWith("\\ ")) {
      const lines = currentBlock === null || currentBlock === void 0 ? void 0 : currentBlock.lines;
      const previous = lines === null || lines === void 0 ? void 0 : lines[lines.length - 1];
      if (previous && previous.content === rawLines[lineIndex - 1])
        previous.noNewline = line;
      return;
    }
    if (!line || line.startsWith("*")) {
      return;
    }
    let values;
    const prevLine = diffLines2[lineIndex - 1];
    const nxtLine = diffLines2[lineIndex + 1];
    const afterNxtLine = diffLines2[lineIndex + 2];
    if (isGitFileHeader(line)) {
      startFile();
      if (values = splitGitDiffStart(line)) {
        possibleOldName = getFilename(values[0], config.srcPrefix);
        possibleNewName = getFilename(values[1], config.dstPrefix);
      } else if (values = combinedDiffStart.exec(line)) {
        possibleOldName = possibleNewName = unquoteFilename(values[1]);
      }
      if (currentFile === null) {
        throw new Error("Where is my file !!!");
      }
      currentFile.isGitDiff = true;
      return;
    }
    if (line.startsWith("Binary files") && !(currentFile === null || currentFile === void 0 ? void 0 : currentFile.isGitDiff)) {
      startFile();
      if (values = splitBinaryFiles(line, true)) {
        possibleOldName = getFilename(values[0], config.srcPrefix);
        possibleNewName = getFilename(values[1], config.dstPrefix);
      } else if (values = splitUnixBinaryFilenames(line)) {
        possibleOldName = getFilename(values[0], config.srcPrefix);
        possibleNewName = getFilename(values[1], config.dstPrefix);
      }
      if (currentFile === null) {
        throw new Error("Where is my file !!!");
      }
      currentFile.isBinary = true;
      startBlock("Binary file");
      return;
    }
    if (!currentFile || !currentFile.isGitDiff && currentFile && line.startsWith(oldFileNameHeader) && nxtLine.startsWith(newFileNameHeader) && afterNxtLine.startsWith(hunkHeaderPrefix)) {
      startFile();
    }
    if (currentFile === null || currentFile === void 0 ? void 0 : currentFile.isTooBig) {
      return;
    }
    if (currentFile && (typeof config.diffMaxChanges === "number" && currentFile.addedLines + currentFile.deletedLines > config.diffMaxChanges || typeof config.diffMaxLineLength === "number" && line.length > config.diffMaxLineLength)) {
      currentFile.isTooBig = true;
      currentFile.addedLines = 0;
      currentFile.deletedLines = 0;
      currentFile.blocks = [];
      currentBlock = null;
      const message = typeof config.diffTooBigMessage === "function" ? config.diffTooBigMessage(files.length, currentFile) : "Diff too big to be displayed";
      startBlock(message);
      return;
    }
    if (line.startsWith(oldFileNameHeader) && nxtLine.startsWith(newFileNameHeader) || line.startsWith(newFileNameHeader) && prevLine.startsWith(oldFileNameHeader)) {
      if (currentFile && !currentFile.oldName && line.startsWith("--- ") && (values = getHeaderFilename(line, currentFile.isGitDiff, config.srcPrefix))) {
        currentFile.oldName = values;
        currentFile.language = getExtension(currentFile.oldName, currentFile.language);
        return;
      }
      if (currentFile && !currentFile.newName && line.startsWith("+++ ") && (values = getHeaderFilename(line, currentFile.isGitDiff, config.dstPrefix))) {
        currentFile.newName = values;
        currentFile.language = getExtension(currentFile.newName, currentFile.language);
        return;
      }
    }
    if (currentFile && (line.startsWith(hunkHeaderPrefix) || currentFile.isGitDiff && currentFile.oldName && currentFile.newName && !currentBlock && !currentFile.isRename && !currentFile.isCopy)) {
      startBlock(line);
      return;
    }
    if (currentBlock && (line.startsWith("+") || line.startsWith("-") || line.startsWith(" "))) {
      createLine(rawLines[lineIndex]);
      return;
    }
    if (currentFile === null) {
      throw new Error("Where is my file !!!");
    }
    if (values = oldMode.exec(line)) {
      currentFile.oldMode = values[1];
    } else if (values = newMode.exec(line)) {
      currentFile.newMode = values[1];
    } else if (values = deletedFileMode.exec(line)) {
      currentFile.deletedFileMode = values[1];
      currentFile.isDeleted = true;
    } else if (values = newFileMode.exec(line)) {
      currentFile.newFileMode = values[1];
      currentFile.isNew = true;
    } else if (values = copyFrom.exec(line)) {
      if (!existHunkHeader(lineIndex)) {
        currentFile.oldName = unquoteFilename(values[1]);
      }
      currentFile.isCopy = true;
    } else if (values = copyTo.exec(line)) {
      if (!existHunkHeader(lineIndex)) {
        currentFile.newName = unquoteFilename(values[1]);
      }
      currentFile.isCopy = true;
    } else if (values = renameFrom.exec(line)) {
      if (!existHunkHeader(lineIndex)) {
        currentFile.oldName = unquoteFilename(values[1]);
      }
      currentFile.isRename = true;
    } else if (values = renameTo.exec(line)) {
      if (!existHunkHeader(lineIndex)) {
        currentFile.newName = unquoteFilename(values[1]);
      }
      currentFile.isRename = true;
    } else if (values = splitGitBinaryFiles(line, config)) {
      currentFile.isBinary = true;
      if (!((currentFile.isRename || currentFile.isCopy) && currentFile.oldName && currentFile.newName)) {
        currentFile.oldName = getFilename(values[0], config.srcPrefix);
        currentFile.newName = getFilename(values[1], config.dstPrefix);
      }
      startBlock("Binary file");
    } else if (line === "Binary files differ") {
      currentFile.isBinary = true;
      startBlock("Binary file");
    } else if (binaryDiff.test(line)) {
      currentFile.isBinary = true;
      startBlock(line);
    } else if (values = similarityIndex.exec(line)) {
      currentFile.unchangedPercentage = parseInt(values[1], 10);
    } else if (values = dissimilarityIndex.exec(line)) {
      currentFile.changedPercentage = parseInt(values[1], 10);
    } else if (values = index.exec(line)) {
      currentFile.checksumBefore = values[1];
      currentFile.checksumAfter = values[2];
      if (values[3])
        currentFile.mode = values[3];
    } else if (values = combinedIndex.exec(line)) {
      currentFile.checksumBefore = [values[1], values[2]];
      currentFile.checksumAfter = values[3];
    } else if (values = combinedMode.exec(line)) {
      currentFile.oldMode = [values[1], values[2]];
      currentFile.newMode = values[3];
    } else if (values = combinedNewFile.exec(line)) {
      currentFile.newFileMode = values[1];
      currentFile.isNew = true;
    } else if (values = combinedDeletedFile.exec(line)) {
      currentFile.deletedFileMode = values[1];
      currentFile.isDeleted = true;
    }
  });
  saveBlock();
  saveFile();
  return files;
}

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/utils.js
var specials = [
  "-",
  "[",
  "]",
  "/",
  "{",
  "}",
  "(",
  ")",
  "*",
  "+",
  "?",
  ".",
  "\\",
  "^",
  "$",
  "|"
];
var regex = RegExp("[" + specials.join("\\") + "]", "g");
function unifyPath(path) {
  return path ? path.replace(/\\/g, "/") : path;
}
function hashCode(text2) {
  let i, chr, len;
  let hash = 0;
  for (i = 0, len = text2.length; i < len; i++) {
    chr = text2.charCodeAt(i);
    hash = (hash << 5) - hash + chr;
    hash |= 0;
  }
  return hash;
}
function max(arr) {
  const length = arr.length;
  let max2 = -Infinity;
  for (let i = 0; i < length; i++) {
    max2 = Math.max(max2, arr[i]);
  }
  return max2;
}

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/rematch.js
function levenshtein(a, b) {
  if (a.length === 0) {
    return b.length;
  }
  if (b.length === 0) {
    return a.length;
  }
  const matrix = [];
  let i;
  for (i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  let j;
  for (j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  for (i = 1; i <= b.length; i++) {
    for (j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1));
      }
    }
  }
  return matrix[b.length][a.length];
}
function newDistanceFn(str) {
  return (x, y) => {
    const xValue = str(x).trim();
    const yValue = str(y).trim();
    const lev = levenshtein(xValue, yValue);
    return lev / (xValue.length + yValue.length);
  };
}
function newMatcherFn(distance2) {
  function findBestMatch(a, b, cache = /* @__PURE__ */ new Map()) {
    let bestMatchDist = Infinity;
    let bestMatch;
    for (let i = 0; i < a.length; ++i) {
      for (let j = 0; j < b.length; ++j) {
        const cacheKey = JSON.stringify([a[i], b[j]]);
        let md;
        if (!(cache.has(cacheKey) && (md = cache.get(cacheKey)))) {
          md = distance2(a[i], b[j]);
          cache.set(cacheKey, md);
        }
        if (md < bestMatchDist) {
          bestMatchDist = md;
          bestMatch = { indexA: i, indexB: j, score: bestMatchDist };
        }
      }
    }
    return bestMatch;
  }
  function group(a, b, level = 0, cache = /* @__PURE__ */ new Map()) {
    const bm = findBestMatch(a, b, cache);
    if (!bm || a.length + b.length < 3) {
      return [[a, b]];
    }
    const a1 = a.slice(0, bm.indexA);
    const b1 = b.slice(0, bm.indexB);
    const aMatch = [a[bm.indexA]];
    const bMatch = [b[bm.indexB]];
    const tailA = bm.indexA + 1;
    const tailB = bm.indexB + 1;
    const a2 = a.slice(tailA);
    const b2 = b.slice(tailB);
    const group1 = group(a1, b1, level + 1, cache);
    const groupMatch = group(aMatch, bMatch, level + 1, cache);
    const group2 = group(a2, b2, level + 1, cache);
    let result = groupMatch;
    if (bm.indexA > 0 || bm.indexB > 0) {
      result = group1.concat(result);
    }
    if (a.length > tailA || b.length > tailB) {
      result = result.concat(group2);
    }
    return result;
  }
  return group;
}

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/render-utils.js
var CSSLineClass = {
  INSERTS: "d2h-ins",
  DELETES: "d2h-del",
  CONTEXT: "d2h-cntx",
  INFO: "d2h-info",
  INSERT_CHANGES: "d2h-ins d2h-change",
  DELETE_CHANGES: "d2h-del d2h-change"
};
var defaultRenderConfig = {
  matching: LineMatchingType.NONE,
  matchWordsThreshold: 0.25,
  maxLineLengthHighlight: 1e4,
  maxEditLengthHighlight: 1e3,
  highlightBudget: void 0,
  diffStyle: DiffStyleType.WORD,
  colorScheme: ColorSchemeType.LIGHT,
  wrapLines: false,
  showInvisibles: false
};
var separator = "/";
var distance = newDistanceFn((change) => change.value);
var matcher = newMatcherFn(distance);
function isDevNullName(name) {
  return name === "/dev/null" || name === "dev/null";
}
function removeInsElements(line) {
  return line.replace(/(<ins[^>]*>([\s\S]*?)<\/ins>)/g, "");
}
function removeDelElements(line) {
  return line.replace(/(<del[^>]*>([\s\S]*?)<\/del>)/g, "");
}
function toCSSClass(lineType) {
  switch (lineType) {
    case LineType.CONTEXT:
      return CSSLineClass.CONTEXT;
    case LineType.INSERT:
      return CSSLineClass.INSERTS;
    case LineType.DELETE:
      return CSSLineClass.DELETES;
  }
}
function colorSchemeToCss(colorScheme) {
  switch (colorScheme) {
    case ColorSchemeType.DARK:
      return "d2h-dark-color-scheme";
    case ColorSchemeType.AUTO:
      return "d2h-auto-color-scheme";
    case ColorSchemeType.LIGHT:
    default:
      return "d2h-light-color-scheme";
  }
}
function prefixLength(isCombined) {
  return isCombined ? 2 : 1;
}
var htmlEntities = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#x27;",
  "/": "&#x2F;"
};
var htmlSpecialCharacter = /[&<>"'/]/;
var htmlSpecialCharacters = /[&<>"'/]/g;
function escapeForHtml(str) {
  return htmlSpecialCharacter.test(str) ? str.replace(htmlSpecialCharacters, (character) => htmlEntities[character]) : str;
}
var invisibleCharacters = /[\u0000-\u0008\u000a-\u001f\u007f]/g;
var controlPicturesStart = 9216;
var deletePicture = "␡";
function markInvisibles(content) {
  return content.replace(invisibleCharacters, (character) => {
    const code = character.charCodeAt(0);
    const picture = code === 127 ? deletePicture : String.fromCharCode(controlPicturesStart + code);
    return `<span class="d2h-invisible">${picture}</span>`;
  });
}
function renderLineContent(content, showInvisibles) {
  if (showInvisibles)
    return markInvisibles(content);
  if (!content.includes("\r"))
    return content;
  return content.replace(/\r/g, "").replace(/<(ins|del)[^>]*><\/\1>/g, "");
}
function prepareNoNewlineMarker(marker) {
  return Object.assign(Object.assign({}, deconstructLine(marker, false)), { type: CSSLineClass.CONTEXT });
}
function deconstructLine(line, isCombined, escape2 = true) {
  const indexToSplit = prefixLength(isCombined);
  return {
    prefix: line.substring(0, indexToSplit),
    content: escape2 ? escapeForHtml(line.substring(indexToSplit)) : line.substring(indexToSplit)
  };
}
function filenameDiff(file) {
  const oldFilename = unifyPath(file.oldName);
  const newFilename = unifyPath(file.newName);
  if (oldFilename !== newFilename && !isDevNullName(oldFilename) && !isDevNullName(newFilename)) {
    const prefixPaths = [];
    const suffixPaths = [];
    const oldFilenameParts = oldFilename.split(separator);
    const newFilenameParts = newFilename.split(separator);
    const oldFilenamePartsSize = oldFilenameParts.length;
    const newFilenamePartsSize = newFilenameParts.length;
    let i = 0;
    let j = oldFilenamePartsSize - 1;
    let k = newFilenamePartsSize - 1;
    while (i < j && i < k) {
      if (oldFilenameParts[i] === newFilenameParts[i]) {
        prefixPaths.push(newFilenameParts[i]);
        i += 1;
      } else {
        break;
      }
    }
    while (j > i && k > i) {
      if (oldFilenameParts[j] === newFilenameParts[k]) {
        suffixPaths.unshift(newFilenameParts[k]);
        j -= 1;
        k -= 1;
      } else {
        break;
      }
    }
    const finalPrefix = prefixPaths.join(separator);
    const finalSuffix = suffixPaths.join(separator);
    const oldRemainingPath = oldFilenameParts.slice(i, j + 1).join(separator);
    const newRemainingPath = newFilenameParts.slice(i, k + 1).join(separator);
    if (finalPrefix.length && finalSuffix.length) {
      return finalPrefix + separator + "{" + oldRemainingPath + " → " + newRemainingPath + "}" + separator + finalSuffix;
    } else if (finalPrefix.length) {
      return finalPrefix + separator + "{" + oldRemainingPath + " → " + newRemainingPath + "}";
    } else if (finalSuffix.length) {
      return "{" + oldRemainingPath + " → " + newRemainingPath + "}" + separator + finalSuffix;
    }
    return oldFilename + " → " + newFilename;
  } else if (!isDevNullName(newFilename)) {
    return newFilename;
  } else {
    return oldFilename;
  }
}
function getHtmlId(file) {
  return `d2h-${hashCode(filenameDiff(file)).toString().slice(-6)}`;
}
function getFileIcon(file) {
  let templateName = "file-changed";
  if (file.isRename) {
    templateName = "file-renamed";
  } else if (file.isCopy) {
    templateName = "file-renamed";
  } else if (file.isNew) {
    templateName = "file-added";
  } else if (file.isDeleted) {
    templateName = "file-deleted";
  } else if (file.newName !== file.oldName) {
    templateName = "file-renamed";
  }
  return templateName;
}
var minimumHighlightBudget = 1e7;
var highlightBudgetPerCharacter = 100;
function newHighlightBudget(diffFiles, config = {}) {
  if (config.highlightBudget !== void 0)
    return { remaining: config.highlightBudget };
  let characters = 0;
  diffFiles.forEach((file) => file.blocks.forEach((block) => block.lines.forEach((line) => characters += line.content.length + 1)));
  return { remaining: Math.max(minimumHighlightBudget, highlightBudgetPerCharacter * characters) };
}
function unhighlightedLines(line1, line2) {
  return {
    oldLine: {
      prefix: line1.prefix,
      content: escapeForHtml(line1.content)
    },
    newLine: {
      prefix: line2.prefix,
      content: escapeForHtml(line2.content)
    }
  };
}
function changesWithin(content1, content2, diffStyle, maxEditLength, budget) {
  const options = { maxEditLength };
  const diff = diffStyle === "char" ? diffChars(content1, content2, options) : diffWordsWithSpace(content1, content2, options);
  if (diff === void 0) {
    budget.remaining -= (content1.length + content2.length) * maxEditLength;
    return void 0;
  }
  let tokens = 0;
  let changedTokens = 0;
  diff.forEach((part) => {
    var _a;
    const count = (_a = part.count) !== null && _a !== void 0 ? _a : 0;
    tokens += part.added || part.removed ? count : 2 * count;
    if (part.added || part.removed)
      changedTokens += count;
  });
  budget.remaining -= tokens * changedTokens;
  return diff;
}
var maxWordMatchComparisons = 2500;
var totalLength = (parts) => parts.reduce((length, part) => length + part.value.length, 0);
function matchChangedWords(diff, matchWordsThreshold, budget) {
  const removed = diff.filter((element) => element.removed);
  const added = diff.filter((element) => element.added);
  const cost = 2 * totalLength(added) * totalLength(removed);
  const tooManyWords = Number.isFinite(budget.remaining) && added.length * removed.length > maxWordMatchComparisons;
  if (tooManyWords || cost > budget.remaining)
    return [];
  budget.remaining -= cost;
  const changedWords = [];
  matcher(added, removed).forEach((chunk) => {
    if (chunk[0].length === 1 && chunk[1].length === 1) {
      const dist = distance(chunk[0][0], chunk[1][0]);
      if (dist < matchWordsThreshold) {
        changedWords.push(chunk[0][0]);
        changedWords.push(chunk[1][0]);
      }
    }
  });
  return changedWords;
}
function blockHeaderHtml(header, config, file, fileIndex = 0) {
  if ((file === null || file === void 0 ? void 0 : file.isTooBig) && typeof config.diffTooBigMessage === "function")
    return config.diffTooBigMessage(fileIndex, file);
  return escapeForHtml(header);
}
function diffHighlight(diffLine1, diffLine2, isCombined, config = {}, budget = { remaining: Infinity }) {
  const { matching, maxLineLengthHighlight, maxEditLengthHighlight, matchWordsThreshold, diffStyle } = Object.assign(Object.assign({}, defaultRenderConfig), config);
  const line1 = deconstructLine(diffLine1, isCombined, false);
  const line2 = deconstructLine(diffLine2, isCombined, false);
  if (line1.content.length > maxLineLengthHighlight || line2.content.length > maxLineLengthHighlight || budget.remaining <= 0) {
    return unhighlightedLines(line1, line2);
  }
  const diff = changesWithin(line1.content, line2.content, diffStyle, maxEditLengthHighlight, budget);
  if (diff === void 0)
    return unhighlightedLines(line1, line2);
  const changedWords = [];
  if (diffStyle === "word" && matching === "words") {
    changedWords.push(...matchChangedWords(diff, matchWordsThreshold, budget));
  }
  const highlightedLine = diff.reduce((highlightedLine2, part) => {
    const elemType = part.added ? "ins" : part.removed ? "del" : null;
    const addClass = changedWords.indexOf(part) > -1 ? ' class="d2h-change"' : "";
    const escapedValue = escapeForHtml(part.value);
    return elemType !== null ? `${highlightedLine2}<${elemType}${addClass}>${escapedValue}</${elemType}>` : `${highlightedLine2}${escapedValue}`;
  }, "");
  return {
    oldLine: {
      prefix: line1.prefix,
      content: removeInsElements(highlightedLine)
    },
    newLine: {
      prefix: line2.prefix,
      content: removeDelElements(highlightedLine)
    }
  };
}

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/file-list-renderer.js
var baseTemplatesPath = "file-summary";
var iconsBaseTemplatesPath = "icon";
var defaultFileListRendererConfig = {
  colorScheme: defaultRenderConfig.colorScheme
};
var FileListRenderer = class {
  constructor(hoganUtils, config = {}) {
    this.hoganUtils = hoganUtils;
    this.config = Object.assign(Object.assign({}, defaultFileListRendererConfig), config);
  }
  render(diffFiles) {
    const files = diffFiles.map((file) => this.hoganUtils.render(baseTemplatesPath, "line", {
      fileHtmlId: getHtmlId(file),
      oldName: file.oldName,
      newName: file.newName,
      fileName: filenameDiff(file),
      deletedLines: "-" + file.deletedLines,
      addedLines: "+" + file.addedLines
    }, {
      fileIcon: this.hoganUtils.template(iconsBaseTemplatesPath, getFileIcon(file))
    })).join("\n");
    return this.hoganUtils.render(baseTemplatesPath, "wrapper", {
      colorScheme: colorSchemeToCss(this.config.colorScheme),
      filesNumber: diffFiles.length,
      files
    });
  }
};

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/line-by-line-renderer.js
var defaultLineByLineRendererConfig = Object.assign(Object.assign({}, defaultRenderConfig), { renderNothingWhenEmpty: false, matchingMaxComparisons: 2500, maxLineSizeInBlockForComparison: 200 });
var genericTemplatesPath = "generic";
var baseTemplatesPath2 = "line-by-line";
var iconsBaseTemplatesPath2 = "icon";
var tagsBaseTemplatesPath = "tag";
var LineByLineRenderer = class {
  constructor(hoganUtils, config = {}) {
    this.highlightBudget = { remaining: Infinity };
    this.hoganUtils = hoganUtils;
    this.config = Object.assign(Object.assign({}, defaultLineByLineRendererConfig), config);
  }
  render(diffFiles) {
    this.highlightBudget = newHighlightBudget(diffFiles, this.config);
    const diffsHtml = diffFiles.map((file, fileIndex) => {
      let diffs;
      if (file.blocks.length) {
        diffs = this.generateFileHtml(file, fileIndex);
      } else {
        diffs = this.generateEmptyDiff();
      }
      return this.makeFileDiffHtml(file, diffs);
    }).join("\n");
    this.highlightBudget = { remaining: Infinity };
    return this.hoganUtils.render(genericTemplatesPath, "wrapper", {
      colorScheme: colorSchemeToCss(this.config.colorScheme),
      content: diffsHtml
    });
  }
  makeFileDiffHtml(file, diffs) {
    if (this.config.renderNothingWhenEmpty && Array.isArray(file.blocks) && file.blocks.length === 0)
      return "";
    const fileDiffTemplate = this.hoganUtils.template(baseTemplatesPath2, "file-diff");
    const filePathTemplate = this.hoganUtils.template(genericTemplatesPath, "file-path");
    const fileIconTemplate = this.hoganUtils.template(iconsBaseTemplatesPath2, "file");
    const fileTagTemplate = this.hoganUtils.template(tagsBaseTemplatesPath, getFileIcon(file));
    return fileDiffTemplate.render(Object.assign(Object.assign({ file, fileHtmlId: getHtmlId(file), diffs }, this.config.wrapLines === true ? { wrapLines: true } : {}), { filePath: filePathTemplate.render({
      fileDiffName: filenameDiff(file)
    }, {
      fileIcon: fileIconTemplate,
      fileTag: fileTagTemplate
    }) }));
  }
  generateEmptyDiff() {
    return this.hoganUtils.render(genericTemplatesPath, "empty-diff", {
      contentClass: "d2h-code-line",
      CSSLineClass
    });
  }
  generateFileHtml(file, fileIndex = 0) {
    const matcher2 = newMatcherFn(newDistanceFn((e) => deconstructLine(e.content, file.isCombined).content));
    return file.blocks.map((block) => {
      let lines = this.hoganUtils.render(genericTemplatesPath, "block-header", {
        CSSLineClass,
        blockHeader: blockHeaderHtml(block.header, this.config, file, fileIndex),
        lineClass: "d2h-code-linenumber",
        contentClass: "d2h-code-line"
      });
      this.applyLineGroupping(block).forEach(([contextLines, oldLines, newLines]) => {
        if (oldLines.length && newLines.length && !contextLines.length) {
          this.applyRematchMatching(oldLines, newLines, matcher2).map(([oldLines2, newLines2]) => {
            const { left, right } = this.processChangedLines(file, file.isCombined, oldLines2, newLines2);
            lines += left;
            lines += right;
          });
        } else if (contextLines.length) {
          contextLines.forEach((line) => {
            const { prefix, content } = deconstructLine(line.content, file.isCombined);
            lines += this.generateSingleLineHtml(file, {
              type: CSSLineClass.CONTEXT,
              prefix,
              content,
              oldNumber: line.oldNumber,
              newNumber: line.newNumber
            });
            lines += this.generateNoNewlineHtml(file, line.noNewline);
          });
        } else if (oldLines.length || newLines.length) {
          const { left, right } = this.processChangedLines(file, file.isCombined, oldLines, newLines);
          lines += left;
          lines += right;
        } else {
          console.error("Unknown state reached while processing groups of lines", contextLines, oldLines, newLines);
        }
      });
      return lines;
    }).join("\n");
  }
  applyLineGroupping(block) {
    const blockLinesGroups = [];
    let oldLines = [];
    let newLines = [];
    for (let i = 0; i < block.lines.length; i++) {
      const diffLine = block.lines[i];
      if (diffLine.type !== LineType.INSERT && newLines.length || diffLine.type === LineType.CONTEXT && oldLines.length > 0) {
        blockLinesGroups.push([[], oldLines, newLines]);
        oldLines = [];
        newLines = [];
      }
      if (diffLine.type === LineType.CONTEXT) {
        blockLinesGroups.push([[diffLine], [], []]);
      } else if (diffLine.type === LineType.INSERT && oldLines.length === 0) {
        blockLinesGroups.push([[], [], [diffLine]]);
      } else if (diffLine.type === LineType.INSERT && oldLines.length > 0) {
        newLines.push(diffLine);
      } else if (diffLine.type === LineType.DELETE) {
        oldLines.push(diffLine);
      }
    }
    if (oldLines.length || newLines.length) {
      blockLinesGroups.push([[], oldLines, newLines]);
    }
    return blockLinesGroups;
  }
  applyRematchMatching(oldLines, newLines, matcher2) {
    const comparisons = oldLines.length * newLines.length;
    const maxLineSizeInBlock = max(oldLines.concat(newLines).map((elem) => elem.content.length));
    const doMatching = comparisons < this.config.matchingMaxComparisons && maxLineSizeInBlock < this.config.maxLineSizeInBlockForComparison && (this.config.matching === "lines" || this.config.matching === "words");
    return doMatching ? matcher2(oldLines, newLines) : [[oldLines, newLines]];
  }
  processChangedLines(file, isCombined, oldLines, newLines) {
    const fileHtml = {
      right: "",
      left: ""
    };
    const maxLinesNumber = Math.max(oldLines.length, newLines.length);
    for (let i = 0; i < maxLinesNumber; i++) {
      const oldLine = oldLines[i];
      const newLine = newLines[i];
      const diff = oldLine !== void 0 && newLine !== void 0 ? diffHighlight(oldLine.content, newLine.content, isCombined, this.config, this.highlightBudget) : void 0;
      const preparedOldLine = oldLine !== void 0 && oldLine.oldNumber !== void 0 ? Object.assign(Object.assign({}, diff !== void 0 ? {
        prefix: diff.oldLine.prefix,
        content: diff.oldLine.content,
        type: CSSLineClass.DELETE_CHANGES
      } : Object.assign(Object.assign({}, deconstructLine(oldLine.content, isCombined)), { type: toCSSClass(oldLine.type) })), { oldNumber: oldLine.oldNumber, newNumber: oldLine.newNumber }) : void 0;
      const preparedNewLine = newLine !== void 0 && newLine.newNumber !== void 0 ? Object.assign(Object.assign({}, diff !== void 0 ? {
        prefix: diff.newLine.prefix,
        content: diff.newLine.content,
        type: CSSLineClass.INSERT_CHANGES
      } : Object.assign(Object.assign({}, deconstructLine(newLine.content, isCombined)), { type: toCSSClass(newLine.type) })), { oldNumber: newLine.oldNumber, newNumber: newLine.newNumber }) : void 0;
      const { left, right } = this.generateLineHtml(file, preparedOldLine, preparedNewLine);
      fileHtml.left += left + this.generateNoNewlineHtml(file, oldLine === null || oldLine === void 0 ? void 0 : oldLine.noNewline);
      fileHtml.right += right + this.generateNoNewlineHtml(file, newLine === null || newLine === void 0 ? void 0 : newLine.noNewline);
    }
    return fileHtml;
  }
  generateNoNewlineHtml(file, marker) {
    return marker === void 0 ? "" : this.generateSingleLineHtml(file, prepareNoNewlineMarker(marker));
  }
  generateLineHtml(file, oldLine, newLine) {
    return {
      left: this.generateSingleLineHtml(file, oldLine),
      right: this.generateSingleLineHtml(file, newLine)
    };
  }
  generateSingleLineHtml(file, line) {
    if (line === void 0)
      return "";
    const lineNumberHtml = this.hoganUtils.render(baseTemplatesPath2, "numbers", {
      oldNumber: line.oldNumber || "",
      newNumber: line.newNumber || ""
    });
    return this.hoganUtils.render(genericTemplatesPath, "line", {
      type: line.type,
      lineClass: "d2h-code-linenumber",
      contentClass: "d2h-code-line",
      prefix: line.prefix === " " ? "&nbsp;" : escapeForHtml(line.prefix),
      content: renderLineContent(line.content, this.config.showInvisibles),
      lineNumber: lineNumberHtml,
      line,
      file
    });
  }
};

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/side-by-side-renderer.js
var defaultSideBySideRendererConfig = Object.assign(Object.assign({}, defaultRenderConfig), { renderNothingWhenEmpty: false, matchingMaxComparisons: 2500, maxLineSizeInBlockForComparison: 200 });
var genericTemplatesPath2 = "generic";
var baseTemplatesPath3 = "side-by-side";
var iconsBaseTemplatesPath3 = "icon";
var tagsBaseTemplatesPath2 = "tag";
var SideBySideRenderer = class {
  constructor(hoganUtils, config = {}) {
    this.highlightBudget = { remaining: Infinity };
    this.hoganUtils = hoganUtils;
    this.config = Object.assign(Object.assign({}, defaultSideBySideRendererConfig), config);
  }
  render(diffFiles) {
    this.highlightBudget = newHighlightBudget(diffFiles, this.config);
    const diffsHtml = diffFiles.map((file, fileIndex) => {
      let diffs;
      if (file.blocks.length) {
        diffs = this.generateFileHtml(file, fileIndex);
      } else {
        diffs = this.generateEmptyDiff();
      }
      return this.makeFileDiffHtml(file, diffs);
    }).join("\n");
    this.highlightBudget = { remaining: Infinity };
    return this.hoganUtils.render(genericTemplatesPath2, "wrapper", {
      colorScheme: colorSchemeToCss(this.config.colorScheme),
      content: diffsHtml
    });
  }
  makeFileDiffHtml(file, diffs) {
    if (this.config.renderNothingWhenEmpty && Array.isArray(file.blocks) && file.blocks.length === 0)
      return "";
    const fileDiffTemplate = this.hoganUtils.template(baseTemplatesPath3, this.config.wrapLines === true ? "wrapped-file-diff" : "file-diff");
    const filePathTemplate = this.hoganUtils.template(genericTemplatesPath2, "file-path");
    const fileIconTemplate = this.hoganUtils.template(iconsBaseTemplatesPath3, "file");
    const fileTagTemplate = this.hoganUtils.template(tagsBaseTemplatesPath2, getFileIcon(file));
    return fileDiffTemplate.render({
      file,
      fileHtmlId: getHtmlId(file),
      diffs,
      filePath: filePathTemplate.render({
        fileDiffName: filenameDiff(file)
      }, {
        fileIcon: fileIconTemplate,
        fileTag: fileTagTemplate
      })
    });
  }
  generateEmptyDiff() {
    if (this.config.wrapLines === true) {
      return { left: this.generateWrappedInfoHtml("File without changes"), right: "" };
    }
    return {
      right: "",
      left: this.hoganUtils.render(genericTemplatesPath2, "empty-diff", {
        contentClass: "d2h-code-side-line",
        CSSLineClass
      })
    };
  }
  generateFileHtml(file, fileIndex = 0) {
    const matcher2 = newMatcherFn(newDistanceFn((e) => deconstructLine(e.content, file.isCombined).content));
    return file.blocks.map((block) => {
      const fileHtml = {
        left: this.makeHeaderHtml(block.header, file, fileIndex),
        right: this.config.wrapLines === true ? "" : this.makeHeaderHtml("")
      };
      this.applyLineGroupping(block).forEach(([contextLines, oldLines, newLines]) => {
        if (oldLines.length && newLines.length && !contextLines.length) {
          this.applyRematchMatching(oldLines, newLines, matcher2).map(([oldLines2, newLines2]) => {
            const { left, right } = this.processChangedLines(file.isCombined, oldLines2, newLines2);
            fileHtml.left += left;
            fileHtml.right += right;
          });
        } else if (contextLines.length) {
          contextLines.forEach((line) => {
            const { prefix, content } = deconstructLine(line.content, file.isCombined);
            const { left, right } = this.generateLineHtml({
              type: CSSLineClass.CONTEXT,
              prefix,
              content,
              number: line.oldNumber
            }, {
              type: CSSLineClass.CONTEXT,
              prefix,
              content,
              number: line.newNumber
            });
            fileHtml.left += left;
            fileHtml.right += right;
            this.appendNoNewlineHtml(fileHtml, line.noNewline, line.noNewline);
          });
        } else if (oldLines.length || newLines.length) {
          const { left, right } = this.processChangedLines(file.isCombined, oldLines, newLines);
          fileHtml.left += left;
          fileHtml.right += right;
        } else {
          console.error("Unknown state reached while processing groups of lines", contextLines, oldLines, newLines);
        }
      });
      return fileHtml;
    }).reduce((accomulated, html2) => {
      return { left: accomulated.left + html2.left, right: accomulated.right + html2.right };
    }, { left: "", right: "" });
  }
  applyLineGroupping(block) {
    const blockLinesGroups = [];
    let oldLines = [];
    let newLines = [];
    for (let i = 0; i < block.lines.length; i++) {
      const diffLine = block.lines[i];
      if (diffLine.type !== LineType.INSERT && newLines.length || diffLine.type === LineType.CONTEXT && oldLines.length > 0) {
        blockLinesGroups.push([[], oldLines, newLines]);
        oldLines = [];
        newLines = [];
      }
      if (diffLine.type === LineType.CONTEXT) {
        blockLinesGroups.push([[diffLine], [], []]);
      } else if (diffLine.type === LineType.INSERT && oldLines.length === 0) {
        blockLinesGroups.push([[], [], [diffLine]]);
      } else if (diffLine.type === LineType.INSERT && oldLines.length > 0) {
        newLines.push(diffLine);
      } else if (diffLine.type === LineType.DELETE) {
        oldLines.push(diffLine);
      }
    }
    if (oldLines.length || newLines.length) {
      blockLinesGroups.push([[], oldLines, newLines]);
    }
    return blockLinesGroups;
  }
  applyRematchMatching(oldLines, newLines, matcher2) {
    const comparisons = oldLines.length * newLines.length;
    const maxLineSizeInBlock = max(oldLines.concat(newLines).map((elem) => elem.content.length));
    const doMatching = comparisons < this.config.matchingMaxComparisons && maxLineSizeInBlock < this.config.maxLineSizeInBlockForComparison && (this.config.matching === "lines" || this.config.matching === "words");
    return doMatching ? matcher2(oldLines, newLines) : [[oldLines, newLines]];
  }
  makeHeaderHtml(blockHeader, file, fileIndex = 0) {
    const content = blockHeaderHtml(blockHeader, this.config, file, fileIndex);
    if (this.config.wrapLines === true)
      return this.generateWrappedInfoHtml(content);
    return this.hoganUtils.render(genericTemplatesPath2, "block-header", {
      CSSLineClass,
      blockHeader: content,
      lineClass: "d2h-code-side-linenumber",
      contentClass: "d2h-code-side-line"
    });
  }
  processChangedLines(isCombined, oldLines, newLines) {
    const fileHtml = {
      right: "",
      left: ""
    };
    const maxLinesNumber = Math.max(oldLines.length, newLines.length);
    for (let i = 0; i < maxLinesNumber; i++) {
      const oldLine = oldLines[i];
      const newLine = newLines[i];
      const diff = oldLine !== void 0 && newLine !== void 0 ? diffHighlight(oldLine.content, newLine.content, isCombined, this.config, this.highlightBudget) : void 0;
      const preparedOldLine = oldLine !== void 0 && oldLine.oldNumber !== void 0 ? Object.assign(Object.assign({}, diff !== void 0 ? {
        prefix: diff.oldLine.prefix,
        content: diff.oldLine.content,
        type: CSSLineClass.DELETE_CHANGES
      } : Object.assign(Object.assign({}, deconstructLine(oldLine.content, isCombined)), { type: toCSSClass(oldLine.type) })), { number: oldLine.oldNumber }) : void 0;
      const preparedNewLine = newLine !== void 0 && newLine.newNumber !== void 0 ? Object.assign(Object.assign({}, diff !== void 0 ? {
        prefix: diff.newLine.prefix,
        content: diff.newLine.content,
        type: CSSLineClass.INSERT_CHANGES
      } : Object.assign(Object.assign({}, deconstructLine(newLine.content, isCombined)), { type: toCSSClass(newLine.type) })), { number: newLine.newNumber }) : void 0;
      const { left, right } = this.generateLineHtml(preparedOldLine, preparedNewLine);
      fileHtml.left += left;
      fileHtml.right += right;
      this.appendNoNewlineHtml(fileHtml, oldLine === null || oldLine === void 0 ? void 0 : oldLine.noNewline, newLine === null || newLine === void 0 ? void 0 : newLine.noNewline);
    }
    return fileHtml;
  }
  appendNoNewlineHtml(fileHtml, oldMarker, newMarker) {
    if (oldMarker === void 0 && newMarker === void 0)
      return;
    const { left, right } = this.generateLineHtml(oldMarker === void 0 ? void 0 : prepareNoNewlineMarker(oldMarker), newMarker === void 0 ? void 0 : prepareNoNewlineMarker(newMarker));
    fileHtml.left += left;
    fileHtml.right += right;
  }
  generateLineHtml(oldLine, newLine) {
    if (this.config.wrapLines === true)
      return { left: this.generateWrappedLineHtml(oldLine, newLine), right: "" };
    return {
      left: this.generateSingleHtml(oldLine),
      right: this.generateSingleHtml(newLine)
    };
  }
  generateSingleHtml(line) {
    return this.hoganUtils.render(genericTemplatesPath2, "line", this.lineTemplateData(line));
  }
  generateWrappedLineHtml(oldLine, newLine) {
    return this.hoganUtils.render(baseTemplatesPath3, "wrapped-line", {
      sides: [this.lineTemplateData(oldLine), this.lineTemplateData(newLine)]
    });
  }
  generateWrappedInfoHtml(content) {
    return this.hoganUtils.render(baseTemplatesPath3, "wrapped-info", { content });
  }
  lineTemplateData(line) {
    var _a;
    const lineClass = "d2h-code-side-linenumber";
    const contentClass = "d2h-code-side-line";
    const lineNumber = (_a = line === null || line === void 0 ? void 0 : line.number) !== null && _a !== void 0 ? _a : void 0;
    return {
      type: (line === null || line === void 0 ? void 0 : line.type) || `${CSSLineClass.CONTEXT} d2h-emptyplaceholder`,
      lineClass: line !== void 0 ? lineClass : `${lineClass} d2h-code-side-emptyplaceholder`,
      contentClass: line !== void 0 ? contentClass : `${contentClass} d2h-code-side-emptyplaceholder`,
      prefix: (line === null || line === void 0 ? void 0 : line.prefix) === " " ? "&nbsp;" : line && escapeForHtml(line.prefix),
      content: line !== void 0 ? renderLineContent(line.content, this.config.showInvisibles) : void 0,
      lineNumber: lineNumber === void 0 ? void 0 : escapeForHtml(String(lineNumber))
    };
  }
};

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/hoganjs-utils.js
var import_hogan2 = __toESM(require_hogan());

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/diff2html-templates.js
var import_hogan = __toESM(require_hogan());

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/template-functions.js
var lambdaFound = new Error("A template value is a function, which Hogan renders as a lambda");
function notLambda(value) {
  if (typeof value === "function")
    throw lambdaFound;
  return value;
}
function findInScope(key2, scope) {
  return scope !== null && typeof scope === "object" ? scope[key2] : void 0;
}
function find(scopes, key2) {
  for (let i = scopes.length - 1; i >= 0; i--) {
    const value = findInScope(key2, scopes[i]);
    if (value !== void 0)
      return notLambda(value);
  }
  return "";
}
function findDotted(scopes, names) {
  let value = find(scopes, names[0]);
  for (let i = 1; i < names.length; i++) {
    const next = findInScope(names[i], value);
    value = next === void 0 ? "" : notLambda(next);
  }
  return value;
}
function isTruthy(value) {
  return !(Array.isArray(value) && value.length === 0) && !!value;
}
function openSection(value, scopes) {
  if (!isTruthy(value))
    return false;
  scopes.push(typeof value === "object" ? value : scopes[scopes.length - 1]);
  return true;
}
function sectionItems(scopes) {
  const tail = scopes[scopes.length - 1];
  return Array.isArray(tail) ? tail : void 0;
}
function text(value) {
  return String(value === null || value === void 0 ? "" : value);
}
var hoganEntities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" };
var hoganSpecialCharacter = /[&<>"']/;
var hoganSpecialCharacters = /[&<>"']/g;
function escape(value) {
  const str = text(value);
  return hoganSpecialCharacter.test(str) ? str.replace(hoganSpecialCharacters, (char) => hoganEntities[char]) : str;
}
function renderFunction(render) {
  return (params) => {
    try {
      return render([params]);
    } catch (error) {
      if (error === lambdaFound)
        return void 0;
      throw error;
    }
  };
}

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/diff2html-templates.js
var defaultTemplates = {};
var renderFunctions = {};
defaultTemplates["file-summary-line"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<li class="d2h-file-list-line">');
  t.b("\n" + i);
  t.b('    <span class="d2h-file-name-wrapper">');
  t.b("\n" + i);
  t.b(t.rp("<fileIcon0", c, p, "      "));
  t.b('      <a href="#');
  t.b(t.v(t.f("fileHtmlId", c, p, 0)));
  t.b('" class="d2h-file-name">');
  t.b(t.v(t.f("fileName", c, p, 0)));
  t.b("</a>");
  t.b("\n" + i);
  t.b('      <span class="d2h-file-stats">');
  t.b("\n" + i);
  t.b('          <span class="d2h-lines-added">');
  t.b(t.v(t.f("addedLines", c, p, 0)));
  t.b("</span>");
  t.b("\n" + i);
  t.b('          <span class="d2h-lines-deleted">');
  t.b(t.v(t.f("deletedLines", c, p, 0)));
  t.b("</span>");
  t.b("\n" + i);
  t.b("      </span>");
  t.b("\n" + i);
  t.b("    </span>");
  t.b("\n" + i);
  t.b("</li>");
  return t.fl();
}, partials: { "<fileIcon0": { name: "fileIcon", partials: {}, subs: {} } }, subs: {} });
defaultTemplates["file-summary-wrapper"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<div class="d2h-file-list-wrapper ');
  t.b(t.v(t.f("colorScheme", c, p, 0)));
  t.b('">');
  t.b("\n" + i);
  t.b('    <div class="d2h-file-list-header">');
  t.b("\n" + i);
  t.b('        <span class="d2h-file-list-title">Files changed (');
  t.b(t.v(t.f("filesNumber", c, p, 0)));
  t.b(")</span>");
  t.b("\n" + i);
  t.b('        <a class="d2h-file-switch d2h-hide">hide</a>');
  t.b("\n" + i);
  t.b('        <a class="d2h-file-switch d2h-show">show</a>');
  t.b("\n" + i);
  t.b("    </div>");
  t.b("\n" + i);
  t.b('    <ol class="d2h-file-list">');
  t.b("\n" + i);
  t.b("    ");
  t.b(t.t(t.f("files", c, p, 0)));
  t.b("\n" + i);
  t.b("    </ol>");
  t.b("\n" + i);
  t.b("</div>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["file-summary-wrapper"] = renderFunction((c) => {
  let o = "";
  o += '<div class="d2h-file-list-wrapper ';
  o += escape(find(c, "colorScheme"));
  o += '">\n    <div class="d2h-file-list-header">\n        <span class="d2h-file-list-title">Files changed (';
  o += escape(find(c, "filesNumber"));
  o += ')</span>\n        <a class="d2h-file-switch d2h-hide">hide</a>\n        <a class="d2h-file-switch d2h-show">show</a>\n    </div>\n    <ol class="d2h-file-list">\n    ';
  o += text(find(c, "files"));
  o += "\n    </ol>\n</div>";
  return o;
});
defaultTemplates["generic-block-header"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b("<tr>");
  t.b("\n" + i);
  t.b('    <td class="');
  t.b(t.v(t.f("lineClass", c, p, 0)));
  t.b(" ");
  t.b(t.v(t.d("CSSLineClass.INFO", c, p, 0)));
  t.b('"></td>');
  t.b("\n" + i);
  t.b('    <td class="');
  t.b(t.v(t.d("CSSLineClass.INFO", c, p, 0)));
  t.b('">');
  t.b("\n" + i);
  t.b('        <div class="');
  t.b(t.v(t.f("contentClass", c, p, 0)));
  t.b('">');
  if (t.s(t.f("blockHeader", c, p, 1), c, p, 0, 156, 173, "{{ }}")) {
    t.rs(c, p, function(c2, p2, t2) {
      t2.b(t2.t(t2.f("blockHeader", c2, p2, 0)));
    });
    c.pop();
  }
  if (!t.s(t.f("blockHeader", c, p, 1), c, p, 1, 0, 0, "")) {
    t.b("&nbsp;");
  }
  ;
  t.b("</div>");
  t.b("\n" + i);
  t.b("    </td>");
  t.b("\n" + i);
  t.b("</tr>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["generic-block-header"] = renderFunction((c) => {
  let o = "";
  o += '<tr>\n    <td class="';
  o += escape(find(c, "lineClass"));
  o += " ";
  o += escape(findDotted(c, ["CSSLineClass", "INFO"]));
  o += '"></td>\n    <td class="';
  o += escape(findDotted(c, ["CSSLineClass", "INFO"]));
  o += '">\n        <div class="';
  o += escape(find(c, "contentClass"));
  o += '">';
  if (openSection(find(c, "blockHeader"), c)) {
    const items0 = sectionItems(c);
    for (let i0 = 0; i0 < (items0 ? items0.length : 1); i0++) {
      if (items0)
        c.push(items0[i0]);
      o += text(find(c, "blockHeader"));
      if (items0)
        c.pop();
    }
    c.pop();
  }
  if (!isTruthy(find(c, "blockHeader"))) {
    o += "&nbsp;";
  }
  o += "</div>\n    </td>\n</tr>";
  return o;
});
defaultTemplates["generic-empty-diff"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b("<tr>");
  t.b("\n" + i);
  t.b('    <td class="');
  t.b(t.v(t.d("CSSLineClass.INFO", c, p, 0)));
  t.b('">');
  t.b("\n" + i);
  t.b('        <div class="');
  t.b(t.v(t.f("contentClass", c, p, 0)));
  t.b('">');
  t.b("\n" + i);
  t.b("            File without changes");
  t.b("\n" + i);
  t.b("        </div>");
  t.b("\n" + i);
  t.b("    </td>");
  t.b("\n" + i);
  t.b("</tr>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["generic-empty-diff"] = renderFunction((c) => {
  let o = "";
  o += '<tr>\n    <td class="';
  o += escape(findDotted(c, ["CSSLineClass", "INFO"]));
  o += '">\n        <div class="';
  o += escape(find(c, "contentClass"));
  o += '">\n            File without changes\n        </div>\n    </td>\n</tr>';
  return o;
});
defaultTemplates["generic-file-path"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<span class="d2h-file-name-wrapper">');
  t.b("\n" + i);
  t.b(t.rp("<fileIcon0", c, p, "    "));
  t.b('    <span class="d2h-file-name">');
  t.b(t.v(t.f("fileDiffName", c, p, 0)));
  t.b("</span>");
  t.b("\n" + i);
  t.b(t.rp("<fileTag1", c, p, "    "));
  t.b("</span>");
  t.b("\n" + i);
  t.b('<label class="d2h-file-collapse">');
  t.b("\n" + i);
  t.b('    <input class="d2h-file-collapse-input" type="checkbox" name="viewed" value="viewed">');
  t.b("\n" + i);
  t.b("    Viewed");
  t.b("\n" + i);
  t.b("</label>");
  return t.fl();
}, partials: { "<fileIcon0": { name: "fileIcon", partials: {}, subs: {} }, "<fileTag1": { name: "fileTag", partials: {}, subs: {} } }, subs: {} });
defaultTemplates["generic-line"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b("<tr>");
  t.b("\n" + i);
  t.b('    <td class="');
  t.b(t.v(t.f("lineClass", c, p, 0)));
  t.b(" ");
  t.b(t.v(t.f("type", c, p, 0)));
  t.b('">');
  t.b("\n" + i);
  t.b("      ");
  t.b(t.t(t.f("lineNumber", c, p, 0)));
  t.b("\n" + i);
  t.b("    </td>");
  t.b("\n" + i);
  t.b('    <td class="');
  t.b(t.v(t.f("type", c, p, 0)));
  t.b('">');
  t.b("\n" + i);
  t.b('        <div class="');
  t.b(t.v(t.f("contentClass", c, p, 0)));
  t.b('">');
  t.b("\n" + i);
  if (t.s(t.f("prefix", c, p, 1), c, p, 0, 162, 238, "{{ }}")) {
    t.rs(c, p, function(c2, p2, t2) {
      t2.b('            <span class="d2h-code-line-prefix">');
      t2.b(t2.t(t2.f("prefix", c2, p2, 0)));
      t2.b("</span>");
      t2.b("\n" + i);
    });
    c.pop();
  }
  if (!t.s(t.f("prefix", c, p, 1), c, p, 1, 0, 0, "")) {
    t.b('            <span class="d2h-code-line-prefix">&nbsp;</span>');
    t.b("\n" + i);
  }
  ;
  if (t.s(t.f("content", c, p, 1), c, p, 0, 371, 445, "{{ }}")) {
    t.rs(c, p, function(c2, p2, t2) {
      t2.b('            <span class="d2h-code-line-ctn">');
      t2.b(t2.t(t2.f("content", c2, p2, 0)));
      t2.b("</span>");
      t2.b("\n" + i);
    });
    c.pop();
  }
  if (!t.s(t.f("content", c, p, 1), c, p, 1, 0, 0, "")) {
    t.b('            <span class="d2h-code-line-ctn"><br></span>');
    t.b("\n" + i);
  }
  ;
  t.b("        </div>");
  t.b("\n" + i);
  t.b("    </td>");
  t.b("\n" + i);
  t.b("</tr>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["generic-line"] = renderFunction((c) => {
  let o = "";
  o += '<tr>\n    <td class="';
  o += escape(find(c, "lineClass"));
  o += " ";
  o += escape(find(c, "type"));
  o += '">\n      ';
  o += text(find(c, "lineNumber"));
  o += '\n    </td>\n    <td class="';
  o += escape(find(c, "type"));
  o += '">\n        <div class="';
  o += escape(find(c, "contentClass"));
  o += '">\n';
  if (openSection(find(c, "prefix"), c)) {
    const items0 = sectionItems(c);
    for (let i0 = 0; i0 < (items0 ? items0.length : 1); i0++) {
      if (items0)
        c.push(items0[i0]);
      o += '            <span class="d2h-code-line-prefix">';
      o += text(find(c, "prefix"));
      o += "</span>\n";
      if (items0)
        c.pop();
    }
    c.pop();
  }
  if (!isTruthy(find(c, "prefix"))) {
    o += '            <span class="d2h-code-line-prefix">&nbsp;</span>\n';
  }
  if (openSection(find(c, "content"), c)) {
    const items0 = sectionItems(c);
    for (let i0 = 0; i0 < (items0 ? items0.length : 1); i0++) {
      if (items0)
        c.push(items0[i0]);
      o += '            <span class="d2h-code-line-ctn">';
      o += text(find(c, "content"));
      o += "</span>\n";
      if (items0)
        c.pop();
    }
    c.pop();
  }
  if (!isTruthy(find(c, "content"))) {
    o += '            <span class="d2h-code-line-ctn"><br></span>\n';
  }
  o += "        </div>\n    </td>\n</tr>";
  return o;
});
defaultTemplates["generic-wrapper"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<div class="d2h-wrapper ');
  t.b(t.v(t.f("colorScheme", c, p, 0)));
  t.b('">');
  t.b("\n" + i);
  t.b("    ");
  t.b(t.t(t.f("content", c, p, 0)));
  t.b("\n" + i);
  t.b("</div>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["generic-wrapper"] = renderFunction((c) => {
  let o = "";
  o += '<div class="d2h-wrapper ';
  o += escape(find(c, "colorScheme"));
  o += '">\n    ';
  o += text(find(c, "content"));
  o += "\n</div>";
  return o;
});
defaultTemplates["icon-file-added"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<svg aria-hidden="true" class="d2h-icon d2h-added" height="16" title="added" version="1.1" viewBox="0 0 14 16"');
  t.b("\n" + i);
  t.b('     width="14">');
  t.b("\n" + i);
  t.b('    <path d="M13 1H1C0.45 1 0 1.45 0 2v12c0 0.55 0.45 1 1 1h12c0.55 0 1-0.45 1-1V2c0-0.55-0.45-1-1-1z m0 13H1V2h12v12zM6 9H3V7h3V4h2v3h3v2H8v3H6V9z"></path>');
  t.b("\n" + i);
  t.b("</svg>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["icon-file-added"] = renderFunction(() => {
  let o = "";
  o += '<svg aria-hidden="true" class="d2h-icon d2h-added" height="16" title="added" version="1.1" viewBox="0 0 14 16"\n     width="14">\n    <path d="M13 1H1C0.45 1 0 1.45 0 2v12c0 0.55 0.45 1 1 1h12c0.55 0 1-0.45 1-1V2c0-0.55-0.45-1-1-1z m0 13H1V2h12v12zM6 9H3V7h3V4h2v3h3v2H8v3H6V9z"></path>\n</svg>';
  return o;
});
defaultTemplates["icon-file-changed"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<svg aria-hidden="true" class="d2h-icon d2h-changed" height="16" title="modified" version="1.1"');
  t.b("\n" + i);
  t.b('     viewBox="0 0 14 16" width="14">');
  t.b("\n" + i);
  t.b('    <path d="M13 1H1C0.45 1 0 1.45 0 2v12c0 0.55 0.45 1 1 1h12c0.55 0 1-0.45 1-1V2c0-0.55-0.45-1-1-1z m0 13H1V2h12v12zM4 8c0-1.66 1.34-3 3-3s3 1.34 3 3-1.34 3-3 3-3-1.34-3-3z"></path>');
  t.b("\n" + i);
  t.b("</svg>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["icon-file-changed"] = renderFunction(() => {
  let o = "";
  o += '<svg aria-hidden="true" class="d2h-icon d2h-changed" height="16" title="modified" version="1.1"\n     viewBox="0 0 14 16" width="14">\n    <path d="M13 1H1C0.45 1 0 1.45 0 2v12c0 0.55 0.45 1 1 1h12c0.55 0 1-0.45 1-1V2c0-0.55-0.45-1-1-1z m0 13H1V2h12v12zM4 8c0-1.66 1.34-3 3-3s3 1.34 3 3-1.34 3-3 3-3-1.34-3-3z"></path>\n</svg>';
  return o;
});
defaultTemplates["icon-file-deleted"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<svg aria-hidden="true" class="d2h-icon d2h-deleted" height="16" title="removed" version="1.1"');
  t.b("\n" + i);
  t.b('     viewBox="0 0 14 16" width="14">');
  t.b("\n" + i);
  t.b('    <path d="M13 1H1C0.45 1 0 1.45 0 2v12c0 0.55 0.45 1 1 1h12c0.55 0 1-0.45 1-1V2c0-0.55-0.45-1-1-1z m0 13H1V2h12v12zM11 9H3V7h8v2z"></path>');
  t.b("\n" + i);
  t.b("</svg>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["icon-file-deleted"] = renderFunction(() => {
  let o = "";
  o += '<svg aria-hidden="true" class="d2h-icon d2h-deleted" height="16" title="removed" version="1.1"\n     viewBox="0 0 14 16" width="14">\n    <path d="M13 1H1C0.45 1 0 1.45 0 2v12c0 0.55 0.45 1 1 1h12c0.55 0 1-0.45 1-1V2c0-0.55-0.45-1-1-1z m0 13H1V2h12v12zM11 9H3V7h8v2z"></path>\n</svg>';
  return o;
});
defaultTemplates["icon-file-renamed"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<svg aria-hidden="true" class="d2h-icon d2h-moved" height="16" title="renamed" version="1.1"');
  t.b("\n" + i);
  t.b('     viewBox="0 0 14 16" width="14">');
  t.b("\n" + i);
  t.b('    <path d="M6 9H3V7h3V4l5 4-5 4V9z m8-7v12c0 0.55-0.45 1-1 1H1c-0.55 0-1-0.45-1-1V2c0-0.55 0.45-1 1-1h12c0.55 0 1 0.45 1 1z m-1 0H1v12h12V2z"></path>');
  t.b("\n" + i);
  t.b("</svg>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["icon-file-renamed"] = renderFunction(() => {
  let o = "";
  o += '<svg aria-hidden="true" class="d2h-icon d2h-moved" height="16" title="renamed" version="1.1"\n     viewBox="0 0 14 16" width="14">\n    <path d="M6 9H3V7h3V4l5 4-5 4V9z m8-7v12c0 0.55-0.45 1-1 1H1c-0.55 0-1-0.45-1-1V2c0-0.55 0.45-1 1-1h12c0.55 0 1 0.45 1 1z m-1 0H1v12h12V2z"></path>\n</svg>';
  return o;
});
defaultTemplates["icon-file"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<svg aria-hidden="true" class="d2h-icon" height="16" version="1.1" viewBox="0 0 12 16" width="12">');
  t.b("\n" + i);
  t.b('    <path d="M6 5H2v-1h4v1zM2 8h7v-1H2v1z m0 2h7v-1H2v1z m0 2h7v-1H2v1z m10-7.5v9.5c0 0.55-0.45 1-1 1H1c-0.55 0-1-0.45-1-1V2c0-0.55 0.45-1 1-1h7.5l3.5 3.5z m-1 0.5L8 2H1v12h10V5z"></path>');
  t.b("\n" + i);
  t.b("</svg>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["icon-file"] = renderFunction(() => {
  let o = "";
  o += '<svg aria-hidden="true" class="d2h-icon" height="16" version="1.1" viewBox="0 0 12 16" width="12">\n    <path d="M6 5H2v-1h4v1zM2 8h7v-1H2v1z m0 2h7v-1H2v1z m0 2h7v-1H2v1z m10-7.5v9.5c0 0.55-0.45 1-1 1H1c-0.55 0-1-0.45-1-1V2c0-0.55 0.45-1 1-1h7.5l3.5 3.5z m-1 0.5L8 2H1v12h10V5z"></path>\n</svg>';
  return o;
});
defaultTemplates["line-by-line-file-diff"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<div id="');
  t.b(t.v(t.f("fileHtmlId", c, p, 0)));
  t.b('" class="d2h-file-wrapper" data-lang="');
  t.b(t.v(t.d("file.language", c, p, 0)));
  t.b('">');
  t.b("\n" + i);
  t.b('    <div class="d2h-file-header">');
  t.b("\n" + i);
  t.b("    ");
  t.b(t.t(t.f("filePath", c, p, 0)));
  t.b("\n" + i);
  t.b("    </div>");
  t.b("\n" + i);
  t.b('    <div class="d2h-file-diff');
  if (t.s(t.f("wrapLines", c, p, 1), c, p, 0, 188, 203, "{{ }}")) {
    t.rs(c, p, function(c2, p2, t2) {
      t2.b(" d2h-wrap-lines");
    });
    c.pop();
  }
  t.b('">');
  t.b("\n" + i);
  t.b('        <div class="d2h-code-wrapper">');
  t.b("\n" + i);
  t.b('            <table class="d2h-diff-table">');
  t.b("\n" + i);
  t.b('                <tbody class="d2h-diff-tbody">');
  t.b("\n" + i);
  t.b("                ");
  t.b(t.t(t.f("diffs", c, p, 0)));
  t.b("\n" + i);
  t.b("                </tbody>");
  t.b("\n" + i);
  t.b("            </table>");
  t.b("\n" + i);
  t.b("        </div>");
  t.b("\n" + i);
  t.b("    </div>");
  t.b("\n" + i);
  t.b("</div>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["line-by-line-file-diff"] = renderFunction((c) => {
  let o = "";
  o += '<div id="';
  o += escape(find(c, "fileHtmlId"));
  o += '" class="d2h-file-wrapper" data-lang="';
  o += escape(findDotted(c, ["file", "language"]));
  o += '">\n    <div class="d2h-file-header">\n    ';
  o += text(find(c, "filePath"));
  o += '\n    </div>\n    <div class="d2h-file-diff';
  if (openSection(find(c, "wrapLines"), c)) {
    const items0 = sectionItems(c);
    for (let i0 = 0; i0 < (items0 ? items0.length : 1); i0++) {
      if (items0)
        c.push(items0[i0]);
      o += " d2h-wrap-lines";
      if (items0)
        c.pop();
    }
    c.pop();
  }
  o += '">\n        <div class="d2h-code-wrapper">\n            <table class="d2h-diff-table">\n                <tbody class="d2h-diff-tbody">\n                ';
  o += text(find(c, "diffs"));
  o += "\n                </tbody>\n            </table>\n        </div>\n    </div>\n</div>";
  return o;
});
defaultTemplates["line-by-line-numbers"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<div class="line-num1">');
  t.b(t.v(t.f("oldNumber", c, p, 0)));
  t.b("</div>");
  t.b("\n" + i);
  t.b('<div class="line-num2">');
  t.b(t.v(t.f("newNumber", c, p, 0)));
  t.b("</div>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["line-by-line-numbers"] = renderFunction((c) => {
  let o = "";
  o += '<div class="line-num1">';
  o += escape(find(c, "oldNumber"));
  o += '</div>\n<div class="line-num2">';
  o += escape(find(c, "newNumber"));
  o += "</div>";
  return o;
});
defaultTemplates["side-by-side-file-diff"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<div id="');
  t.b(t.v(t.f("fileHtmlId", c, p, 0)));
  t.b('" class="d2h-file-wrapper" data-lang="');
  t.b(t.v(t.d("file.language", c, p, 0)));
  t.b('">');
  t.b("\n" + i);
  t.b('    <div class="d2h-file-header">');
  t.b("\n" + i);
  t.b("      ");
  t.b(t.t(t.f("filePath", c, p, 0)));
  t.b("\n" + i);
  t.b("    </div>");
  t.b("\n" + i);
  t.b('    <div class="d2h-files-diff">');
  t.b("\n" + i);
  t.b('        <div class="d2h-file-side-diff">');
  t.b("\n" + i);
  t.b('            <div class="d2h-code-wrapper">');
  t.b("\n" + i);
  t.b('                <table class="d2h-diff-table">');
  t.b("\n" + i);
  t.b('                    <tbody class="d2h-diff-tbody">');
  t.b("\n" + i);
  t.b("                    ");
  t.b(t.t(t.d("diffs.left", c, p, 0)));
  t.b("\n" + i);
  t.b("                    </tbody>");
  t.b("\n" + i);
  t.b("                </table>");
  t.b("\n" + i);
  t.b("            </div>");
  t.b("\n" + i);
  t.b("        </div>");
  t.b("\n" + i);
  t.b('        <div class="d2h-file-side-diff">');
  t.b("\n" + i);
  t.b('            <div class="d2h-code-wrapper">');
  t.b("\n" + i);
  t.b('                <table class="d2h-diff-table">');
  t.b("\n" + i);
  t.b('                    <tbody class="d2h-diff-tbody">');
  t.b("\n" + i);
  t.b("                    ");
  t.b(t.t(t.d("diffs.right", c, p, 0)));
  t.b("\n" + i);
  t.b("                    </tbody>");
  t.b("\n" + i);
  t.b("                </table>");
  t.b("\n" + i);
  t.b("            </div>");
  t.b("\n" + i);
  t.b("        </div>");
  t.b("\n" + i);
  t.b("    </div>");
  t.b("\n" + i);
  t.b("</div>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["side-by-side-file-diff"] = renderFunction((c) => {
  let o = "";
  o += '<div id="';
  o += escape(find(c, "fileHtmlId"));
  o += '" class="d2h-file-wrapper" data-lang="';
  o += escape(findDotted(c, ["file", "language"]));
  o += '">\n    <div class="d2h-file-header">\n      ';
  o += text(find(c, "filePath"));
  o += '\n    </div>\n    <div class="d2h-files-diff">\n        <div class="d2h-file-side-diff">\n            <div class="d2h-code-wrapper">\n                <table class="d2h-diff-table">\n                    <tbody class="d2h-diff-tbody">\n                    ';
  o += text(findDotted(c, ["diffs", "left"]));
  o += '\n                    </tbody>\n                </table>\n            </div>\n        </div>\n        <div class="d2h-file-side-diff">\n            <div class="d2h-code-wrapper">\n                <table class="d2h-diff-table">\n                    <tbody class="d2h-diff-tbody">\n                    ';
  o += text(findDotted(c, ["diffs", "right"]));
  o += "\n                    </tbody>\n                </table>\n            </div>\n        </div>\n    </div>\n</div>";
  return o;
});
defaultTemplates["side-by-side-wrapped-file-diff"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<div id="');
  t.b(t.v(t.f("fileHtmlId", c, p, 0)));
  t.b('" class="d2h-file-wrapper" data-lang="');
  t.b(t.v(t.d("file.language", c, p, 0)));
  t.b('">');
  t.b("\n" + i);
  t.b('    <div class="d2h-file-header">');
  t.b("\n" + i);
  t.b("      ");
  t.b(t.t(t.f("filePath", c, p, 0)));
  t.b("\n" + i);
  t.b("    </div>");
  t.b("\n" + i);
  t.b('    <div class="d2h-files-diff d2h-wrap-lines">');
  t.b("\n" + i);
  t.b('        <div class="d2h-code-wrapper">');
  t.b("\n" + i);
  t.b('            <table class="d2h-diff-table">');
  t.b("\n" + i);
  t.b("                <colgroup><col><col><col><col></colgroup>");
  t.b("\n" + i);
  t.b('                <tbody class="d2h-diff-tbody">');
  t.b("\n" + i);
  t.b("                ");
  t.b(t.t(t.d("diffs.left", c, p, 0)));
  t.b("\n" + i);
  t.b("                </tbody>");
  t.b("\n" + i);
  t.b("            </table>");
  t.b("\n" + i);
  t.b("        </div>");
  t.b("\n" + i);
  t.b("    </div>");
  t.b("\n" + i);
  t.b("</div>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["side-by-side-wrapped-file-diff"] = renderFunction((c) => {
  let o = "";
  o += '<div id="';
  o += escape(find(c, "fileHtmlId"));
  o += '" class="d2h-file-wrapper" data-lang="';
  o += escape(findDotted(c, ["file", "language"]));
  o += '">\n    <div class="d2h-file-header">\n      ';
  o += text(find(c, "filePath"));
  o += '\n    </div>\n    <div class="d2h-files-diff d2h-wrap-lines">\n        <div class="d2h-code-wrapper">\n            <table class="d2h-diff-table">\n                <colgroup><col><col><col><col></colgroup>\n                <tbody class="d2h-diff-tbody">\n                ';
  o += text(findDotted(c, ["diffs", "left"]));
  o += "\n                </tbody>\n            </table>\n        </div>\n    </div>\n</div>";
  return o;
});
defaultTemplates["side-by-side-wrapped-info"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b("<tr>");
  t.b("\n" + i);
  t.b('    <td colspan="4" class="d2h-info">');
  t.b("\n" + i);
  t.b('        <div class="d2h-code-side-line">');
  if (t.s(t.f("content", c, p, 1), c, p, 0, 95, 108, "{{ }}")) {
    t.rs(c, p, function(c2, p2, t2) {
      t2.b(t2.t(t2.f("content", c2, p2, 0)));
    });
    c.pop();
  }
  if (!t.s(t.f("content", c, p, 1), c, p, 1, 0, 0, "")) {
    t.b("&nbsp;");
  }
  ;
  t.b("</div>");
  t.b("\n" + i);
  t.b("    </td>");
  t.b("\n" + i);
  t.b("</tr>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["side-by-side-wrapped-info"] = renderFunction((c) => {
  let o = "";
  o += '<tr>\n    <td colspan="4" class="d2h-info">\n        <div class="d2h-code-side-line">';
  if (openSection(find(c, "content"), c)) {
    const items0 = sectionItems(c);
    for (let i0 = 0; i0 < (items0 ? items0.length : 1); i0++) {
      if (items0)
        c.push(items0[i0]);
      o += text(find(c, "content"));
      if (items0)
        c.pop();
    }
    c.pop();
  }
  if (!isTruthy(find(c, "content"))) {
    o += "&nbsp;";
  }
  o += "</div>\n    </td>\n</tr>";
  return o;
});
defaultTemplates["side-by-side-wrapped-line"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b("<tr>");
  t.b("\n" + i);
  if (t.s(t.f("sides", c, p, 1), c, p, 0, 19, 421, "{{ }}")) {
    t.rs(c, p, function(c2, p2, t2) {
      t2.b('    <td class="');
      t2.b(t2.v(t2.f("lineClass", c2, p2, 0)));
      t2.b(" ");
      t2.b(t2.v(t2.f("type", c2, p2, 0)));
      t2.b('">');
      t2.b("\n" + i);
      t2.b("      ");
      t2.b(t2.t(t2.f("lineNumber", c2, p2, 0)));
      t2.b("\n" + i);
      t2.b("    </td>");
      t2.b("\n" + i);
      t2.b('    <td class="');
      t2.b(t2.v(t2.f("type", c2, p2, 0)));
      t2.b('">');
      t2.b("\n" + i);
      t2.b('        <div class="');
      t2.b(t2.v(t2.f("contentClass", c2, p2, 0)));
      t2.b('">');
      t2.b("\n" + i);
      t2.b('            <span class="d2h-code-line-prefix">');
      if (t2.s(t2.f("prefix", c2, p2, 1), c2, p2, 0, 216, 228, "{{ }}")) {
        t2.rs(c2, p2, function(c3, p3, t3) {
          t3.b(t3.t(t3.f("prefix", c3, p3, 0)));
        });
        c2.pop();
      }
      if (!t2.s(t2.f("prefix", c2, p2, 1), c2, p2, 1, 0, 0, "")) {
        t2.b("&nbsp;");
      }
      ;
      t2.b("</span>");
      t2.b("\n" + i);
      t2.b('            <span class="d2h-code-line-ctn">');
      if (t2.s(t2.f("content", c2, p2, 1), c2, p2, 0, 331, 344, "{{ }}")) {
        t2.rs(c2, p2, function(c3, p3, t3) {
          t3.b(t3.t(t3.f("content", c3, p3, 0)));
        });
        c2.pop();
      }
      if (!t2.s(t2.f("content", c2, p2, 1), c2, p2, 1, 0, 0, "")) {
        t2.b("<br>");
      }
      ;
      t2.b("</span>");
      t2.b("\n" + i);
      t2.b("        </div>");
      t2.b("\n" + i);
      t2.b("    </td>");
      t2.b("\n" + i);
    });
    c.pop();
  }
  t.b("</tr>");
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["side-by-side-wrapped-line"] = renderFunction((c) => {
  let o = "";
  o += "<tr>\n";
  if (openSection(find(c, "sides"), c)) {
    const items0 = sectionItems(c);
    for (let i0 = 0; i0 < (items0 ? items0.length : 1); i0++) {
      if (items0)
        c.push(items0[i0]);
      o += '    <td class="';
      o += escape(find(c, "lineClass"));
      o += " ";
      o += escape(find(c, "type"));
      o += '">\n      ';
      o += text(find(c, "lineNumber"));
      o += '\n    </td>\n    <td class="';
      o += escape(find(c, "type"));
      o += '">\n        <div class="';
      o += escape(find(c, "contentClass"));
      o += '">\n            <span class="d2h-code-line-prefix">';
      if (openSection(find(c, "prefix"), c)) {
        const items1 = sectionItems(c);
        for (let i1 = 0; i1 < (items1 ? items1.length : 1); i1++) {
          if (items1)
            c.push(items1[i1]);
          o += text(find(c, "prefix"));
          if (items1)
            c.pop();
        }
        c.pop();
      }
      if (!isTruthy(find(c, "prefix"))) {
        o += "&nbsp;";
      }
      o += '</span>\n            <span class="d2h-code-line-ctn">';
      if (openSection(find(c, "content"), c)) {
        const items1 = sectionItems(c);
        for (let i1 = 0; i1 < (items1 ? items1.length : 1); i1++) {
          if (items1)
            c.push(items1[i1]);
          o += text(find(c, "content"));
          if (items1)
            c.pop();
        }
        c.pop();
      }
      if (!isTruthy(find(c, "content"))) {
        o += "<br>";
      }
      o += "</span>\n        </div>\n    </td>\n";
      if (items0)
        c.pop();
    }
    c.pop();
  }
  o += "</tr>";
  return o;
});
defaultTemplates["tag-file-added"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<span class="d2h-tag d2h-added d2h-added-tag">ADDED</span>');
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["tag-file-added"] = renderFunction(() => {
  let o = "";
  o += '<span class="d2h-tag d2h-added d2h-added-tag">ADDED</span>';
  return o;
});
defaultTemplates["tag-file-changed"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<span class="d2h-tag d2h-changed d2h-changed-tag">CHANGED</span>');
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["tag-file-changed"] = renderFunction(() => {
  let o = "";
  o += '<span class="d2h-tag d2h-changed d2h-changed-tag">CHANGED</span>';
  return o;
});
defaultTemplates["tag-file-deleted"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<span class="d2h-tag d2h-deleted d2h-deleted-tag">DELETED</span>');
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["tag-file-deleted"] = renderFunction(() => {
  let o = "";
  o += '<span class="d2h-tag d2h-deleted d2h-deleted-tag">DELETED</span>';
  return o;
});
defaultTemplates["tag-file-renamed"] = new import_hogan.default.Template({ code: function(c, p, i) {
  var t = this;
  t.b(i = i || "");
  t.b('<span class="d2h-tag d2h-moved d2h-moved-tag">RENAMED</span>');
  return t.fl();
}, partials: {}, subs: {} });
renderFunctions["tag-file-renamed"] = renderFunction(() => {
  let o = "";
  o += '<span class="d2h-tag d2h-moved d2h-moved-tag">RENAMED</span>';
  return o;
});

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/hoganjs-utils.js
var HoganJsUtils = class {
  constructor({ compiledTemplates = {}, rawTemplates = {} }) {
    const compiledRawTemplates = Object.entries(rawTemplates).reduce((previousTemplates, [name, templateString]) => {
      const compiledTemplate = import_hogan2.default.compile(templateString, { asString: false });
      return Object.assign(Object.assign({}, previousTemplates), { [name]: compiledTemplate });
    }, {});
    this.preCompiledTemplates = Object.assign(Object.assign(Object.assign({}, defaultTemplates), compiledTemplates), compiledRawTemplates);
  }
  static compile(templateString) {
    return import_hogan2.default.compile(templateString, { asString: false });
  }
  render(namespace, view, params, partials, indent) {
    var _a;
    const templateKey = this.templateKey(namespace, view);
    try {
      const template = this.preCompiledTemplates[templateKey];
      const renderFunction2 = template === defaultTemplates[templateKey] && !indent ? renderFunctions[templateKey] : void 0;
      return (_a = renderFunction2 === null || renderFunction2 === void 0 ? void 0 : renderFunction2(params)) !== null && _a !== void 0 ? _a : template.render(params, partials, indent);
    } catch (_e) {
      throw new Error(`Could not find template to render '${templateKey}'`);
    }
  }
  template(namespace, view) {
    return this.preCompiledTemplates[this.templateKey(namespace, view)];
  }
  templateKey(namespace, view) {
    return `${namespace}-${view}`;
  }
};

// node_modules/.pnpm/diff2html@3.8.17/node_modules/diff2html/lib-esm/diff2html.js
var defaultDiff2HtmlConfig = Object.assign(Object.assign(Object.assign({}, defaultLineByLineRendererConfig), defaultSideBySideRendererConfig), { outputFormat: OutputFormatType.LINE_BY_LINE, drawFileList: true });
function html(diffInput, configuration = {}) {
  const config = Object.assign(Object.assign({}, defaultDiff2HtmlConfig), configuration);
  const diffJson2 = typeof diffInput === "string" ? parse3(diffInput, config) : diffInput;
  const hoganUtils = new HoganJsUtils(config);
  const { colorScheme } = config;
  const fileListRendererConfig = { colorScheme };
  const fileList = config.drawFileList ? new FileListRenderer(hoganUtils, fileListRendererConfig).render(diffJson2) : "";
  const diffOutput = config.outputFormat === "side-by-side" ? new SideBySideRenderer(hoganUtils, config).render(diffJson2) : new LineByLineRenderer(hoganUtils, config).render(diffJson2);
  return fileList + diffOutput;
}

// src/client/diff2html-css.js
var DIFF2HTML_CSS = ':host,:root{--d2h-bg-color:#fff;--d2h-border-color:#ddd;--d2h-dim-color:rgba(0,0,0,.3);--d2h-line-border-color:#eee;--d2h-file-header-bg-color:#f7f7f7;--d2h-file-header-border-color:#d8d8d8;--d2h-empty-placeholder-bg-color:#f1f1f1;--d2h-empty-placeholder-border-color:#e1e1e1;--d2h-selected-color:#c8e1ff;--d2h-ins-bg-color:#dfd;--d2h-ins-border-color:#b4e2b4;--d2h-ins-highlight-bg-color:#97f295;--d2h-ins-label-color:#399839;--d2h-del-bg-color:#fee8e9;--d2h-del-border-color:#e9aeae;--d2h-del-highlight-bg-color:#ffb6ba;--d2h-del-label-color:#c33;--d2h-change-del-color:#fdf2d0;--d2h-change-ins-color:#ded;--d2h-info-bg-color:#f8fafd;--d2h-info-border-color:#d5e4f2;--d2h-change-label-color:#d0b44c;--d2h-moved-label-color:#3572b0;--d2h-dark-color:#e6edf3;--d2h-dark-bg-color:#0d1117;--d2h-dark-border-color:#30363d;--d2h-dark-dim-color:#6e7681;--d2h-dark-line-border-color:#21262d;--d2h-dark-file-header-bg-color:#161b22;--d2h-dark-file-header-border-color:#30363d;--d2h-dark-empty-placeholder-bg-color:hsla(215,8%,47%,.1);--d2h-dark-empty-placeholder-border-color:#30363d;--d2h-dark-selected-color:rgba(56,139,253,.1);--d2h-dark-ins-bg-color:rgba(46,160,67,.15);--d2h-dark-ins-border-color:rgba(46,160,67,.4);--d2h-dark-ins-highlight-bg-color:rgba(46,160,67,.4);--d2h-dark-ins-label-color:#3fb950;--d2h-dark-del-bg-color:rgba(248,81,73,.1);--d2h-dark-del-border-color:rgba(248,81,73,.4);--d2h-dark-del-highlight-bg-color:rgba(248,81,73,.4);--d2h-dark-del-label-color:#f85149;--d2h-dark-change-del-color:rgba(210,153,34,.2);--d2h-dark-change-ins-color:rgba(46,160,67,.25);--d2h-dark-info-bg-color:rgba(56,139,253,.1);--d2h-dark-info-border-color:rgba(56,139,253,.4);--d2h-dark-change-label-color:#d29922;--d2h-dark-moved-label-color:#3572b0}.d2h-wrapper{text-align:left}.d2h-file-header{display:-webkit-box;display:-ms-flexbox;display:flex;height:35px;padding:5px 10px;border-bottom:1px solid #d8d8d8;border-bottom:1px solid var(--d2h-file-header-border-color);background-color:#f7f7f7;background-color:var(--d2h-file-header-bg-color);font-family:Source Sans Pro,Helvetica Neue,Helvetica,Arial,sans-serif}.d2h-file-header.d2h-sticky-header{position:sticky;top:0;z-index:1}.d2h-file-stats{display:-webkit-box;display:-ms-flexbox;display:flex;margin-left:auto;font-size:14px}.d2h-lines-added{text-align:right;border:1px solid #b4e2b4;border:1px solid var(--d2h-ins-border-color);border-radius:5px 0 0 5px;color:#399839;color:var(--d2h-ins-label-color);padding:2px;vertical-align:middle}.d2h-lines-deleted{text-align:left;border:1px solid #e9aeae;border:1px solid var(--d2h-del-border-color);border-radius:0 5px 5px 0;color:#c33;color:var(--d2h-del-label-color);padding:2px;vertical-align:middle;margin-left:1px}.d2h-file-name-wrapper{display:-webkit-box;display:-ms-flexbox;display:flex;-webkit-box-align:center;-ms-flex-align:center;align-items:center;width:100%;font-size:15px}.d2h-file-name{white-space:nowrap;text-overflow:ellipsis;overflow-x:hidden}.d2h-file-wrapper{position:relative;margin-bottom:1em}.d2h-file-collapse,.d2h-file-wrapper{border:1px solid #ddd;border:1px solid var(--d2h-border-color);border-radius:3px}.d2h-file-collapse{-webkit-box-pack:end;-ms-flex-pack:end;justify-content:flex-end;display:none;cursor:pointer;font-size:12px;-webkit-box-align:center;-ms-flex-align:center;align-items:center;padding:4px 8px}.d2h-file-collapse.d2h-selected{background-color:#c8e1ff;background-color:var(--d2h-selected-color)}.d2h-file-collapse-input{margin:0 4px 0 0}.d2h-diff-table{width:100%;border-collapse:collapse;font-family:Menlo,Consolas,monospace;font-size:13px}.d2h-files-diff{display:-webkit-box;display:-ms-flexbox;display:flex;width:100%}.d2h-file-diff{overflow-y:hidden}.d2h-file-diff.d2h-d-none,.d2h-files-diff.d2h-d-none{display:none}.d2h-file-side-diff{display:inline-block;overflow-x:scroll;overflow-y:hidden;width:50%}.d2h-code-line{width:calc(100% - 16em);padding:0 8em}.d2h-code-line,.d2h-code-side-line{display:inline-block;white-space:nowrap;-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none}.d2h-code-side-line{width:calc(100% - 9em);padding:0 4.5em}.d2h-code-line-ctn{display:inline-block;background:none;padding:0;word-wrap:normal;white-space:pre;-webkit-user-select:text;-moz-user-select:text;-ms-user-select:text;user-select:text;width:100%;vertical-align:middle}.d2h-code-line del,.d2h-code-side-line del{display:inline-block;margin-top:-1px;text-decoration:none;background-color:#ffb6ba;background-color:var(--d2h-del-highlight-bg-color);border-radius:.2em}.d2h-code-line ins,.d2h-code-side-line ins{display:inline-block;margin-top:-1px;text-decoration:none;background-color:#97f295;background-color:var(--d2h-ins-highlight-bg-color);border-radius:.2em;text-align:left}.d2h-code-line-prefix{display:inline;background:none;padding:0;word-wrap:normal;white-space:pre}.line-num1{float:left}.line-num1,.line-num2{-webkit-box-sizing:border-box;box-sizing:border-box;width:3.5em;overflow:hidden;text-overflow:ellipsis;padding:0 .5em}.line-num2{float:right}.d2h-code-linenumber{-webkit-box-sizing:border-box;box-sizing:border-box;width:7.5em;position:absolute;display:inline-block;background-color:#fff;background-color:var(--d2h-bg-color);color:rgba(0,0,0,.3);color:var(--d2h-dim-color);text-align:right;border:solid #eee;border:solid var(--d2h-line-border-color);border-width:0 1px 0 1px;cursor:pointer}.d2h-code-linenumber:after,.d2h-code-side-linenumber:after{content:"\\200b"}.d2h-code-side-linenumber{position:absolute;display:inline-block;-webkit-box-sizing:border-box;box-sizing:border-box;width:4em;background-color:#fff;background-color:var(--d2h-bg-color);color:rgba(0,0,0,.3);color:var(--d2h-dim-color);text-align:right;border:solid #eee;border:solid var(--d2h-line-border-color);border-width:0 1px 0 1px;cursor:pointer;overflow:hidden;text-overflow:ellipsis;padding:0 .5em}.d2h-code-side-emptyplaceholder,.d2h-emptyplaceholder{background-color:#f1f1f1;background-color:var(--d2h-empty-placeholder-bg-color);border-color:#e1e1e1;border-color:var(--d2h-empty-placeholder-border-color)}.d2h-code-line-prefix,.d2h-code-linenumber,.d2h-code-side-linenumber,.d2h-emptyplaceholder{-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none}.d2h-code-linenumber,.d2h-code-side-linenumber{direction:rtl}.d2h-del{background-color:#fee8e9;background-color:var(--d2h-del-bg-color);border-color:#e9aeae;border-color:var(--d2h-del-border-color)}.d2h-ins{background-color:#dfd;background-color:var(--d2h-ins-bg-color);border-color:#b4e2b4;border-color:var(--d2h-ins-border-color)}.d2h-info{background-color:#f8fafd;background-color:var(--d2h-info-bg-color);color:rgba(0,0,0,.3);color:var(--d2h-dim-color);border-color:#d5e4f2;border-color:var(--d2h-info-border-color)}.d2h-file-diff .d2h-del.d2h-change{background-color:#fdf2d0;background-color:var(--d2h-change-del-color)}.d2h-file-diff .d2h-ins.d2h-change{background-color:#ded;background-color:var(--d2h-change-ins-color)}.d2h-wrap-lines>.d2h-code-wrapper{width:100%;overflow-x:auto}.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table{table-layout:fixed;min-width:16em}.d2h-files-diff.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table{min-width:24em}.d2h-files-diff.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>colgroup>col:nth-child(odd){width:4em}.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td{vertical-align:top}.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>.d2h-code-linenumber,.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>.d2h-code-side-linenumber{position:static;display:table-cell}.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td>.d2h-code-line,.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td>.d2h-code-side-line{display:block;width:auto;padding:0 .5em;white-space:break-spaces;word-wrap:anywhere}.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td:not(.d2h-info)>.d2h-code-line,.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td:not(.d2h-info)>.d2h-code-side-line{display:-webkit-box;display:-ms-flexbox;display:flex;gap:1ch}.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td>.d2h-code-line>.d2h-code-line-ctn,.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td>.d2h-code-side-line>.d2h-code-line-ctn{display:block;-webkit-box-flex:1;-ms-flex:1;flex:1;width:auto;min-width:0;white-space:inherit;word-wrap:inherit}.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td>.d2h-code-line>.d2h-code-line-ctn>del,.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td>.d2h-code-line>.d2h-code-line-ctn>ins,.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td>.d2h-code-side-line>.d2h-code-line-ctn>del,.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td>.d2h-code-side-line>.d2h-code-line-ctn>ins{display:inline}.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td.d2h-info>.d2h-code-line,.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td.d2h-info>.d2h-code-side-line{white-space:normal}.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td.d2h-info>.d2h-code-line .d2h-file-list-wrapper,.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td.d2h-info>.d2h-code-line .d2h-wrapper,.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td.d2h-info>.d2h-code-side-line .d2h-file-list-wrapper,.d2h-wrap-lines>.d2h-code-wrapper>.d2h-diff-table>.d2h-diff-tbody>tr>td.d2h-info>.d2h-code-side-line .d2h-wrapper{white-space:normal;word-wrap:normal}.d2h-file-list-wrapper{margin-bottom:10px}.d2h-file-list-wrapper a{text-decoration:none}.d2h-file-list-wrapper a,.d2h-file-list-wrapper a:visited{color:#3572b0;color:var(--d2h-moved-label-color)}.d2h-file-list-header{text-align:left}.d2h-file-list-title{font-weight:700}.d2h-file-list-line{display:-webkit-box;display:-ms-flexbox;display:flex;text-align:left}.d2h-file-list{display:block;list-style:none;padding:0;margin:0}.d2h-file-list>li{border-bottom:1px solid #ddd;border-bottom:var(--d2h-border-color) solid 1px;padding:5px 10px;margin:0}.d2h-file-list>li:last-child{border-bottom:none}.d2h-file-switch{display:none;font-size:10px;cursor:pointer}.d2h-icon{vertical-align:middle;margin-right:10px;fill:currentColor}.d2h-deleted{color:#c33;color:var(--d2h-del-label-color)}.d2h-added{color:#399839;color:var(--d2h-ins-label-color)}.d2h-changed{color:#d0b44c;color:var(--d2h-change-label-color)}.d2h-moved{color:#3572b0;color:var(--d2h-moved-label-color)}.d2h-tag{display:-webkit-box;display:-ms-flexbox;display:flex;font-size:10px;margin-left:5px;padding:0 2px;background-color:#fff;background-color:var(--d2h-bg-color)}.d2h-deleted-tag{border:1px solid #c33;border:var(--d2h-del-label-color) 1px solid}.d2h-added-tag{border:1px solid #399839;border:var(--d2h-ins-label-color) 1px solid}.d2h-changed-tag{border:1px solid #d0b44c;border:var(--d2h-change-label-color) 1px solid}.d2h-moved-tag{border:1px solid #3572b0;border:var(--d2h-moved-label-color) 1px solid}.d2h-file-viewer-files .d2h-file-list{max-height:40vh;overflow-y:auto}.d2h-file-viewer-files .d2h-file-list-line{cursor:pointer}.d2h-file-viewer-files .d2h-file-viewer-active{background-color:#c8e1ff;background-color:var(--d2h-selected-color)}.d2h-file-viewer-status{margin-bottom:10px;font-family:Source Sans Pro,Helvetica Neue,Helvetica,Arial,sans-serif;font-size:14px}.d2h-file-viewer-status:empty{display:none}.d2h-invisible{color:rgba(0,0,0,.3);color:var(--d2h-dim-color)}.d2h-dark-color-scheme{color:#e6edf3;color:var(--d2h-dark-color);background-color:#0d1117;background-color:var(--d2h-dark-bg-color)}.d2h-dark-color-scheme .d2h-file-header{background-color:#161b22;background-color:var(--d2h-dark-file-header-bg-color);border-bottom:#30363d;border-bottom:var(--d2h-dark-file-header-border-color)}.d2h-dark-color-scheme .d2h-lines-added{border:1px solid rgba(46,160,67,.4);border:1px solid var(--d2h-dark-ins-border-color);color:#3fb950;color:var(--d2h-dark-ins-label-color)}.d2h-dark-color-scheme .d2h-lines-deleted{border:1px solid rgba(248,81,73,.4);border:1px solid var(--d2h-dark-del-border-color);color:#f85149;color:var(--d2h-dark-del-label-color)}.d2h-dark-color-scheme .d2h-code-line del,.d2h-dark-color-scheme .d2h-code-side-line del{background-color:rgba(248,81,73,.4);background-color:var(--d2h-dark-del-highlight-bg-color)}.d2h-dark-color-scheme .d2h-code-line ins,.d2h-dark-color-scheme .d2h-code-side-line ins{background-color:rgba(46,160,67,.4);background-color:var(--d2h-dark-ins-highlight-bg-color)}.d2h-dark-color-scheme .d2h-diff-tbody{border-color:#30363d;border-color:var(--d2h-dark-border-color)}.d2h-dark-color-scheme .d2h-code-side-linenumber{background-color:#0d1117;background-color:var(--d2h-dark-bg-color);color:#6e7681;color:var(--d2h-dark-dim-color);border-color:#21262d;border-color:var(--d2h-dark-line-border-color)}.d2h-dark-color-scheme .d2h-code-linenumber,.d2h-dark-color-scheme .d2h-info,.d2h-dark-color-scheme .d2h-invisible{color:#6e7681;color:var(--d2h-dark-dim-color)}.d2h-dark-color-scheme .d2h-files-diff .d2h-code-side-emptyplaceholder,.d2h-dark-color-scheme .d2h-files-diff .d2h-emptyplaceholder{--d2h-line-number-tint:var(--d2h-dark-empty-placeholder-bg-color);background-color:hsla(215,8%,47%,.1);background-color:var(--d2h-dark-empty-placeholder-bg-color);border-color:#30363d;border-color:var(--d2h-dark-empty-placeholder-border-color)}.d2h-dark-color-scheme .d2h-code-linenumber{background-color:#0d1117;background-color:var(--d2h-dark-bg-color);border-color:#21262d;border-color:var(--d2h-dark-line-border-color)}.d2h-dark-color-scheme .d2h-del{--d2h-line-number-tint:var(--d2h-dark-del-bg-color);background-color:rgba(248,81,73,.1);background-color:var(--d2h-dark-del-bg-color);border-color:rgba(248,81,73,.4);border-color:var(--d2h-dark-del-border-color)}.d2h-dark-color-scheme .d2h-ins{--d2h-line-number-tint:var(--d2h-dark-ins-bg-color);background-color:rgba(46,160,67,.15);background-color:var(--d2h-dark-ins-bg-color);border-color:rgba(46,160,67,.4);border-color:var(--d2h-dark-ins-border-color)}.d2h-dark-color-scheme .d2h-info{--d2h-line-number-tint:var(--d2h-dark-info-bg-color);background-color:rgba(56,139,253,.1);background-color:var(--d2h-dark-info-bg-color);border-color:rgba(56,139,253,.4);border-color:var(--d2h-dark-info-border-color)}.d2h-dark-color-scheme .d2h-file-diff .d2h-del.d2h-change{--d2h-line-number-tint:var(--d2h-dark-change-del-color);background-color:rgba(210,153,34,.2);background-color:var(--d2h-dark-change-del-color)}.d2h-dark-color-scheme .d2h-file-diff .d2h-ins.d2h-change{--d2h-line-number-tint:var(--d2h-dark-change-ins-color);background-color:rgba(46,160,67,.25);background-color:var(--d2h-dark-change-ins-color)}.d2h-dark-color-scheme .d2h-diff-table .d2h-diff-tbody .d2h-code-linenumber,.d2h-dark-color-scheme .d2h-diff-table .d2h-diff-tbody .d2h-code-side-linenumber{background:-webkit-gradient(linear,left top,left bottom,from(transparent),to(transparent)),#0d1117;background:linear-gradient(transparent,transparent),#0d1117;background:linear-gradient(var(--d2h-line-number-tint,transparent),var(--d2h-line-number-tint,transparent)),var(--d2h-dark-bg-color)}.d2h-dark-color-scheme .d2h-file-wrapper{border:1px solid #30363d;border:1px solid var(--d2h-dark-border-color)}.d2h-dark-color-scheme .d2h-file-collapse{border:1px solid #0d1117;border:1px solid var(--d2h-dark-bg-color)}.d2h-dark-color-scheme .d2h-file-collapse.d2h-selected{background-color:rgba(56,139,253,.1);background-color:var(--d2h-dark-selected-color)}.d2h-dark-color-scheme .d2h-file-list-wrapper a,.d2h-dark-color-scheme .d2h-file-list-wrapper a:visited{color:#3572b0;color:var(--d2h-dark-moved-label-color)}.d2h-dark-color-scheme .d2h-file-list>li{border-bottom:1px solid #0d1117;border-bottom:var(--d2h-dark-bg-color) solid 1px}.d2h-dark-color-scheme .d2h-deleted{color:#f85149;color:var(--d2h-dark-del-label-color)}.d2h-dark-color-scheme .d2h-added{color:#3fb950;color:var(--d2h-dark-ins-label-color)}.d2h-dark-color-scheme .d2h-changed{color:#d29922;color:var(--d2h-dark-change-label-color)}.d2h-dark-color-scheme .d2h-moved{color:#3572b0;color:var(--d2h-dark-moved-label-color)}.d2h-dark-color-scheme .d2h-tag{background-color:#0d1117;background-color:var(--d2h-dark-bg-color)}.d2h-dark-color-scheme .d2h-deleted-tag{border:1px solid #f85149;border:var(--d2h-dark-del-label-color) 1px solid}.d2h-dark-color-scheme .d2h-added-tag{border:1px solid #3fb950;border:var(--d2h-dark-ins-label-color) 1px solid}.d2h-dark-color-scheme .d2h-changed-tag{border:1px solid #d29922;border:var(--d2h-dark-change-label-color) 1px solid}.d2h-dark-color-scheme .d2h-moved-tag{border:1px solid #3572b0;border:var(--d2h-dark-moved-label-color) 1px solid}.d2h-dark-color-scheme .d2h-file-viewer-files .d2h-file-viewer-active{background-color:rgba(56,139,253,.1);background-color:var(--d2h-dark-selected-color)}@media(prefers-color-scheme:dark){.d2h-auto-color-scheme{background-color:#0d1117;background-color:var(--d2h-dark-bg-color);color:#e6edf3;color:var(--d2h-dark-color)}.d2h-auto-color-scheme .d2h-file-header{background-color:#161b22;background-color:var(--d2h-dark-file-header-bg-color);border-bottom:#30363d;border-bottom:var(--d2h-dark-file-header-border-color)}.d2h-auto-color-scheme .d2h-lines-added{border:1px solid rgba(46,160,67,.4);border:1px solid var(--d2h-dark-ins-border-color);color:#3fb950;color:var(--d2h-dark-ins-label-color)}.d2h-auto-color-scheme .d2h-lines-deleted{border:1px solid rgba(248,81,73,.4);border:1px solid var(--d2h-dark-del-border-color);color:#f85149;color:var(--d2h-dark-del-label-color)}.d2h-auto-color-scheme .d2h-code-line del,.d2h-auto-color-scheme .d2h-code-side-line del{background-color:rgba(248,81,73,.4);background-color:var(--d2h-dark-del-highlight-bg-color)}.d2h-auto-color-scheme .d2h-code-line ins,.d2h-auto-color-scheme .d2h-code-side-line ins{background-color:rgba(46,160,67,.4);background-color:var(--d2h-dark-ins-highlight-bg-color)}.d2h-auto-color-scheme .d2h-diff-tbody{border-color:#30363d;border-color:var(--d2h-dark-border-color)}.d2h-auto-color-scheme .d2h-code-side-linenumber{background-color:#0d1117;background-color:var(--d2h-dark-bg-color);color:#6e7681;color:var(--d2h-dark-dim-color);border-color:#21262d;border-color:var(--d2h-dark-line-border-color)}.d2h-auto-color-scheme .d2h-code-linenumber,.d2h-auto-color-scheme .d2h-info,.d2h-auto-color-scheme .d2h-invisible{color:#6e7681;color:var(--d2h-dark-dim-color)}.d2h-auto-color-scheme .d2h-files-diff .d2h-code-side-emptyplaceholder,.d2h-auto-color-scheme .d2h-files-diff .d2h-emptyplaceholder{--d2h-line-number-tint:var(--d2h-dark-empty-placeholder-bg-color);background-color:hsla(215,8%,47%,.1);background-color:var(--d2h-dark-empty-placeholder-bg-color);border-color:#30363d;border-color:var(--d2h-dark-empty-placeholder-border-color)}.d2h-auto-color-scheme .d2h-code-linenumber{background-color:#0d1117;background-color:var(--d2h-dark-bg-color);border-color:#21262d;border-color:var(--d2h-dark-line-border-color)}.d2h-auto-color-scheme .d2h-del{--d2h-line-number-tint:var(--d2h-dark-del-bg-color);background-color:rgba(248,81,73,.1);background-color:var(--d2h-dark-del-bg-color);border-color:rgba(248,81,73,.4);border-color:var(--d2h-dark-del-border-color)}.d2h-auto-color-scheme .d2h-ins{--d2h-line-number-tint:var(--d2h-dark-ins-bg-color);background-color:rgba(46,160,67,.15);background-color:var(--d2h-dark-ins-bg-color);border-color:rgba(46,160,67,.4);border-color:var(--d2h-dark-ins-border-color)}.d2h-auto-color-scheme .d2h-info{--d2h-line-number-tint:var(--d2h-dark-info-bg-color);background-color:rgba(56,139,253,.1);background-color:var(--d2h-dark-info-bg-color);border-color:rgba(56,139,253,.4);border-color:var(--d2h-dark-info-border-color)}.d2h-auto-color-scheme .d2h-file-diff .d2h-del.d2h-change{--d2h-line-number-tint:var(--d2h-dark-change-del-color);background-color:rgba(210,153,34,.2);background-color:var(--d2h-dark-change-del-color)}.d2h-auto-color-scheme .d2h-file-diff .d2h-ins.d2h-change{--d2h-line-number-tint:var(--d2h-dark-change-ins-color);background-color:rgba(46,160,67,.25);background-color:var(--d2h-dark-change-ins-color)}.d2h-auto-color-scheme .d2h-diff-table .d2h-diff-tbody .d2h-code-linenumber,.d2h-auto-color-scheme .d2h-diff-table .d2h-diff-tbody .d2h-code-side-linenumber{background:-webkit-gradient(linear,left top,left bottom,from(transparent),to(transparent)),#0d1117;background:linear-gradient(transparent,transparent),#0d1117;background:linear-gradient(var(--d2h-line-number-tint,transparent),var(--d2h-line-number-tint,transparent)),var(--d2h-dark-bg-color)}.d2h-auto-color-scheme .d2h-file-wrapper{border:1px solid #30363d;border:1px solid var(--d2h-dark-border-color)}.d2h-auto-color-scheme .d2h-file-collapse{border:1px solid #0d1117;border:1px solid var(--d2h-dark-bg-color)}.d2h-auto-color-scheme .d2h-file-collapse.d2h-selected{background-color:rgba(56,139,253,.1);background-color:var(--d2h-dark-selected-color)}.d2h-auto-color-scheme .d2h-file-list-wrapper a,.d2h-auto-color-scheme .d2h-file-list-wrapper a:visited{color:#3572b0;color:var(--d2h-dark-moved-label-color)}.d2h-auto-color-scheme .d2h-file-list>li{border-bottom:1px solid #0d1117;border-bottom:var(--d2h-dark-bg-color) solid 1px}.d2h-dark-color-scheme .d2h-deleted{color:#f85149;color:var(--d2h-dark-del-label-color)}.d2h-auto-color-scheme .d2h-added{color:#3fb950;color:var(--d2h-dark-ins-label-color)}.d2h-auto-color-scheme .d2h-changed{color:#d29922;color:var(--d2h-dark-change-label-color)}.d2h-auto-color-scheme .d2h-moved{color:#3572b0;color:var(--d2h-dark-moved-label-color)}.d2h-auto-color-scheme .d2h-tag{background-color:#0d1117;background-color:var(--d2h-dark-bg-color)}.d2h-auto-color-scheme .d2h-deleted-tag{border:1px solid #f85149;border:var(--d2h-dark-del-label-color) 1px solid}.d2h-auto-color-scheme .d2h-added-tag{border:1px solid #3fb950;border:var(--d2h-dark-ins-label-color) 1px solid}.d2h-auto-color-scheme .d2h-changed-tag{border:1px solid #d29922;border:var(--d2h-dark-change-label-color) 1px solid}.d2h-auto-color-scheme .d2h-moved-tag{border:1px solid #3572b0;border:var(--d2h-dark-moved-label-color) 1px solid}.d2h-auto-color-scheme .d2h-file-viewer-files .d2h-file-viewer-active{background-color:rgba(56,139,253,.1);background-color:var(--d2h-dark-selected-color)}}';

// src/client/diff-model.js
var IDENT2 = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
function appendKey2(base, key2) {
  return base + (IDENT2.test(key2) ? "." + key2 : "[" + JSON.stringify(key2) + "]");
}
function appendIndex2(base, index) {
  return base + "[" + index + "]";
}
function isPlainObject4(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function sortJsonKeys(value) {
  if (Array.isArray(value)) return value.map(sortJsonKeys);
  if (isPlainObject4(value)) {
    const sorted = {};
    for (const key2 of Object.keys(value).sort()) {
      Object.defineProperty(sorted, key2, {
        value: sortJsonKeys(value[key2]),
        enumerable: true,
        configurable: true,
        writable: true
      });
    }
    return sorted;
  }
  return value;
}
function kindOf(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}
function sameScalar(left, right) {
  return left === right || Number.isNaN(left) && Number.isNaN(right);
}
function diffJson(left, right, options = {}) {
  const limit = Number.isFinite(options.limit) && options.limit > 0 ? Math.floor(options.limit) : 1e3;
  const detectMoves = options.detectMoves === true;
  const rawLimit = detectMoves ? Math.max(limit * 3, 100) : limit;
  const changes = [];
  let walkTruncated = false;
  const record = (path, type, a, b) => {
    if (changes.length >= rawLimit) {
      walkTruncated = true;
      return false;
    }
    if (type === "added") changes.push({ path, type, right: b });
    else if (type === "removed") changes.push({ path, type, left: a });
    else changes.push({ path, type, left: a, right: b });
    return true;
  };
  const moved = (from, to, value) => {
    if (changes.length >= rawLimit) {
      walkTruncated = true;
      return false;
    }
    changes.push({ path: to, type: "moved", from, value });
    return true;
  };
  const sameValue = (a, b) => {
    if (sameScalar(a, b)) return true;
    if (Array.isArray(a) && Array.isArray(b)) {
      return a.length === b.length && a.every((item, index) => sameValue(item, b[index]));
    }
    if (isPlainObject4(a) && isPlainObject4(b)) {
      const keys = Object.keys(a);
      return keys.length === Object.keys(b).length && keys.every((key2) => Object.prototype.hasOwnProperty.call(b, key2) && sameValue(a[key2], b[key2]));
    }
    return false;
  };
  const indexWalk = (a, b, path) => {
    const max2 = Math.max(a.length, b.length);
    for (let i = 0; i < max2; i++) {
      if (walkTruncated) return;
      const childPath = appendIndex2(path, i);
      if (i >= a.length) {
        if (!record(childPath, "added", void 0, b[i])) return;
      } else if (i >= b.length) {
        if (!record(childPath, "removed", a[i], void 0)) return;
      } else {
        walk(a[i], b[i], childPath);
      }
    }
  };
  const alignedWalk = (a, b, path) => {
    const n = a.length;
    const m = b.length;
    if (n === 0 || m === 0 || n * m > 25e4) {
      indexWalk(a, b, path);
      return;
    }
    const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i2 = n - 1; i2 >= 0; i2--) {
      for (let j2 = m - 1; j2 >= 0; j2--) {
        lcs[i2][j2] = sameValue(a[i2], b[j2]) ? lcs[i2 + 1][j2 + 1] + 1 : Math.max(lcs[i2 + 1][j2], lcs[i2][j2 + 1]);
      }
    }
    const anchors = [];
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (sameValue(a[i], b[j])) {
        anchors.push([i, j]);
        i += 1;
        j += 1;
      } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
        i += 1;
      } else {
        j += 1;
      }
    }
    const anchoredOld = new Set(anchors.map(([oldIndex]) => oldIndex));
    const anchoredNew = new Set(anchors.map(([, newIndex]) => newIndex));
    const unmatchedOld = [];
    const unmatchedNew = [];
    for (let index = 0; index < n; index++) if (!anchoredOld.has(index)) unmatchedOld.push(index);
    for (let index = 0; index < m; index++) if (!anchoredNew.has(index)) unmatchedNew.push(index);
    const moveByNew = /* @__PURE__ */ new Map();
    const movedOld = /* @__PURE__ */ new Set();
    for (const oldIndex of unmatchedOld) {
      const newIndex = unmatchedNew.find(
        (candidate) => !moveByNew.has(candidate) && sameValue(a[oldIndex], b[candidate])
      );
      if (newIndex === void 0) continue;
      moveByNew.set(newIndex, oldIndex);
      movedOld.add(oldIndex);
    }
    const processSegment = (oldStart, oldEnd, newStart, newEnd) => {
      if (walkTruncated) return;
      const remainingOld = [];
      for (let oldIndex = oldStart; oldIndex < oldEnd; oldIndex++) {
        if (!movedOld.has(oldIndex)) remainingOld.push(oldIndex);
      }
      const remainingNew = [];
      for (let newIndex = newStart; newIndex < newEnd; newIndex++) {
        if (moveByNew.has(newIndex)) {
          const oldIndex = moveByNew.get(newIndex);
          if (!moved(appendIndex2(path, oldIndex), appendIndex2(path, newIndex), b[newIndex])) return;
        } else {
          remainingNew.push(newIndex);
        }
      }
      const paired = Math.min(remainingOld.length, remainingNew.length);
      for (let k = 0; k < paired; k++) {
        if (walkTruncated) return;
        walk(a[remainingOld[k]], b[remainingNew[k]], appendIndex2(path, remainingNew[k]));
      }
      for (let k = paired; k < remainingOld.length; k++) {
        if (walkTruncated) return;
        const oldIndex = remainingOld[k];
        if (!record(appendIndex2(path, oldIndex), "removed", a[oldIndex], void 0)) return;
      }
      for (let k = paired; k < remainingNew.length; k++) {
        if (walkTruncated) return;
        const newIndex = remainingNew[k];
        if (!record(appendIndex2(path, newIndex), "added", void 0, b[newIndex])) return;
      }
    };
    let oldCursor = 0;
    let newCursor = 0;
    for (const [anchorOld, anchorNew] of anchors) {
      processSegment(oldCursor, anchorOld, newCursor, anchorNew);
      oldCursor = anchorOld + 1;
      newCursor = anchorNew + 1;
    }
    processSegment(oldCursor, n, newCursor, m);
  };
  const walk = (a, b, path) => {
    if (walkTruncated) return;
    const kindA = kindOf(a);
    const kindB = kindOf(b);
    if (kindA === "object" && kindB === "object") {
      const keys = Array.from(/* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(b)])).sort();
      for (const key2 of keys) {
        if (walkTruncated) return;
        const childPath = appendKey2(path, key2);
        const inA = Object.prototype.hasOwnProperty.call(a, key2);
        const inB = Object.prototype.hasOwnProperty.call(b, key2);
        if (!inB) {
          if (!record(childPath, "removed", a[key2], void 0)) return;
        } else if (!inA) {
          if (!record(childPath, "added", void 0, b[key2])) return;
        } else {
          walk(a[key2], b[key2], childPath);
        }
      }
      return;
    }
    if (kindA === "array" && kindB === "array") {
      if (detectMoves) alignedWalk(a, b, path);
      else indexWalk(a, b, path);
      return;
    }
    if (kindA === kindB && kindA !== "object" && kindA !== "array") {
      if (!sameScalar(a, b)) record(path, "changed", a, b);
      return;
    }
    record(path, "changed", a, b);
  };
  walk(left, right, "$");
  let finalChanges = changes;
  if (detectMoves) {
    const removed = [];
    const added = [];
    changes.forEach((change, index) => {
      if (change.type === "removed" && (isPlainObject4(change.left) || Array.isArray(change.left))) removed.push(index);
      else if (change.type === "added" && (isPlainObject4(change.right) || Array.isArray(change.right))) {
        added.push(index);
      }
    });
    if (removed.length > 0 && added.length > 0) {
      const paired = /* @__PURE__ */ new Map();
      const usedRemoved = /* @__PURE__ */ new Set();
      for (const addIndex of added) {
        const add = changes[addIndex];
        for (const removeIndex of removed) {
          if (usedRemoved.has(removeIndex)) continue;
          const remove = changes[removeIndex];
          if (!sameValue(remove.left, add.right)) continue;
          usedRemoved.add(removeIndex);
          paired.set(removeIndex, addIndex);
          paired.set(addIndex, removeIndex);
          break;
        }
      }
      if (paired.size > 0) {
        const next = [];
        changes.forEach((change, index) => {
          if (paired.has(index)) {
            if (change.type === "added") {
              const source = changes[paired.get(index)];
              next.push({ path: change.path, type: "moved", from: source.path, value: change.right });
            }
            return;
          }
          next.push(change);
        });
        finalChanges = next;
      }
    }
  }
  let truncated = walkTruncated;
  if (finalChanges.length > limit) {
    truncated = true;
    finalChanges = finalChanges.slice(0, limit);
  }
  const counts = { added: 0, removed: 0, changed: 0, total: finalChanges.length };
  if (detectMoves) counts.moved = 0;
  for (const change of finalChanges) counts[change.type] += 1;
  return { ok: true, changes: finalChanges, truncated, counts };
}
function formatJsonLines(value, space = 2) {
  try {
    const text2 = JSON.stringify(value, null, space);
    return text2 == null ? ["null"] : text2.split("\n");
  } catch (error) {
    return [String(value)];
  }
}

// plugins/diff.js
var DEBOUNCE_MS = 300;
var FULL_LINE_LIMIT = 1500;
var PATCH_LINE_LIMIT = 3e3;
var TREE_CHANGE_LIMIT = 1e3;
var TREE_VALUE_PREVIEW = 160;
var MESSAGES6 = {
  en: {
    dfTitle: "JSON diff",
    dfPlaceholder: "Paste another JSON document here to compare with the current one…",
    dfClose: "Back to tree",
    dfParseError: "Cannot parse the comparison document",
    dfIdentical: "No differences",
    dfEmpty: "Paste another JSON document above to compare it with the current document by text line or by JSON path.",
    dfLayout: "Layout",
    dfIgnoreOrder: "Ignore key order",
    dfIgnoreOrderHint: "Treat objects with the same keys in a different order as equal",
    dfMode: "Compare by",
    dfModeText: "Text",
    dfModeTree: "Tree",
    dfSide: "Side by side",
    dfLine: "Unified",
    dfScope: "Scope",
    dfFull: "Full",
    dfOnlyChanges: "Changes only",
    dfClear: "Clear",
    dfAdded: "added lines",
    dfRemoved: "removed lines",
    dfAddedNodes: "added nodes",
    dfRemovedNodes: "removed nodes",
    dfChangedNodes: "changed nodes",
    dfMovedNodes: "moved nodes",
    dfColType: "Change",
    dfColPath: "JSON path",
    dfColOld: "Current",
    dfColNew: "Comparison",
    dfTypeAdded: "added",
    dfTypeRemoved: "removed",
    dfTypeChanged: "changed",
    dfTypeMoved: "moved",
    dfLocate: "Locate in the current document",
    dfMovedFrom: "moved from {from}",
    dfTreeTruncated: "Only the first {count} changes are listed. Reduce the comparison document to see the rest.",
    dfFilteredChanges: "{shown} / {total} changes match",
    dfNoMatchChanges: "No changes match the current search",
    dfLargeLimited: "The document is large, so the full view is limited to the changed hunks.",
    dfTooLarge: "The difference is too large to render in detail ({added} added, {removed} removed lines). Try reducing the comparison document or inspect specific nodes with JSON query.",
    dfPickFile: "Load file",
    dfCopyPatch: "Copy patch",
    dfCopyPatchHint: "Copy the differences as a unified diff patch (standard git diff format, can be applied with git apply)",
    dfCopied: "Copied",
    dfFileError: "Cannot read the file",
    dfFiltered: "{shown} / {total} diff lines match",
    dfNoMatch: "No diff lines match the current search",
    dfDropHint: "Drop a JSON file here"
  },
  zh: {
    dfTitle: "JSON 对比",
    dfPlaceholder: "粘贴另一份 JSON 文档，与当前文档对比…",
    dfClose: "返回树",
    dfParseError: "对比文档解析失败",
    dfIdentical: "完全相同",
    dfEmpty: "在上方粘贴另一份 JSON 文档，与当前文档按文本行或 JSON 路径进行比对。",
    dfLayout: "布局",
    dfIgnoreOrder: "忽略键顺序",
    dfIgnoreOrderHint: "对象键相同但顺序不同时视为相同",
    dfMode: "比对方式",
    dfModeText: "文本",
    dfModeTree: "树级",
    dfSide: "并排",
    dfLine: "统一",
    dfScope: "范围",
    dfFull: "完整",
    dfOnlyChanges: "仅差异",
    dfClear: "清空",
    dfAdded: "新增行",
    dfRemoved: "删除行",
    dfAddedNodes: "新增节点",
    dfRemovedNodes: "删除节点",
    dfChangedNodes: "修改节点",
    dfMovedNodes: "移动节点",
    dfColType: "变更",
    dfColPath: "JSON 路径",
    dfColOld: "当前值",
    dfColNew: "对比值",
    dfTypeAdded: "新增",
    dfTypeRemoved: "删除",
    dfTypeChanged: "修改",
    dfTypeMoved: "移动",
    dfLocate: "在当前文档中定位",
    dfMovedFrom: "移动自 {from}",
    dfTreeTruncated: "仅列出前 {count} 条变更。请缩小对比文档后再查看其余变更。",
    dfFilteredChanges: "匹配 {shown} / {total} 条变更",
    dfNoMatchChanges: "没有匹配当前搜索的变更",
    dfLargeLimited: "文档较大，完整视图已自动限制为仅显示差异附近的片段。",
    dfTooLarge: "差异过大，暂不渲染详细对比（+{added} 行 / -{removed} 行）。请缩小对比文档，或使用 JSON 查询检查具体节点。",
    dfPickFile: "选择文件",
    dfCopyPatch: "复制补丁",
    dfCopyPatchHint: "把两份 JSON 的差异复制为 unified diff 补丁文本（标准 git diff 格式，可用 git apply 应用）",
    dfCopied: "已复制",
    dfFileError: "读取文件失败",
    dfFiltered: "匹配 {shown} / {total} 行",
    dfNoMatch: "没有匹配当前搜索的差异行",
    dfDropHint: "拖入 JSON 文件"
  }
};
function loadSaved(core) {
  const saved = core.getSavedState();
  const value = saved && saved.diffView && typeof saved.diffView === "object" ? saved.diffView : {};
  return {
    other: typeof value.other === "string" ? value.other : "",
    format: value.format === "line" ? "line" : "side",
    onlyChanges: value.onlyChanges !== false,
    ignoreOrder: value.ignoreOrder !== false,
    mode: value.mode === "tree" ? "tree" : "text"
  };
}
function baseName(path) {
  if (typeof path !== "string" || !path) return "document.json";
  const parts = path.split(/[\\/]/);
  return parts[parts.length - 1] || "document.json";
}
function readFileText(file, done) {
  if (!file) return;
  if (typeof file.text === "function") {
    Promise.resolve(file.text()).then(
      (text2) => done(String(text2 || "")),
      (error) => done(null, error || new Error("read failed"))
    );
    return;
  }
  if (typeof FileReader !== "function") {
    done(null, new Error("FileReader unavailable"));
    return;
  }
  const reader = new FileReader();
  reader.onload = () => done(String(reader.result || ""));
  reader.onerror = () => done(null, reader.error || new Error("read failed"));
  reader.readAsText(file);
}
var diff_default = {
  id: "diff",
  title: { zh: "JSON 对比", en: "JSON diff" },
  description: {
    zh: "粘贴另一份 JSON 与当前文档进行并排/统一文本比对，或按 JSON 路径查看树级结构差异",
    en: "Paste another JSON to compare with the open document side by side, unified, or as a structural diff by JSON path"
  },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const React10 = core.React;
    const { useEffect, useMemo, useRef, useState } = React10;
    const disposeLocale = core.locale.add(MESSAGES6);
    const stopBaseStyles = core.styles.add(DIFF2HTML_CSS);
    const stopFeatureStyles = core.styles.add(`
.${C2}-diffview{display:flex;flex-direction:column;height:100%;min-height:0;font-size:12px;color:var(--jt-label-primary);background:var(--jt-bg-base)}
.${C2}-diffhead{flex:none;display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C2}-difftop{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0}
.${C2}-diffback{height:24px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;cursor:pointer;white-space:nowrap}
.${C2}-diffback:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C2}-diffname{flex:1 1 auto;min-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-secondary);font-size:11px;font-family:var(--jt-font-mono,ui-monospace,monospace)}
.${C2}-diffstats{display:inline-flex;gap:5px;font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11px;white-space:nowrap;flex:none}
.${C2}-diffadd{color:var(--jt-state-success-primary,#3fb950)}
.${C2}-diffdel{color:var(--jt-state-error-primary,#f85149)}
.${C2}-diffseg{display:inline-flex;border:1px solid var(--jt-border-l1);border-radius:4px;overflow:hidden;flex:none}
.${C2}-diffseg button{height:22px;padding:0 7px;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;cursor:pointer;white-space:nowrap}
.${C2}-diffseg button+button{border-left:1px solid var(--jt-border-l1)}
.${C2}-diffseg button[aria-pressed="true"]{background:var(--jt-bg-layer-2);color:var(--jt-brand-primary)}
.${C2}-diffclear{height:22px;padding:0 7px;border:1px solid var(--jt-border-l1);border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;cursor:pointer;white-space:nowrap}
.${C2}-diffclear:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C2}-difffile{display:none}
.${C2}-diffview[data-diff-dragover="true"]{box-shadow:inset 0 0 0 2px var(--jt-brand-primary)}
.${C2}-difftextarea{width:100%;min-height:58px;max-height:140px;resize:vertical;box-sizing:border-box;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:inherit;font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11px;line-height:1.45;padding:5px 7px}
.${C2}-difftextarea::placeholder{color:var(--jt-label-tertiary)}
.${C2}-diffbody{flex:1 1 auto;min-height:0;overflow:auto;background:var(--jt-bg-base)}
.${C2}-diffnote{flex:none;padding:5px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);color:var(--jt-label-tertiary);font-size:10.5px;line-height:1.45}
.${C2}-diffbody .d2h-wrapper{background:transparent;color:inherit;font-family:inherit}
.${C2}-diffbody .d2h-wrapper.d2h-dark-color-scheme{
  --d2h-dark-bg-color: var(--jt-bg-base, #0d1117);
  --d2h-dark-color: var(--jt-label-primary, #e6edf3);
  --d2h-dark-border-color: var(--jt-border-l1, #30363d);
  --d2h-dark-line-border-color: var(--jt-border-l1, #21262d);
  --d2h-dark-dim-color: var(--jt-label-tertiary, #6e7681);
  --d2h-dark-file-header-bg-color: var(--jt-bg-layer-1, #161b22);
  --d2h-dark-file-header-border-color: var(--jt-border-l1, #30363d);
  --d2h-dark-empty-placeholder-bg-color: var(--jt-bg-layer-2, rgba(110,118,129,.1));
  color:var(--jt-label-primary);
  background:transparent;
}
.${C2}-diffbody .d2h-file-wrapper{border:0;border-radius:0;margin:0}
.${C2}-diffbody .d2h-file-header{display:none}
.${C2}-diffbody .d2h-files-diff{border-top:0}
.${C2}-diffbody .d2h-diff-table{font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11.5px;line-height:1.55}
.${C2}-diffbody .d2h-file-side-diff{overflow-x:auto}
.${C2}-diffbody .d2h-file-side-diff:first-child{border-right:1px solid var(--jt-border-l1)}
.${C2}-diffempty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;height:100%;min-height:160px;padding:24px;box-sizing:border-box;color:var(--jt-label-secondary);text-align:center}
.${C2}-diffempty[data-error="true"]{color:var(--jt-state-error-primary)}
.${C2}-diffemptyicon{font-size:20px;opacity:.7}
.${C2}-diffemptyhint{font-size:11px;color:var(--jt-label-tertiary);max-width:340px}
.${C2}-diffchanged{color:var(--jt-state-warning-primary,#d29922)}
.${C2}-diffmoved{color:var(--jt-state-info-primary,#58a6ff)}
.${C2}-difftreewrap{overflow:auto}
.${C2}-difftree{width:100%;border-collapse:collapse;table-layout:fixed;font-size:11.5px}
.${C2}-difftree th{position:sticky;top:0;z-index:1;padding:5px 8px;text-align:left;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);color:var(--jt-label-secondary);font-weight:500;white-space:nowrap}
.${C2}-difftree td{padding:5px 8px;border-bottom:1px solid var(--jt-border-l1);vertical-align:top;word-break:break-word}
.${C2}-difftree tbody tr:hover{background:var(--jt-bg-layer-1)}
.${C2}-difftree th:nth-child(1),.${C2}-difftree td:nth-child(1){width:62px}
.${C2}-difftree th:nth-child(2),.${C2}-difftree td:nth-child(2){width:38%}
.${C2}-difftype{display:inline-block;padding:0 5px;border:1px solid currentColor;border-radius:3px;font-size:10.5px;line-height:17px;white-space:nowrap}
.${C2}-difftype[data-type="added"]{color:var(--jt-state-success-primary,#3fb950)}
.${C2}-difftype[data-type="removed"]{color:var(--jt-state-error-primary,#f85149)}
.${C2}-difftype[data-type="changed"]{color:var(--jt-state-warning-primary,#d29922)}
.${C2}-difftype[data-type="moved"]{color:var(--jt-state-info-primary,#58a6ff)}
.${C2}-diffpath{font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11px;line-height:1.5;word-break:break-all}
.${C2}-diffpathbtn{padding:0;border:0;background:transparent;color:var(--jt-brand-primary);font:inherit;font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11px;line-height:1.5;text-align:left;word-break:break-all;cursor:pointer}
.${C2}-diffpathbtn:hover{text-decoration:underline}
.${C2}-diffpathfrom{display:block;margin-top:2px;color:var(--jt-label-tertiary)}
.${C2}-diffval{font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11px;line-height:1.5;white-space:pre-wrap;word-break:break-word}
.${C2}-diffval[data-empty="true"]{color:var(--jt-label-tertiary)}
`);
    function diffGlyph() {
      return h8(
        "svg",
        {
          width: 14,
          height: 14,
          viewBox: "0 0 16 16",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 1.4,
          strokeLinecap: "round",
          "aria-hidden": "true"
        },
        h8("rect", { x: 1.5, y: 2.5, width: 13, height: 11, rx: 2 }),
        h8("path", { d: "M4.5 6h2M4.5 9h3M10 6h1.5M11 6v2M10 9h1.5" })
      );
    }
    function DiffViewMode({ context }) {
      const t = context.t;
      const initial = loadSaved(core);
      const [other, setOther] = useState(initial.other);
      const [settledOther, setSettledOther] = useState(initial.other);
      const [format2, setFormat] = useState(initial.format);
      const [onlyChanges, setOnlyChanges] = useState(initial.onlyChanges);
      const [ignoreOrder, setIgnoreOrder] = useState(initial.ignoreOrder);
      const [mode, setMode] = useState(initial.mode);
      const [fileError, setFileError] = useState("");
      const [dragOver, setDragOver] = useState(false);
      const [copiedPatch, setCopiedPatch] = useState(false);
      const [filterStats, setFilterStats] = useState(null);
      const storageKeyRef = useRef(context.storageKey);
      const fileInputRef = useRef(null);
      const diffRootRef = useRef(null);
      const searchFilter = context.filter || null;
      useEffect(() => {
        if (storageKeyRef.current === context.storageKey) return;
        storageKeyRef.current = context.storageKey;
        const saved = loadSaved(core);
        setOther(saved.other);
        setSettledOther(saved.other);
        setFormat(saved.format);
        setOnlyChanges(saved.onlyChanges);
        setIgnoreOrder(saved.ignoreOrder);
        setMode(saved.mode);
      }, [context.storageKey]);
      useEffect(() => {
        if (other === settledOther) return void 0;
        const timer = setTimeout(() => {
          setSettledOther(other);
          core.patchState({ diffView: { other, format: format2, onlyChanges, ignoreOrder, mode } });
        }, DEBOUNCE_MS);
        return () => clearTimeout(timer);
      }, [other, settledOther, format2, onlyChanges, ignoreOrder, mode]);
      const persist = (patch) => {
        const next = Object.assign({ other, format: format2, onlyChanges, ignoreOrder, mode }, patch);
        core.patchState({ diffView: next });
      };
      const changeOther = (value) => setOther(value);
      const selectFormat = (value) => {
        setFormat(value);
        persist({ format: value });
      };
      const selectScope = (value) => {
        const next = value === "changes";
        setOnlyChanges(next);
        persist({ onlyChanges: next });
      };
      const selectIgnoreOrder = (value) => {
        setIgnoreOrder(value);
        persist({ ignoreOrder: value });
      };
      const selectMode = (value) => {
        setMode(value);
        persist({ mode: value });
      };
      const clearOther = () => {
        setOther("");
        setSettledOther("");
        setFileError("");
        persist({ other: "" });
      };
      const applyOther = (text2) => {
        setOther(text2);
        setSettledOther(text2);
        setFileError("");
        core.patchState({ diffView: { other: text2, format: format2, onlyChanges, ignoreOrder, mode } });
      };
      const loadFile = (file) => {
        if (!file) return;
        readFileText(file, (text2, error) => {
          if (error || text2 == null) {
            setFileError(t("dfFileError"));
            return;
          }
          applyOther(text2);
        });
      };
      useEffect(() => {
        if (!copiedPatch) return void 0;
        const timer = setTimeout(() => setCopiedPatch(false), 1400);
        return () => clearTimeout(timer);
      }, [copiedPatch]);
      const tree = context.tree;
      const rootValue = tree && tree.nodes && tree.nodes[tree.rootId] ? tree.nodes[tree.rootId].value : void 0;
      const oldText = useMemo(
        () => tree ? formatJsonLines(ignoreOrder ? sortJsonKeys(rootValue) : rootValue, 2).join("\n") : "",
        [tree, rootValue, ignoreOrder]
      );
      const result = useMemo(() => {
        if (mode === "tree") return { status: "skipped" };
        if (!tree || !settledOther.trim()) return { status: "empty" };
        const parsed = parseLooseDocument(settledOther);
        if (!parsed.ok) return { status: "error", error: parsed.error };
        const newText = formatJsonLines(ignoreOrder ? sortJsonKeys(parsed.value) : parsed.value, 2).join("\n");
        if (oldText === newText) return { status: "identical" };
        const oldLines = oldText.split("\n");
        const newLines = newText.split("\n");
        const fileName = "document.json";
        const limitedFull = !onlyChanges && Math.max(oldLines.length, newLines.length) > FULL_LINE_LIMIT;
        const effectiveOnlyChanges = onlyChanges || limitedFull;
        const patch = createTwoFilesPatch(fileName, fileName, oldText, newText, "", "", {
          context: effectiveOnlyChanges ? 3 : Math.max(oldLines.length, newLines.length, 1)
        });
        let added = 0;
        let removed = 0;
        let patchLines = 0;
        for (const line of patch.split("\n")) {
          if (line.startsWith("+++") || line.startsWith("---")) continue;
          patchLines += 1;
          if (line.startsWith("+")) added += 1;
          else if (line.startsWith("-")) removed += 1;
        }
        const counts = { added, removed };
        if (patchLines > PATCH_LINE_LIMIT) return { status: "too-large", counts, patch };
        const html2 = html(patch, {
          drawFileList: false,
          outputFormat: format2 === "line" ? "line-by-line" : "side-by-side",
          matching: "words",
          diffStyle: "word",
          colorScheme: "dark",
          wrapLines: false,
          showInvisibles: false,
          renderNothingWhenEmpty: true
        });
        return { status: "diff", html: html2, counts, limitedFull, patch };
      }, [mode, tree, oldText, settledOther, format2, onlyChanges, ignoreOrder]);
      const treeResult = useMemo(() => {
        if (mode !== "tree") return null;
        if (!tree || !settledOther.trim()) return { status: "empty" };
        const parsed = parseLooseDocument(settledOther);
        if (!parsed.ok) return { status: "error", error: parsed.error };
        const diff = diffJson(rootValue, parsed.value, { detectMoves: true, limit: TREE_CHANGE_LIMIT });
        if (diff.counts.total === 0) return { status: "identical" };
        return { status: "diff", changes: diff.changes, counts: diff.counts, truncated: diff.truncated };
      }, [mode, tree, rootValue, settledOther]);
      const activeResult = mode === "tree" ? treeResult : result;
      const filterActive = !!(searchFilter && typeof searchFilter.needle === "string" && searchFilter.needle);
      useEffect(() => {
        if (!activeResult || activeResult.status !== "diff" || !filterActive) {
          setFilterStats(null);
          return;
        }
        const root = diffRootRef.current;
        if (!root || typeof root.querySelectorAll !== "function") return;
        const needle = searchFilter.needle;
        const caseSensitive = !!searchFilter.caseSensitive;
        const useRegex = !!searchFilter.useRegex;
        let regex2 = null;
        if (useRegex) {
          try {
            regex2 = new RegExp(needle, caseSensitive ? "" : "i");
          } catch (error) {
            regex2 = null;
          }
        }
        const lowerNeedle = needle.toLowerCase();
        const rows = mode === "tree" ? Array.from(root.querySelectorAll("[data-diff-row]")) : Array.from(root.querySelectorAll("tr")).filter(
          (row) => typeof row.querySelector === "function" && row.querySelector(".d2h-code-line, .d2h-code-side-line")
        );
        let total = 0;
        let shown = 0;
        for (const row of rows) {
          total++;
          const text2 = row.textContent || "";
          let match;
          if (regex2) match = regex2.test(text2);
          else if (caseSensitive) match = text2.includes(needle);
          else match = text2.toLowerCase().includes(lowerNeedle);
          if (row.style) row.style.display = match ? "" : "none";
          if (match) shown++;
        }
        setFilterStats(
          (previous) => previous && previous.total === total && previous.shown === shown ? previous : { total, shown }
        );
      }, [activeResult, mode, filterActive, searchFilter, format2]);
      const formatCounts = (counts) => h8(
        "span",
        { className: C2 + "-diffstats", "data-diff-stats": "true" },
        h8("span", { className: C2 + "-diffadd", title: t("dfAdded") }, "+" + counts.added),
        h8("span", { className: C2 + "-diffdel", title: t("dfRemoved") }, "-" + counts.removed)
      );
      const formatTreeCounts = (counts) => h8(
        "span",
        { className: C2 + "-diffstats", "data-diff-stats": "true", "data-diff-stats-mode": "tree" },
        h8(
          "span",
          { className: C2 + "-diffadd", title: t("dfAddedNodes"), "data-diff-stat": "added" },
          "+" + counts.added
        ),
        h8(
          "span",
          { className: C2 + "-diffdel", title: t("dfRemovedNodes"), "data-diff-stat": "removed" },
          "-" + counts.removed
        ),
        h8(
          "span",
          { className: C2 + "-diffchanged", title: t("dfChangedNodes"), "data-diff-stat": "changed" },
          "~" + counts.changed
        ),
        h8(
          "span",
          { className: C2 + "-diffmoved", title: t("dfMovedNodes"), "data-diff-stat": "moved" },
          "↔" + counts.moved
        )
      );
      const stats = mode === "tree" ? activeResult && activeResult.status === "diff" ? formatTreeCounts(activeResult.counts) : activeResult && activeResult.status === "identical" ? h8("span", { className: C2 + "-diffstats", "data-diff-stats": "true" }, "✓ " + t("dfIdentical")) : null : result.status === "diff" || result.status === "too-large" ? formatCounts(result.counts) : result.status === "identical" ? h8("span", { className: C2 + "-diffstats", "data-diff-stats": "true" }, "✓ " + t("dfIdentical")) : null;
      const locate2 = (path) => {
        if (!path || typeof core.selectPath !== "function") return;
        if (core.selectPath(path) && typeof context.exit === "function") context.exit();
      };
      const previewValue = (value) => {
        if (value === void 0) return { text: "—", empty: true };
        let text2;
        try {
          text2 = JSON.stringify(value);
        } catch (error) {
          text2 = String(value);
        }
        if (text2 === void 0) text2 = String(value);
        if (text2.length > TREE_VALUE_PREVIEW) text2 = text2.slice(0, TREE_VALUE_PREVIEW - 1) + "…";
        return { text: text2, empty: false };
      };
      const valueCell = (value, key2) => {
        const preview = previewValue(value);
        return h8(
          "td",
          { key: key2, className: C2 + "-diffval", "data-empty": preview.empty ? "true" : "false" },
          preview.text
        );
      };
      const renderTreeRow = (change, index) => {
        const typeKey = "dfType" + change.type[0].toUpperCase() + change.type.slice(1);
        const oldValue = change.type === "moved" ? change.value : change.left;
        const newValue = change.type === "moved" ? change.value : change.right;
        let pathCell;
        if (change.type === "moved") {
          const fromTitle = t("dfMovedFrom").split("{from}").join(change.from);
          pathCell = h8(
            "td",
            { key: "path" },
            h8("code", { className: C2 + "-diffpath" }, change.path),
            h8(
              "button",
              {
                type: "button",
                className: C2 + "-diffpathbtn " + C2 + "-diffpathfrom",
                "data-diff-locate": change.from,
                title: t("dfLocate") + " · " + fromTitle,
                onClick: () => locate2(change.from)
              },
              "← " + change.from
            )
          );
        } else if (change.type === "added") {
          pathCell = h8("td", { key: "path" }, h8("code", { className: C2 + "-diffpath" }, change.path));
        } else {
          pathCell = h8(
            "td",
            { key: "path" },
            h8(
              "button",
              {
                type: "button",
                className: C2 + "-diffpathbtn",
                "data-diff-locate": change.path,
                title: t("dfLocate"),
                onClick: () => locate2(change.path)
              },
              change.path
            )
          );
        }
        return h8(
          "tr",
          {
            key: change.type + ":" + change.path + ":" + index,
            "data-diff-row": "true",
            "data-diff-type": change.type,
            "data-diff-path": change.path
          },
          h8("td", { key: "type" }, h8("span", { className: C2 + "-difftype", "data-type": change.type }, t(typeKey))),
          pathCell,
          valueCell(oldValue, "old"),
          valueCell(newValue, "new")
        );
      };
      const renderTreeBody = () => h8(
        React10.Fragment,
        null,
        activeResult.truncated ? h8(
          "div",
          { className: C2 + "-diffnote", "data-diff-tree-truncated": "true" },
          t("dfTreeTruncated").split("{count}").join(String(activeResult.changes.length))
        ) : null,
        h8(
          "div",
          { className: C2 + "-difftreewrap" },
          h8(
            "table",
            { className: C2 + "-difftree", "data-diff-tree": "true" },
            h8(
              "thead",
              null,
              h8(
                "tr",
                null,
                h8("th", { key: "type" }, t("dfColType")),
                h8("th", { key: "path" }, t("dfColPath")),
                h8("th", { key: "old" }, t("dfColOld")),
                h8("th", { key: "new" }, t("dfColNew"))
              )
            ),
            h8(
              "tbody",
              null,
              activeResult.changes.map((change, index) => renderTreeRow(change, index))
            )
          )
        )
      );
      let body;
      if (activeResult.status === "empty") {
        body = h8(
          "div",
          { className: C2 + "-diffempty", "data-diff-empty": "true" },
          h8("div", { className: C2 + "-diffemptyicon" }, "⇄"),
          h8("div", null, t("dfEmpty"))
        );
      } else if (activeResult.status === "error") {
        body = h8(
          "div",
          { className: C2 + "-diffempty", "data-error": "true", "data-diff-error": "true" },
          h8("div", { className: C2 + "-diffemptyicon" }, "!"),
          h8("div", null, t("dfParseError")),
          h8("div", { className: C2 + "-diffemptyhint" }, String(activeResult.error || ""))
        );
      } else if (activeResult.status === "identical") {
        body = h8(
          "div",
          { className: C2 + "-diffempty", "data-diff-identical": "true" },
          h8("div", { className: C2 + "-diffemptyicon" }, "✓"),
          h8("div", null, t("dfIdentical"))
        );
      } else if (mode === "tree") {
        body = renderTreeBody();
      } else if (activeResult.status === "too-large") {
        const message = t("dfTooLarge").split("{added}").join(String(activeResult.counts.added)).split("{removed}").join(String(activeResult.counts.removed));
        body = h8(
          "div",
          { className: C2 + "-diffempty", "data-diff-too-large": "true" },
          h8("div", { className: C2 + "-diffemptyicon" }, "⚠"),
          h8("div", { "data-diff-message": "true" }, message)
        );
      } else {
        const htmlNode = h8("div", {
          key: "diffhtml",
          className: C2 + "-diffhtml",
          "data-diff-html": "true",
          dangerouslySetInnerHTML: { __html: activeResult.html }
        });
        body = activeResult.limitedFull ? [
          h8("div", { key: "note", className: C2 + "-diffnote", "data-diff-note": "true" }, t("dfLargeLimited")),
          htmlNode
        ] : htmlNode;
      }
      const filterNote = filterActive && activeResult && activeResult.status === "diff" ? h8(
        "div",
        { className: C2 + "-diffnote", "data-diff-filter-stats": "true" },
        filterStats && filterStats.total > 0 && filterStats.shown === 0 ? t(mode === "tree" ? "dfNoMatchChanges" : "dfNoMatch") : t(mode === "tree" ? "dfFilteredChanges" : "dfFiltered").split("{shown}").join(String(filterStats ? filterStats.shown : "…")).split("{total}").join(String(filterStats ? filterStats.total : "…"))
      ) : null;
      return h8(
        "div",
        {
          className: C2 + "-diffview",
          "data-json-tree-diff": "true",
          "data-diff-dragover": dragOver ? "true" : "false",
          onDragOver: (event) => {
            if (event && typeof event.preventDefault === "function") event.preventDefault();
            setDragOver(true);
          },
          onDragLeave: () => setDragOver(false),
          onDrop: (event) => {
            if (event && typeof event.preventDefault === "function") event.preventDefault();
            setDragOver(false);
            const file = event && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
            if (file) loadFile(file);
          }
        },
        h8(
          "div",
          { className: C2 + "-diffhead" },
          h8(
            "div",
            { className: C2 + "-difftop" },
            h8(
              "button",
              {
                type: "button",
                className: C2 + "-diffback",
                "data-diff-close": "true",
                onClick: () => {
                  if (typeof context.exit === "function") context.exit();
                }
              },
              "← " + t("dfClose")
            ),
            h8(
              "span",
              { className: C2 + "-diffname", title: baseName(context.storageKey) },
              baseName(context.storageKey)
            ),
            stats,
            h8(
              "div",
              { className: C2 + "-diffseg", role: "group", "aria-label": t("dfMode") },
              h8(
                "button",
                {
                  type: "button",
                  "data-diff-mode": "text",
                  "aria-pressed": mode === "text" ? "true" : "false",
                  onClick: () => selectMode("text")
                },
                t("dfModeText")
              ),
              h8(
                "button",
                {
                  type: "button",
                  "data-diff-mode": "tree",
                  "aria-pressed": mode === "tree" ? "true" : "false",
                  onClick: () => selectMode("tree")
                },
                t("dfModeTree")
              )
            ),
            mode === "text" ? h8(
              "div",
              { className: C2 + "-diffseg", role: "group", "aria-label": t("dfLayout") },
              h8(
                "button",
                {
                  type: "button",
                  "data-diff-layout": "side",
                  "aria-pressed": format2 === "side" ? "true" : "false",
                  onClick: () => selectFormat("side")
                },
                t("dfSide")
              ),
              h8(
                "button",
                {
                  type: "button",
                  "data-diff-layout": "line",
                  "aria-pressed": format2 === "line" ? "true" : "false",
                  onClick: () => selectFormat("line")
                },
                t("dfLine")
              )
            ) : null,
            mode === "text" ? h8(
              "div",
              { className: C2 + "-diffseg", role: "group", "aria-label": t("dfScope") },
              h8(
                "button",
                {
                  type: "button",
                  "data-diff-scope": "full",
                  "aria-pressed": onlyChanges ? "false" : "true",
                  onClick: () => selectScope("full")
                },
                t("dfFull")
              ),
              h8(
                "button",
                {
                  type: "button",
                  "data-diff-scope": "changes",
                  "aria-pressed": onlyChanges ? "true" : "false",
                  onClick: () => selectScope("changes")
                },
                t("dfOnlyChanges")
              )
            ) : null,
            mode === "text" ? h8(
              "button",
              {
                type: "button",
                className: C2 + "-diffclear",
                "data-diff-ignore-order": ignoreOrder ? "true" : "false",
                "aria-pressed": ignoreOrder ? "true" : "false",
                title: t("dfIgnoreOrderHint"),
                onClick: () => selectIgnoreOrder(!ignoreOrder)
              },
              (ignoreOrder ? "✓ " : "") + t("dfIgnoreOrder")
            ) : null,
            other ? h8(
              "button",
              {
                type: "button",
                className: C2 + "-diffclear",
                "data-diff-clear": "true",
                onClick: clearOther
              },
              t("dfClear")
            ) : null,
            h8(
              "button",
              {
                type: "button",
                className: C2 + "-diffclear",
                "data-diff-pick": "true",
                title: t("dfPickFile"),
                onClick: () => {
                  if (fileInputRef.current && typeof fileInputRef.current.click === "function")
                    fileInputRef.current.click();
                }
              },
              t("dfPickFile")
            ),
            h8("input", {
              type: "file",
              ref: fileInputRef,
              className: C2 + "-difffile",
              "data-diff-file": "true",
              accept: ".json,application/json,text/plain",
              onChange: (event) => {
                const input = event && event.target;
                const file = input && input.files && input.files[0];
                if (file) loadFile(file);
                if (input) input.value = "";
              }
            }),
            mode === "text" && result.patch ? h8(
              "button",
              {
                type: "button",
                className: C2 + "-diffclear",
                "data-diff-copy-patch": "true",
                title: t("dfCopyPatchHint"),
                onClick: () => {
                  if (core.copy(result.patch)) setCopiedPatch(true);
                }
              },
              copiedPatch ? "✓ " + t("dfCopied") : t("dfCopyPatch")
            ) : null,
            dragOver ? h8("span", { className: C2 + "-diffnote" }, t("dfDropHint")) : null
          ),
          fileError ? h8(
            "div",
            {
              className: C2 + "-diffnote",
              "data-diff-file-error": "true",
              style: { color: "var(--jt-state-error-primary)" }
            },
            fileError
          ) : null,
          h8("textarea", {
            className: C2 + "-difftextarea",
            "data-diff-input": "true",
            "aria-label": t("dfPlaceholder"),
            placeholder: t("dfPlaceholder"),
            spellCheck: false,
            value: other,
            onChange: (event) => changeOther(event.target.value),
            onBlur: () => {
              persist({ other });
            },
            onDragOver: (event) => {
              if (event && typeof event.preventDefault === "function") event.preventDefault();
              setDragOver(true);
            },
            onDrop: (event) => {
              if (event && typeof event.preventDefault === "function") event.preventDefault();
              setDragOver(false);
              const file = event && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
              if (file) loadFile(file);
            }
          })
        ),
        filterNote,
        h8("div", { className: C2 + "-diffbody", ref: diffRootRef }, body)
      );
    }
    const stopMode = core.viewModes.add({
      id: "diff",
      order: 40,
      label: (context) => context.t("dfTitle"),
      title: (context) => context.t("dfTitle"),
      icon: () => diffGlyph(),
      available: () => true,
      render: (context) => h8(DiffViewMode, { context })
    });
    return () => {
      try {
        stopMode();
      } catch (error) {
      }
      try {
        stopFeatureStyles();
      } catch (error) {
      }
      try {
        stopBaseStyles();
      } catch (error) {
      }
      try {
        disposeLocale();
      } catch (error) {
      }
    };
  }
};

// src/models/schema-model.js
function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null) return false;
  if (typeof a !== "object") return Number.isNaN(a) && Number.isNaN(b);
  const aArray = Array.isArray(a);
  const bArray = Array.isArray(b);
  if (aArray !== bArray) return false;
  if (aArray) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!deepEqual(a[i], b[i])) return false;
    return true;
  }
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  for (let i = 0; i < aKeys.length; i++) {
    const key2 = aKeys[i];
    if (!Object.prototype.hasOwnProperty.call(b, key2)) return false;
    if (!deepEqual(a[key2], b[key2])) return false;
  }
  return true;
}
function matchesType(value, type) {
  const types = Array.isArray(type) ? type : [type];
  for (let i = 0; i < types.length; i++) {
    switch (types[i]) {
      case "null":
        if (value === null) return true;
        break;
      case "boolean":
        if (typeof value === "boolean") return true;
        break;
      case "string":
        if (typeof value === "string") return true;
        break;
      case "number":
        if (typeof value === "number" && Number.isFinite(value)) return true;
        break;
      case "integer":
        if (typeof value === "number" && Number.isInteger(value)) return true;
        break;
      case "array":
        if (Array.isArray(value)) return true;
        break;
      case "object":
        if (value !== null && typeof value === "object" && !Array.isArray(value)) return true;
        break;
      default:
        return true;
    }
  }
  return false;
}
function formatChildPath(base, key2, inArray) {
  if (inArray) return base + "[" + key2 + "]";
  const text2 = String(key2);
  if (/^[A-Za-z_$][\w$]*$/.test(text2)) return base + "." + text2;
  return base + "[" + JSON.stringify(text2) + "]";
}
function describeValue(value) {
  let text2;
  try {
    text2 = JSON.stringify(value);
  } catch (error) {
    text2 = String(value);
  }
  if (text2 === void 0) text2 = String(value);
  return text2.length > 60 ? text2.slice(0, 57) + "…" : text2;
}
function validFormat(value, format2) {
  switch (format2) {
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    case "uri":
      return /^[A-Za-z][A-Za-z0-9+.-]*:/.test(value);
    case "uuid":
      return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(value);
    case "date":
      return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
    case "date-time":
      return /^\d{4}-\d{2}-\d{2}[Tt ]\d{2}:\d{2}:\d{2}/.test(value) && !Number.isNaN(Date.parse(value));
    case "time":
      return /^\d{2}:\d{2}:\d{2}/.test(value);
    case "ipv4":
      return /^(?:\d{1,3}\.){3}\d{1,3}$/.test(value) && value.split(".").every((part) => Number(part) >= 0 && Number(part) <= 255);
    case "hostname":
      return /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$/.test(
        value
      );
    case "json-pointer":
      return value === "" || /^(?:\/(?:[^~/]|~[01])*)+$/.test(value);
    default:
      return true;
  }
}
var ALLOWED_TYPES = /* @__PURE__ */ new Set(["null", "boolean", "string", "number", "integer", "array", "object"]);
var KNOWN_KEYWORDS = /* @__PURE__ */ new Set([
  "$ref",
  "$schema",
  "$id",
  "$comment",
  "$defs",
  "definitions",
  "$anchor",
  "$vocabulary",
  "title",
  "description",
  "default",
  "examples",
  "readOnly",
  "writeOnly",
  "deprecated",
  "type",
  "const",
  "enum",
  "minimum",
  "maximum",
  "exclusiveMinimum",
  "exclusiveMaximum",
  "multipleOf",
  "minLength",
  "maxLength",
  "pattern",
  "format",
  "minItems",
  "maxItems",
  "uniqueItems",
  "prefixItems",
  "items",
  "additionalItems",
  "contains",
  "minContains",
  "maxContains",
  "minProperties",
  "maxProperties",
  "required",
  "propertyNames",
  "properties",
  "patternProperties",
  "additionalProperties",
  "dependentRequired",
  "dependencies",
  "dependentSchemas",
  "allOf",
  "anyOf",
  "oneOf",
  "not",
  "if",
  "then",
  "else"
]);
var CONSTRAINT_KEYWORDS = /* @__PURE__ */ new Set([
  "type",
  "const",
  "enum",
  "minimum",
  "maximum",
  "exclusiveMinimum",
  "exclusiveMaximum",
  "multipleOf",
  "minLength",
  "maxLength",
  "pattern",
  "format",
  "minItems",
  "maxItems",
  "uniqueItems",
  "prefixItems",
  "items",
  "additionalItems",
  "contains",
  "minContains",
  "maxContains",
  "minProperties",
  "maxProperties",
  "required",
  "propertyNames",
  "dependencies",
  "dependentRequired",
  "dependentSchemas"
]);
var SINGLE_SCHEMA_KEYWORDS = [
  "additionalProperties",
  "additionalItems",
  "contains",
  "propertyNames",
  "not",
  "if",
  "then",
  "else"
];
var ARRAY_SCHEMA_KEYWORDS = ["allOf", "anyOf", "oneOf", "prefixItems"];
var MAP_SCHEMA_KEYWORDS = ["properties", "patternProperties", "$defs", "definitions", "dependentSchemas"];
function isPlainObject5(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function inspectJsonSchema(rootSchema) {
  const errors = [];
  const warnings = [];
  const unsupported = [];
  const seen = /* @__PURE__ */ new WeakSet();
  const seenWarnings = /* @__PURE__ */ new Set();
  let constrained = false;
  const addError = (path, message) => {
    if (errors.length < 100) errors.push({ path, keyword: "schema", message });
  };
  const addUnsupported = (keyword, path) => {
    const key2 = keyword + "@" + path;
    if (seenWarnings.has(key2)) return;
    seenWarnings.add(key2);
    if (unsupported.length < 50) unsupported.push({ keyword, path });
  };
  function walk(rawSchema, schemaPath) {
    if (rawSchema === true) return;
    if (rawSchema === false) {
      constrained = true;
      return;
    }
    if (!isPlainObject5(rawSchema)) {
      addError(schemaPath, "schema must be an object or boolean");
      return;
    }
    if (seen.has(rawSchema)) return;
    seen.add(rawSchema);
    const schema = rawSchema;
    for (const key2 of Object.keys(schema)) {
      if (!KNOWN_KEYWORDS.has(key2)) addUnsupported(key2, schemaPath);
    }
    if (typeof schema.$ref === "string") constrained = true;
    for (const keyword of CONSTRAINT_KEYWORDS) {
      if (!Object.prototype.hasOwnProperty.call(schema, keyword)) continue;
      if (keyword === "required" && Array.isArray(schema.required) && schema.required.length === 0) continue;
      if (keyword === "dependencies" && isPlainObject5(schema.dependencies)) continue;
      if (keyword === "dependentSchemas" && isPlainObject5(schema.dependentSchemas)) continue;
      constrained = true;
    }
    if (schema.additionalProperties === false) constrained = true;
    if (schema.type !== void 0) {
      const types = Array.isArray(schema.type) ? schema.type : [schema.type];
      if (!types.length) addError(schemaPath, '"type" must not be empty');
      for (const type of types) {
        if (typeof type !== "string" || !ALLOWED_TYPES.has(type)) {
          addError(schemaPath, "unknown type " + JSON.stringify(type));
        }
      }
    }
    if (Object.prototype.hasOwnProperty.call(schema, "required")) {
      const required = schema.required;
      if (!Array.isArray(required) || required.some((key2) => typeof key2 !== "string")) {
        addError(schemaPath, '"required" must be an array of property names');
      }
    }
    for (const keyword of SINGLE_SCHEMA_KEYWORDS) {
      if (Object.prototype.hasOwnProperty.call(schema, keyword)) {
        const child = schema[keyword];
        const childPath = formatChildPath(schemaPath, keyword, false);
        if (typeof child === "boolean") {
          if (child === false) constrained = true;
        } else if (!isPlainObject5(child)) {
          addError(childPath, '"' + keyword + '" must be a schema object or boolean');
        } else {
          walk(child, childPath);
        }
      }
    }
    if (Object.prototype.hasOwnProperty.call(schema, "items")) {
      const items = schema.items;
      const itemsPath = formatChildPath(schemaPath, "items", false);
      if (Array.isArray(items)) {
        items.forEach((child, index) => walk(child, formatChildPath(itemsPath, index, true)));
      } else {
        walk(items, itemsPath);
      }
    }
    for (const keyword of ARRAY_SCHEMA_KEYWORDS) {
      if (!Object.prototype.hasOwnProperty.call(schema, keyword)) continue;
      const list = schema[keyword];
      const listPath = formatChildPath(schemaPath, keyword, false);
      if (!Array.isArray(list)) {
        addError(listPath, '"' + keyword + '" must be an array of schemas');
        continue;
      }
      list.forEach((child, index) => walk(child, formatChildPath(listPath, index, true)));
    }
    for (const keyword of MAP_SCHEMA_KEYWORDS) {
      if (!Object.prototype.hasOwnProperty.call(schema, keyword)) continue;
      const map = schema[keyword];
      const mapPath = formatChildPath(schemaPath, keyword, false);
      if (!isPlainObject5(map)) {
        addError(mapPath, '"' + keyword + '" must be an object mapping names to schemas');
        continue;
      }
      for (const name of Object.keys(map)) {
        walk(map[name], formatChildPath(formatChildPath(mapPath, name, false), "schema", false));
      }
    }
    if (Object.prototype.hasOwnProperty.call(schema, "dependencies")) {
      const deps = schema.dependencies;
      const depsPath = formatChildPath(schemaPath, "dependencies", false);
      if (!isPlainObject5(deps)) {
        addError(depsPath, '"dependencies" must be an object');
      } else {
        for (const name of Object.keys(deps)) {
          const value = deps[name];
          if (Array.isArray(value)) {
            constrained = true;
            if (value.some((item) => typeof item !== "string")) {
              addError(formatChildPath(depsPath, name, false), '"dependencies" array must contain property names');
            }
          } else {
            walk(value, formatChildPath(depsPath, name, false));
          }
        }
      }
    }
  }
  if (rootSchema !== true && rootSchema !== false && !isPlainObject5(rootSchema)) {
    addError("$", "a JSON Schema must be an object or boolean");
  } else {
    walk(rootSchema, "$");
  }
  if (errors.length === 0 && !constrained) {
    warnings.push({
      code: "no-constraints",
      keyword: "",
      path: "$",
      message: "schema declares no validation constraints; every JSON document will pass"
    });
  }
  for (const item of unsupported) {
    warnings.push({
      code: "unsupported",
      keyword: item.keyword,
      path: item.path,
      message: 'unsupported keyword "' + item.keyword + '" at ' + item.path + " is ignored; validation may be incomplete"
    });
  }
  return {
    valid: errors.length === 0,
    errors,
    warnings,
    unsupported,
    constrained
  };
}
function resolveLocalRef(rootSchema, ref) {
  if (typeof ref !== "string") return { found: false };
  if (ref === "#") return { found: true, schema: rootSchema };
  if (!ref.startsWith("#/")) return { found: false };
  let current = rootSchema;
  const parts = ref.slice(2).split("/");
  for (let i = 0; i < parts.length; i++) {
    let key2 = parts[i];
    try {
      key2 = decodeURIComponent(key2);
    } catch (error) {
    }
    key2 = key2.replace(/~1/g, "/").replace(/~0/g, "~");
    if (current == null || typeof current !== "object" || !Object.prototype.hasOwnProperty.call(current, key2)) {
      return { found: false };
    }
    current = current[key2];
  }
  return { found: true, schema: current };
}
function validateJsonSchema(value, schema, options) {
  const inspection = inspectJsonSchema(schema);
  if (!inspection.valid) {
    return {
      valid: false,
      schemaValid: false,
      errors: inspection.errors,
      warnings: inspection.warnings
    };
  }
  const errors = [];
  const maxErrors = options && Number.isInteger(options.maxErrors) && options.maxErrors > 0 ? options.maxErrors : 200;
  const rootSchema = schema;
  let sink = errors;
  const add = (path, keyword, message) => {
    if (sink.length >= maxErrors) return;
    sink.push({ path, keyword, message });
  };
  const stopped = () => errors.length >= maxErrors;
  function check(value2, rawSchema, path, depth, refChain) {
    if (stopped()) return;
    if (rawSchema === true || rawSchema === void 0 || rawSchema === null) return;
    if (rawSchema === false) {
      add(path, "false", "no value is allowed here");
      return;
    }
    if (typeof rawSchema !== "object" || Array.isArray(rawSchema)) return;
    if (depth > 80) {
      add(path, "$ref", "schema nesting is too deep");
      return;
    }
    const schema2 = rawSchema;
    if (typeof schema2.$ref === "string") {
      const resolved = resolveLocalRef(rootSchema, schema2.$ref);
      if (!resolved.found) {
        add(path, "$ref", "cannot resolve reference " + schema2.$ref);
        return;
      }
      const chain = new Set(refChain || []);
      if (!chain.has(schema2.$ref)) {
        chain.add(schema2.$ref);
        check(value2, resolved.schema, path, depth + 1, chain);
        if (stopped()) return;
      }
      const hasSiblings = Object.keys(schema2).some(
        (key2) => key2 !== "$ref" && key2 !== "$schema" && key2 !== "$id" && key2 !== "$defs" && key2 !== "definitions" && key2 !== "title" && key2 !== "description" && key2 !== "default" && key2 !== "examples" && key2 !== "readOnly" && key2 !== "writeOnly" && key2 !== "$comment"
      );
      if (!hasSiblings) return;
    }
    if (schema2.type !== void 0 && !matchesType(value2, schema2.type)) {
      const expected = Array.isArray(schema2.type) ? schema2.type.join(" | ") : String(schema2.type);
      add(path, "type", "must be of type " + expected);
      return;
    }
    if (Object.prototype.hasOwnProperty.call(schema2, "const") && !deepEqual(value2, schema2.const)) {
      add(path, "const", "must equal " + describeValue(schema2.const));
    }
    if (Array.isArray(schema2.enum) && !schema2.enum.some((item) => deepEqual(value2, item))) {
      add(path, "enum", "must be one of " + schema2.enum.map(describeValue).join(", "));
    }
    if (typeof value2 === "number") {
      if (typeof schema2.minimum === "number") {
        if (schema2.exclusiveMinimum === true) {
          if (!(value2 > schema2.minimum)) add(path, "exclusiveMinimum", "must be > " + schema2.minimum);
        } else if (value2 < schema2.minimum) {
          add(path, "minimum", "must be >= " + schema2.minimum);
        }
      }
      if (typeof schema2.exclusiveMinimum === "number" && !(value2 > schema2.exclusiveMinimum)) {
        add(path, "exclusiveMinimum", "must be > " + schema2.exclusiveMinimum);
      }
      if (typeof schema2.maximum === "number") {
        if (schema2.exclusiveMaximum === true) {
          if (!(value2 < schema2.maximum)) add(path, "exclusiveMaximum", "must be < " + schema2.maximum);
        } else if (value2 > schema2.maximum) {
          add(path, "maximum", "must be <= " + schema2.maximum);
        }
      }
      if (typeof schema2.exclusiveMaximum === "number" && !(value2 < schema2.exclusiveMaximum)) {
        add(path, "exclusiveMaximum", "must be < " + schema2.exclusiveMaximum);
      }
      if (typeof schema2.multipleOf === "number" && schema2.multipleOf > 0) {
        const quotient = value2 / schema2.multipleOf;
        if (Math.abs(quotient - Math.round(quotient)) > 1e-9) {
          add(path, "multipleOf", "must be a multiple of " + schema2.multipleOf);
        }
      }
    }
    if (typeof value2 === "string") {
      const length = Array.from(value2).length;
      if (Number.isInteger(schema2.minLength) && length < schema2.minLength) {
        add(path, "minLength", "must be at least " + schema2.minLength + " characters");
      }
      if (Number.isInteger(schema2.maxLength) && length > schema2.maxLength) {
        add(path, "maxLength", "must be at most " + schema2.maxLength + " characters");
      }
      if (typeof schema2.pattern === "string") {
        try {
          if (!new RegExp(schema2.pattern, "u").test(value2)) {
            add(path, "pattern", "must match pattern " + schema2.pattern);
          }
        } catch (error) {
        }
      }
      if (typeof schema2.format === "string" && !validFormat(value2, schema2.format)) {
        add(path, "format", "must match format " + schema2.format);
      }
    }
    if (Array.isArray(value2)) {
      if (Number.isInteger(schema2.minItems) && value2.length < schema2.minItems) {
        add(path, "minItems", "must contain at least " + schema2.minItems + " items");
      }
      if (Number.isInteger(schema2.maxItems) && value2.length > schema2.maxItems) {
        add(path, "maxItems", "must contain at most " + schema2.maxItems + " items");
      }
      if (schema2.uniqueItems === true) {
        let duplicate = false;
        for (let i = 0; i < value2.length && !duplicate; i++) {
          for (let j = i + 1; j < value2.length; j++) {
            if (deepEqual(value2[i], value2[j])) {
              add(path, "uniqueItems", "items must be unique (indices " + i + " and " + j + " are equal)");
              duplicate = true;
              break;
            }
          }
        }
      }
      const prefix = Array.isArray(schema2.prefixItems) ? schema2.prefixItems : null;
      const tuple = Array.isArray(schema2.items) ? schema2.items : null;
      if (prefix) {
        for (let i = 0; i < Math.min(value2.length, prefix.length); i++) {
          check(value2[i], prefix[i], formatChildPath(path, i, true), depth + 1, /* @__PURE__ */ new Set());
        }
      }
      if (tuple) {
        for (let i = 0; i < Math.min(value2.length, tuple.length); i++) {
          check(value2[i], tuple[i], formatChildPath(path, i, true), depth + 1, /* @__PURE__ */ new Set());
        }
        if (schema2.additionalItems !== void 0) {
          for (let i = tuple.length; i < value2.length; i++) {
            check(value2[i], schema2.additionalItems, formatChildPath(path, i, true), depth + 1, /* @__PURE__ */ new Set());
          }
        }
      } else if (schema2.items !== void 0) {
        const start = prefix ? prefix.length : 0;
        for (let i = start; i < value2.length; i++) {
          check(value2[i], schema2.items, formatChildPath(path, i, true), depth + 1, /* @__PURE__ */ new Set());
        }
      }
      if (schema2.contains !== void 0) {
        let matched = 0;
        for (let i = 0; i < value2.length; i++) {
          if (probe(value2[i], schema2.contains, formatChildPath(path, i, true), depth + 1)) matched++;
        }
        const minContains = Number.isInteger(schema2.minContains) ? schema2.minContains : 1;
        if (matched < minContains) {
          add(path, "contains", "must contain at least " + minContains + " matching item(s)");
        }
        if (Number.isInteger(schema2.maxContains) && matched > schema2.maxContains) {
          add(path, "maxContains", "must contain at most " + schema2.maxContains + " matching item(s)");
        }
      }
    }
    if (value2 !== null && typeof value2 === "object" && !Array.isArray(value2)) {
      const keys = Object.keys(value2);
      if (Number.isInteger(schema2.minProperties) && keys.length < schema2.minProperties) {
        add(path, "minProperties", "must have at least " + schema2.minProperties + " properties");
      }
      if (Number.isInteger(schema2.maxProperties) && keys.length > schema2.maxProperties) {
        add(path, "maxProperties", "must have at most " + schema2.maxProperties + " properties");
      }
      if (Array.isArray(schema2.required)) {
        for (let i = 0; i < schema2.required.length; i++) {
          const key2 = schema2.required[i];
          if (!Object.prototype.hasOwnProperty.call(value2, key2)) {
            add(path, "required", 'missing required property "' + key2 + '"');
          }
        }
      }
      if (schema2.propertyNames !== void 0) {
        for (let i = 0; i < keys.length; i++) {
          if (!probe(keys[i], schema2.propertyNames, path, depth + 1)) {
            add(path, "propertyNames", 'property name "' + keys[i] + '" is not allowed');
          }
        }
      }
      const properties = schema2.properties && typeof schema2.properties === "object" ? schema2.properties : null;
      const patternProperties = schema2.patternProperties && typeof schema2.patternProperties === "object" ? schema2.patternProperties : null;
      const additional = schema2.additionalProperties;
      for (let i = 0; i < keys.length; i++) {
        const key2 = keys[i];
        const childPath = formatChildPath(path, key2, false);
        let matched = false;
        if (properties && Object.prototype.hasOwnProperty.call(properties, key2)) {
          matched = true;
          check(value2[key2], properties[key2], childPath, depth + 1, /* @__PURE__ */ new Set());
        }
        if (patternProperties) {
          const patterns = Object.keys(patternProperties);
          for (let p = 0; p < patterns.length; p++) {
            try {
              if (new RegExp(patterns[p], "u").test(key2)) {
                matched = true;
                check(value2[key2], patternProperties[patterns[p]], childPath, depth + 1, /* @__PURE__ */ new Set());
              }
            } catch (error) {
            }
          }
        }
        if (!matched && additional !== void 0) {
          if (additional === false) {
            add(childPath, "additionalProperties", 'additional property "' + key2 + '" is not allowed');
          } else {
            check(value2[key2], additional, childPath, depth + 1, /* @__PURE__ */ new Set());
          }
        }
      }
      if (schema2.dependentRequired && typeof schema2.dependentRequired === "object") {
        const triggers = Object.keys(schema2.dependentRequired);
        for (let i = 0; i < triggers.length; i++) {
          const key2 = triggers[i];
          if (!Object.prototype.hasOwnProperty.call(value2, key2)) continue;
          const deps = schema2.dependentRequired[key2];
          if (!Array.isArray(deps)) continue;
          for (let d = 0; d < deps.length; d++) {
            if (!Object.prototype.hasOwnProperty.call(value2, deps[d])) {
              add(path, "dependentRequired", 'property "' + deps[d] + '" is required when "' + key2 + '" is present');
            }
          }
        }
      }
      if (schema2.dependentSchemas && typeof schema2.dependentSchemas === "object") {
        const triggers = Object.keys(schema2.dependentSchemas);
        for (let i = 0; i < triggers.length; i++) {
          const key2 = triggers[i];
          if (!Object.prototype.hasOwnProperty.call(value2, key2)) continue;
          check(value2, schema2.dependentSchemas[key2], path, depth + 1, /* @__PURE__ */ new Set());
        }
      }
      if (schema2.dependencies && typeof schema2.dependencies === "object") {
        const triggers = Object.keys(schema2.dependencies);
        for (let i = 0; i < triggers.length; i++) {
          const key2 = triggers[i];
          if (!Object.prototype.hasOwnProperty.call(value2, key2)) continue;
          const dep = schema2.dependencies[key2];
          if (Array.isArray(dep)) {
            for (let d = 0; d < dep.length; d++) {
              if (!Object.prototype.hasOwnProperty.call(value2, dep[d])) {
                add(path, "dependencies", 'property "' + dep[d] + '" is required when "' + key2 + '" is present');
              }
            }
          } else if (dep && typeof dep === "object") {
            check(value2, dep, path, depth + 1, /* @__PURE__ */ new Set());
          }
        }
      }
    }
    if (Array.isArray(schema2.allOf)) {
      const chain = new Set(refChain || []);
      for (let i = 0; i < schema2.allOf.length; i++) check(value2, schema2.allOf[i], path, depth + 1, new Set(chain));
    }
    if (Array.isArray(schema2.anyOf)) {
      let any = false;
      for (let i = 0; i < schema2.anyOf.length; i++) {
        if (probe(value2, schema2.anyOf[i], path, depth + 1)) {
          any = true;
          break;
        }
      }
      if (!any) add(path, "anyOf", "must match at least one schema in anyOf");
    }
    if (Array.isArray(schema2.oneOf)) {
      let count = 0;
      for (let i = 0; i < schema2.oneOf.length; i++) {
        if (probe(value2, schema2.oneOf[i], path, depth + 1)) count++;
      }
      if (count !== 1) add(path, "oneOf", "must match exactly one schema in oneOf (matched " + count + ")");
    }
    if (schema2.not !== void 0 && probe(value2, schema2.not, path, depth + 1)) {
      add(path, "not", "must not match the schema in not");
    }
    if (schema2.if !== void 0) {
      if (probe(value2, schema2.if, path, depth + 1)) {
        if (schema2.then !== void 0) check(value2, schema2.then, path, depth + 1, /* @__PURE__ */ new Set());
      } else if (schema2.else !== void 0) {
        check(value2, schema2.else, path, depth + 1, /* @__PURE__ */ new Set());
      }
    }
  }
  function probe(value2, schema2, path, depth) {
    const saved = sink;
    const temp = [];
    sink = temp;
    try {
      check(value2, schema2, path, depth, /* @__PURE__ */ new Set());
    } finally {
      sink = saved;
    }
    return temp.length === 0;
  }
  check(value, schema, "$", 0, /* @__PURE__ */ new Set());
  return { valid: errors.length === 0, schemaValid: true, errors, warnings: inspection.warnings };
}

// plugins/schema.js
var MESSAGES7 = {
  en: {
    scTitle: "JSON Schema",
    scToggle: "Schema",
    scPlaceholder: 'Paste a JSON Schema here, e.g. {"type":"object","required":["id"]}',
    scValidate: "Validate",
    scClear: "Clear",
    scLoad: "Load schema file",
    scClose: "Close",
    scValid: "Valid — document matches the schema",
    scInvalid: "{count} schema error(s)",
    scNoSchema: "Paste or load a JSON Schema first",
    scNoDocument: "No document is open to validate",
    scSchemaParse: "Cannot parse the schema: {message}",
    scFileError: "Cannot read the schema file",
    scSummary: "Errors",
    scValidWarn: "Passed with {count} warning(s) — validation may be incomplete",
    scBadSchema: "Invalid JSON Schema: {message}",
    scWarnUnsupported: 'Unsupported keyword "{keyword}" at {path} is ignored; the result may be incomplete',
    scWarnNoConstraints: "This schema has no validation constraints — every JSON document will pass",
    scWarnings: "Warnings",
    scHelp: "Schema syntax and limits",
    scHelpTitle: "Supported schemas & workarounds",
    scHelpSupportedTitle: "Supported",
    scHelpSupported: "draft-07 / 2020-12 practical subset: boolean schemas, type / enum, common numeric / string / array / object constraints, composition and conditionals, and local $ref.",
    scHelpLimitsTitle: "Not supported — use this instead",
    scHelpUnsupported: "Not supported",
    scHelpSupportedMark: "Alternative",
    scHelpRemoteTitle: "Remote $ref",
    scHelpRemoteHint: "A URL or another file cannot be loaded, and validation reports “cannot resolve reference”. Copy the definition into $defs (or definitions) of the same schema, then reference it as #/$defs/name.",
    scHelpUnevalPropsTitle: "unevaluatedProperties",
    scHelpUnevalPropsHint: "Ignored with a warning, so extra fields pass. Merge the rules into the same schema object and use properties + additionalProperties: false.",
    scHelpUnevalItemsTitle: "unevaluatedItems",
    scHelpUnevalItemsHint: "Ignored with a warning. For arrays, use prefixItems + items: false in the same schema object.",
    scHelpYamlTitle: "YAML schemas",
    scHelpYamlHint: "Only JSON Schema is accepted; convert YAML to JSON first.",
    scHelpNote: "additionalProperties only sees properties declared in the same schema object. Do not put it only inside one allOf branch.",
    scWarnHintUnevaluatedProperties: "Ignored: extra fields pass. Use properties + additionalProperties: false in the same schema object.",
    scWarnHintUnevaluatedItems: "Ignored. Use prefixItems + items: false in the same schema object.",
    scErrHintRemoteRef: "Remote or file references are not supported. Move the definition into $defs and use #/$defs/name."
  },
  zh: {
    scTitle: "JSON Schema 校验",
    scToggle: "Schema",
    scPlaceholder: '在此粘贴 JSON Schema，例如 {"type":"object","required":["id"]}',
    scValidate: "校验",
    scClear: "清空",
    scLoad: "选择 Schema 文件",
    scClose: "关闭",
    scValid: "校验通过 — 文档符合 Schema",
    scInvalid: "{count} 个校验错误",
    scNoSchema: "请先粘贴或加载 JSON Schema",
    scNoDocument: "当前没有可校验的文档",
    scSchemaParse: "Schema 解析失败：{message}",
    scFileError: "读取 Schema 文件失败",
    scSummary: "错误列表",
    scValidWarn: "校验通过，但有 {count} 条提示 — 结果可能不完整",
    scBadSchema: "JSON Schema 无效：{message}",
    scWarnUnsupported: "Schema 包含未支持的校验关键字 “{keyword}”（位于 {path}），已忽略，校验结果可能不完整",
    scWarnNoConstraints: "该 Schema 没有任何校验约束 —— 任何 JSON 都会通过校验",
    scWarnings: "提示",
    scHelp: "Schema 写法与限制",
    scHelpTitle: "支持的 Schema 与限制替代",
    scHelpSupportedTitle: "支持",
    scHelpSupported: "draft-07 / 2020-12 实用子集：布尔 Schema、类型 / 枚举、数值 / 字符串 / 数组 / 对象常见约束、组合与条件关键字、本地 $ref。",
    scHelpLimitsTitle: "不支持 — 可以这样替代",
    scHelpUnsupported: "不支持",
    scHelpSupportedMark: "替代写法",
    scHelpRemoteTitle: "远程 $ref",
    scHelpRemoteHint: "网址或另一份文件无法读取，校验会报 “cannot resolve reference”。把定义复制进同一份 Schema 的 $defs（或 definitions），改用本地引用 #/$defs/name。",
    scHelpUnevalPropsTitle: "unevaluatedProperties",
    scHelpUnevalPropsHint: "会被忽略并给出警告，多余字段仍会通过。把规则合并到同一层对象 Schema，用 properties + additionalProperties: false。",
    scHelpUnevalItemsTitle: "unevaluatedItems",
    scHelpUnevalItemsHint: "会被忽略并给出警告。数组在同一层用 prefixItems + items: false。",
    scHelpYamlTitle: "YAML Schema",
    scHelpYamlHint: "只接受 JSON Schema，请先把 YAML 转成 JSON。",
    scHelpNote: "additionalProperties 只看同一层声明的 properties，不要只放进某个 allOf 分支。",
    scWarnHintUnevaluatedProperties: "已忽略：多余字段会通过。请在同一层用 properties + additionalProperties: false。",
    scWarnHintUnevaluatedItems: "已忽略。请在同一层用 prefixItems + items: false。",
    scErrHintRemoteRef: "不支持网址或文件引用：把定义放进本地 $defs，改用 #/$defs/name。"
  }
};
var SCHEMA_HELP_LIMITS = [
  {
    id: "remote-ref",
    title: "scHelpRemoteTitle",
    bad: ['"$ref": "https://…/user.json"'],
    good: ['"$ref": "#/$defs/user"'],
    hint: "scHelpRemoteHint"
  },
  {
    id: "unevaluated-properties",
    title: "scHelpUnevalPropsTitle",
    bad: ["unevaluatedProperties: false"],
    good: ["properties + additionalProperties: false"],
    hint: "scHelpUnevalPropsHint"
  },
  {
    id: "unevaluated-items",
    title: "scHelpUnevalItemsTitle",
    bad: ["unevaluatedItems: false"],
    good: ["prefixItems + items: false"],
    hint: "scHelpUnevalItemsHint"
  },
  { id: "yaml", title: "scHelpYamlTitle", bad: [], hint: "scHelpYamlHint" }
];
function isUnresolvedRefError(error) {
  return Boolean(error) && /^cannot resolve reference\b/.test(String(error.message || ""));
}
function readFileText2(file, done) {
  if (!file) return;
  if (typeof file.text === "function") {
    Promise.resolve(file.text()).then(
      (text2) => done(String(text2 || "")),
      (error) => done(null, error || new Error("read failed"))
    );
    return;
  }
  if (typeof FileReader !== "function") {
    done(null, new Error("FileReader unavailable"));
    return;
  }
  const reader = new FileReader();
  reader.onload = () => done(String(reader.result || ""));
  reader.onerror = () => done(null, reader.error || new Error("read failed"));
  reader.readAsText(file);
}
var schema_default = {
  id: "schema",
  title: { zh: "JSON Schema 校验", en: "JSON Schema validation" },
  description: {
    zh: "使用 JSON Schema 校验当前文档，并在面板中列出错误、点击定位节点",
    en: "Validate the open document against a JSON Schema and jump to errors from the panel"
  },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const React10 = core.React;
    const { useEffect, useRef, useState } = React10;
    const disposeLocale = core.locale.add(MESSAGES7);
    const stopStyles = core.styles.add(`
.${C2}-schema{position:relative;flex:none;display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:12px}
.${C2}-schema-head{display:flex;align-items:center;gap:6px;min-width:0}
.${C2}-schema-title{flex:1 1 auto;min-width:0;font-size:11px;font-weight:600;color:var(--jt-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${C2}-schema-help{width:20px;height:20px;padding:0;border-radius:50%;font-weight:600;line-height:1}
.${C2}-schema-help[aria-expanded="true"]{border-color:var(--jt-brand-primary);background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C2}-schema-helpbody{position:absolute;top:34px;right:10px;z-index:40;width:min(360px,calc(100vw - 24px));max-height:min(380px,60vh);overflow:auto;padding:8px 10px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);color:var(--jt-label-primary);font-size:11px;line-height:1.45;text-align:left;white-space:normal}
.${C2}-schema-helpheading{font-size:11.5px;font-weight:600;margin-bottom:6px}
.${C2}-schema-helptitle{font-size:11px;font-weight:600;margin-bottom:2px}
.${C2}-schema-helptext{font-size:10.5px;line-height:1.45;color:var(--jt-label-secondary)}
.${C2}-schema-helplimits{margin-top:8px;padding-top:6px;border-top:1px solid var(--jt-border-l1)}
.${C2}-schema-helplimit{display:flex;flex-direction:column;gap:2px;padding:4px 0}
.${C2}-schema-helplimit+.${C2}-schema-helplimit{border-top:1px dashed var(--jt-border-l1)}
.${C2}-schema-helplimitname{font-size:11px;font-weight:600;color:var(--jt-label-primary)}
.${C2}-schema-helplimitsamples{display:flex;flex-wrap:wrap;gap:2px 8px;align-items:center;min-width:0}
.${C2}-schema-helplimititem{display:inline-flex;align-items:center;gap:3px;min-width:0;max-width:100%}
.${C2}-schema-helpmark{flex:none;font-size:10px;line-height:1.2}
.${C2}-schema-helpmark[data-mark="bad"]{color:var(--jt-state-error-primary,#d1242f)}
.${C2}-schema-helpmark[data-mark="good"]{color:var(--jt-state-success-primary,#2da44e)}
.${C2}-schema-helpcode{padding:0 3px;border-radius:3px;background:var(--jt-bg-layer-2);color:var(--jt-brand-primary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;white-space:pre-wrap;overflow-wrap:anywhere}
.${C2}-schema-helpcode-bad{text-decoration:line-through;color:var(--jt-label-secondary)}
.${C2}-schema-helphint{font-size:10.5px;line-height:1.45;color:var(--jt-label-secondary)}
.${C2}-schema-helpnote{margin-top:6px;padding-top:6px;border-top:1px solid var(--jt-border-l1);color:var(--jt-label-secondary);font-size:10.5px}
.${C2}-schema-actions{display:flex;flex-wrap:wrap;align-items:center;gap:5px}
.${C2}-schema-btn{height:22px;padding:0 7px;border:1px solid var(--jt-border-l1);border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;cursor:pointer;white-space:nowrap}
.${C2}-schema-btn:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C2}-schema-btn[data-primary="true"]{border-color:var(--jt-brand-primary);color:var(--jt-brand-primary)}
.${C2}-schema-input{width:100%;min-height:64px;max-height:150px;resize:vertical;box-sizing:border-box;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:inherit;font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:11px;line-height:1.45;padding:5px 7px}
.${C2}-schema-input::placeholder{color:var(--jt-label-tertiary)}
.${C2}-schema-status{font-size:11px;line-height:1.4}
.${C2}-schema-ok{color:var(--jt-state-success-primary,#2da44e)}
.${C2}-schema-bad{color:var(--jt-state-error-primary,#d1242f)}
.${C2}-schema-warn{color:var(--jt-state-warning-primary,#b26a00)}
.${C2}-schema-warnings{display:flex;flex-direction:column;gap:2px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);padding:4px}
.${C2}-schema-warning{font-size:10.5px;line-height:1.4;color:var(--jt-state-warning-primary,#b26a00);padding:2px 4px}
.${C2}-schema-warning-hint{display:block;margin-top:1px;color:var(--jt-label-secondary);font-size:10px}
.${C2}-schema-errors{display:flex;flex-direction:column;gap:2px;max-height:170px;overflow:auto;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);padding:4px}
.${C2}-schema-error{display:flex;flex-direction:column;gap:1px;width:100%;text-align:left;border:0;border-radius:3px;background:transparent;color:inherit;font:inherit;font-size:11px;padding:4px 6px;cursor:pointer}
.${C2}-schema-error:hover{background:var(--jt-bg-layer-2)}
.${C2}-schema-error-path{font-family:var(--jt-font-mono,ui-monospace,monospace);font-size:10.5px;color:var(--jt-brand-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${C2}-schema-error-msg{font-size:10.5px;color:var(--jt-label-secondary);line-height:1.4}
.${C2}-schema-error-hint{display:block;margin-top:1px;color:var(--jt-label-secondary);font-size:10px;line-height:1.4}
.${C2}-schema-file{display:none}
`);
    const saved = core.getSavedState();
    const state = {
      open: false,
      helpOpen: false,
      schemaText: saved && typeof saved.schemaText === "string" ? saved.schemaText : "",
      result: null,
      schemaError: "",
      busy: false,
      listeners: /* @__PURE__ */ new Set()
    };
    const emit = () => {
      for (const listener of Array.from(state.listeners)) {
        try {
          listener();
        } catch (error) {
        }
      }
    };
    const setState = (patch) => {
      Object.assign(state, patch);
      emit();
    };
    function useSchemaState() {
      const [, force] = useState(0);
      useEffect(() => {
        const listener = () => force((value) => value + 1);
        state.listeners.add(listener);
        return () => {
          state.listeners.delete(listener);
        };
      }, []);
      return state;
    }
    const validate = (t, text2) => {
      const trimmed = String(text2 == null ? state.schemaText : text2).trim();
      if (!trimmed) {
        setState({ schemaError: t("scNoSchema"), result: null });
        return;
      }
      let schema;
      try {
        schema = JSON.parse(trimmed);
      } catch (error) {
        setState({
          schemaError: t("scSchemaParse").split("{message}").join(error && error.message ? error.message : String(error)),
          result: null
        });
        return;
      }
      const tree = core.getTree();
      if (!tree || !tree.nodes || !tree.nodes[tree.rootId]) {
        setState({ schemaError: t("scNoDocument"), result: null });
        return;
      }
      const value = tree.nodes[tree.rootId].value;
      let result;
      try {
        result = validateJsonSchema(value, schema);
      } catch (error) {
        setState({ schemaError: error && error.message ? String(error.message) : "validation failed", result: null });
        return;
      }
      if (result.schemaValid === false) {
        const detail = result.errors && result.errors.length ? result.errors.map((item) => item.path + ": " + item.message).join("; ") : "invalid schema";
        setState({
          schemaError: t("scBadSchema").split("{message}").join(detail),
          result: null
        });
        return;
      }
      setState({ schemaError: "", result });
      core.patchState({ schemaText: trimmed });
    };
    const readSchemaFile = (file, t) => {
      readFileText2(file, (text2, error) => {
        if (error || text2 == null) {
          setState({ schemaError: t("scFileError"), result: null });
          return;
        }
        setState({ schemaText: text2, result: null, schemaError: "" });
        validate(t, text2);
      });
    };
    function SchemaButton() {
      useSchemaState();
      const t = core.translate;
      return h8(
        "button",
        {
          type: "button",
          className: C2 + "-btn",
          "data-schema-toggle": "true",
          "aria-pressed": state.open ? "true" : "false",
          "data-active": state.open ? "true" : "false",
          title: t("scTitle"),
          onClick: () => setState({ open: !state.open, helpOpen: false })
        },
        t("scToggle")
      );
    }
    function SchemaPanel() {
      useSchemaState();
      const t = core.translate;
      const fileRef = useRef(null);
      const panelRef = useRef(null);
      useEffect(() => {
        if (!state.open || !state.helpOpen) return void 0;
        const onPointer = (event) => {
          if (panelRef.current && !panelRef.current.contains(event.target)) {
            setState({ helpOpen: false });
          }
        };
        const onKey = (event) => {
          if (event.key === "Escape") setState({ helpOpen: false });
        };
        document.addEventListener("mousedown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
          document.removeEventListener("mousedown", onPointer);
          document.removeEventListener("keydown", onKey);
        };
      }, [state.open, state.helpOpen]);
      if (!state.open) return null;
      const result = state.result;
      const warningText = (warning) => {
        if (!warning) return "";
        if (warning.code === "unsupported") {
          return t("scWarnUnsupported").split("{keyword}").join(warning.keyword || "").split("{path}").join(warning.path || "$");
        }
        if (warning.code === "no-constraints") return t("scWarnNoConstraints");
        return warning.message || "";
      };
      const warningHint = (warning) => {
        if (!warning || warning.code !== "unsupported") return "";
        if (warning.keyword === "unevaluatedProperties") return t("scWarnHintUnevaluatedProperties");
        if (warning.keyword === "unevaluatedItems") return t("scWarnHintUnevaluatedItems");
        return "";
      };
      const warnings = result && Array.isArray(result.warnings) ? result.warnings : [];
      let status = null;
      if (state.schemaError) {
        status = h8(
          "div",
          { className: C2 + "-schema-status " + C2 + "-schema-bad", "data-schema-error": "true" },
          state.schemaError
        );
      } else if (result) {
        if (result.valid && warnings.length > 0) {
          status = h8(
            "div",
            {
              className: C2 + "-schema-status " + C2 + "-schema-warn",
              "data-schema-valid": "true",
              "data-schema-warn": "true"
            },
            "! " + t("scValidWarn").split("{count}").join(String(warnings.length))
          );
        } else {
          status = result.valid ? h8(
            "div",
            { className: C2 + "-schema-status " + C2 + "-schema-ok", "data-schema-valid": "true" },
            "✓ " + t("scValid")
          ) : h8(
            "div",
            { className: C2 + "-schema-status " + C2 + "-schema-bad", "data-schema-invalid": "true" },
            t("scInvalid").split("{count}").join(String(result.errors.length))
          );
        }
      }
      const errorList = result && !result.valid && !state.schemaError ? h8(
        "div",
        { className: C2 + "-schema-errors", role: "list", "aria-label": t("scSummary") },
        result.errors.map(
          (error, index) => h8(
            "button",
            {
              key: String(index) + ":" + error.path + ":" + error.keyword,
              type: "button",
              role: "listitem",
              className: C2 + "-schema-error",
              "data-schema-error-item": "true",
              "data-schema-path": error.path,
              "data-schema-keyword": error.keyword,
              title: error.path + " — " + error.message,
              onClick: () => {
                try {
                  core.selectPath(error.path);
                } catch (ignore) {
                }
              }
            },
            h8("span", { className: C2 + "-schema-error-path" }, error.path),
            h8("span", { className: C2 + "-schema-error-msg" }, error.message),
            isUnresolvedRefError(error) ? h8(
              "span",
              {
                className: C2 + "-schema-error-hint",
                "data-schema-error-hint": "true"
              },
              t("scErrHintRemoteRef")
            ) : null
          )
        )
      ) : null;
      const warningList = warnings.length ? h8(
        "div",
        {
          className: C2 + "-schema-warnings",
          role: "list",
          "aria-label": t("scWarnings"),
          "data-schema-warnings": "true"
        },
        warnings.map(
          (warning, index) => h8(
            "div",
            {
              key: "w:" + String(index) + ":" + (warning.keyword || "") + ":" + (warning.path || ""),
              role: "listitem",
              className: C2 + "-schema-warning",
              "data-schema-warning": warning.code || "warning",
              "data-schema-keyword": warning.keyword || ""
            },
            warningText(warning),
            warningHint(warning) ? h8(
              "span",
              {
                className: C2 + "-schema-warning-hint",
                "data-schema-warning-hint": "true"
              },
              warningHint(warning)
            ) : null
          )
        )
      ) : null;
      const helpCode = (code, kind) => {
        const bad = kind === "bad";
        return h8(
          "span",
          { key: kind + ":" + code, className: C2 + "-schema-helplimititem" },
          h8(
            "span",
            {
              className: C2 + "-schema-helpmark",
              "data-mark": bad ? "bad" : "good",
              "aria-hidden": "true"
            },
            bad ? "✗" : "✓"
          ),
          h8(
            "code",
            {
              className: C2 + "-schema-helpcode" + (bad ? " " + C2 + "-schema-helpcode-bad" : ""),
              "data-schema-help-bad": bad ? "true" : void 0,
              "data-schema-help-good": bad ? void 0 : "true",
              title: t(bad ? "scHelpUnsupported" : "scHelpSupportedMark")
            },
            code
          )
        );
      };
      const helpBody = state.helpOpen ? h8(
        "div",
        {
          className: C2 + "-schema-helpbody",
          "data-schema-help-panel": "true",
          role: "dialog",
          "aria-label": t("scHelpTitle")
        },
        h8("div", { className: C2 + "-schema-helpheading" }, t("scHelpTitle")),
        h8(
          "div",
          { className: C2 + "-schema-helpsection", "data-schema-help-supported": "true" },
          h8("div", { className: C2 + "-schema-helptitle" }, t("scHelpSupportedTitle")),
          h8("div", { className: C2 + "-schema-helptext" }, t("scHelpSupported"))
        ),
        h8(
          "div",
          { className: C2 + "-schema-helplimits", "data-schema-help-limits": "true" },
          h8("div", { className: C2 + "-schema-helptitle" }, t("scHelpLimitsTitle")),
          SCHEMA_HELP_LIMITS.map(
            (limit) => h8(
              "div",
              {
                key: limit.id,
                className: C2 + "-schema-helplimit",
                "data-schema-help-limit": limit.id
              },
              h8("div", { className: C2 + "-schema-helplimitname" }, t(limit.title)),
              limit.bad.length || limit.good && limit.good.length ? h8(
                "div",
                { className: C2 + "-schema-helplimitsamples" },
                limit.bad.map((code) => helpCode(code, "bad")),
                (limit.good || []).map((code) => helpCode(code, "good"))
              ) : null,
              h8("div", { className: C2 + "-schema-helphint" }, t(limit.hint))
            )
          )
        ),
        h8("div", { className: C2 + "-schema-helpnote" }, t("scHelpNote"))
      ) : null;
      return h8(
        "div",
        { className: C2 + "-schema", "data-schema-panel": "true", ref: panelRef },
        helpBody,
        h8(
          "div",
          { className: C2 + "-schema-head" },
          h8("span", { className: C2 + "-schema-title", title: t("scTitle") }, t("scTitle")),
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-schema-btn " + C2 + "-schema-help",
              "data-schema-help": "true",
              title: t("scHelp"),
              "aria-label": t("scHelp"),
              "aria-haspopup": "dialog",
              "aria-expanded": state.helpOpen ? "true" : "false",
              onClick: () => setState({ helpOpen: !state.helpOpen })
            },
            "?"
          ),
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-schema-btn",
              "data-schema-close": "true",
              "aria-label": t("scClose"),
              onClick: () => setState({ open: false, helpOpen: false })
            },
            "×"
          )
        ),
        h8(
          "div",
          { className: C2 + "-schema-actions" },
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-schema-btn",
              "data-primary": "true",
              "data-schema-validate": "true",
              onClick: () => validate(t)
            },
            t("scValidate")
          ),
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-schema-btn",
              "data-schema-pick": "true",
              onClick: () => {
                if (fileRef.current && typeof fileRef.current.click === "function") fileRef.current.click();
              }
            },
            t("scLoad")
          ),
          h8(
            "button",
            {
              type: "button",
              className: C2 + "-schema-btn",
              "data-schema-clear": "true",
              onClick: () => setState({ schemaText: "", result: null, schemaError: "" })
            },
            t("scClear")
          ),
          h8("input", {
            type: "file",
            ref: fileRef,
            className: C2 + "-schema-file",
            "data-schema-file": "true",
            accept: ".json,.schema.json,application/schema+json,application/json,text/plain",
            onChange: (event) => {
              const input = event && event.target;
              const file = input && input.files && input.files[0];
              if (file) readSchemaFile(file, t);
              if (input) input.value = "";
            }
          })
        ),
        h8("textarea", {
          className: C2 + "-schema-input",
          "data-schema-input": "true",
          "aria-label": t("scPlaceholder"),
          placeholder: t("scPlaceholder"),
          spellCheck: false,
          value: state.schemaText,
          onChange: (event) => setState({ schemaText: event.target.value, result: null, schemaError: "" }),
          onBlur: () => {
            if (state.schemaText.trim()) core.patchState({ schemaText: state.schemaText.trim() });
          }
        }),
        status,
        errorList,
        warningList
      );
    }
    const stopToolbar = core.toolbar.add({
      id: "schema-toggle",
      group: "more",
      order: 20,
      collapsible: true,
      render: () => h8(SchemaButton)
    });
    const stopPanel = core.panels.add({
      id: "schema-panel",
      render: () => h8(SchemaPanel)
    });
    return () => {
      try {
        stopPanel();
      } catch (error) {
      }
      try {
        stopToolbar();
      } catch (error) {
      }
      try {
        stopStyles();
      } catch (error) {
      }
      try {
        disposeLocale();
      } catch (error) {
      }
    };
  }
};

// src/models/typegen-model.js
var SCHEMA_DIALECT = "https://json-schema.org/draft/2020-12/schema";
var IDENTIFIER3 = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
var ORDER = { string: 0, number: 1, boolean: 2, array: 3, object: 4, null: 5 };
function inferType(value) {
  if (value === null) return { kind: "null" };
  if (Array.isArray(value)) {
    const element = value.reduce((acc, item) => mergeTypes(acc, inferType(item)), null);
    return { kind: "array", element: element || { kind: "unknown" } };
  }
  const kind = typeof value;
  if (kind === "string" || kind === "number" || kind === "boolean") return { kind };
  if (kind !== "object") return { kind: "unknown" };
  return {
    kind: "object",
    fields: Object.keys(value).map((key2) => ({ key: key2, optional: false, type: inferType(value[key2]) }))
  };
}
function mergeObjects(left, right) {
  const remaining = new Map(right.fields.map((field) => [field.key, field]));
  const fields = left.fields.map((field) => {
    const other = remaining.get(field.key);
    remaining.delete(field.key);
    if (!other) return { ...field, optional: true };
    return {
      key: field.key,
      optional: field.optional || other.optional,
      type: mergeTypes(field.type, other.type)
    };
  });
  for (const field of right.fields) {
    if (remaining.has(field.key)) fields.push({ ...field, optional: true });
  }
  return { kind: "object", fields };
}
function mergeTypes(left, right) {
  if (left == null) return right || { kind: "unknown" };
  if (right == null) return left;
  const variants = [];
  const collect = (type) => {
    if (type.kind === "union") variants.push(...type.variants);
    else variants.push(type);
  };
  collect(left);
  collect(right);
  const scalars = /* @__PURE__ */ new Map();
  let array = null;
  let object = null;
  for (const variant of variants) {
    if (variant.kind === "unknown") continue;
    if (variant.kind === "array") {
      array = array ? { kind: "array", element: mergeTypes(array.element, variant.element) } : variant;
    } else if (variant.kind === "object") {
      object = object ? mergeObjects(object, variant) : variant;
    } else {
      scalars.set(variant.kind, variant);
    }
  }
  const merged = [...scalars.values()];
  if (array) merged.push(array);
  if (object) merged.push(object);
  if (merged.length === 0) return { kind: "unknown" };
  merged.sort((a, b) => ORDER[a.kind] - ORDER[b.kind]);
  return merged.length === 1 ? merged[0] : { kind: "union", variants: merged };
}
function words(raw) {
  return String(raw).replace(/[^A-Za-z0-9]+/g, " ").trim().split(/\s+/).filter(Boolean);
}
function toTypeName(raw, fallback = "Root") {
  let name = words(raw).map((word) => word[0].toUpperCase() + word.slice(1)).join("");
  if (!name) name = fallback;
  if (/^[0-9]/.test(name)) name = "T" + name;
  return name;
}
function planTypes(rootType, rawName) {
  const rootName = toTypeName(rawName == null ? "Root" : rawName);
  const used = /* @__PURE__ */ new Set([rootName]);
  const names = /* @__PURE__ */ new WeakMap();
  const definitions = [];
  function unique(suggested) {
    const base = toTypeName(suggested, "Item");
    let name = base;
    for (let n = 2; used.has(name); n += 1) name = base + n;
    used.add(name);
    return name;
  }
  function visit2(type, suggested) {
    if (type.kind === "object") {
      const name = unique(suggested);
      names.set(type, name);
      definitions.push({ name, node: type });
      for (const field of type.fields) {
        const part = words(field.key).map((word) => word[0].toUpperCase() + word.slice(1)).join("") || "Field";
        visit2(field.type, name + part);
      }
    } else if (type.kind === "array") {
      visit2(type.element, suggested + "Item");
    } else if (type.kind === "union") {
      for (const variant of type.variants) visit2(variant, suggested);
    }
  }
  const rootIsObject = rootType.kind === "object";
  if (rootIsObject) {
    names.set(rootType, rootName);
    definitions.push({ name: rootName, node: rootType });
    for (const field of rootType.fields) {
      const part = words(field.key).map((word) => word[0].toUpperCase() + word.slice(1)).join("") || "Field";
      visit2(field.type, rootName + part);
    }
  } else {
    visit2(rootType, rootName);
  }
  return { rootName, rootIsObject, names, definitions };
}
function propertyKey(key2) {
  return IDENTIFIER3.test(key2) ? key2 : JSON.stringify(key2);
}
function tsType(type, plan) {
  switch (type.kind) {
    case "array":
      return "Array<" + tsType(type.element, plan) + ">";
    case "object":
      return plan.names.get(type);
    case "union":
      return type.variants.map((variant) => tsType(variant, plan)).join(" | ");
    default:
      return type.kind;
  }
}
function generateTypeScript(value, options = {}) {
  const rootType = inferType(value);
  const plan = planTypes(rootType, options && options.name);
  const parts = [];
  for (const { name, node } of plan.definitions) {
    const lines = [];
    for (const field of node.fields) {
      lines.push("  " + propertyKey(field.key) + (field.optional ? "?" : "") + ": " + tsType(field.type, plan) + ";");
    }
    if (lines.length === 0) lines.push("  [key: string]: unknown;");
    parts.push("export interface " + name + " {\n" + lines.join("\n") + "\n}");
  }
  if (!plan.rootIsObject) {
    parts.unshift("export type " + plan.rootName + " = " + tsType(rootType, plan) + ";");
  }
  return parts.join("\n\n") + "\n";
}
function schemaType(type, plan, inline) {
  switch (type.kind) {
    case "object": {
      if (!inline) return { $ref: "#/$defs/" + plan.names.get(type) };
      const properties = /* @__PURE__ */ Object.create(null);
      const required = [];
      for (const field of type.fields) {
        properties[field.key] = schemaType(field.type, plan, false);
        if (!field.optional) required.push(field.key);
      }
      const schema = { type: "object" };
      if (type.fields.length > 0) {
        schema.properties = properties;
        if (required.length > 0) schema.required = required;
      }
      return schema;
    }
    case "array":
      return { type: "array", items: schemaType(type.element, plan, false) };
    case "union": {
      const primitive = type.variants.every(
        (variant) => ["string", "number", "boolean", "null"].includes(variant.kind)
      );
      if (primitive) return { type: type.variants.map((variant) => variant.kind) };
      return { anyOf: type.variants.map((variant) => schemaType(variant, plan, false)) };
    }
    case "unknown":
      return {};
    default:
      return { type: type.kind };
  }
}
function generateJsonSchema(value, options = {}) {
  const rootType = inferType(value);
  const plan = planTypes(rootType, options && options.name);
  const body = schemaType(rootType, plan, plan.rootIsObject);
  const schema = { $schema: SCHEMA_DIALECT, title: plan.rootName, ...body };
  const defs = /* @__PURE__ */ Object.create(null);
  for (const { name, node } of plan.definitions) {
    if (node === rootType && plan.rootIsObject) continue;
    defs[name] = schemaType(node, plan, true);
  }
  if (Object.keys(defs).length > 0) schema.$defs = defs;
  return JSON.stringify(schema, null, 2) + "\n";
}

// plugins/typegen.js
var MESSAGES8 = {
  en: {
    tgTitle: "Generate types",
    tgButton: "Types",
    tgTooltip: "Generate TypeScript interfaces / JSON Schema from the root or selected subtree",
    tgScope: "Scope",
    tgRoot: "Root value",
    tgSelected: "Selected subtree",
    tgSelectionHint: "Select a tree node first",
    tgFormat: "Format",
    tgSource: "Source",
    tgHint: "Fields missing from some samples become optional; null stays its own type.",
    tgCopy: "Copy",
    tgDownload: "Download",
    tgClose: "Close type generation",
    tgCopied: "Copied to clipboard",
    tgCopyFailed: "Copy failed; select the code manually",
    tgDownloaded: "Downloaded",
    tgDownloadCopied: "Download unavailable; copied to clipboard",
    tgDownloadFailed: "Download unavailable and copy failed; select the code manually",
    tgError: "Type generation failed"
  },
  zh: {
    tgTitle: "类型生成",
    tgButton: "类型",
    tgTooltip: "从当前根值或选中子树生成 TypeScript interface / JSON Schema",
    tgScope: "数据范围",
    tgRoot: "根值",
    tgSelected: "选中子树",
    tgSelectionHint: "请先在树中选择节点",
    tgFormat: "输出格式",
    tgSource: "来源",
    tgHint: "缺席于部分样本的字段自动标为可选；null 单独保留为类型。",
    tgCopy: "复制",
    tgDownload: "下载",
    tgClose: "关闭类型生成",
    tgCopied: "已复制到剪贴板",
    tgCopyFailed: "复制失败，请手动选择代码",
    tgDownloaded: "已下载",
    tgDownloadCopied: "下载不可用，已复制到剪贴板",
    tgDownloadFailed: "下载不可用且复制失败，请手动选择代码",
    tgError: "生成类型失败"
  }
};
function tryDownload3(fileName, text2, mime) {
  try {
    if (typeof document === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined" || typeof URL.createObjectURL !== "function")
      return false;
    const url = URL.createObjectURL(new Blob([text2], { type: mime + ";charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (typeof URL.revokeObjectURL === "function") setTimeout(() => URL.revokeObjectURL(url), 1e3);
    return true;
  } catch (error) {
    return false;
  }
}
function fileBase2(context, core) {
  let source = typeof context.storageKey === "string" && context.storageKey ? context.storageKey : "";
  if (!source && typeof core.getStorageKey === "function") source = String(core.getStorageKey() || "");
  const clean = source.split(/[\\/]/).pop() || "document.json";
  return clean.replace(/\.(json|jsonc|json5|jsonl|ndjson)$/i, "") || "document";
}
function fileSegment(value) {
  return String(value == null ? "" : value).replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);
}
var typegen_default = {
  id: "typegen",
  title: { zh: "类型生成", en: "Type generation" },
  description: {
    zh: "从当前根值或选中子树一键生成 TypeScript interface 或 JSON Schema，处理可选字段、null、联合类型与对象数组合并，支持复制和下载",
    en: "Generate TypeScript interfaces or JSON Schema from the current root value or selected subtree, handling optional fields, null, unions and merged object arrays, with copy and download"
  },
  activate(core) {
    const h8 = core.h;
    const C2 = core.prefix;
    const React10 = core.React;
    const { useState, useEffect, useMemo, useSyncExternalStore } = React10;
    const disposeLocale = core.locale.add(MESSAGES8);
    const stopStyles = core.styles.add(`
.${C2}-tg{font-size:11.5px;color:var(--jt-label-primary)}
.${C2}-tg-bar{display:flex;flex-direction:column;gap:6px;width:100%;min-width:0}
.${C2}-tg-group{display:inline-flex;align-items:center;gap:6px;min-width:0}
.${C2}-tg-label{color:var(--jt-label-tertiary);font-size:10.5px;white-space:nowrap}
.${C2}-tg-seg{display:inline-flex;align-items:center;gap:2px;padding:2px;border:1px solid var(--jt-border-l1);border-radius:7px;background:var(--jt-bg-layer-2)}
.${C2}-tg-seg button{height:22px;padding:0 8px;border:0;border-radius:5px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;white-space:nowrap;cursor:pointer}
.${C2}-tg-seg button:hover:not(:disabled){color:var(--jt-label-primary)}
.${C2}-tg-seg button[data-active="true"]{background:color-mix(in srgb,var(--jt-brand-primary) 15%,var(--jt-bg-base));color:var(--jt-brand-primary);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.${C2}-tg-seg button:disabled{opacity:.4;cursor:not-allowed}
.${C2}-tg-seg button:focus-visible,.${C2}-tg-action:focus-visible,.${C2}-tg-code:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C2}-tg-action{display:inline-flex;align-items:center;justify-content:center;height:24px;padding:0 10px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:11px;white-space:nowrap;cursor:pointer}
.${C2}-tg-action:hover:not(:disabled){border-color:var(--jt-border-l2);background:var(--jt-bg-layer-2)}
.${C2}-tg-action[data-kind="primary"]{border-color:var(--jt-brand-primary);background:var(--jt-brand-primary);color:var(--jt-bg-base);font-weight:600}
.${C2}-tg-action[data-kind="primary"]:hover:not(:disabled){border-color:var(--jt-brand-primary);background:var(--jt-brand-primary);filter:brightness(1.06)}
.${C2}-tg-action:disabled{opacity:.45;cursor:not-allowed}
.${C2}-tg-meta{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px;min-width:0;color:var(--jt-label-tertiary);font-size:10.5px;line-height:1.5}
.${C2}-tg-source{display:inline-flex;align-items:baseline;gap:5px;min-width:0;max-width:100%}
.${C2}-tg-source code{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:min(52vw,520px);padding:1px 5px;border-radius:4px;background:var(--jt-bg-layer-2);color:var(--jt-label-secondary);font:10.5px var(--jt-font-mono)}
.${C2}-tg-hint{min-width:0}
.${C2}-tg-body{padding:8px 10px}
.${C2}-tg-code{display:block;margin:0;padding:10px 12px;min-height:140px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:12px/1.55 var(--jt-font-mono);white-space:pre;tab-size:2;user-select:text;cursor:text}
.${C2}-tg .${C2}-resultstatus[data-error="false"]{color:var(--jt-state-success-primary)}
@media (max-width:560px){.${C2}-tg-hint{display:none}}
`);
    function ToggleButton() {
      const state = useSyncExternalStore(core.results.subscribe, core.results.getState, core.results.getState);
      const isOpen = state.activeId === "typegen" && !state.collapsed;
      const t = core.translate;
      return h8(
        "button",
        {
          type: "button",
          className: C2 + "-btn",
          "data-typegen-toggle": "true",
          "aria-pressed": isOpen ? "true" : "false",
          "aria-expanded": isOpen ? "true" : "false",
          "aria-controls": C2 + "-typegen-panel",
          "data-active": isOpen ? "true" : "false",
          title: t("tgTooltip"),
          onClick: () => {
            if (isOpen) core.results.collapse();
            else core.results.activate("typegen");
          }
        },
        h8(
          "span",
          { "aria-hidden": "true", style: { color: isOpen ? "inherit" : "var(--jt-brand-primary)", fontWeight: 700 } },
          "{ }"
        ),
        h8("span", { className: C2 + "-btn-label" }, t("tgButton"))
      );
    }
    function TypegenEditor({ context }) {
      const t = core.translate;
      const [format2, setFormat] = useState("typescript");
      const [scopeMode, setScopeMode] = useState("auto");
      const [notice, setNotice] = useState(null);
      const tree = context.tree;
      const rootValue = tree && tree.nodes && tree.nodes[tree.rootId] ? tree.nodes[tree.rootId].value : void 0;
      const selectedNode = context.selectedNode || null;
      const selectedValue = selectedNode ? selectedNode.value : void 0;
      const effectiveScope = scopeMode === "root" ? "root" : scopeMode === "selected" && selectedNode ? "selected" : scopeMode === "auto" && selectedNode ? "selected" : "root";
      const value = effectiveScope === "selected" ? selectedValue : rootValue;
      const sourcePath = effectiveScope === "selected" ? context.selectedPath || "$" : "$";
      const generated = useMemo(() => {
        try {
          const text3 = format2 === "typescript" ? generateTypeScript(value) : generateJsonSchema(value);
          return { text: text3, error: "" };
        } catch (error2) {
          return { text: "", error: error2 && error2.message ? error2.message : String(error2) };
        }
      }, [tree, value, format2]);
      const text2 = generated.text;
      const error = generated.error;
      useEffect(() => {
        setNotice(null);
      }, [text2]);
      if (!tree) return null;
      const chooseFormat = (next) => {
        setFormat(next);
      };
      const handleCopy = () => {
        let ok;
        try {
          ok = !!core.copy(text2);
        } catch (copyError) {
          ok = false;
        }
        setNotice({ ok, key: ok ? "tgCopied" : "tgCopyFailed" });
      };
      const handleDownload = () => {
        const base = fileBase2(context, core);
        let suffix = "";
        if (effectiveScope === "selected") {
          const segment2 = fileSegment(selectedNode && selectedNode.key);
          suffix = segment2 ? "." + segment2 : ".selected";
        }
        const fileName = base + suffix + (format2 === "typescript" ? ".ts" : ".schema.json");
        const mime = format2 === "typescript" ? "text/typescript" : "application/schema+json";
        if (tryDownload3(fileName, text2, mime)) {
          setNotice({ ok: true, key: "tgDownloaded" });
          return;
        }
        let copied;
        try {
          copied = !!core.copy(text2);
        } catch (copyError) {
          copied = false;
        }
        setNotice(copied ? { ok: true, key: "tgDownloadCopied" } : { ok: false, key: "tgDownloadFailed" });
      };
      const scopeButton = (id, labelKey) => {
        const disabled = id === "selected" && !selectedNode;
        return h8(
          "button",
          {
            type: "button",
            "data-typegen-scope": id,
            "data-active": effectiveScope === id ? "true" : "false",
            "aria-pressed": effectiveScope === id ? "true" : "false",
            disabled,
            title: disabled ? t("tgSelectionHint") : void 0,
            onClick: () => setScopeMode(id)
          },
          t(labelKey)
        );
      };
      const formatButton = (id, label) => h8(
        "button",
        {
          type: "button",
          "data-typegen-format": id,
          "data-active": format2 === id ? "true" : "false",
          "aria-pressed": format2 === id ? "true" : "false",
          onClick: () => chooseFormat(id)
        },
        label
      );
      const noticeText = error ? t("tgError") + (error ? ": " + error : "") : notice ? t(notice.key) : "";
      const actions = [
        h8(
          "button",
          {
            key: "copy",
            type: "button",
            className: C2 + "-tg-action",
            "data-kind": "primary",
            "data-typegen-copy": "true",
            disabled: !text2 || !!error,
            onClick: handleCopy
          },
          t("tgCopy")
        ),
        h8(
          "button",
          {
            key: "download",
            type: "button",
            className: C2 + "-tg-action",
            "data-typegen-download": "true",
            disabled: !text2 || !!error,
            onClick: handleDownload
          },
          t("tgDownload")
        )
      ];
      const toolbar = [
        h8(
          "div",
          { key: "bar", className: C2 + "-tg-bar" },
          h8(
            "div",
            { className: C2 + "-tg-group", role: "group", "aria-label": t("tgScope") },
            h8("span", { className: C2 + "-tg-label" }, t("tgScope")),
            h8(
              "div",
              { className: C2 + "-tg-seg" },
              scopeButton("root", "tgRoot"),
              scopeButton("selected", "tgSelected")
            )
          ),
          h8(
            "div",
            { className: C2 + "-tg-group", role: "group", "aria-label": t("tgFormat") },
            h8("span", { className: C2 + "-tg-label" }, t("tgFormat")),
            h8(
              "div",
              { className: C2 + "-tg-seg" },
              formatButton("typescript", "TypeScript"),
              formatButton("jsonschema", "JSON Schema")
            )
          )
        ),
        h8(
          "div",
          { key: "meta", className: C2 + "-tg-meta" },
          h8(
            "span",
            { className: C2 + "-tg-source", "data-typegen-path": sourcePath },
            h8("span", null, t("tgSource")),
            h8("code", { title: sourcePath }, sourcePath)
          ),
          h8("span", { className: C2 + "-tg-hint" }, t("tgHint"))
        )
      ];
      return h8(
        ResultPanel,
        {
          id: "typegen",
          className: C2 + "-tg",
          title: t("tgTitle"),
          icon: "TS",
          actions,
          toolbar,
          onClose: () => core.results.collapse(),
          closeAttrs: {
            "data-typegen-close": "true",
            title: t("tgClose"),
            "aria-label": t("tgClose")
          },
          status: noticeText,
          statusError: !!(notice && !notice.ok || error),
          statusAttrs: { "data-typegen-status": "true" },
          bodyClassName: C2 + "-tg-body",
          panelAttrs: {
            id: C2 + "-typegen-panel",
            "data-typegen-panel": "true",
            "aria-label": t("tgTitle")
          }
        },
        h8(
          "pre",
          {
            className: C2 + "-tg-code",
            "data-typegen-output": "true",
            "data-typegen-output-format": format2,
            "data-error": error ? "true" : "false",
            tabIndex: 0,
            "aria-label": (format2 === "typescript" ? "TypeScript" : "JSON Schema") + " · " + sourcePath,
            spellCheck: false
          },
          error ? t("tgError") + (error ? ": " + error : "") : text2
        )
      );
    }
    const stopToolbar = core.toolbar.add({
      id: "typegen-toggle",
      group: "more",
      order: 30,
      collapsible: true,
      render: () => h8(ToggleButton)
    });
    const stopPanel = core.results.add({
      id: "typegen",
      order: 30,
      title: () => core.translate("tgTitle"),
      render: (context) => h8(TypegenEditor, { context })
    });
    return () => {
      try {
        stopPanel();
      } catch (error) {
      }
      try {
        stopToolbar();
      } catch (error) {
      }
      try {
        stopStyles();
      } catch (error) {
      }
      try {
        disposeLocale();
      } catch (error) {
      }
    };
  }
};

// src/client/bundled-plugins.js
var BUNDLED_PLUGINS = Object.freeze([
  table_view_default,
  search_default,
  copy_value_default,
  copy_path_default,
  locate_source_default,
  source_editor_default,
  shortcuts_default,
  expand_controls_default,
  sort_keys_default,
  rainbow_brackets_default,
  key_summary_default,
  query_default,
  export_default,
  strings_default,
  diff_default,
  schema_default,
  typegen_default
]);

// src/client/plugin-common.js
var DEFAULT_VERSION = "1.6.2";
var DEFAULT_API_VERSION = 4;
var PLUGIN_NAMES = Object.freeze([
  "toolbar",
  "rowActions",
  "footer",
  "panels",
  "viewModes",
  "modes",
  "keybindings",
  "styles",
  "treeTransforms",
  "results"
]);
function errorMessage(error) {
  if (error && typeof error.message === "string" && error.message) return error.message;
  return String(error == null ? "Unknown error" : error);
}
function warnHost(stage, error, logPrefix = "[json-tree-kit]") {
  try {
    if (typeof console !== "undefined" && typeof console.warn === "function") {
      console.warn(logPrefix + " " + stage + ":", error);
    }
  } catch (ignored) {
  }
}

// src/client/view-session.js
function createViewSession({
  store,
  live,
  isAlive,
  onUiChange,
  onErrorsChange,
  react,
  h: h8,
  classPrefix,
  copyText: copyText2,
  readState,
  writeState,
  schedule = (fn) => setTimeout(fn, 0),
  addLocale = addLocaleMessages,
  version = DEFAULT_VERSION,
  apiVersion = DEFAULT_API_VERSION,
  storagePrefix = "json-tree-kit:"
}) {
  const session = { active: /* @__PURE__ */ new Map(), lists: {}, seq: 0, filters: [] };
  for (const name of PLUGIN_NAMES) session.lists[name] = [];
  const errors = {};
  let flushScheduled = false;
  let selectionHandlers = [];
  const resultSubscribers = /* @__PURE__ */ new Set();
  const resultState = { activeId: null, collapsed: false, height: null };
  let resultSnapshot = Object.assign({}, resultState);
  let resultPinned = false;
  const getResultEntries = () => session.lists.results.slice().sort((a, b) => {
    const ao = typeof a.order === "number" && Number.isFinite(a.order) ? a.order : 0;
    const bo = typeof b.order === "number" && Number.isFinite(b.order) ? b.order : 0;
    return ao - bo;
  });
  const emitResultState = () => {
    for (const listener of Array.from(resultSubscribers)) {
      try {
        listener();
      } catch (error) {
        warnHost("result state subscriber failed", error);
      }
    }
  };
  const patchResultState = (patch) => {
    let changed = false;
    for (const key2 of Object.keys(patch)) {
      if (resultState[key2] !== patch[key2]) {
        resultState[key2] = patch[key2];
        changed = true;
      }
    }
    if (changed) {
      resultSnapshot = Object.assign({}, resultState);
      emitResultState();
    }
    return changed;
  };
  const results = {
    subscribe(listener) {
      if (typeof listener !== "function") return () => {
      };
      resultSubscribers.add(listener);
      return () => {
        resultSubscribers.delete(listener);
      };
    },
    getState: () => resultSnapshot,
    activate(id) {
      if (typeof id !== "string" || !session.lists.results.some((entry) => entry.id === id)) return false;
      resultPinned = true;
      patchResultState({ activeId: id, collapsed: false });
      return true;
    },
    collapse() {
      if (!resultState.activeId) return false;
      patchResultState({ collapsed: true });
      return true;
    },
    expand() {
      if (!resultState.activeId) return false;
      patchResultState({ collapsed: false });
      return true;
    },
    toggle() {
      if (!resultState.activeId) return false;
      return resultState.collapsed ? results.expand() : results.collapse();
    },
    setHeight(value) {
      if (value == null) return patchResultState({ height: null });
      const height = Number(value);
      if (!Number.isFinite(height)) return false;
      return patchResultState({ height: Math.max(96, Math.min(900, Math.round(height))) });
    },
    reconcile(validIds) {
      const entries = getResultEntries();
      const valid = Array.isArray(validIds) ? new Set(validIds) : null;
      const available = valid ? entries.filter((entry) => valid.has(entry.id)) : entries;
      let activeId = resultState.activeId;
      const current = activeId ? available.find((entry) => entry.id === activeId) : null;
      const preferred = available.find((entry) => entry.default === true) || available[0] || null;
      if (!current || !resultPinned && preferred && preferred.id !== current.id && current.default !== true) {
        activeId = preferred ? preferred.id : null;
        resultPinned = false;
      }
      return patchResultState({ activeId });
    },
    getEntries: getResultEntries
  };
  session.results = results;
  const commitErrors = () => {
    if (!isAlive()) return;
    onErrorsChange(Object.assign({}, errors));
  };
  const reportError = (owner, error) => {
    const key2 = owner || "page";
    const message = errorMessage(error);
    if (errors[key2] === message) return;
    errors[key2] = message;
    if (flushScheduled) return;
    flushScheduled = true;
    const flush = () => {
      flushScheduled = false;
      commitErrors();
    };
    if (typeof schedule === "function") schedule(flush);
    else flush();
  };
  const clearError = (owner) => {
    const key2 = owner || "page";
    if (!Object.prototype.hasOwnProperty.call(errors, key2)) return;
    delete errors[key2];
    commitErrors();
  };
  const snapshotUi = () => {
    const next = {};
    for (const name of PLUGIN_NAMES) next[name] = session.lists[name].slice();
    const byOrder = (list) => list.map((entry, index) => ({ entry, index })).sort((a, b) => {
      const aOrder = typeof a.entry.order === "number" && Number.isFinite(a.entry.order) ? a.entry.order : 1e3;
      const bOrder = typeof b.entry.order === "number" && Number.isFinite(b.entry.order) ? b.entry.order : 1e3;
      return aOrder - bOrder || a.index - b.index;
    }).map((item) => item.entry);
    next.toolbar = byOrder(next.toolbar);
    next.viewModes = byOrder(next.viewModes);
    next.modes = byOrder(next.modes);
    next.results = getResultEntries();
    return next;
  };
  const commitUi = () => {
    if (!isAlive()) return;
    onUiChange(snapshotUi());
  };
  const syncSelectionHandlers = () => {
    const handlers = [];
    for (const activation of session.active.values()) {
      for (const subscription of activation.selectionHandlers) handlers.push(subscription);
    }
    selectionHandlers = handlers;
  };
  const normalizeFilter = (filter) => {
    if (!filter || typeof filter !== "object") return null;
    let matches;
    if (filter.matches instanceof Set) matches = filter.matches;
    else if (Array.isArray(filter.matches)) matches = new Set(filter.matches);
    else return null;
    return {
      matches,
      activeId: typeof filter.activeId === "number" ? filter.activeId : null,
      emptyText: typeof filter.emptyText === "string" ? filter.emptyText : "",
      needle: typeof filter.needle === "string" ? filter.needle : "",
      caseSensitive: !!filter.caseSensitive,
      useRegex: !!filter.useRegex,
      onReveal: typeof filter.onReveal === "function" ? filter.onReveal : null
    };
  };
  const recomputeFilters = () => {
    if (!isAlive()) return;
    const current = live();
    if (!current || typeof current.setFilter !== "function") return;
    const entries = session.filters.filter((entry) => entry.filter && entry.filter.matches instanceof Set);
    if (entries.length === 0) {
      current.setFilter(null);
      return;
    }
    const matches = intersectSets(entries.map((entry) => entry.filter.matches));
    let activeId = null;
    for (let i = entries.length - 1; i >= 0; i--) {
      if (entries[i].filter.activeId != null) {
        activeId = entries[i].filter.activeId;
        break;
      }
    }
    let emptyText = "";
    for (const entry of entries) {
      if (entry.filter.emptyText) {
        emptyText = entry.filter.emptyText;
        break;
      }
    }
    const revealers = entries.filter((entry) => typeof entry.filter.onReveal === "function");
    const onReveal = revealers.length === 0 ? null : (id) => {
      for (const entry of revealers) {
        try {
          entry.filter.onReveal(id);
        } catch (error) {
          reportError(entry.owner, error);
        }
      }
    };
    let needle = "";
    let caseSensitive = false;
    let useRegex = false;
    for (let i = entries.length - 1; i >= 0; i--) {
      if (entries[i].filter.needle) {
        needle = entries[i].filter.needle;
        caseSensitive = !!entries[i].filter.caseSensitive;
        useRegex = !!entries[i].filter.useRegex;
        break;
      }
    }
    current.setFilter({ matches, activeId, emptyText, needle, caseSensitive, useRegex, onReveal });
  };
  const deactivateEntry = (entry, activation) => {
    if (!activation || activation.disposed) return;
    activation.disposed = true;
    activation.silent = true;
    for (let i = activation.cleanups.length - 1; i >= 0; i--) {
      try {
        activation.cleanups[i]();
      } catch (error) {
        warnHost("plugin cleanup failed", error);
      }
    }
    for (const remove of activation.removers) {
      try {
        remove();
      } catch (error) {
        warnHost("plugin registration remover failed", error);
      }
    }
    for (const registration of activation.registrations) {
      const list = session.lists[registration.name];
      const index = list.indexOf(registration.entry);
      if (index !== -1) list.splice(index, 1);
    }
    activation.registrations.length = 0;
    for (const filterEntry of activation.filters.slice()) {
      const index = session.filters.indexOf(filterEntry);
      if (index !== -1) session.filters.splice(index, 1);
    }
    activation.filters.length = 0;
    recomputeFilters();
    clearError(entry.owner || "page");
  };
  const makeCore = (owner, activation) => {
    const registerEntry = (name, item) => {
      if (!item || typeof item !== "object") return () => {
      };
      const rawId = typeof item.id === "string" && item.id ? item.id : "item";
      const metadata = {};
      if (name === "toolbar") {
        metadata.group = typeof item.group === "string" && item.group.trim() ? item.group.trim() : "custom";
        metadata.order = typeof item.order === "number" && Number.isFinite(item.order) ? item.order : 1e3;
        metadata.collapsible = item.collapsible !== false;
      }
      const entry = Object.assign({}, item, metadata, {
        __reactKey: rawId + ":" + ++session.seq,
        owner,
        core
      });
      session.lists[name].push(entry);
      activation.registrations.push({ name, entry });
      let removed = false;
      const remove = () => {
        if (removed) return;
        removed = true;
        const list = session.lists[name];
        const index = list.indexOf(entry);
        if (index !== -1) list.splice(index, 1);
        const regIndex = activation.registrations.findIndex((item2) => item2.entry === entry);
        if (regIndex !== -1) activation.registrations.splice(regIndex, 1);
        if (name === "results") results.reconcile();
        if (!activation.silent) commitUi();
      };
      activation.removers.push(remove);
      if (name === "results") results.reconcile();
      commitUi();
      return remove;
    };
    const core = {
      apiVersion,
      version,
      owner,
      storagePrefix,
      React: react,
      h: h8,
      prefix: classPrefix,
      classOf: (name) => classPrefix + "-" + String(name == null ? "" : name),
      translate: (key2) => {
        const current = live();
        return current && typeof current.t === "function" ? current.t(key2) : EN[key2] || key2;
      },
      getText: () => {
        const current = live();
        return current ? current.text : null;
      },
      getTree: () => {
        const current = live();
        return current ? current.tree : null;
      },
      getSelectedNode: () => {
        const current = live();
        return current ? current.selectedNode : null;
      },
      getSelectedPath: () => {
        const current = live();
        return current ? current.selectedPath : "";
      },
      selectPath: (path) => {
        const current = live();
        return current && typeof current.selectPath === "function" ? current.selectPath(path) : false;
      },
      copy: (value) => copyText2(String(value == null ? "" : value)),
      scrollToTop: () => {
        const current = live();
        if (current && typeof current.scrollToTop === "function") current.scrollToTop();
      },
      getStorageKey: () => {
        const current = live();
        return current && typeof current.storageKey === "string" ? current.storageKey : "";
      },
      getPluginStorageKey: (name) => storagePrefix + String(name == null ? "" : name),
      getSavedState: () => {
        const current = live();
        return current ? readState(current.storageKey) : null;
      },
      patchState: (patch) => {
        const current = live();
        if (current && current.storageKey && patch) writeState(current.storageKey, patch);
      },
      canLocateSource: () => {
        const current = live();
        return !!(current && typeof current.canLocateSource === "function" && current.canLocateSource());
      },
      locateSource: () => {
        const current = live();
        return current && typeof current.locateSource === "function" ? !!current.locateSource() : false;
      },
      getVisibleNodeIds: () => {
        const current = live();
        return current && typeof current.getVisibleNodeIds === "function" ? current.getVisibleNodeIds() : [];
      },
      isNodeOpen: (id) => {
        const current = live();
        return !!(current && typeof current.isNodeOpen === "function" && current.isNodeOpen(id));
      },
      selectNode: (id, focus) => {
        const current = live();
        return !!(current && typeof current.selectNode === "function" && current.selectNode(id, focus));
      },
      toggleNode: (id) => {
        const current = live();
        if (current && typeof current.toggleNode === "function") current.toggleNode(id);
      },
      enterView: (viewId, targetNodeId) => {
        const current = live();
        return !!(current && typeof current.enterView === "function" && current.enterView(viewId, targetNodeId));
      },
      setFindMode: (mode) => {
        const current = live();
        return !!(current && typeof current.setFindMode === "function" && current.setFindMode(mode));
      },
      expandAll: () => {
        const current = live();
        if (current && typeof current.expandAll === "function") current.expandAll();
      },
      collapseAll: () => {
        const current = live();
        if (current && typeof current.collapseAll === "function") current.collapseAll();
      },
      expandToLevel: (level) => {
        const current = live();
        if (current && typeof current.expandToLevel === "function") current.expandToLevel(level);
      },
      refreshTree: () => {
        const current = live();
        if (current && typeof current.refreshTree === "function") current.refreshTree();
      },
      onSelection: (handler) => {
        if (typeof handler !== "function") return () => {
        };
        const subscription = { owner, handler };
        activation.selectionHandlers.push(subscription);
        return () => {
          const index = activation.selectionHandlers.indexOf(subscription);
          if (index !== -1) activation.selectionHandlers.splice(index, 1);
        };
      },
      reportError: (error) => {
        reportError(owner, error);
      }
    };
    for (const name of PLUGIN_NAMES) {
      core[name] = { add: (item) => registerEntry(name, item) };
    }
    core.results = Object.assign({}, results, {
      add: (item) => registerEntry("results", item)
    });
    core.styles = {
      add: (css) => {
        if (typeof css !== "string" || !css) return () => {
        };
        return registerEntry("styles", { id: "style", css });
      }
    };
    core.locale = {
      add: (dict) => {
        const dispose2 = addLocale(dict);
        activation.removers.push(dispose2);
        return dispose2;
      }
    };
    core.treeTransforms = {
      add: (transform) => {
        if (typeof transform !== "function") return () => {
        };
        return registerEntry("treeTransforms", { transform });
      }
    };
    const clearLegacyFilter = () => {
      for (const entry of activation.filters.slice()) {
        if (entry.kind !== "legacy") continue;
        const index = session.filters.indexOf(entry);
        if (index !== -1) session.filters.splice(index, 1);
        const local = activation.filters.indexOf(entry);
        if (local !== -1) activation.filters.splice(local, 1);
      }
    };
    core.filters = {
      add: (input) => {
        const filter = normalizeFilter(input);
        if (!filter) {
          reportError(owner, new Error("core.filters.add requires a filter with matches as a Set or array"));
          return () => {
          };
        }
        const entry = { kind: "add", owner, activation, filter };
        session.filters.push(entry);
        activation.filters.push(entry);
        recomputeFilters();
        let active = true;
        return () => {
          if (!active) return;
          active = false;
          const index = session.filters.indexOf(entry);
          if (index !== -1) session.filters.splice(index, 1);
          const local = activation.filters.indexOf(entry);
          if (local !== -1) activation.filters.splice(local, 1);
          recomputeFilters();
        };
      },
      resetOpen: () => {
        const current = live();
        if (current && typeof current.resetFilterOpen === "function") current.resetFilterOpen();
      }
    };
    core.filter = {
      set: (input) => {
        if (!live()) return;
        if (input == null) {
          clearLegacyFilter();
          recomputeFilters();
          return;
        }
        const filter = normalizeFilter(input);
        if (!filter) {
          reportError(owner, new Error("core.filter.set requires a filter with matches as a Set or array"));
          return;
        }
        const occupied = session.filters.find((entry2) => entry2.kind === "legacy" && entry2.activation !== activation);
        if (occupied) {
          reportError(owner, new Error('filter slot is already used by plugin "' + occupied.owner + '"'));
          return;
        }
        clearLegacyFilter();
        const entry = { kind: "legacy", owner, activation, filter };
        session.filters.push(entry);
        activation.filters.push(entry);
        recomputeFilters();
      },
      clear: () => {
        clearLegacyFilter();
        recomputeFilters();
      },
      resetOpen: () => {
        const current = live();
        if (current && typeof current.resetFilterOpen === "function") current.resetFilterOpen();
      }
    };
    return core;
  };
  const activateEntry = (entry) => {
    const owner = entry.owner || "page";
    const activation = {
      cleanups: [],
      removers: [],
      registrations: [],
      selectionHandlers: [],
      filters: [],
      disposed: false,
      silent: false
    };
    try {
      const core = makeCore(owner, activation);
      const dispose2 = entry.feature.activate(core);
      if (typeof dispose2 === "function") activation.cleanups.push(dispose2);
      else if (dispose2 && typeof dispose2.dispose === "function") activation.cleanups.push(() => dispose2.dispose());
      session.active.set(entry, activation);
      clearError(owner);
      recomputeFilters();
      return true;
    } catch (error) {
      activation.disposed = true;
      activation.silent = true;
      for (let i = activation.cleanups.length - 1; i >= 0; i--) {
        try {
          activation.cleanups[i]();
        } catch (cleanupError) {
          warnHost("plugin cleanup failed during rollback", cleanupError);
        }
      }
      for (const remove of activation.removers) {
        try {
          remove();
        } catch (removeError) {
          warnHost("plugin registration remover failed during rollback", removeError);
        }
      }
      for (const registration of activation.registrations) {
        const list = session.lists[registration.name];
        const index = list.indexOf(registration.entry);
        if (index !== -1) list.splice(index, 1);
      }
      for (const filterEntry of activation.filters) {
        const index = session.filters.indexOf(filterEntry);
        if (index !== -1) session.filters.splice(index, 1);
      }
      activation.filters.length = 0;
      commitUi();
      reportError(owner, error);
      return false;
    }
  };
  const syncFeatures = () => {
    const desired = store.state.features.filter((entry) => store.isFeatureActive(entry));
    const desiredSet = new Set(desired);
    let changed = false;
    for (const [entry, activation] of Array.from(session.active.entries())) {
      if (desiredSet.has(entry)) continue;
      session.active.delete(entry);
      deactivateEntry(entry, activation);
      changed = true;
    }
    for (const entry of desired) {
      if (session.active.has(entry)) continue;
      if (activateEntry(entry)) changed = true;
    }
    syncSelectionHandlers();
    if (changed) commitUi();
  };
  const dispose = () => {
    for (const [entry, activation] of Array.from(session.active.entries())) {
      session.active.delete(entry);
      deactivateEntry(entry, activation);
    }
    for (const name of PLUGIN_NAMES) session.lists[name].length = 0;
    resultSubscribers.clear();
    resultState.activeId = null;
    resultState.collapsed = false;
    resultState.height = null;
    resultSnapshot = Object.assign({}, resultState);
    resultPinned = false;
    selectionHandlers = [];
  };
  const dispatchSelection = (snapshot) => {
    if (selectionHandlers.length === 0) return;
    for (const subscription of selectionHandlers.slice()) {
      try {
        subscription.handler(snapshot);
        clearError(subscription.owner || "page");
      } catch (error) {
        reportError(subscription.owner || "page", error);
      }
    }
  };
  return {
    reportError,
    clearError,
    syncFeatures,
    dispose,
    dispatchSelection,
    results: session.results,
    getUi: snapshotUi,
    getErrors: () => Object.assign({}, errors),
    getSession: () => session
  };
}

// src/client/plugin-kernel.js
function createPluginStore({
  bundledPlugins = [],
  win,
  addLocale = addLocaleMessages,
  now = () => Date.now(),
  version = DEFAULT_VERSION,
  apiVersion = DEFAULT_API_VERSION,
  storagePrefix = "json-tree-kit:",
  globalName = "JsonTreeKitPlugins",
  logPrefix = "[json-tree-kit]"
} = {}) {
  const host = win !== void 0 ? win : typeof window !== "undefined" ? window : void 0;
  const pluginStoreKey = storagePrefix + "plugins:v1";
  const pluginToggleKey = storagePrefix + "bundled-plugins:v1";
  const pluginState = {
    storeLoaded: false,
    loaded: false,
    records: [],
    features: [],
    executed: /* @__PURE__ */ new Set(),
    errors: /* @__PURE__ */ Object.create(null),
    storageError: "",
    listeners: /* @__PURE__ */ new Set(),
    revision: 0,
    loadingOwner: null,
    batchDepth: 0,
    seq: 0
  };
  function readPluginRecords() {
    try {
      pluginState.storageError = "";
      if (!host || !host.localStorage) {
        pluginState.storageError = "localStorage unavailable";
        return [];
      }
      const raw = host.localStorage.getItem(pluginStoreKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        pluginState.storageError = "invalid plugin data in localStorage";
        return [];
      }
      return parsed.filter((item) => item && typeof item.id === "string" && typeof item.code === "string").map((item) => ({
        id: item.id,
        name: typeof item.name === "string" && item.name ? item.name : item.id,
        code: item.code,
        enabled: item.enabled !== false,
        updatedAt: typeof item.updatedAt === "number" ? item.updatedAt : 0
      }));
    } catch (error) {
      pluginState.storageError = errorMessage(error);
      return [];
    }
  }
  function writePluginRecords() {
    try {
      if (!host || !host.localStorage) {
        pluginState.storageError = "localStorage unavailable";
        return false;
      }
      const local = pluginState.records.filter((item) => !item.bundled);
      host.localStorage.setItem(pluginStoreKey, JSON.stringify(local));
      const toggles = {};
      for (const item of pluginState.records) {
        if (item.bundled) toggles[item.id] = item.enabled;
      }
      host.localStorage.setItem(pluginToggleKey, JSON.stringify(toggles));
      pluginState.storageError = "";
      return true;
    } catch (error) {
      pluginState.storageError = errorMessage(error);
      return false;
    }
  }
  function readBundledPluginToggles() {
    try {
      if (!host || !host.localStorage) return {};
      const raw = host.localStorage.getItem(pluginToggleKey);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      pluginState.storageError = errorMessage(error);
      return {};
    }
  }
  function setRecordText(record, field, value) {
    const keyField = field + "Key";
    if (typeof value === "string" && value) {
      record[field] = value;
      record[keyField] = "";
      return;
    }
    if (!value || typeof value !== "object") return;
    const en = typeof value.en === "string" && value.en ? value.en : typeof value.zh === "string" ? value.zh : "";
    const zh = typeof value.zh === "string" && value.zh ? value.zh : en;
    if (!en && !zh) return;
    const key2 = "plugin." + record.id + "." + field;
    record.metaDisposers = record.metaDisposers || {};
    if (record.metaDisposers[field]) record.metaDisposers[field]();
    record.metaDisposers[field] = addLocale({ en: { [key2]: en || zh }, zh: { [key2]: zh } });
    record[field] = "";
    record[keyField] = key2;
  }
  function ensurePluginStore() {
    if (pluginState.storeLoaded) return;
    pluginState.storeLoaded = true;
    const local = readPluginRecords();
    const toggles = readBundledPluginToggles();
    const bundled = bundledPlugins.filter((plugin) => plugin && typeof plugin.id === "string" && typeof plugin.activate === "function").map((plugin) => {
      const record = {
        id: plugin.id,
        name: plugin.name || plugin.file || plugin.id,
        enabled: toggles[plugin.id] !== false,
        bundled: true,
        titleKey: "",
        descriptionKey: "",
        title: "",
        titleEn: "",
        description: "",
        descriptionEn: "",
        updatedAt: 0
      };
      setRecordText(record, "title", plugin.title);
      setRecordText(record, "description", plugin.description);
      return record;
    });
    pluginState.records = bundled.concat(local);
  }
  function notifyPluginChange(kind) {
    pluginState.revision += 1;
    const event = { kind: kind || "features", revision: pluginState.revision };
    const listeners = Array.from(pluginState.listeners);
    for (const listener of listeners) {
      try {
        listener(event);
      } catch (error) {
        warnHost("plugin state subscriber failed", error);
      }
    }
  }
  function subscribe(listener) {
    if (typeof listener !== "function") return () => {
    };
    pluginState.listeners.add(listener);
    return () => {
      pluginState.listeners.delete(listener);
    };
  }
  function registerPluginFeature(feature) {
    if (typeof feature === "function") {
      feature = { id: "feature-" + ++pluginState.seq, activate: feature };
    }
    if (!feature || typeof feature !== "object" || typeof feature.activate !== "function") {
      throw new Error(globalName + ".register(feature) requires an object with activate(core) or a function");
    }
    const owner = feature.owner || pluginState.loadingOwner || "page";
    const id = typeof feature.id === "string" && feature.id ? feature.id : "feature-" + ++pluginState.seq;
    if (pluginState.features.some((existing) => existing.owner === owner && existing.id === id)) {
      pluginState.errors[owner] = 'Duplicate plugin feature id "' + id + '"';
      if (pluginState.batchDepth <= 0) notifyPluginChange("errors");
      return () => {
      };
    }
    const entry = { id, owner, feature };
    pluginState.features.push(entry);
    if (owner !== "page") {
      const record = pluginState.records.find((item) => item.id === owner);
      if (record) {
        setRecordText(record, "title", feature.title);
        if (typeof feature.titleEn === "string" && feature.titleEn) record.titleEn = feature.titleEn;
        setRecordText(record, "description", feature.description);
        if (typeof feature.descriptionEn === "string" && feature.descriptionEn)
          record.descriptionEn = feature.descriptionEn;
      }
    }
    if (pluginState.batchDepth <= 0) notifyPluginChange("features");
    return () => {
      const index = pluginState.features.indexOf(entry);
      if (index === -1) return;
      pluginState.features.splice(index, 1);
      if (pluginState.batchDepth <= 0) notifyPluginChange("features");
    };
  }
  function reportPluginError(owner, error) {
    pluginState.errors[owner] = errorMessage(error);
  }
  function clearPluginError(owner) {
    if (!owner || !Object.prototype.hasOwnProperty.call(pluginState.errors, owner)) return;
    delete pluginState.errors[owner];
    notifyPluginChange("errors");
  }
  function removePluginFeatures(owner) {
    let removed = false;
    const remaining = [];
    for (const entry of pluginState.features) {
      if (entry.owner === owner) removed = true;
      else remaining.push(entry);
    }
    if (removed) pluginState.features = remaining;
    return removed;
  }
  function isFeatureActive(entry) {
    if (!entry || !entry.owner || entry.owner === "page") return true;
    const record = pluginState.records.find((item) => item.id === entry.owner);
    return record ? !!record.enabled : true;
  }
  function installGlobalPluginApi() {
    if (!host) return null;
    const api = host[globalName] && typeof host[globalName] === "object" ? host[globalName] : {};
    api.version = version;
    api.apiVersion = apiVersion;
    api.register = registerPluginFeature;
    api.__reportError = reportPluginError;
    host[globalName] = api;
    return api;
  }
  function injectPluginScript(record) {
    if (!record || record.bundled || typeof record.code !== "string") return false;
    const doc = host && host.document;
    if (!doc || !doc.head && !doc.documentElement) {
      pluginState.errors[record.id] = "document unavailable";
      return false;
    }
    delete pluginState.errors[record.id];
    removePluginFeatures(record.id);
    pluginState.loadingOwner = record.id;
    pluginState.batchDepth += 1;
    let syntaxError = null;
    const onError = (event) => {
      if (syntaxError) return;
      syntaxError = event && (event.message || event.error && event.error.message) || "Script error";
    };
    try {
      if (host && typeof host.addEventListener === "function") {
        host.addEventListener("error", onError);
      }
      const el = doc.createElement("script");
      el.setAttribute("data-json-tree-kit-plugin", record.id);
      el.textContent = "(function(){\ntry {\n" + record.code + "\n} catch (__dshPluginError) {\n  if (window[" + JSON.stringify(globalName) + "] && typeof window[" + JSON.stringify(globalName) + '].__reportError === "function") {\n  window[' + JSON.stringify(globalName) + "].__reportError(" + JSON.stringify(record.id) + ", __dshPluginError);\n  }\n}\n})();";
      const parent = doc.head || doc.documentElement;
      parent.appendChild(el);
      if (typeof el.remove === "function") el.remove();
      if (syntaxError) pluginState.errors[record.id] = syntaxError;
      return !syntaxError;
    } catch (error) {
      pluginState.errors[record.id] = errorMessage(error);
      return false;
    } finally {
      if (host && typeof host.removeEventListener === "function") {
        host.removeEventListener("error", onError);
      }
      pluginState.loadingOwner = null;
      pluginState.batchDepth -= 1;
      if (!syntaxError) pluginState.executed.add(record.id);
      if (pluginState.batchDepth <= 0) {
        pluginState.batchDepth = 0;
        notifyPluginChange("features");
      }
    }
  }
  function ensurePluginsLoaded() {
    ensurePluginStore();
    if (pluginState.loaded) return;
    pluginState.loaded = true;
    const bundledById = /* @__PURE__ */ new Map();
    for (const plugin of bundledPlugins) {
      if (plugin && typeof plugin.id === "string" && typeof plugin.activate === "function") {
        bundledById.set(plugin.id, plugin);
      }
    }
    pluginState.batchDepth += 1;
    for (const record of pluginState.records) {
      if (!record.bundled) continue;
      const plugin = bundledById.get(record.id);
      if (!plugin) continue;
      pluginState.loadingOwner = record.id;
      try {
        registerPluginFeature(plugin);
      } catch (error) {
        pluginState.errors[record.id] = errorMessage(error);
      } finally {
        pluginState.loadingOwner = null;
      }
    }
    pluginState.batchDepth -= 1;
    if (pluginState.batchDepth <= 0) {
      pluginState.batchDepth = 0;
      notifyPluginChange("features");
    }
    const locals = pluginState.records.filter((record) => !record.bundled);
    for (const record of locals) {
      if (record.enabled) injectPluginScript(record);
    }
  }
  function addPluginFromFile(fileName, code) {
    ensurePluginStore();
    const name = String(fileName || "plugin.js");
    const stamp = now();
    let record = pluginState.records.find((item) => !item.bundled && item.name === name);
    if (record) {
      record.code = code;
      record.updatedAt = stamp;
    } else {
      record = {
        id: "plugin-" + stamp.toString(36) + "-" + Math.random().toString(36).slice(2, 8),
        name,
        code,
        enabled: true,
        updatedAt: stamp
      };
      pluginState.records.push(record);
    }
    writePluginRecords();
    if (record.enabled) injectPluginScript(record);
    else {
      removePluginFeatures(record.id);
      pluginState.executed.delete(record.id);
      delete pluginState.errors[record.id];
      notifyPluginChange("features");
    }
    return record;
  }
  function setPluginEnabled(id, enabled) {
    ensurePluginStore();
    const record = pluginState.records.find((item) => item.id === id);
    if (!record) return;
    record.enabled = !!enabled;
    writePluginRecords();
    delete pluginState.errors[id];
    if (record.enabled) {
      if (!record.bundled && !pluginState.executed.has(id)) injectPluginScript(record);
      else notifyPluginChange("features");
    } else {
      notifyPluginChange("features");
    }
  }
  function removePlugin(id) {
    ensurePluginStore();
    const record = pluginState.records.find((item) => item.id === id);
    if (!record || record.bundled) return;
    if (record.metaDisposers) {
      for (const key2 of Object.keys(record.metaDisposers)) {
        try {
          record.metaDisposers[key2]();
        } catch (error) {
          warnHost("plugin meta disposer failed", error);
        }
      }
    }
    removePluginFeatures(id);
    pluginState.executed.delete(id);
    pluginState.records = pluginState.records.filter((item) => item.id !== id);
    delete pluginState.errors[id];
    writePluginRecords();
    notifyPluginChange("features");
  }
  return {
    state: pluginState,
    subscribe,
    ensurePluginStore,
    ensurePluginsLoaded,
    addPluginFromFile,
    setPluginEnabled,
    removePlugin,
    registerPluginFeature,
    reportPluginError,
    clearPluginError,
    removePluginFeatures,
    isFeatureActive,
    installGlobalPluginApi,
    notifyPluginChange
  };
}

// src/client/utils.js
var import_react2 = __toESM(require("react"), 1);
var h2 = import_react2.default.createElement;
function chevron() {
  return h2(
    "svg",
    { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", "aria-hidden": true },
    h2("path", {
      d: "M4.5 2.5 8 6l-3.5 3.5",
      stroke: "currentColor",
      strokeWidth: 1.4,
      strokeLinecap: "round",
      strokeLinejoin: "round"
    })
  );
}
var STORE_PREFIX = "json-tree-kit:";
var TREE_STATE = /* @__PURE__ */ new Map();
function readTreeState(key2) {
  try {
    return TREE_STATE.get(key2) || null;
  } catch (error) {
    return null;
  }
}
function writeTreeState(key2, patch) {
  if (!key2) return;
  const previous = TREE_STATE.get(key2) || {};
  TREE_STATE.set(key2, Object.assign({}, previous, patch));
  while (TREE_STATE.size > 64) {
    const first = TREE_STATE.keys().next().value;
    TREE_STATE.delete(first);
  }
}
function readStored(key2) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const raw = window.localStorage.getItem(key2);
    if (!raw) return null;
    return decodeStoredExpansion(raw);
  } catch (error) {
    return null;
  }
}
function writeStored(key2, openIds) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(key2, encodeStoredExpansion(openIds, 5e3));
  } catch (error) {
  }
}
function copyText(text2) {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text2);
      return true;
    }
  } catch (error) {
  }
  try {
    if (typeof document === "undefined" || !document.body) return false;
    const area = document.createElement("textarea");
    area.value = text2;
    area.setAttribute("readonly", "readonly");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch (error) {
    return false;
  }
}
function errorMessage2(error) {
  if (error && typeof error.message === "string" && error.message) return error.message;
  return String(error == null ? "Unknown error" : error);
}

// src/client/app-theme.js
var import_react3 = __toESM(require("react"), 1);
function normalizeTheme(value) {
  return value === "dark" || value === "light" ? value : "auto";
}
function createThemeController(initialTheme) {
  let theme = normalizeTheme(initialTheme);
  const listeners = /* @__PURE__ */ new Set();
  const media = typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const notify = () => {
    for (const listener of Array.from(listeners)) {
      try {
        listener();
      } catch (ignored) {
      }
    }
  };
  const onMediaChange = () => notify();
  if (media) {
    if (typeof media.addEventListener === "function") media.addEventListener("change", onMediaChange);
    else if (typeof media.addListener === "function") media.addListener(onMediaChange);
  }
  const resolvedTheme = () => {
    if (theme === "light" || theme === "dark") return theme;
    return media && media.matches ? "dark" : "light";
  };
  function useResolvedTheme() {
    const [, force] = import_react3.default.useState(0);
    import_react3.default.useEffect(() => {
      const listener = () => force((value) => value + 1);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }, []);
    return resolvedTheme();
  }
  function setTheme(next) {
    const normalized = normalizeTheme(next);
    if (theme === normalized) return;
    theme = normalized;
    notify();
  }
  function dispose() {
    if (media) {
      if (typeof media.removeEventListener === "function") media.removeEventListener("change", onMediaChange);
      else if (typeof media.removeListener === "function") media.removeListener(onMediaChange);
    }
    listeners.clear();
  }
  return { useResolvedTheme, setTheme, dispose, resolvedTheme };
}

// src/client/app-plugin-ui.js
var import_react4 = __toESM(require("react"), 1);
var h3 = import_react4.default.createElement;
function createPluginUi(pluginStore) {
  const pluginState = pluginStore.state;
  const {
    ensurePluginsLoaded,
    addPluginFromFile,
    setPluginEnabled,
    removePlugin,
    notifyPluginChange,
    reportPluginError,
    clearPluginError
  } = pluginStore;
  function PluginManagerPanel(props) {
    const t = props.t;
    const [, setTick] = import_react4.default.useState(0);
    const inputRef = import_react4.default.useRef(null);
    import_react4.default.useEffect(() => {
      ensurePluginsLoaded();
      const onChange = () => setTick((value) => value + 1);
      pluginState.listeners.add(onChange);
      return () => {
        pluginState.listeners.delete(onChange);
      };
    }, []);
    const onPick = (event) => {
      const input = event.currentTarget;
      const file = input && input.files && input.files[0];
      if (input) input.value = "";
      if (!file) return;
      const store = (code) => {
        if (typeof window !== "undefined" && typeof window.confirm === "function") {
          const message = t("pluginTrustConfirm").replace("{name}", file.name);
          if (!window.confirm(message)) return;
        }
        try {
          addPluginFromFile(file.name, code);
        } catch (error) {
          pluginState.errors["__file__"] = errorMessage2(error);
          notifyPluginChange("errors");
        }
      };
      if (typeof file.text === "function") {
        file.text().then(store).catch((error) => {
          pluginState.errors["__file__"] = errorMessage2(error);
          notifyPluginChange("errors");
        });
      } else {
        const reader = new FileReader();
        reader.onload = () => store(String(reader.result || ""));
        reader.onerror = () => {
          pluginState.errors["__file__"] = errorMessage2(reader.error || "File read failed");
          notifyPluginChange("errors");
        };
        reader.readAsText(file);
      }
    };
    const errors = Object.assign({}, pluginState.errors, props.errors || {});
    const isZh = isChineseLocale();
    const rows = pluginState.records.map((record) => {
      const error = errors[record.id];
      const status = error || (record.enabled ? t("pluginActive") : t("pluginDisabled"));
      const semanticTitle = record.titleKey ? t(record.titleKey) : (isZh ? record.title : record.titleEn || record.title) || record.name;
      const semanticDesc = record.descriptionKey ? t(record.descriptionKey) : isZh ? record.description || "" : record.descriptionEn || record.description || "";
      return h3(
        "div",
        {
          key: record.id,
          className: C + "-plugin-row",
          "data-enabled": record.enabled ? "true" : "false"
        },
        h3("input", {
          type: "checkbox",
          checked: record.enabled,
          title: t("pluginEnabled") + ": " + record.name,
          "aria-label": t("pluginEnabled") + ": " + record.name,
          onChange: (event) => setPluginEnabled(record.id, event.currentTarget.checked)
        }),
        h3("span", { className: C + "-plugin-name", title: semanticTitle + " (" + record.name + ")" }, semanticTitle),
        semanticDesc ? h3("span", { className: C + "-plugin-desc", title: semanticDesc }, semanticDesc) : null,
        h3(
          "span",
          {
            className: C + "-plugin-status",
            "data-error": error ? "true" : "false",
            role: error ? "alert" : "status",
            "aria-live": "polite",
            title: status
          },
          status
        ),
        record.bundled ? h3("span", { className: C + "-plugin-tag", title: t("pluginBundled") }, t("pluginBundled")) : h3(
          "button",
          {
            type: "button",
            className: C + "-plugin-remove",
            title: t("pluginRemove") + ": " + record.name,
            "aria-label": t("pluginRemove") + ": " + record.name,
            onClick: () => removePlugin(record.id)
          },
          "×"
        )
      );
    });
    const fileError = errors["__file__"];
    const hostError = errors["__host__"] || errors["page"];
    const storageError = pluginState.storageError;
    return h3(
      "div",
      { className: C + "-pluginpanel", "data-json-tree-plugins": "true" },
      h3(
        "div",
        { className: C + "-plugin-head" },
        h3("span", { className: C + "-plugin-title" }, t("plugins")),
        h3("span", { className: C + "-plugin-hint", title: t("pluginsHint") }, t("pluginsHint")),
        h3(
          "button",
          {
            type: "button",
            className: C + "-btn",
            onClick: () => {
              ensurePluginsLoaded();
              delete pluginState.errors["__file__"];
              if (inputRef.current) inputRef.current.click();
            }
          },
          t("addPlugin")
        ),
        h3(
          "button",
          {
            type: "button",
            className: C + "-copy",
            title: t("close"),
            "aria-label": t("close"),
            onClick: () => {
              if (typeof props.onClose === "function") props.onClose();
            }
          },
          "×"
        )
      ),
      h3("input", {
        ref: inputRef,
        type: "file",
        accept: ".js,text/javascript,application/javascript",
        style: { display: "none" },
        onChange: onPick
      }),
      rows.length > 0 ? h3("div", { className: C + "-plugin-list" }, rows) : h3("div", { className: C + "-plugin-empty" }, t("pluginsEmpty")),
      fileError ? h3("div", { className: C + "-plugin-status", "data-error": "true", role: "alert" }, fileError) : null,
      hostError ? h3("div", { className: C + "-plugin-status", "data-error": "true", role: "alert" }, hostError) : null,
      storageError ? h3(
        "div",
        { className: C + "-plugin-status", "data-error": "true", role: "alert" },
        t("pluginsStorageError") + ": " + storageError
      ) : null
    );
  }
  function PluginItemHost(props) {
    const item = props.item;
    const context = props.context || {};
    const className = props.className || "";
    const core = item.core;
    const report = (error) => {
      if (typeof context.onError === "function") {
        context.onError(item.owner || "page", error);
      } else {
        reportPluginError(item.owner || "page", error);
        if (typeof setTimeout === "function") setTimeout(() => notifyPluginChange("errors"), 0);
      }
    };
    const clear = () => {
      if (typeof context.onClearError === "function") context.onClearError(item.owner || "page");
      else clearPluginError(item.owner);
    };
    if (typeof item.when === "function") {
      let available = false;
      try {
        available = !!item.when(core, context.node);
      } catch (error) {
        report(error);
      }
      if (!available) return null;
    }
    if (typeof item.render === "function") {
      try {
        return item.render(Object.assign({}, context, { core, item }));
      } catch (error) {
        report(error);
        return null;
      }
    }
    if (context.panel) return null;
    const label = item.label != null ? item.label : null;
    const title = item.title || (typeof label === "string" ? label : "") || item.id || "";
    const children = [];
    const icon = item.icon == null ? null : typeof item.icon === "function" ? item.icon(context.node != null ? context.node : core) : item.icon;
    if (icon != null) children.push(icon);
    if (label != null) {
      children.push(context.rowAction ? label : h3("span", { className: C + "-btn-label" }, label));
    }
    if (children.length === 0) children.push(item.id || "…");
    return h3(
      "button",
      {
        type: "button",
        className,
        title,
        "aria-label": title || void 0,
        "data-label-only": icon == null && label != null && !context.rowAction ? "true" : void 0,
        onClick: (event) => {
          if (context.rowAction && event && typeof event.stopPropagation === "function") event.stopPropagation();
          if (typeof item.onClick !== "function") return;
          try {
            if (context.rowAction) item.onClick(context.node, core, event);
            else item.onClick(core, event);
            clear();
          } catch (error) {
            report(error);
          }
        }
      },
      children
    );
  }
  function renderPluginAction(item, className, context) {
    if (!item) return null;
    return h3(PluginItemHost, { key: item.__reactKey || item.key || item.id || "item", item, className, context });
  }
  function renderPluginPanel(item, context) {
    if (!item) return null;
    return h3(PluginItemHost, {
      key: item.__reactKey || item.key || item.id || "panel",
      item,
      className: "",
      context: Object.assign({}, context, { panel: true })
    });
  }
  return { PluginManagerPanel, PluginItemHost, renderPluginAction, renderPluginPanel };
}

// src/client/app-row.js
var import_react5 = __toESM(require("react"), 1);
var h4 = import_react5.default.createElement;
function createRowComponents({ renderPluginAction }) {
  const Row = import_react5.default.memo(function JsonTreeRow({
    node,
    open,
    matched,
    activeMatch,
    selected,
    onToggle,
    onSelect,
    comma,
    rowActions,
    t,
    onError,
    onClearError
  }) {
    const branch = isContainer(node);
    const expandable = branch && node.childCount > 0;
    const guides = node.depth > 0 ? h4("span", {
      className: C + "-guides",
      style: { left: "10px", width: node.depth * 14 + "px" }
    }) : null;
    const marker = h4("span", { className: C + "-chev", "aria-hidden": true }, expandable ? chevron() : null);
    const select = (event) => {
      if (event && typeof event.stopPropagation === "function") event.stopPropagation();
      const target = event && event.currentTarget;
      const rowEl = target && typeof target.closest === "function" ? target.closest("[data-rid]") : null;
      if (rowEl && typeof rowEl.focus === "function") rowEl.focus();
      if (typeof onSelect === "function") onSelect(node.id);
    };
    const actionButtons = rowActions && rowActions.length ? rowActions.map(
      (action) => renderPluginAction(action, C + "-rowact", {
        node,
        rowAction: true,
        t,
        onError,
        onClearError
      })
    ) : null;
    let label;
    if (node.parentId < 0) {
      label = null;
    } else if (node.inArray) {
      label = [
        h4("span", { key: "k", className: C + "-index", onClick: select }, String(node.key)),
        h4("span", { key: "c", className: C + "-colon" }, ":")
      ];
    } else {
      label = [
        h4("span", { key: "k", className: C + "-key", onClick: select }, JSON.stringify(node.key)),
        h4("span", { key: "c", className: C + "-colon" }, ":")
      ];
    }
    let body;
    const commaSpan = comma ? h4("span", { key: "m", className: C + "-punct" }, ",") : null;
    if (branch) {
      const bracket = node.kind === "array" ? ["[", "]"] : ["{", "}"];
      if (!expandable) {
        body = [
          h4("span", { key: "b", className: C + "-punct " + C + "-brace" }, bracket[0]),
          h4("span", { key: "e", className: C + "-punct " + C + "-brace" }, bracket[1]),
          commaSpan
        ];
      } else if (open) {
        body = [h4("span", { key: "b", className: C + "-punct " + C + "-brace" }, bracket[0])];
      } else {
        body = [
          h4("span", { key: "b", className: C + "-punct " + C + "-brace" }, bracket[0]),
          h4("span", { key: "d", className: C + "-punct" }, "…"),
          h4("span", { key: "e", className: C + "-punct " + C + "-brace" }, bracket[1]),
          commaSpan,
          h4("span", { key: "n", className: C + "-count" }, String(node.childCount)),
          node.childCount > 0 ? h4("span", { key: "p", className: C + "-preview" }, node.preview) : null
        ];
      }
    } else {
      body = [
        h4(
          "span",
          {
            key: "v",
            className: C + "-prim",
            "data-kind": node.kind,
            title: node.kind === "string" ? node.value : void 0
          },
          primitiveText(node)
        ),
        commaSpan
      ];
    }
    return h4(
      "div",
      {
        className: C + "-row",
        "data-depth": node.depth,
        "data-branch": expandable ? "true" : "false",
        "data-open": expandable && open ? "true" : "false",
        "data-match": matched ? "true" : "false",
        "data-active": activeMatch ? "true" : "false",
        "data-selected": selected ? "true" : "false",
        "data-rid": node.id,
        role: "treeitem",
        "aria-level": node.depth + 1,
        "aria-expanded": expandable ? open ? "true" : "false" : void 0,
        tabIndex: selected ? 0 : -1,
        style: { paddingLeft: 10 + node.depth * 14 + "px" },
        onFocus: () => {
          if (typeof onSelect === "function") onSelect(node.id);
        },
        onClick: (event) => {
          const target = event && event.currentTarget;
          if (target && typeof target.focus === "function") target.focus();
          if (expandable) {
            if (typeof onToggle === "function") onToggle(node.id);
          } else if (typeof onSelect === "function") {
            onSelect(node.id);
          }
        }
      },
      guides,
      marker,
      label,
      h4("span", { className: C + "-value", onClick: select }, body),
      actionButtons,
      h4("span", { className: C + "-fill" })
    );
  });
  const CloseRow = import_react5.default.memo(function JsonTreeClose({ node }) {
    const guides = node.depth > 0 ? h4("span", {
      className: C + "-guides",
      style: { left: "10px", width: node.depth * 14 + "px" }
    }) : null;
    const bracket = (node.closeOf.kind === "array" ? "]" : "}") + (node.comma ? "," : "");
    return h4(
      "div",
      {
        className: C + "-row",
        "data-depth": node.depth,
        "data-branch": "false",
        "data-close": "true",
        "data-rid": node.id,
        "aria-hidden": "true",
        role: "presentation",
        style: { paddingLeft: 10 + node.depth * 14 + 18 + "px" }
      },
      guides,
      h4("span", { className: C + "-punct " + C + "-brace" }, bracket)
    );
  });
  return { Row, CloseRow };
}

// src/client/app-chrome.js
var import_react6 = __toESM(require("react"), 1);
var h5 = import_react6.default.createElement;
function toolbarGlyph(name) {
  if (name === "tree") {
    return h5(
      "svg",
      { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", "aria-hidden": true },
      h5("path", {
        d: "M2 2v7.5h3M2 5.5h3M6.5 3.5H10M6.5 5.5H10M6.5 9.5H10",
        stroke: "currentColor",
        strokeWidth: 1.25,
        strokeLinecap: "round"
      })
    );
  }
  if (name === "more") {
    return h5(
      "svg",
      { width: 14, height: 14, viewBox: "0 0 16 16", fill: "currentColor", "aria-hidden": true },
      h5("circle", { cx: 3, cy: 8, r: 1.25 }),
      h5("circle", { cx: 8, cy: 8, r: 1.25 }),
      h5("circle", { cx: 13, cy: 8, r: 1.25 })
    );
  }
  if (name === "paste") {
    return h5(
      "svg",
      { width: 12, height: 12, viewBox: "0 0 12 12", fill: "none", "aria-hidden": true },
      h5("path", {
        d: "M4 2H2.5v8h7V2H8M4.5 2V1h3v1h-3zM4 5.5h4M4 7.8h3",
        stroke: "currentColor",
        strokeWidth: 1.15,
        strokeLinecap: "round",
        strokeLinejoin: "round"
      })
    );
  }
  return null;
}
function toolbarLayoutFor(width) {
  if (!(width > 0)) return "wide";
  if (width < 600) return "compact";
  if (width < 900) return "medium";
  return "wide";
}
function useToolbarLayout(ref) {
  const [layout, setLayout] = import_react6.default.useState(
    () => toolbarLayoutFor(typeof window !== "undefined" ? window.innerWidth : 1024)
  );
  const useIsomorphicLayoutEffect = typeof import_react6.default.useLayoutEffect === "function" ? import_react6.default.useLayoutEffect : import_react6.default.useEffect;
  useIsomorphicLayoutEffect(() => {
    const measure = () => {
      const node2 = ref.current;
      const rectWidth = node2 && typeof node2.getBoundingClientRect === "function" ? node2.getBoundingClientRect().width : 0;
      const width = rectWidth > 0 ? rectWidth : typeof window !== "undefined" ? window.innerWidth : 1024;
      const next = toolbarLayoutFor(width);
      setLayout((current) => current === next ? current : next);
    };
    measure();
    const node = ref.current;
    let observer = null;
    if (node && typeof ResizeObserver === "function") {
      observer = new ResizeObserver(measure);
      observer.observe(node);
    }
    if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
      window.addEventListener("resize", measure);
    }
    return () => {
      if (observer) observer.disconnect();
      if (typeof window !== "undefined" && typeof window.removeEventListener === "function") {
        window.removeEventListener("resize", measure);
      }
    };
  }, [ref]);
  return layout;
}
function MoreToolsMenu(props) {
  const [open, setOpen] = import_react6.default.useState(false);
  const rootRef = import_react6.default.useRef(null);
  import_react6.default.useEffect(() => {
    if (!open) return void 0;
    const onPointer = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const entries = props.entries || [];
  const hasPlugins = typeof props.onPlugins === "function";
  if (entries.length === 0 && !hasPlugins) return null;
  const title = props.t("moreTools");
  const rows = entries.map((entry, index) => {
    if (entry.kind === "plugins") {
      return h5(
        "div",
        { key: "host-plugins", className: C + "-more-entry" },
        h5(
          "button",
          {
            type: "button",
            className: C + "-btn",
            title: props.t("plugins"),
            "aria-label": props.t("plugins"),
            "data-toolbar-plugins": "true",
            "aria-expanded": props.pluginsOpen ? "true" : "false",
            "data-active": props.pluginsOpen ? "true" : "false",
            onClick: () => {
              setOpen(false);
              props.onPlugins();
            }
          },
          h5("span", { className: C + "-btn-label" }, props.t("plugins"))
        )
      );
    }
    const item = entry.item;
    return h5(
      "div",
      {
        key: item.__reactKey || item.key || item.id || "more-" + index,
        className: C + "-more-entry",
        "data-toolbar-entry": item.id || void 0,
        onClick: (event) => {
          const target = event && event.target;
          if (!target || typeof target.closest !== "function") return;
          if (target.closest("." + C + "-expandmenu,." + C + "-exportmenu")) return;
          if (target.closest("button")) setOpen(false);
        }
      },
      props.renderItem(item, C + "-btn", props.context)
    );
  });
  if (hasPlugins) {
    rows.push(
      h5(
        "div",
        { key: "host-plugins", className: C + "-more-entry" },
        h5(
          "button",
          {
            type: "button",
            className: C + "-btn",
            title: props.t("plugins"),
            "aria-label": props.t("plugins"),
            "data-toolbar-plugins": "true",
            "aria-expanded": props.pluginsOpen ? "true" : "false",
            "data-active": props.pluginsOpen ? "true" : "false",
            onClick: () => {
              setOpen(false);
              props.onPlugins();
            }
          },
          h5("span", { className: C + "-btn-label" }, props.t("plugins"))
        )
      )
    );
  }
  return h5(
    "div",
    { className: C + "-more", ref: rootRef },
    h5(
      "button",
      {
        type: "button",
        className: C + "-btn " + C + "-more-btn",
        title,
        "aria-label": title,
        "aria-haspopup": "menu",
        "aria-expanded": open ? "true" : "false",
        "data-toolbar-more": "true",
        "data-active": open ? "true" : "false",
        onClick: () => setOpen((value) => !value)
      },
      toolbarGlyph("more")
    ),
    open ? h5(
      "div",
      { className: C + "-more-menu", role: "menu", "aria-label": title, "data-toolbar-more-menu": "true" },
      rows
    ) : null
  );
}

// src/client/app-paste.js
var import_react7 = __toESM(require("react"), 1);
var h6 = import_react7.default.createElement;
var PASTE_FORMATS = ["json", "jsonc", "json5", "jsonl"];
var PASTE_FORMAT_ORDER = ["json", "jsonl", "jsonc", "json5"];
function parsesAsFormat(text2, format2) {
  if (format2 === "jsonl") return !!parseJsonl(text2, false).ok;
  if (format2 === "jsonc") return isValidJsonc(text2);
  const checked = parseDocument(text2, format2 === "json5");
  return !!(checked && checked.ok);
}
function detectPasteFormat(text2, preferred) {
  if (typeof text2 !== "string" || !text2.trim()) return null;
  const first = PASTE_FORMATS.includes(preferred) ? preferred : null;
  const candidates = first ? [first, ...PASTE_FORMAT_ORDER.filter((format2) => format2 !== first)] : PASTE_FORMAT_ORDER;
  for (const candidate of candidates) {
    if (parsesAsFormat(text2, candidate)) return candidate;
  }
  return null;
}
function pastePath(entry) {
  const format2 = entry && PASTE_FORMATS.includes(entry.format) ? entry.format : "json";
  return "pasted-" + entry.id + "." + format2;
}
function createPastedEntry(text2, format2) {
  if (typeof text2 !== "string" || !text2.trim()) return { ok: false, message: "" };
  const selected = PASTE_FORMATS.includes(format2) ? format2 : "json";
  const checked = selected === "jsonl" ? parseJsonl(text2, false) : parseDocument(text2, selected === "jsonc" || selected === "json5");
  if (!checked || !checked.ok) {
    return { ok: false, message: checked && checked.message ? checked.message : "" };
  }
  return {
    ok: true,
    entry: {
      id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8),
      text: text2,
      format: selected
    }
  };
}
function renderPasteDialog(t, opts) {
  if (!opts || !opts.open) return null;
  return h6(
    "div",
    {
      className: C + "-pasteoverlay",
      "data-paste-modal": "true",
      role: "dialog",
      "aria-modal": "true",
      onClick: (event) => {
        if (event && event.target === event.currentTarget) opts.onClose();
      }
    },
    h6(
      "div",
      { className: C + "-pastebox" },
      h6(
        "div",
        { className: C + "-pastehead" },
        h6("span", null, t("pasteTitle")),
        h6(
          "button",
          {
            type: "button",
            className: C + "-btn",
            "data-paste-close": "true",
            onClick: opts.onClose
          },
          t("pasteClose")
        )
      ),
      h6("textarea", {
        className: C + "-pastetext",
        "data-paste-input": "true",
        value: opts.text,
        placeholder: t("pastePlaceholder"),
        spellCheck: false,
        autoFocus: true,
        onChange: (event) => {
          const value = event && event.target ? String(event.target.value || "") : "";
          opts.onText(value);
          const current = PASTE_FORMATS.includes(opts.format) ? opts.format : "json";
          const detected = detectPasteFormat(value, current);
          if (detected && detected !== current && typeof opts.onFormat === "function") opts.onFormat(detected);
        },
        onKeyDown: (event) => {
          if (event && (event.ctrlKey || event.metaKey) && String(event.key || "").toLowerCase() === "enter") {
            event.preventDefault();
            opts.onSubmit();
          }
        }
      }),
      h6(
        "label",
        { className: C + "-pasteformat" },
        h6("span", null, t("pasteFormat")),
        h6(
          "select",
          {
            "data-paste-format": "true",
            "aria-label": t("pasteFormat"),
            value: opts.format || "json",
            onChange: (event) => opts.onFormat(event && event.target ? String(event.target.value || "json") : "json")
          },
          [
            h6("option", { key: "json", value: "json" }, "JSON"),
            h6("option", { key: "jsonc", value: "jsonc" }, "JSONC"),
            h6("option", { key: "json5", value: "json5" }, "JSON5"),
            h6("option", { key: "jsonl", value: "jsonl" }, "JSONL / NDJSON")
          ]
        )
      ),
      opts.error ? h6("div", { className: C + "-pasteerror", "data-paste-error": "true" }, opts.error) : null,
      h6(
        "div",
        { className: C + "-pasteactions" },
        h6(
          "button",
          {
            type: "button",
            className: C + "-btn",
            "data-paste-clear": "true",
            onClick: opts.onClear
          },
          t("pasteClear")
        ),
        h6(
          "button",
          {
            type: "button",
            className: C + "-btn",
            "data-paste-submit": "true",
            onClick: opts.onSubmit
          },
          t("pasteView")
        )
      )
    )
  );
}

// src/client/app-paste-tab.js
var import_react8 = __toESM(require("react"), 1);
var h7 = import_react8.default.createElement;
function createPasteTab({
  CSS: CSS2,
  useLocaleTick,
  useResolvedTheme,
  JsonTreeBodyStandalone,
  createPastedEntry: createPastedEntry2,
  pastePath: pastePath2,
  renderPasteDialog: renderPasteDialog2
}) {
  function JsonPasteTab() {
    useLocaleTick();
    const themeName = useResolvedTheme();
    const t = import_react8.default.useCallback((key2) => resolveText(null, key2), []);
    const [pasted, setPasted] = import_react8.default.useState(null);
    const [pasteOpen, setPasteOpen] = import_react8.default.useState(false);
    const [pasteText, setPasteText] = import_react8.default.useState("");
    const [pasteError, setPasteError] = import_react8.default.useState("");
    const [pasteFormat, setPasteFormat] = import_react8.default.useState("json");
    const submit = () => {
      const created = createPastedEntry2(pasteText, pasteFormat);
      if (!created.ok) {
        setPasteError(t("pasteInvalid") + (created.message ? "：" + created.message : ""));
        return;
      }
      setPasteError("");
      setPasteOpen(false);
      setPasted(created.entry);
    };
    const modal = renderPasteDialog2(t, {
      open: pasteOpen,
      text: pasteText,
      format: pasteFormat,
      error: pasteError,
      onFormat: (value) => {
        setPasteFormat(value);
        setPasteError("");
      },
      onClose: () => {
        setPasteOpen(false);
        setPasteError("");
      },
      onText: (value) => setPasteText(value),
      onClear: () => {
        setPasteText("");
        setPasteError("");
      },
      onSubmit: submit
    });
    return h7(
      "div",
      { className: C + "-pastetab " + C, "data-paste-tab": "true", "data-theme": themeName },
      h7("style", null, CSS2),
      h7(
        "div",
        { className: C + "-modebar" },
        h7("span", { className: C + "-modebtn", "data-paste-tab-title": "true" }, t("pasteTabTitle")),
        h7("span", { className: C + "-modebar-spacer" }),
        pasted ? h7(
          "button",
          {
            type: "button",
            className: C + "-modebtn",
            "data-paste-tab-edit": "true",
            "data-mode-action": "true",
            onClick: () => {
              setPasteText(pasted.text);
              setPasteFormat(pasted.format || "json");
              setPasted(null);
              setPasteError("");
              setPasteOpen(true);
            }
          },
          t("pasteEdit")
        ) : null,
        pasted ? h7(
          "button",
          {
            type: "button",
            className: C + "-modebtn",
            "data-paste-tab-clear": "true",
            "data-mode-action": "true",
            onClick: () => setPasted(null)
          },
          t("pasteNew")
        ) : null,
        h7(
          "button",
          {
            type: "button",
            className: C + "-modebtn",
            "data-paste-tab-open": "true",
            "data-mode-action": "true",
            onClick: () => {
              setPasteFormat("json");
              setPasteError("");
              setPasteOpen(true);
            }
          },
          t("pasteJson")
        )
      ),
      modal,
      pasted ? h7(
        "div",
        { className: C + "-sidebar-pasted", "data-pasted-view": "true" },
        h7(JsonTreeBodyStandalone, {
          key: pasted.id,
          text: pasted.text,
          path: pastePath2(pasted),
          t,
          hidePaste: true,
          styleOwnedByParent: true
        })
      ) : h7(
        "div",
        { className: C + "-pastetab-empty", "data-paste-tab-empty": "true" },
        h7("div", null, t("pasteTabEmpty")),
        h7(
          "button",
          {
            type: "button",
            className: C + "-btn",
            "data-paste-tab-start": "true",
            onClick: () => {
              setPasteFormat("json");
              setPasteError("");
              setPasteOpen(true);
            }
          },
          t("pasteJson")
        )
      )
    );
  }
  return JsonPasteTab;
}

// src/client/app.js
var FILTER_AUTO_OPEN_LIMIT = 2e3;
function reportHostError(stage, error) {
  try {
    if (typeof console !== "undefined" && typeof console.warn === "function") {
      console.warn("[json-tree-kit] " + stage + ":", error);
    }
  } catch (ignored) {
  }
}
function createJsonTree(options = {}) {
  const h8 = import_react9.default.createElement;
  const { useCallback, useEffect, useMemo, useRef, useState } = import_react9.default;
  const useLayoutEffect = typeof import_react9.default.useLayoutEffect === "function" ? import_react9.default.useLayoutEffect : useEffect;
  const storagePrefix = typeof options.storageKeyPrefix === "string" && options.storageKeyPrefix ? options.storageKeyPrefix : STORE_PREFIX;
  const globalName = typeof options.globalName === "string" && options.globalName ? options.globalName : "JsonTreeKitPlugins";
  const logPrefix = typeof options.logPrefix === "string" && options.logPrefix ? options.logPrefix : "[json-tree-kit]";
  const extraPlugins = Array.isArray(options.extraPlugins) ? options.extraPlugins.filter(
    (plugin) => plugin && typeof plugin.id === "string" && typeof plugin.activate === "function"
  ) : [];
  const excludePlugins = new Set(
    Array.isArray(options.excludePlugins) ? options.excludePlugins.filter((id) => typeof id === "string") : []
  );
  if (options.locale) setLocale(options.locale);
  const pluginStore = createPluginStore({
    bundledPlugins: BUNDLED_PLUGINS.filter((plugin) => !excludePlugins.has(plugin.id)).concat(extraPlugins),
    win: typeof window !== "undefined" ? window : void 0,
    version: VERSION,
    apiVersion: API_VERSION,
    storagePrefix,
    globalName,
    logPrefix
  });
  const { reportPluginError, clearPluginError, ensurePluginsLoaded, notifyPluginChange } = pluginStore;
  pluginStore.installGlobalPluginApi();
  const themeController = createThemeController(options.theme);
  const { useResolvedTheme, setTheme: applyTheme, dispose: disposeTheme } = themeController;
  const { PluginManagerPanel, renderPluginAction, renderPluginPanel } = createPluginUi(pluginStore);
  const { Row, CloseRow } = createRowComponents({ renderPluginAction });
  function useLocaleTick() {
    const [, force] = useState(0);
    useEffect(() => subscribeLocale(() => force((value) => value + 1)), []);
  }
  function usePluginHost(liveRef) {
    const emptyUi = () => {
      const next = {};
      for (const name of PLUGIN_NAMES) next[name] = [];
      return next;
    };
    const [ui, setUi] = useState(emptyUi);
    const [errors, setErrors] = useState({});
    const [revision, setRevision] = useState(0);
    const [ready, setReady] = useState(false);
    const aliveRef = useRef(false);
    const sessionRef = useRef(null);
    if (!sessionRef.current) {
      sessionRef.current = createViewSession({
        store: pluginStore,
        live: () => liveRef ? liveRef.current : null,
        isAlive: () => aliveRef.current,
        onUiChange: setUi,
        onErrorsChange: setErrors,
        react: import_react9.default,
        h: h8,
        classPrefix: C,
        copyText,
        readState: readTreeState,
        writeState: writeTreeState,
        version: VERSION,
        apiVersion: API_VERSION,
        storagePrefix
      });
    }
    const session = sessionRef.current;
    useEffect(() => {
      aliveRef.current = true;
      const unsubscribe = pluginStore.subscribe((event) => {
        if (event && event.kind === "errors") return;
        setRevision((value) => value + 1);
      });
      ensurePluginsLoaded();
      session.syncFeatures();
      setReady(true);
      return () => {
        unsubscribe();
        aliveRef.current = false;
        session.dispose();
      };
    }, []);
    useEffect(() => {
      session.syncFeatures();
    }, [revision]);
    const dispatchSelection = useCallback(
      (snapshot) => {
        session.dispatchSelection(snapshot);
      },
      [session]
    );
    const { reportError, clearError } = session;
    const styleText = useMemo(
      () => CSS + (ui.styles && ui.styles.length ? "\n" + ui.styles.map((item) => item.css || "").join("\n") : ""),
      [ui]
    );
    return useMemo(
      () => ({ ui, results: session.results, ready, dispatchSelection, errors, reportError, clearError, styleText }),
      [ui, ready, dispatchSelection, errors, reportError, clearError, styleText]
    );
  }
  function pluginViewModeAvailable(entry, onError) {
    if (!entry) return false;
    if (typeof entry.available !== "function") return true;
    try {
      return !!entry.available(entry.core);
    } catch (error) {
      if (typeof onError === "function") onError(entry.owner || "page", error);
      else reportPluginError(entry.owner || "page", error);
      return false;
    }
  }
  function JsonTreeBodyCore(props) {
    const { scrollportRef } = props;
    useLocaleTick();
    const themeName = useResolvedTheme();
    const pluginHost = props.pluginHost;
    const pluginLiveRef = props.pluginLiveRef;
    const pluginUi = pluginHost ? pluginHost.ui : {
      toolbar: [],
      rowActions: [],
      footer: [],
      panels: [],
      results: [],
      viewModes: [],
      modes: [],
      keybindings: [],
      styles: [],
      treeTransforms: []
    };
    const direct = props.text;
    const rawT = props.t;
    const t = useCallback((key2) => resolveText(rawT, key2), [rawT]);
    const hostReportError = useCallback(
      (owner, error) => {
        if (pluginHost && typeof pluginHost.reportError === "function") {
          pluginHost.reportError(owner || "page", error);
        } else {
          reportPluginError(owner || "page", error);
          if (typeof setTimeout === "function") setTimeout(() => notifyPluginChange("errors"), 0);
        }
      },
      [pluginHost]
    );
    const hostClearError = useCallback(
      (owner) => {
        if (pluginHost && typeof pluginHost.clearError === "function") pluginHost.clearError(owner || "page");
        else clearPluginError(owner);
      },
      [pluginHost]
    );
    const sourceText = useMemo(
      () => typeof direct === "string" ? direct : decodeContent(props.content),
      [direct, props.content]
    );
    const text2 = sourceText;
    const size = props.content && props.content.kind === "bytes" ? props.content.data.byteLength : typeof props.size === "number" ? props.size : null;
    const tolerant = /\.(jsonc|json5)$/i.test(typeof props.path === "string" ? props.path : "");
    const isJsonl = /\.(jsonl|ndjson)$/i.test(typeof props.path === "string" ? props.path : "");
    const parsed = useMemo(
      () => text2 == null ? null : isJsonl ? parseJsonl(text2, tolerant) : parseDocument(text2, tolerant),
      [text2, tolerant, isJsonl]
    );
    const baseTree = useMemo(() => parsed && parsed.ok ? buildTree(parsed.value) : null, [parsed]);
    const [treeVersion, setTreeVersion] = useState(0);
    const treeTransformsRef = useRef([]);
    const tree = useMemo(() => {
      if (!baseTree) return null;
      let current = baseTree;
      const transforms = pluginHost && pluginUi.treeTransforms ? pluginUi.treeTransforms : treeTransformsRef.current;
      for (const item of transforms) {
        try {
          const transform = item && typeof item.transform === "function" ? item.transform : item;
          const next = typeof transform === "function" ? transform(current) : null;
          if (next) current = next;
        } catch (error) {
          hostReportError(item && item.owner ? item.owner : "page", error);
        }
      }
      return current;
    }, [baseTree, treeVersion, pluginUi.treeTransforms]);
    const storageKey = storagePrefix + (typeof props.path === "string" && props.path ? props.path : "untitled");
    const [expansion, setExpansion] = useState(() => createExpansionState(defaultExpanded(tree)));
    const [selected, setSelected] = useState(-1);
    const [pluginFilter, setPluginFilter] = useState(null);
    const [activeViewId, setActiveViewId] = useState(null);
    const [findMode, setFindModeState] = useState("filter");
    const [pluginsOpen, setPluginsOpen] = useState(false);
    const toolbarRef = useRef(null);
    const toolbarLayout = useToolbarLayout(toolbarRef);
    const [pasteOpen, setPasteOpen] = useState(false);
    const [pasteText, setPasteText] = useState("");
    const [pasteError, setPasteError] = useState("");
    const [pasteFormat, setPasteFormat] = useState("json");
    const [pasted, setPasted] = useState(null);
    const [range, setRange] = useState({ start: 0, end: FALLBACK_ROWS });
    const [heightsTick, setHeightsTick] = useState(0);
    const scrollEl = useRef(null);
    const rowsRef = useRef([]);
    const offsetsRef = useRef([0]);
    const heightsRef = useRef(/* @__PURE__ */ new Map());
    const roRef = useRef(null);
    const frameRef = useRef(0);
    const restoreScrollRef = useRef(null);
    const focusSelectedRef = useRef(false);
    const pendingRevealRef = useRef(null);
    const sourceMapRef = useRef({ text: null, jsonl: false, offsets: /* @__PURE__ */ new Map(), map: null });
    const filterOpenRef = useRef(null);
    const effectiveOpenRef = useRef(null);
    const pluginFilterRef = useRef(null);
    pluginFilterRef.current = pluginFilter;
    const bodyTokenRef = useRef({});
    useEffect(() => {
      setExpansion(createExpansionState(readStored(storageKey) || defaultExpanded(tree)));
      const state = readTreeState(storageKey);
      const restored = tree && state && state.selectedPath ? findNodeByPath(tree, state.selectedPath) : -1;
      setSelected(restored);
      heightsRef.current = /* @__PURE__ */ new Map();
      setHeightsTick((current) => current + 1);
      restoreScrollRef.current = state && typeof state.scrollTop === "number" ? state.scrollTop : 0;
    }, [baseTree, storageKey]);
    useEffect(() => {
      if (!tree || selected < 0 || !tree.nodes[selected]) return;
      writeTreeState(storageKey, { selectedPath: nodePath(tree, tree.nodes[selected]) });
    }, [selected, tree, storageKey]);
    const pendingWrite = useRef(null);
    useEffect(() => {
      if (!tree) return void 0;
      pendingWrite.current = { key: storageKey, ids: expansion.userExpanded };
      const timer = setTimeout(() => {
        if (pendingWrite.current) {
          writeStored(pendingWrite.current.key, pendingWrite.current.ids);
          pendingWrite.current = null;
        }
      }, 250);
      return () => clearTimeout(timer);
    }, [tree, expansion.userExpanded, storageKey]);
    useEffect(
      () => () => {
        if (pendingWrite.current) {
          writeStored(pendingWrite.current.key, pendingWrite.current.ids);
          pendingWrite.current = null;
        }
      },
      []
    );
    useEffect(
      () => () => {
        if (scrollEl.current) {
          writeTreeState(storageKey, { scrollTop: scrollEl.current.scrollTop });
        }
      },
      [storageKey]
    );
    const toggle = useCallback((id) => {
      setExpansion(
        (previous) => toggleExpansion(
          previous,
          id,
          !!filterOpenRef.current,
          !!(effectiveOpenRef.current && effectiveOpenRef.current.has(id))
        )
      );
    }, []);
    const expandAll = useCallback(() => {
      if (!tree) return;
      setExpansion((previous) => expandAllExpansion(previous, tree, !!filterOpenRef.current));
    }, [tree]);
    const collapseAll = useCallback(() => {
      if (!tree) return;
      setExpansion((previous) => collapseAllExpansion(previous, tree, !!filterOpenRef.current));
    }, [tree]);
    const expandToLevel = useCallback(
      (level) => {
        if (!tree) return;
        setExpansion((previous) => expandToLevelExpansion(previous, tree, level, !!filterOpenRef.current));
      },
      [tree]
    );
    const matches = pluginFilter ? pluginFilter.matches : null;
    const filterActiveId = pluginFilter ? pluginFilter.activeId : null;
    const filterOpen = useMemo(() => {
      if (!tree || !matches || matches.size > FILTER_AUTO_OPEN_LIMIT) return null;
      const open = /* @__PURE__ */ new Set();
      matches.forEach((id) => {
        const node = tree.nodes[id];
        if (!node) return;
        let parent = node.parentId;
        while (parent >= 0 && !open.has(parent)) {
          open.add(parent);
          parent = tree.nodes[parent].parentId;
        }
      });
      return open;
    }, [tree, matches]);
    filterOpenRef.current = filterOpen;
    const effectiveOpen = useMemo(() => effectiveOpenSet(expansion, filterOpen), [expansion, filterOpen]);
    effectiveOpenRef.current = effectiveOpen;
    const rows = useMemo(
      () => tree ? computeRows(tree, expansion.userExpanded, effectiveOpen) : [],
      [tree, expansion.userExpanded, effectiveOpen]
    );
    const offsets = useMemo(() => {
      const list = [0];
      let total = 0;
      const heights = heightsRef.current;
      for (let i = 0; i < rows.length; i++) {
        total += heights.get(rows[i].id) || ROW_H;
        list.push(total);
      }
      return list;
    }, [rows, heightsTick]);
    offsetsRef.current = offsets;
    const noMatch = matches !== null && matches.size === 0;
    const computeRange = useCallback(() => {
      const el = scrollEl.current;
      const list = rowsRef.current;
      const total = list.length;
      if (total === 0) {
        setRange((previous) => previous.start === 0 && previous.end === 0 ? previous : { start: 0, end: 0 });
        return;
      }
      const offs = offsetsRef.current;
      const height = el && el.clientHeight ? el.clientHeight : FALLBACK_ROWS * ROW_H;
      const top = el ? el.scrollTop : 0;
      const findIndex = (y) => {
        let lo = 0;
        let hi = total - 1;
        while (lo < hi) {
          const mid = lo + hi >> 1;
          if (offs[mid + 1] <= y) lo = mid + 1;
          else hi = mid;
        }
        return lo;
      };
      const first = findIndex(top);
      const last = findIndex(top + height);
      const start = Math.max(0, first - OVERSCAN);
      const end = Math.min(total, last + 1 + OVERSCAN);
      setRange((previous) => previous.start === start && previous.end === end ? previous : { start, end });
    }, []);
    rowsRef.current = rows;
    const rememberScroll = useCallback(() => {
      if (scrollEl.current) {
        writeTreeState(storageKey, { scrollTop: scrollEl.current.scrollTop });
      }
    }, [storageKey]);
    const centerRenderedRow = useCallback(
      (id) => {
        const el = scrollEl.current;
        if (!el || typeof el.querySelector !== "function") return false;
        const rowEl = el.querySelector('[data-rid="' + id + '"]');
        if (!rowEl || typeof rowEl.getBoundingClientRect !== "function" || typeof el.getBoundingClientRect !== "function") {
          return !!rowEl;
        }
        const viewRect = el.getBoundingClientRect();
        const rect = rowEl.getBoundingClientRect();
        const delta = rect.top - viewRect.top - (el.clientHeight - rect.height) / 2;
        if (Math.abs(delta) > 2) {
          el.scrollTop = Math.max(0, el.scrollTop + delta);
          computeRange();
        }
        return true;
      },
      [computeRange]
    );
    const scrollToRowId = useCallback(
      (id) => {
        const index = rowsRef.current.findIndex((row) => row.id === id);
        if (index < 0) return false;
        const el = scrollEl.current;
        if (el) {
          const offs = offsetsRef.current;
          const height = el.clientHeight || FALLBACK_ROWS * ROW_H;
          const rowTop = offs[index] != null ? offs[index] : index * ROW_H;
          el.scrollTop = Math.max(0, rowTop - height / 2);
          computeRange();
        }
        return true;
      },
      [computeRange]
    );
    const selectRow = useCallback(
      (id, focus) => {
        if (id == null || id < 0) return;
        if (focus) focusSelectedRef.current = true;
        setSelected(id);
        scrollToRowId(id);
      },
      [scrollToRowId]
    );
    const revealNode = useCallback(
      (id, focus, openSelf) => {
        if (!tree || !tree.nodes[id]) return;
        setExpansion((previous) => revealExpansion(previous, tree, id, !!filterOpen, openSelf));
        const currentFilter = pluginFilterRef.current;
        if (currentFilter && currentFilter.matches && currentFilter.matches.has(id) && typeof currentFilter.onReveal === "function") {
          try {
            currentFilter.onReveal(id);
          } catch (error) {
            reportHostError("filter reveal callback failed", error);
          }
        }
        if (focus) focusSelectedRef.current = true;
        setSelected(id);
        pendingRevealRef.current = id;
        scrollToRowId(id);
      },
      [tree, filterOpen, scrollToRowId]
    );
    useEffect(() => {
      const id = pendingRevealRef.current;
      if (id == null) return;
      if (!rows.some((row) => row.id === id)) return;
      if (centerRenderedRow(id)) {
        pendingRevealRef.current = null;
      } else {
        scrollToRowId(id);
      }
    }, [rows, range.start, range.end, centerRenderedRow, scrollToRowId]);
    useEffect(() => {
      if (restoreScrollRef.current == null) return void 0;
      const top = restoreScrollRef.current;
      const timer = setTimeout(() => {
        restoreScrollRef.current = null;
        const el = scrollEl.current;
        if (el) {
          el.scrollTop = top;
          computeRange();
        }
      }, 0);
      return () => clearTimeout(timer);
    }, [tree, storageKey, computeRange]);
    useEffect(() => {
      if (!focusSelectedRef.current || selected < 0) return;
      const el = scrollEl.current;
      if (!el || typeof el.querySelector !== "function") return;
      const row = el.querySelector('[data-rid="' + selected + '"]');
      if (row && typeof row.focus === "function") {
        focusSelectedRef.current = false;
        row.focus();
      }
    }, [selected, rows, range.start, range.end]);
    const measureRendered = useCallback(() => {
      const el = scrollEl.current;
      if (!el || typeof el.querySelectorAll !== "function") return;
      const heights = heightsRef.current;
      let changed = false;
      const nodes = el.querySelectorAll("[data-rid]");
      for (let i = 0; i < nodes.length; i++) {
        const nodeEl = nodes[i];
        const raw = typeof nodeEl.getAttribute === "function" ? nodeEl.getAttribute("data-rid") : null;
        if (raw == null) continue;
        const id = raw.indexOf("close:") === 0 ? raw : Number(raw);
        const measured = typeof nodeEl.getBoundingClientRect === "function" ? nodeEl.getBoundingClientRect().height : nodeEl.offsetHeight;
        if (!(measured > 0)) continue;
        const previous = heights.get(id);
        if (previous === void 0 || Math.abs(previous - measured) > 0.5) {
          heights.set(id, measured);
          changed = true;
        }
      }
      if (changed) setHeightsTick((current) => current + 1);
    }, []);
    const attachScroll = useCallback(
      (el) => {
        scrollEl.current = el;
        if (roRef.current) {
          roRef.current.disconnect();
          roRef.current = null;
        }
        if (el && typeof ResizeObserver === "function") {
          roRef.current = new ResizeObserver(() => {
            measureRendered();
            computeRange();
          });
          roRef.current.observe(el);
        }
        if (typeof scrollportRef === "function") scrollportRef(el);
      },
      [scrollportRef, measureRendered, computeRange]
    );
    const scheduleScroll = useCallback(() => {
      if (typeof requestAnimationFrame !== "function") {
        computeRange();
        rememberScroll();
        return;
      }
      if (frameRef.current) return;
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = 0;
        computeRange();
        rememberScroll();
      });
    }, [computeRange, rememberScroll]);
    useEffect(
      () => () => {
        if (frameRef.current && typeof cancelAnimationFrame === "function") {
          cancelAnimationFrame(frameRef.current);
        }
        if (roRef.current) {
          roRef.current.disconnect();
          roRef.current = null;
        }
      },
      []
    );
    useLayoutEffect(() => {
      computeRange();
      measureRendered();
    }, [rows, range.start, range.end, computeRange, measureRendered]);
    useLayoutEffect(() => {
      computeRange();
    }, [offsets, computeRange]);
    useEffect(() => {
      if (!matches || filterActiveId == null || !matches.has(filterActiveId)) return;
      const id = filterActiveId;
      const currentRows = rowsRef.current;
      const index = currentRows.findIndex((node) => node.id === id);
      if (index < 0) return;
      const el = scrollEl.current;
      if (el) {
        const height = el.clientHeight || FALLBACK_ROWS * ROW_H;
        const offs = offsetsRef.current;
        const rowTop = offs[index] != null ? offs[index] : index * ROW_H;
        el.scrollTop = Math.max(0, rowTop - height / 2);
        computeRange();
        pendingRevealRef.current = id;
      } else {
        setRange({ start: Math.max(0, index - OVERSCAN), end: index + FALLBACK_ROWS });
      }
    }, [matches, filterActiveId, computeRange]);
    const chosen = tree && selected >= 0 && selected < tree.nodes.length ? tree.nodes[selected] : null;
    const chosenPath = chosen ? nodePath(tree, chosen) : "";
    const chain = useMemo(() => {
      if (!tree || !chosen) return [];
      const out = [];
      let current = chosen;
      while (current) {
        out.push(current);
        if (current.parentId < 0) break;
        current = tree.nodes[current.parentId];
      }
      return out.reverse();
    }, [tree, chosen]);
    const locateChosenSource = useCallback(() => {
      if (!tree || !chosen || text2 == null || typeof props.onLocateSource !== "function") return false;
      let cache = sourceMapRef.current;
      if (cache.text !== text2 || cache.jsonl !== isJsonl) {
        cache = { text: text2, jsonl: isJsonl, offsets: /* @__PURE__ */ new Map(), map: null };
        sourceMapRef.current = cache;
      }
      let offset = cache.map ? cache.map.get(chosenPath) : cache.offsets.get(chosenPath);
      if (offset == null) {
        const found = findSourceOffset(text2, chosenPath, { jsonl: isJsonl });
        if (found == null) {
          cache.map = buildSourceMap(text2, { jsonl: isJsonl });
          offset = cache.map.get(chosenPath);
        } else if (found >= 0) {
          offset = found;
          cache.offsets.set(chosenPath, found);
        }
      }
      if (offset == null || offset < 0) return false;
      const at = locate(text2, offset);
      try {
        props.onLocateSource(at.line, at.column, offset);
        return true;
      } catch (error) {
        reportHostError("locate-source callback failed", error);
        return false;
      }
    }, [tree, chosen, chosenPath, text2, isJsonl, props.onLocateSource]);
    const applyPluginFilter = useCallback((filter) => {
      if (!filter || !filter.matches) {
        setPluginFilter(null);
        setExpansion((previous) => resetFilterOverrides(previous));
        return;
      }
      let matchesSet;
      if (filter.matches instanceof Set) matchesSet = filter.matches;
      else if (Array.isArray(filter.matches)) matchesSet = new Set(filter.matches);
      else matchesSet = /* @__PURE__ */ new Set();
      setPluginFilter({
        matches: matchesSet,
        activeId: typeof filter.activeId === "number" ? filter.activeId : null,
        emptyText: typeof filter.emptyText === "string" ? filter.emptyText : "",
        needle: typeof filter.needle === "string" ? filter.needle : "",
        caseSensitive: !!filter.caseSensitive,
        useRegex: !!filter.useRegex,
        onReveal: typeof filter.onReveal === "function" ? filter.onReveal : null
      });
      setExpansion((previous) => resetFilterOverrides(previous));
    }, []);
    const resetFilterOpen = useCallback(() => {
      setExpansion((previous) => resetFilterOverrides(previous));
    }, []);
    const scrollToTop = useCallback(() => {
      const el = scrollEl.current;
      if (!el) return;
      el.scrollTop = 0;
      computeRange();
    }, [computeRange]);
    const liveObject = {
      _token: bodyTokenRef.current,
      t,
      storageKey,
      tree,
      text: text2,
      selected,
      selectedNode: chosen,
      selectedPath: chosenPath,
      revealNode,
      selectPath(path) {
        const live = pluginLiveRef.current;
        if (!live || !live.tree || typeof path !== "string") return false;
        let normalized = path;
        if (normalized === "$") {
          const id2 = live.tree.rootId;
          live.revealNode(id2, true, true);
          return true;
        }
        if (normalized.startsWith("$.")) normalized = normalized.slice(2);
        else if (normalized.startsWith("$[")) normalized = normalized.slice(1);
        const id = findNodeByPath(live.tree, normalized);
        if (id < 0) return false;
        live.revealNode(id, true, true);
        return true;
      },
      scrollToTop,
      setFilter: applyPluginFilter,
      resetFilterOpen,
      expandAll,
      collapseAll,
      expandToLevel,
      refreshTree() {
        setTreeVersion((value) => value + 1);
      },
      addTreeTransform(owner, transform) {
        if (typeof transform !== "function") return () => {
        };
        const item = { owner, transform };
        treeTransformsRef.current.push(item);
        setTreeVersion((value) => value + 1);
        return () => {
          const list = treeTransformsRef.current;
          const index = list.indexOf(item);
          if (index === -1) return;
          list.splice(index, 1);
          setTreeVersion((value) => value + 1);
        };
      },
      getVisibleNodeIds() {
        return rowsRef.current.filter((row) => !row.isClose).map((row) => row.id);
      },
      isNodeOpen(id) {
        return effectiveOpenRef.current ? effectiveOpenRef.current.has(id) : expansion.userExpanded.has(id);
      },
      selectNode(id, focus) {
        if (id == null || id < 0) return false;
        selectRow(id, focus !== false);
        return true;
      },
      toggleNode(id) {
        if (id == null || id < 0) return;
        toggle(id);
      },
      enterView(viewId, targetNodeId) {
        if (typeof viewId !== "string" || !viewId) return false;
        if (pluginUi.viewModes.some((entry) => entry.id === viewId)) {
          if (targetNodeId != null && targetNodeId >= 0) selectRow(targetNodeId, false);
          setActiveViewId(viewId);
          return true;
        }
        if (pluginUi.modes.some((entry) => entry.id === viewId) && typeof props.onHostModeChange === "function") {
          props.onHostModeChange(viewId);
          return true;
        }
        return false;
      },
      setFindMode(mode) {
        const next = mode === "search" || mode === "filter" ? "filter" : mode === "query" ? "query" : null;
        if (!next) return false;
        setFindModeState(next);
        return true;
      },
      canLocateSource: () => !!(tree && chosen && text2 != null && typeof props.onLocateSource === "function"),
      locateSource: locateChosenSource
    };
    if (pluginLiveRef) pluginLiveRef.current = liveObject;
    useEffect(
      () => () => {
        if (pluginLiveRef && pluginLiveRef.current && pluginLiveRef.current._token === bodyTokenRef.current) {
          pluginLiveRef.current = null;
        }
      },
      [pluginLiveRef]
    );
    const activeViewEntry = activeViewId ? pluginUi.viewModes.find(
      (entry) => entry.id === activeViewId && pluginViewModeAvailable(entry, hostReportError)
    ) || null : null;
    useEffect(() => {
      if (activeViewId && !activeViewEntry) setActiveViewId(null);
    }, [activeViewId, activeViewEntry]);
    useEffect(() => {
      if (!pluginHost || typeof pluginHost.dispatchSelection !== "function") return;
      pluginHost.dispatchSelection({ tree, node: chosen, path: chosenPath, selected, text: text2 });
    }, [selected, tree, text2, chosen, chosenPath, pluginUi, pluginHost]);
    const viewActive = !!activeViewEntry;
    const itemContext = {
      t,
      tree,
      text: text2,
      storageKey,
      selected,
      selectedNode: chosen,
      selectedPath: chosenPath,
      onError: hostReportError,
      onClearError: hostClearError
    };
    const viewContext = activeViewEntry ? Object.assign({}, itemContext, {
      core: activeViewEntry.core,
      exit: () => setActiveViewId(null),
      filter: pluginFilter
    }) : null;
    const hostSourceActive = props.hostMode === "source" && typeof props.onHostModeChange === "function";
    const treeVisible = !viewActive && !hostSourceActive;
    const pluginPanels = (hostSourceActive ? [] : viewActive ? pluginUi.panels.filter((item) => item && Array.isArray(item.views) && item.views.includes(activeViewId)) : pluginUi.panels).map((item) => renderPluginPanel(item, itemContext));
    const resultDock = treeVisible && pluginHost && pluginHost.results && pluginUi.results && pluginUi.results.length > 0 ? h8(ResultDock, {
      controller: pluginHost.results,
      entries: pluginUi.results,
      context: itemContext,
      t,
      classNamePrefix: C
    }) : null;
    const crumbs = !treeVisible ? null : h8(
      "div",
      { className: C + "-crumbs" },
      h8(
        "div",
        { className: C + "-path", title: chosenPath },
        chain.length === 0 ? h8("span", null, t("pick")) : chain.map((node, index) => {
          const label = node.parentId < 0 ? "$" : node.inArray ? "[" + node.key + "]" : String(node.key);
          return h8(
            import_react9.default.Fragment,
            { key: node.id },
            index > 0 ? h8("span", { className: C + "-sep" }, "›") : null,
            h8(
              "button",
              {
                type: "button",
                className: C + "-crumb",
                onClick: (event) => {
                  if (event && typeof event.stopPropagation === "function") event.stopPropagation();
                  revealNode(node.id, true);
                }
              },
              label
            )
          );
        })
      ),
      pluginUi.footer.map((item) => renderPluginAction(item, C + "-copy", itemContext)),
      tree ? h8(
        "span",
        { className: C + "-stat" },
        tree.nodes.length + " " + t("nodes") + (size == null ? "" : " · " + (size / 1024).toFixed(1) + " KB")
      ) : null,
      h8("span", { className: C + "-version", title: "json-tree-kit-preview" }, "v" + VERSION)
    );
    const viewDescriptors = [{ kind: "tree", order: 0, seq: 0 }];
    let viewSeq = 1;
    pluginUi.viewModes.forEach((entry) => {
      viewDescriptors.push({
        kind: "view",
        entry,
        order: typeof entry.order === "number" && Number.isFinite(entry.order) ? entry.order : 1e3,
        seq: viewSeq++
      });
    });
    if (typeof props.onHostModeChange === "function") {
      pluginUi.modes.forEach((entry) => {
        viewDescriptors.push({
          kind: "mode",
          entry,
          order: typeof entry.order === "number" && Number.isFinite(entry.order) ? entry.order : 1e3,
          seq: viewSeq++
        });
      });
    }
    viewDescriptors.sort((a, b) => a.order - b.order || a.seq - b.seq);
    const viewModeButtons = viewDescriptors.map((descriptor) => {
      if (descriptor.kind === "tree") {
        const active2 = !hostSourceActive && !viewActive;
        const title2 = t("viewTree");
        return h8(
          "button",
          {
            key: "view-tree",
            type: "button",
            className: C + "-btn " + C + "-viewbtn",
            title: title2,
            "aria-label": title2,
            "aria-pressed": active2 ? "true" : "false",
            "data-active": active2 ? "true" : "false",
            "data-mode": "tree",
            "data-view": "tree",
            onClick: () => {
              setActiveViewId(null);
              if (typeof props.onHostModeChange === "function") props.onHostModeChange("tree");
            }
          },
          toolbarGlyph("tree"),
          h8("span", { className: C + "-btn-label" }, title2)
        );
      }
      const item = descriptor.entry;
      const context = descriptor.kind === "mode" && typeof props.hostModeContextFor === "function" ? props.hostModeContextFor(item) : Object.assign({}, itemContext, { core: item.core });
      const available = pluginViewModeAvailable(item, hostReportError);
      const active = descriptor.kind === "mode" ? hostSourceActive && props.hostMode === item.id : !hostSourceActive && activeViewId === item.id;
      const baseTitle = typeof item.title === "function" ? item.title(context) : item.title || (typeof item.label === "function" ? item.label(context) : item.label) || item.id;
      let title = baseTitle;
      if (!available) {
        let reason = "";
        try {
          if (typeof item.unavailableReason === "function") reason = item.unavailableReason(context) || "";
        } catch (error) {
          hostReportError(item.owner || "page", error);
        }
        if (reason) title = baseTitle + " — " + reason;
      }
      const label = typeof item.label === "function" ? item.label(context) : item.label || item.id;
      const icon = typeof item.icon === "function" ? item.icon(context) : item.icon;
      return h8(
        "button",
        {
          key: item.__reactKey || item.key || item.id,
          type: "button",
          className: C + "-btn " + C + "-viewbtn",
          title,
          "aria-label": title,
          "aria-pressed": active ? "true" : "false",
          "aria-disabled": available ? void 0 : "true",
          disabled: !available,
          "data-active": active ? "true" : "false",
          "data-mode": item.id,
          "data-view": item.id,
          "data-label-only": icon == null ? "true" : void 0,
          onClick: () => {
            if (!available) return;
            if (descriptor.kind === "mode") {
              if (active) {
                props.onHostModeChange("tree");
                return;
              }
              try {
                if (typeof item.onSelect === "function") item.onSelect(context);
                hostClearError(item.owner || "page");
                props.onHostModeChange(item.id);
              } catch (error) {
                hostReportError(item.owner || "page", error);
              }
              return;
            }
            if (active) {
              setActiveViewId(null);
              return;
            }
            try {
              if (typeof props.onHostModeChange === "function") props.onHostModeChange("tree");
              if (typeof item.enter === "function") item.enter(context);
              hostClearError(item.owner || "page");
              setActiveViewId(item.id);
            } catch (error) {
              hostReportError(item.owner || "page", error);
            }
          }
        },
        icon != null ? icon : null,
        h8("span", { className: C + "-btn-label" }, label)
      );
    });
    const groupOf = (item) => {
      const group = item && item.group;
      return group === "find" || group === "more" || group === "actions" || group === "tree" || group === "custom" ? group : "custom";
    };
    const findItems = pluginUi.toolbar.filter((item) => groupOf(item) === "find");
    const treeToolbarItems = pluginUi.toolbar.filter((item) => groupOf(item) === "tree");
    const customToolbarItems = pluginUi.toolbar.filter((item) => groupOf(item) === "custom");
    const actionToolbarItems = pluginUi.toolbar.filter((item) => groupOf(item) === "actions");
    const moreToolbarItems = pluginUi.toolbar.filter((item) => groupOf(item) === "more");
    const hasFilterBox = findItems.some((item) => item.id === "search-box");
    const hasQueryBox = findItems.some((item) => item.id === "query-box");
    const activeFindMode = findMode === "query" ? hasQueryBox ? "query" : "filter" : hasFilterBox ? "filter" : hasQueryBox ? "query" : "filter";
    const findbar = findItems.length ? h8(
      "div",
      { className: C + "-findbar", "data-findbar": "true" },
      hasFilterBox && hasQueryBox ? h8(
        "div",
        { className: C + "-findmodes", role: "group" },
        h8(
          "button",
          {
            type: "button",
            className: C + "-findmode",
            "data-find-mode": "filter",
            "aria-pressed": activeFindMode === "filter" ? "true" : "false",
            "data-active": activeFindMode === "filter" ? "true" : "false",
            title: t("findFilter"),
            onClick: () => setFindModeState("filter")
          },
          t("findFilter")
        ),
        h8(
          "button",
          {
            type: "button",
            className: C + "-findmode",
            "data-find-mode": "query",
            "aria-pressed": activeFindMode === "query" ? "true" : "false",
            "data-active": activeFindMode === "query" ? "true" : "false",
            title: t("findQuery"),
            onClick: () => setFindModeState("query")
          },
          t("findQuery")
        )
      ) : null,
      findItems.map(
        (item) => h8(
          "div",
          {
            key: item.__reactKey || item.key || item.id,
            className: C + "-findslot",
            "data-find-slot": item.id,
            hidden: item.id === "search-box" && activeFindMode !== "filter" || item.id === "query-box" && activeFindMode !== "query"
          },
          renderPluginAction(item, C + "-btn", itemContext)
        )
      )
    ) : null;
    const compactToolbar = toolbarLayout === "compact";
    const mainTreeItems = compactToolbar ? treeToolbarItems.filter((item) => item.collapsible === false) : treeToolbarItems;
    const mainCustomItems = compactToolbar ? customToolbarItems.filter((item) => item.collapsible === false) : customToolbarItems;
    const moreEntries = [];
    if (compactToolbar) {
      treeToolbarItems.filter((item) => item.collapsible !== false).forEach((item) => moreEntries.push({ kind: "plugin", item }));
      customToolbarItems.filter((item) => item.collapsible !== false).forEach((item) => moreEntries.push({ kind: "plugin", item }));
    }
    moreToolbarItems.forEach((item) => moreEntries.push({ kind: "plugin", item }));
    const showPasteButton = !props.hidePaste || typeof props.onRequestPaste === "function";
    const actions = [];
    actionToolbarItems.forEach((item) => {
      actions.push(
        h8(
          import_react9.default.Fragment,
          { key: item.__reactKey || item.key || item.id },
          renderPluginAction(item, C + "-btn", itemContext)
        )
      );
    });
    if (showPasteButton) {
      actions.push(
        h8(
          "button",
          {
            key: "paste-json",
            type: "button",
            className: C + "-btn",
            title: t("pasteJson"),
            "aria-label": t("pasteJson"),
            "data-paste-json": "true",
            "data-sidebar-paste": "true",
            "data-mode-action": "true",
            onClick: () => {
              if (typeof props.onRequestPaste === "function") {
                props.onRequestPaste();
                return;
              }
              setPasteFormat("json");
              setPasteError("");
              setPasteOpen(true);
            }
          },
          toolbarGlyph("paste"),
          h8("span", { className: C + "-btn-label" }, t("pasteJson"))
        )
      );
    }
    const viewSwitch = viewDescriptors.length > 1 || pluginUi.modes.length > 0 ? h8("div", { className: C + "-viewswitch", role: "group" }, viewModeButtons) : null;
    const toolbar = h8(
      "div",
      {
        className: C + "-toolbar",
        ref: toolbarRef,
        "data-toolbar-layout": toolbarLayout,
        "data-toolbar": "true"
      },
      viewSwitch,
      findbar,
      mainTreeItems.length ? h8(
        "div",
        { className: C + "-toolgroup", "data-group": "tree" },
        mainTreeItems.map((item) => renderPluginAction(item, C + "-btn", itemContext))
      ) : null,
      mainCustomItems.length ? h8(
        "div",
        { className: C + "-toolgroup", "data-group": "custom" },
        mainCustomItems.map((item) => renderPluginAction(item, C + "-btn", itemContext))
      ) : null,
      actions.length ? h8("div", { className: C + "-toolgroup", "data-group": "actions" }, actions) : null,
      h8(MoreToolsMenu, {
        entries: moreEntries,
        t,
        context: itemContext,
        renderItem: renderPluginAction,
        pluginsOpen,
        onPlugins: props.hidePluginUi ? null : () => setPluginsOpen((value) => !value)
      })
    );
    const submitPaste = () => {
      const created = createPastedEntry(pasteText, pasteFormat);
      if (!created.ok) {
        setPasteError(t("pasteInvalid") + (created.message ? "：" + created.message : ""));
        return;
      }
      setPasteError("");
      setPasteOpen(false);
      setPasted(created.entry);
    };
    const pasteModal = renderPasteDialog(t, {
      open: pasteOpen,
      text: pasteText,
      format: pasteFormat,
      error: pasteError,
      onFormat: (value) => {
        setPasteFormat(value);
        setPasteError("");
      },
      onClose: () => {
        setPasteOpen(false);
        setPasteError("");
      },
      onText: (value) => setPasteText(value),
      onClear: () => {
        setPasteText("");
        setPasteError("");
      },
      onSubmit: submitPaste
    });
    let panel;
    if (hostSourceActive) {
      panel = props.hostPanel ? h8("div", { className: C + "-hostpanel" }, props.hostPanel) : h8("div", { className: C + "-empty" }, t("empty"));
    } else if (text2 == null || !text2.trim()) {
      panel = h8("div", { className: C + "-empty" }, t("empty"));
    } else if (parsed && !parsed.ok) {
      let excerpt = null;
      if (parsed.at) {
        const lines = text2.split("\n");
        const lineText = lines[parsed.at.line - 1] || "";
        const indent = Math.max(0, parsed.at.column - 1);
        const shown = lineText.length > 160 ? lineText.slice(0, 160) + "…" : lineText;
        excerpt = h8(
          "pre",
          { className: C + "-state-code" },
          shown + "\n" + " ".repeat(Math.min(indent, shown.length)) + "^"
        );
      }
      panel = h8(
        "div",
        { className: C + "-state" },
        h8("div", { className: C + "-state-title" }, t("invalid")),
        h8("div", { className: C + "-state-msg" }, parsed.message),
        parsed.at ? h8(
          "div",
          { className: C + "-state-at" },
          t("line") + " " + parsed.at.line + " · " + t("column") + " " + parsed.at.column
        ) : null,
        excerpt,
        h8("div", { className: C + "-state-hint" }, t("hint"))
      );
    } else if (!tree) {
      panel = h8("div", { className: C + "-empty" }, t("empty"));
    } else if (activeViewEntry) {
      try {
        panel = typeof activeViewEntry.render === "function" ? activeViewEntry.render(viewContext) : null;
      } catch (error) {
        hostReportError(activeViewEntry.owner || "page", error);
        panel = h8("div", { className: C + "-empty" }, error && error.message ? String(error.message) : "plugin error");
      }
    } else {
      const total = rows.length;
      const start = Math.max(0, Math.min(range.start, Math.max(0, total - 1)));
      const end = Math.max(start, Math.min(range.end, total));
      const shown = rows.slice(start, end);
      const children = shown.map(
        (node) => node.isClose ? h8(CloseRow, { key: node.id, node }) : h8(Row, {
          key: node.id,
          node,
          open: effectiveOpen ? effectiveOpen.has(node.id) : expansion.userExpanded.has(node.id),
          matched: matches ? matches.has(node.id) : false,
          activeMatch: filterActiveId !== null && node.id === filterActiveId,
          selected: node.id === selected,
          onToggle: toggle,
          onSelect: setSelected,
          rowActions: pluginUi.rowActions,
          t,
          onError: hostReportError,
          onClearError: hostClearError,
          comma: node.parentId >= 0 && tree.nodes[node.parentId] ? tree.nodes[node.parentId].childIds[tree.nodes[node.parentId].childIds.length - 1] !== node.id : false
        })
      );
      panel = h8(
        "div",
        {
          className: C + "-scroll",
          ref: attachScroll,
          role: "tree",
          "aria-label": t("title"),
          tabIndex: 0,
          onScroll: scheduleScroll
        },
        noMatch ? h8("div", { className: C + "-empty" }, pluginFilter && pluginFilter.emptyText || t("noMatch")) : [
          start > 0 ? h8("div", { key: "pad-top", className: C + "-pad", style: { height: offsets[start] + "px" } }) : null,
          children,
          end < total ? h8("div", {
            key: "pad-bottom",
            className: C + "-pad",
            style: { height: offsets[total] - offsets[end] + "px" }
          }) : null
        ]
      );
    }
    const pluginPanel = !props.hidePluginUi && pluginsOpen ? h8(PluginManagerPanel, {
      t,
      errors: pluginHost ? pluginHost.errors : null,
      onClose: () => setPluginsOpen(false)
    }) : null;
    if (pasted) {
      return h8(
        "div",
        { className: C + "-pastedwrap", "data-pasted-view": "true" },
        h8(
          "div",
          { className: C + "-pastebar" },
          h8(
            "span",
            { className: C + "-pastehead", style: { flex: "1 1 auto", justifyContent: "flex-start" } },
            t("pasteTitle")
          ),
          h8(
            "button",
            {
              type: "button",
              className: C + "-btn",
              "data-paste-back": "true",
              onClick: () => setPasted(null)
            },
            t("pasteBack")
          ),
          h8(
            "button",
            {
              type: "button",
              className: C + "-btn",
              "data-paste-edit": "true",
              onClick: () => {
                setPasteText(pasted.text);
                setPasteFormat(pasted.format || "json");
                setPasted(null);
                setPasteOpen(true);
              }
            },
            t("pasteEdit")
          )
        ),
        h8(JsonTreeBodyStandalone, {
          key: pasted.id,
          text: pasted.text,
          path: pastePath(pasted),
          t: rawT,
          hidePluginUi: props.hidePluginUi
        })
      );
    }
    return h8(
      "div",
      {
        className: C,
        "data-json-tree": "true",
        "data-theme": themeName,
        style: props.hidden ? { display: "none" } : void 0,
        onKeyDown: (event) => {
          if (!event || event.defaultPrevented) return;
          const key2 = String(event.key || "").toLowerCase();
          for (const item of viewActive || hostSourceActive ? pluginUi.keybindings.filter((entry) => entry && entry.id === "search-focus") : pluginUi.keybindings) {
            if (!item || String(item.key || "").toLowerCase() !== key2) continue;
            if (!!item.ctrl !== !!(event.ctrlKey || event.metaKey)) continue;
            if (!!item.alt !== !!event.altKey) continue;
            if (!!item.shift !== !!event.shiftKey) continue;
            try {
              const result = typeof item.handler === "function" ? item.handler(item.core, event) : void 0;
              hostClearError(item.owner || "page");
              if (result !== false && typeof event.preventDefault === "function") event.preventDefault();
            } catch (error) {
              hostReportError(item.owner || "page", error);
            }
            break;
          }
        }
      },
      props.styleOwnedByParent ? null : h8("style", null, pluginHost && pluginHost.styleText ? pluginHost.styleText : CSS),
      pluginPanel,
      toolbar,
      pasteModal,
      pluginPanels,
      panel,
      crumbs,
      resultDock
    );
  }
  function JsonTreeBodyStandalone(props) {
    const liveRef = useRef(null);
    const host = usePluginHost(liveRef);
    return h8(
      JsonTreeBodyCore,
      Object.assign({}, props, {
        pluginHost: host,
        pluginLiveRef: liveRef
      })
    );
  }
  function JsonTreeBody(props) {
    return props && props.pluginHost ? h8(JsonTreeBodyCore, props) : h8(JsonTreeBodyStandalone, props);
  }
  const viewerText = (props) => {
    if (typeof props.text === "string") return props.text;
    if (typeof props.content === "string") return props.content;
    if (props.content) return decodeContent(props.content);
    return null;
  };
  const MODE_STORE = /* @__PURE__ */ new Map();
  const modeKeyOf = (props) => {
    const scope = props && props.scope ? props.scope : {};
    return String(scope.sessionId || "") + "\0" + String(props && props.path || "");
  };
  function JsonTreeView(props) {
    useLocaleTick();
    const themeName = useResolvedTheme();
    const t = useCallback((key2) => resolveText(null, key2), []);
    const modeKey = modeKeyOf(props);
    const incomingText = viewerText(props);
    const liveRef = useRef(null);
    const pluginHost = usePluginHost(liveRef);
    const pluginUi = pluginHost.ui;
    const hostReportError = useCallback(
      (owner, error) => {
        if (pluginHost && typeof pluginHost.reportError === "function") {
          pluginHost.reportError(owner || "page", error);
        } else {
          reportPluginError(owner || "page", error);
          if (typeof setTimeout === "function") setTimeout(() => notifyPluginChange("errors"), 0);
        }
      },
      [pluginHost]
    );
    const hostClearError = useCallback(
      (owner) => {
        if (pluginHost && typeof pluginHost.clearError === "function") pluginHost.clearError(owner || "page");
        else clearPluginError(owner);
      },
      [pluginHost]
    );
    const [mode, setModeState] = useState(() => MODE_STORE.get(modeKey) || "tree");
    const [sourceTarget, setSourceTarget] = useState(null);
    const setMode = useCallback(
      (next) => {
        if (next !== "tree") {
          const entry = pluginUi.modes.find((item) => item.id === next);
          if (!entry || !pluginViewModeAvailable(entry, hostReportError)) return;
        }
        MODE_STORE.set(modeKey, next);
        setModeState(next);
      },
      [modeKey, pluginUi.modes, hostReportError]
    );
    useEffect(() => {
      const stored = MODE_STORE.get(modeKey);
      setModeState(typeof stored === "string" && stored ? stored : "tree");
      setSourceTarget(null);
      setPasted(null);
      setPasteOpen(false);
      setPasteError("");
      setPasteFormat("json");
    }, [modeKey]);
    const activeModeEntry = mode !== "tree" ? pluginUi.modes.find((entry) => entry.id === mode && pluginViewModeAvailable(entry, hostReportError)) || null : null;
    useEffect(() => {
      if (mode === "tree" || activeModeEntry) return;
      if (pluginHost.ready) setModeState("tree");
    }, [mode, activeModeEntry, pluginHost.ready]);
    const [saved, setSaved] = useState({ key: null, text: null, mtime: void 0 });
    const prevContent = useRef(incomingText);
    useEffect(() => {
      if (prevContent.current !== incomingText) {
        prevContent.current = incomingText;
        setSaved(
          (current) => current.key === modeKey && current.text === incomingText ? current : { key: null, text: null, mtime: void 0 }
        );
      }
    }, [incomingText, modeKey]);
    const hasSaved = saved.key === modeKey && typeof saved.text === "string";
    const onSourceSaved = useCallback(
      (text2, mtimeMs) => {
        setSaved({ key: modeKey, text: text2, mtime: mtimeMs });
        if (typeof props.onChange === "function") {
          try {
            props.onChange(text2);
          } catch (error) {
            reportHostError("onChange callback failed", error);
          }
        }
      },
      [modeKey, props.onChange]
    );
    const effectiveText = hasSaved ? saved.text : incomingText;
    const effectiveMtime = hasSaved && saved.mtime !== void 0 ? saved.mtime : props.mtimeMs;
    const sourceModeAvailable = pluginUi.modes.some(
      (entry) => entry.id === "source" && pluginViewModeAvailable(entry, hostReportError)
    );
    const onLocateSource = useCallback(
      (line, column, offset) => {
        setSourceTarget({
          line,
          column,
          offset: typeof offset === "number" ? offset : void 0
        });
        if (sourceModeAvailable) setMode("source");
      },
      [setMode, sourceModeAvailable]
    );
    const [pasted, setPasted] = useState(null);
    const [pasteOpen, setPasteOpen] = useState(false);
    const [pasteText, setPasteText] = useState("");
    const [pasteError, setPasteError] = useState("");
    const [pasteFormat, setPasteFormat] = useState("json");
    const modeContextFor = (entry) => ({
      t,
      core: entry.core,
      sidebarProps: props,
      text: effectiveText,
      mtimeMs: effectiveMtime,
      onSourceSaved,
      line: sourceTarget ? sourceTarget.line : void 0,
      column: sourceTarget ? sourceTarget.column : void 0,
      offset: sourceTarget ? sourceTarget.offset : void 0,
      onLineConsumed: () => setSourceTarget(
        (current) => current && current.line !== void 0 ? { line: void 0, column: void 0, offset: current.offset } : current
      ),
      clearSourceLine: () => setSourceTarget(null),
      exit: () => setMode("tree"),
      onError: hostReportError,
      onClearError: hostClearError
    });
    let sourceContent = null;
    if (activeModeEntry) {
      try {
        const rendered = typeof activeModeEntry.render === "function" ? activeModeEntry.render(modeContextFor(activeModeEntry)) : null;
        if (rendered != null) sourceContent = rendered;
      } catch (error) {
        hostReportError(activeModeEntry.owner || "page", error);
      }
    }
    const treeView = h8(JsonTreeBodyCore, {
      text: effectiveText,
      path: props.path,
      size: props.size,
      scope: props.scope,
      mtimeMs: effectiveMtime,
      onReload: props.onReload,
      onLocateSource: sourceModeAvailable ? onLocateSource : void 0,
      hidePluginUi: false,
      styleOwnedByParent: true,
      hidden: pasted != null,
      t,
      pluginHost,
      pluginLiveRef: liveRef,
      hostMode: activeModeEntry ? mode : "tree",
      hostModeContextFor: modeContextFor,
      onHostModeChange: setMode,
      onRequestPaste: () => {
        setPasteFormat("json");
        setPasteError("");
        setPasteOpen(true);
      },
      hostPanel: sourceContent
    });
    const submitSidebarPaste = () => {
      const created = createPastedEntry(pasteText, pasteFormat);
      if (!created.ok) {
        setPasteError(t("pasteInvalid") + (created.message ? "：" + created.message : ""));
        return;
      }
      setPasteError("");
      setPasteOpen(false);
      setPasted(created.entry);
    };
    const sidebarPasteModal = renderPasteDialog(t, {
      open: pasteOpen,
      text: pasteText,
      format: pasteFormat,
      error: pasteError,
      onFormat: (value) => {
        setPasteFormat(value);
        setPasteError("");
      },
      onClose: () => {
        setPasteOpen(false);
        setPasteError("");
      },
      onText: (value) => setPasteText(value),
      onClear: () => {
        setPasteText("");
        setPasteError("");
      },
      onSubmit: submitSidebarPaste
    });
    const pastedView = pasted ? h8(
      "div",
      { className: C + "-sidebar-pasted", "data-sidebar-pasted": "true" },
      h8(JsonTreeBodyStandalone, {
        key: pasted.id,
        text: pasted.text,
        path: pastePath(pasted),
        t,
        hidePluginUi: true,
        hidePaste: true,
        styleOwnedByParent: true
      })
    ) : null;
    const pastedBar = pasted ? h8(
      "div",
      { className: C + "-modebar" },
      h8(
        "button",
        {
          key: "pasted-back",
          type: "button",
          className: C + "-modebtn",
          "data-sidebar-paste-back": "true",
          "data-mode-action": "true",
          title: t("pasteBackFile"),
          onClick: () => setPasted(null)
        },
        "← " + t("pasteBackFile")
      ),
      h8(
        "button",
        {
          key: "pasted-edit",
          type: "button",
          className: C + "-modebtn",
          "data-sidebar-paste-edit": "true",
          "data-mode-action": "true",
          onClick: () => {
            setPasteText(pasted.text);
            setPasteFormat(pasted.format || "json");
            setPasted(null);
            setPasteError("");
            setPasteOpen(true);
          }
        },
        t("pasteEdit")
      )
    ) : null;
    return h8(
      "div",
      { className: C + "-root " + C, "data-json-tree-root": "true", "data-theme": themeName },
      h8("style", null, pluginHost.styleText || CSS),
      pastedBar,
      sidebarPasteModal,
      treeView,
      pasted ? pastedView : null
    );
  }
  const JsonPasteTab = createPasteTab({
    CSS,
    useLocaleTick,
    useResolvedTheme,
    JsonTreeBodyStandalone,
    createPastedEntry,
    pastePath,
    renderPasteDialog
  });
  function setTheme(next) {
    applyTheme(next);
  }
  function dispose() {
    disposeTheme();
  }
  function mount(target, props = {}) {
    if (!target) throw new Error("JsonTreeKit.mount(target, props): target element is required");
    const el = typeof target === "string" && typeof document !== "undefined" ? document.querySelector(target) : target;
    if (!el) throw new Error("JsonTreeKit.mount(target, props): target element not found");
    const root = (0, import_client.createRoot)(el);
    let currentProps = Object.assign({}, props);
    const render = () => root.render(h8(JsonTreeView, currentProps));
    render();
    return {
      root,
      update(nextProps) {
        currentProps = Object.assign({}, currentProps, nextProps);
        render();
      },
      unmount() {
        try {
          root.unmount();
        } catch (error) {
          reportHostError("unmount failed", error);
        }
      }
    };
  }
  return {
    JsonTreeView,
    SidebarJsonViewer: JsonTreeView,
    JsonTreeBody,
    JsonPasteTab,
    mount,
    setLocale,
    setTheme,
    dispose,
    pluginStore,
    version: VERSION,
    apiVersion: API_VERSION
  };
}

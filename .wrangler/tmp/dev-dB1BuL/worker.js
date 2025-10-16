var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.ts
var TARGET_PATH = "/concerten/lenteconcerten-2011";
var SEARCH_TEXT = "Concert voorbij";
var REPLACEMENT_TEXT = "Dit concert is voorbij";
var CASE_SENSITIVE = false;
var WHOLE_WORD = false;
var MAX_REPLACEMENTS = 0;
var VISIBLE_SELECTORS = [
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "li",
  "a",
  "span",
  "div",
  "strong",
  "em",
  "small",
  "figcaption",
  "button",
  "label",
  "td",
  "th",
  "blockquote"
];
var worker_default = {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== TARGET_PATH) {
      return fetch(request);
    }
    const upstream = await fetch(request);
    const ct = upstream.headers.get("content-type") || "";
    if (!ct.includes("text/html")) return upstream;
    const regex = buildSearchRegex(SEARCH_TEXT, { CASE_SENSITIVE, WHOLE_WORD });
    const replacer = new TextReplacer(
      regex,
      REPLACEMENT_TEXT,
      MAX_REPLACEMENTS
    );
    let rewriter = new HTMLRewriter();
    for (const sel of VISIBLE_SELECTORS) {
      rewriter = rewriter.on(sel, replacer);
    }
    rewriter = rewriter.on("script", new NoopText()).on("style", new NoopText()).on("title", new NoopText()).on("meta", new NoopText()).on("link", new NoopText());
    return rewriter.transform(upstream);
  }
};
var TextReplacer = class {
  static {
    __name(this, "TextReplacer");
  }
  regex;
  replacement;
  max;
  count = 0;
  constructor(regex, replacement, max) {
    this.regex = regex;
    this.replacement = replacement;
    this.max = max;
  }
  text(t) {
    if (this.max && this.count >= this.max) return;
    const original = t.text;
    if (!this.regex.test(original)) return;
    this.regex.lastIndex = 0;
    const replaced = original.replace(this.regex, (match) => {
      if (this.max && this.count >= this.max) return match;
      this.count++;
      return this.replacement;
    });
    if (replaced !== original) t.replace(replaced);
  }
};
var NoopText = class {
  static {
    __name(this, "NoopText");
  }
  text(_t) {
  }
};
function buildSearchRegex(s, opts) {
  const escaped = s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const source = opts.WHOLE_WORD ? `\\b${escaped}\\b` : escaped;
  const flags = opts.CASE_SENSITIVE ? "g" : "gi";
  return new RegExp(source, flags);
}
__name(buildSearchRegex, "buildSearchRegex");

// node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// .wrangler/tmp/bundle-SduPQI/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default
];
var middleware_insertion_facade_default = worker_default;

// node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-SduPQI/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map

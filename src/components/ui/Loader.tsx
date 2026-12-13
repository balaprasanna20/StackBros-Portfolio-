"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { scrollState } from "@/lib/scroll";
import Wordmark from "./Wordmark";

/*
 * Loader: a thin gold line draws the SB emblem in one stroke, the emblem fills in,
 * STACKBROS fades in beside it, and the whole screen lifts like a curtain.
 *  - About 1.2 s in total and never waits for the 3D (it keeps loading behind the page).
 *  - Plays only on the first visit; returning visitors go straight to the site.
 *  - A tap, scroll or key press skips it at once.
 */

// outline of the SB emblem, traced from the logo (viewBox 0 0 740 490)
const SB_PATH = "M614 477C621 476 628 475 630 475C631 474 635 473 638 473C646 471 651 470 662 464C667 462 671 460 671 460C673 460 692 446 698 440C712 427 727 403 732 388C733 384 735 379 736 377C739 370 740 360 740 338C740 313 739 304 732 289C732 288 731 286 731 285C731 284 727 276 723 271C722 269 721 267 721 267C721 265 707 248 700 242C691 233 677 224 659 215C651 211 644 207 644 207C644 206 648 202 652 197C657 193 663 186 666 182C668 178 671 173 672 172C679 161 687 131 687 112C687 103 684 87 682 81C682 80 680 75 679 72C677 64 672 53 670 51C669 50 668 48 667 46C664 42 655 31 646 23C639 16 630 10 620 5L611 -0L369 0L128 0L121 4C108 10 101 16 72 47C55 65 53 67 36 85C16 105 14 109 23 120C34 134 39 141 41 144C42 146 44 149 44 149C45 150 47 153 49 156C59 168 72 182 84 192C89 197 94 201 94 201C95 202 112 215 112 215C113 215 115 217 118 219C121 221 126 225 128 227C144 237 156 246 165 252C169 255 173 258 173 258C174 258 177 260 180 263C184 266 187 268 188 268C188 268 189 269 190 269C191 271 199 277 207 282C209 283 212 285 214 287C217 288 222 292 225 295C229 297 236 302 241 306C246 309 250 312 250 312C250 312 253 313 255 315C259 319 273 329 284 337C300 348 310 356 310 356C309 357 283 358 234 358L158 358L150 353C132 345 126 335 127 318C127 313 127 312 133 308C140 303 150 298 153 298C155 298 156 298 157 297C158 295 156 293 133 279C122 272 92 252 88 249C88 249 84 246 80 243C61 229 43 210 31 193C26 186 18 168 18 165C18 163 15 161 14 163C13 165 13 285 14 328C15 363 17 377 22 387C23 388 24 391 24 393C27 404 30 406 33 397C34 395 35 394 35 394C36 394 37 393 38 392C38 391 39 391 40 391C40 392 37 396 33 401C29 405 27 411 29 415C31 419 48 437 56 444C63 450 76 459 82 462C84 463 89 465 91 467C94 468 100 470 104 471C108 472 114 474 116 475C128 478 138 478 252 478C374 478 372 478 387 473C409 466 423 454 438 431C443 425 450 404 452 394C454 380 451 355 444 343C444 342 443 340 443 339C443 338 439 330 432 320C422 306 403 287 386 274C383 272 380 269 379 269C378 268 375 266 372 264C369 261 362 256 356 252C340 240 333 235 328 232C325 230 320 226 317 224C314 221 308 217 304 215C289 204 279 197 273 192C269 189 266 187 265 187C265 187 263 185 260 183C258 181 254 178 252 177C249 175 247 173 245 172C244 171 240 168 235 165C221 155 220 154 214 150C210 147 206 144 204 143C202 142 198 139 195 136C184 129 174 121 173 119C172 117 175 113 179 111C183 109 184 108 248 108C283 107 313 107 314 107C316 107 367 107 430 108L542 108L548 111C571 124 570 155 547 166L540 170L482 170C451 170 398 171 364 171C331 171 304 172 303 172C301 174 303 176 324 191C327 193 333 198 337 202C344 207 360 218 368 224C369 225 373 227 376 230C379 232 386 237 392 241C397 245 402 249 404 250C405 252 410 256 414 260C419 264 427 271 432 276L440 284L506 284C585 285 582 285 598 298C606 304 607 306 609 315C613 329 609 343 599 350C588 358 593 357 534 358C487 358 480 358 479 360C479 361 478 365 479 372C479 385 478 400 476 408C472 419 467 432 463 438C461 441 459 445 458 446C457 449 445 462 441 466C439 467 437 469 437 469C437 469 435 470 434 471C432 472 430 476 431 478C432 479 598 478 614 477Z";

const LIFT_AT = 1.25; // seconds until the curtain lifts
const KEY = "sb-intro-seen";
const curtain = [0.76, 0, 0.24, 1] as const;
const soft = [0.22, 1, 0.36, 1] as const;

export default function Loader() {
  const [done, setDone] = useState(false);
  const [skip, setSkip] = useState<boolean | null>(null); // null until we know if it was seen

  useEffect(() => {
    let seen = false;
    try {
      seen = window.localStorage.getItem(KEY) === "1";
      window.localStorage.setItem(KEY, "1");
    } catch {
      /* private mode: just play it */
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen) {
      setSkip(true);
      setDone(true);
      return;
    }
    setSkip(false);
    const t = window.setTimeout(() => setDone(true), (reduce ? 0.5 : LIFT_AT) * 1000);
    const lift = () => setDone(true);
    window.addEventListener("wheel", lift, { passive: true, once: true });
    window.addEventListener("touchstart", lift, { passive: true, once: true });
    window.addEventListener("keydown", lift, { once: true });
    window.addEventListener("pointerdown", lift, { once: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("wheel", lift);
      window.removeEventListener("touchstart", lift);
      window.removeEventListener("keydown", lift);
      window.removeEventListener("pointerdown", lift);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = done ? "" : "hidden";
    // tell the landing page when to start its entrance (as the curtain lifts)
    if (done && !scrollState.introAt) scrollState.introAt = performance.now() / 1000 + (skip ? 0 : 0.25);
  }, [done, skip]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="loader"
          role="status"
          aria-label="Loading"
          className="fixed inset-0 z-[200] overflow-hidden rounded-b-[0px] bg-[#F5EBDF]"
          initial={false}
          exit={{ y: "-100%", borderBottomLeftRadius: "48px", borderBottomRightRadius: "48px" }}
          // returning visitors: the beige curtain just slides away quickly
          transition={{ duration: skip ? 0.45 : 0.8, ease: curtain }}
        >
          {/* faint dot grid, like the hero */}
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.35]"
            style={{ backgroundImage: "radial-gradient(rgba(3,26,44,0.10) 1px, transparent 1px)", backgroundSize: "26px 26px" }}
          />

          <motion.div
            className="absolute inset-0 flex items-center justify-center gap-[clamp(14px,2.4vw,28px)] max-sm:flex-col"
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.45, ease: soft }}
          >
            {/* the emblem: gold stroke draws, then the real logo fills in */}
            <div className="relative w-[clamp(84px,11vw,132px)]" style={{ aspectRatio: "740 / 490" }}>
              <svg viewBox="-8 -8 756 506" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
                <motion.path
                  d={SB_PATH}
                  stroke="#C19E7B"
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 1 }}
                  animate={{ pathLength: 1, opacity: [1, 1, 0] }}
                  transition={{
                    pathLength: { duration: 0.7, ease: [0.65, 0, 0.35, 1] },
                    opacity: { duration: 1.05, times: [0, 0.8, 1] },
                  }}
                />
              </svg>
              <motion.img
                src="/images/stackbros-emblem-transparent.png"
                alt=""
                draggable={false}
                className="absolute inset-0 h-full w-full"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, duration: 0.4, ease: soft }}
              />
            </div>

            {/* wordmark fades in beside it */}
            <motion.div
              initial={{ opacity: 0, x: -14, filter: "blur(6px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.72, duration: 0.45, ease: soft }}
              className="max-sm:!translate-x-0"
            >
              <Wordmark tone="dark" tagline className="text-[clamp(26px,3.6vw,44px)]" />
            </motion.div>
          </motion.div>

          {/* thin gold line along the bottom edge, filling as it plays */}
          <motion.span
            aria-hidden
            className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-[#C19E7B]"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: LIFT_AT, ease: "linear" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

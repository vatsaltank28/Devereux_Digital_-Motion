"use client";

/* eslint-disable @next/next/no-img-element -- small static campaign image */
import { useState } from "react";
import { Choice, DemoFrame, Done, Stages, useJourney, type DemoProps } from "./kit";

const STEPS = ["Ad", "Product", "Bag", "Reminder ad", "Order"];
const CONCERNS = ["Dull skin", "Dry skin", "Breakouts"] as const;
type Concern = (typeof CONCERNS)[number];
const PRODUCTS: Record<Concern, { name: string; hook: string; text: string; price: number }> = {
  "Dull skin": { name: "Glow serum", hook: "Tired skin by 3 pm? Watch this.", text: "A light daily serum for brighter looking skin.", price: 48 },
  "Dry skin": { name: "Moisture cream", hook: "The step dry skin is missing.", text: "A rich cream that keeps skin comfortable all day.", price: 42 },
  Breakouts: { name: "Clear gel", hook: "Calm skin starts with less.", text: "A simple gel for skin that breaks out.", price: 36 },
};
const BUNDLE = 26;
const FREE_SHIPPING = 60;

const Bottle = () => <span className="md-bottle" aria-hidden="true"><i /><b /></span>;

export function AurelleDemo({ onRestart }: DemoProps) {
  const j = useJourney();
  const { step, go, note } = j;
  const [concern, setConcern] = useState<Concern>("Dull skin");
  const [viewed, setViewed] = useState<Concern | null>(null);
  const [saved, setSaved] = useState(false);
  const [qty, setQty] = useState(1);
  const [inBag, setInBag] = useState(false);
  const [bundle, setBundle] = useState(false);
  const [reminded, setReminded] = useState(false);
  const [ordered, setOrdered] = useState(false);

  const item = PRODUCTS[concern];
  const subtotal = item.price * qty + (bundle ? BUNDLE : 0);
  const shipping = subtotal >= FREE_SHIPPING ? 0 : 6;
  const audience = ordered ? 4 : inBag ? 3 : viewed === concern ? 2 : saved ? 1 : 0;

  const pickConcern = (c: Concern) => {
    if (c === concern) return;
    // A different product is a different shopper: nothing is in the bag, abandoned or ordered yet.
    setConcern(c);
    setQty(1);
    setInBag(false);
    setBundle(false);
    setReminded(false);
    setOrdered(false);
  };
  const addToBag = () => {
    setInBag(true);
    note({ icon: "cart", text: "Added to bag" });
    go(2);
  };
  const abandon = () => {
    setReminded(true);
    note({ icon: "target", text: "Bag abandoned: moved to the reminder audience" }, { logo: "instagram.svg", text: "Reminder ad built from the exact product" });
    go(3);
  };
  const comeBack = (withBundle: boolean) => {
    setInBag(true);
    if (withBundle) setBundle(true);
    note({ logo: "instagram.svg", text: withBundle ? "Returned from the reminder ad with the routine offer" : "Returned from the reminder ad" });
    go(2);
  };
  const buy = () => {
    setOrdered(true);
    note({ logo: "shopify.svg", text: `Order placed: $${subtotal + shipping}` }, { logo: "meta.svg", text: "Purchase sent back to Meta to find similar buyers" }, { logo: "klaviyo.png", text: "Refill reminder scheduled" });
    go(4);
  };

  const waiting = inBag && reminded && !ordered;

  const hints = [
    "Choose a skin concern to change the ad, then shop it.",
    "Set a quantity and add it to the bag.",
    !inBag ? "Add a product first, then come back to the bag." : ordered ? "This order is already placed." : reminded ? "Welcome back. Try the routine offer, then check out." : "Check out, or close the shop to see the reminder ad.",
    waiting ? "The ad shows exactly what was left behind. Tap to return." : "Reminder ads only follow a bag that was left behind.",
    !ordered ? "Go back to the bag to finish the order." : reminded ? "That is the full journey, from ad to order." : "Bought first time. See what happens when someone leaves.",
  ];

  return (
    <DemoFrame
      title="Aurelle ecommerce campaign demo"
      brand="aurelle"
      steps={STEPS}
      journey={j}
      onRestart={onRestart}
      hint={hints[step]!}
      place={step === 0 || step === 3 ? "Instagram" : "Aurelle shop"}
      panel={<Stages title="Ad audience" items={["New to the brand", "Engaged", "Viewed product", "In bag", "Customer"]} now={audience} />}
    >
      {step === 3 && !waiting && (
        <div className="md-stack">
          <h3>{ordered ? "The reminder ad has stopped" : "No reminder ad yet"}</h3>
          <p>{ordered ? "This shopper has bought, so the campaign no longer spends money reminding them." : "Nothing has been left in a bag, so there is nothing to remind this shopper about."}</p>
          <button type="button" className="md-btn" onClick={() => go(ordered ? 4 : 0)}>{ordered ? "See the order" : "Back to the ad"}</button>
        </div>
      )}

      {(step === 0 || waiting && step === 3) && (
        <div className="md-stack">
          {step === 0 && <Choice label="Skin concern" options={CONCERNS} value={concern} onChange={pickConcern} />}
          <div className="md-card md-post">
            <p className="md-by"><span className="md-mono">A</span><span><b>aurelle</b><small>Sponsored</small></span></p>
            {step === 0 ? (
              <div className="md-reel">
                <img src="/work/campaigns/aurelle-beauty-flatlay.jpg" alt="Aurelle beauty products on a cream background" width={1200} height={750} loading="lazy" />
                <p>{item.hook}</p>
              </div>
            ) : (
              <div className="md-left"><Bottle /><span><b>{item.name}</b>Still in your bag</span></div>
            )}
            <div className="md-row">
              {step === 0 ? (
                <>
                  <button type="button" className="md-btn" onClick={() => { note({ logo: "instagram.svg", text: `Ad click: ${concern.toLowerCase()} creative` }, { icon: "search", text: `${item.name} viewed` }); setViewed(concern); go(1); }}>Shop {item.name}</button>
                  <button type="button" aria-pressed={saved} className="md-btn is-quiet" onClick={() => { setSaved(!saved); note({ icon: "lead", text: "Ad saved: added to the engaged audience" }); }}>{saved ? "Saved" : "Save"}</button>
                </>
              ) : (
                <>
                  <button type="button" className="md-btn" onClick={() => comeBack(true)}>Get the routine for ${BUNDLE} more</button>
                  <button type="button" className="md-btn is-quiet" onClick={() => comeBack(false)}>Back to my bag</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="md-product">
          <div className="md-shelf"><Bottle /></div>
          <div className="md-stack">
            <h3>{item.name}</h3>
            <p className="md-price"><b>${item.price}</b></p>
            <p>{item.text}</p>
            <div className="md-qty" role="group" aria-label="Quantity">
              <button type="button" aria-label="One less" disabled={qty === 1} onClick={() => setQty(qty - 1)}>−</button>
              <output>{qty}</output>
              <button type="button" aria-label="One more" disabled={qty === 5} onClick={() => setQty(qty + 1)}>+</button>
            </div>
            <button type="button" onClick={addToBag} className="md-btn">Add to bag</button>
          </div>
        </div>
      )}

      {step === 2 && !inBag && (
        <div className="md-stack">
          <h3>Your bag is empty</h3>
          <p>{item.name} has not been added yet.</p>
          <button type="button" className="md-btn" onClick={() => { setViewed(concern); go(1); }}>See {item.name}</button>
        </div>
      )}

      {step === 2 && inBag && (
        <div className="md-stack">
          <h3>Your bag</h3>
          <dl className="md-bill">
            <div><dt>{item.name} × {qty}</dt><dd>${item.price * qty}</dd></div>
            {bundle && <div><dt>Cleanser and toner</dt><dd>${BUNDLE}</dd></div>}
            <div><dt>Shipping</dt><dd>{shipping ? `$${shipping}` : "Free"}</dd></div>
            <div className="is-total"><dt>Total</dt><dd>${subtotal + shipping}</dd></div>
          </dl>
          {!ordered && <label className="md-toggle">
            <input type="checkbox" checked={bundle} onChange={() => { setBundle(!bundle); note({ icon: "trend", text: "Routine offer raised the order value" }); }} />
            <span><b>Complete the routine</b>Cleanser and toner for ${BUNDLE}</span>
          </label>}
          <div className="md-row">
            {ordered ? <button type="button" onClick={() => go(4)} className="md-btn">See the order</button> : <button type="button" onClick={buy} className="md-btn">Pay ${subtotal + shipping}</button>}
            {!reminded && !ordered && <button type="button" onClick={abandon} className="md-btn is-quiet">Close the shop</button>}
          </div>
        </div>
      )}

      {step === 4 && !ordered && (
        <div className="md-stack">
          <h3>No order yet</h3>
          <p>{inBag ? `${item.name} is still in the bag.` : `${item.name} has not been added to the bag.`}</p>
          <button type="button" className="md-btn" onClick={() => go(2)}>Go to the bag</button>
        </div>
      )}

      {step === 4 && ordered && (
        <Done title="Order confirmed">
          <p>{item.name}{bundle ? " with the full routine" : ""} is on its way. The campaign now looks for more people like this buyer.</p>
          {!reminded && <button type="button" className="md-btn" onClick={() => { setOrdered(false); abandon(); }}>See the reminder ad</button>}
        </Done>
      )}
    </DemoFrame>
  );
}

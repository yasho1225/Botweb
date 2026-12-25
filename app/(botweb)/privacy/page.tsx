import type { Metadata } from "next";
import { PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import s from "@/components/home/case.module.css";
import { Foot } from "@/components/home/foot";

export const metadata: Metadata = { title: "Privacy", description: "What BotWeb collects when you write to us, what we do with it, and what we never collect.", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <>
      <article className={s.doc} data-tone="dark">
        <h1>What we know about you</h1>
        <div>
          <p>What you type into the contact form, the basic technical data any website receives, and anonymous visit counts. This site has no advertising and no cookies.</p>
          <h2>When you write to us</h2>
          <p>The form asks for your organization’s name and type, your own name, your email address and a message. We use them to reply to you and to plan the work. We don’t sell them, and we don’t use them for marketing.</p>
          <p>The form is delivered by <a href="https://formspree.io/legal/privacy-policy" rel="noopener">Formspree</a>, which receives what you submit, along with technical details such as your IP address, and passes the message to our inbox. Its own privacy policy covers how it stores that.</p>
          <p>Our inbox is Gmail, so <a href="https://policies.google.com/privacy" rel="noopener">Google</a> stores your message for us too. The student volunteers who answer requests can read it. If you email us directly, the same applies. We don’t pass your details to anyone else unless you ask us to or the law requires it.</p>
          <p>Please don’t send anything sensitive, such as health or payment details. If you are under 13, ask a parent, teacher or club adviser to write to us instead. If we learn that a child under 13 has sent us personal details, we will delete them.</p>
          <h2>Seeing or deleting it</h2>
          <p>Email <a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>{PRIMARY_CONTACT_EMAIL}</a> and ask. We will show you what we have, correct it or delete it.</p>
          <h2>What stays in your browser</h2>
          <p>The Outpace concept shop remembers its pretend bag using your browser’s local storage, so it is still there if you come back. It never leaves your device, and emptying the bag clears it. The choices on Wild Signal’s “Get quieter” page are forgotten when you leave. The group name you type into the night sky on our home page is kept in that tab until you close it, so you don’t have to type it twice. It is only sent to us if you send the form.</p>
          <h2>Counting visits</h2>
          <p>We use <a href="https://vercel.com/docs/analytics/privacy-policy" rel="noopener">Vercel Web Analytics</a> to see which pages people read. For each page view it records the time, the page address, the site that linked you here, your approximate location, such as your city, and your device type, operating system and browser. It uses no cookies. It tells visits apart with a code made from your browser’s request, which is discarded after 24 hours, and it doesn’t tie visits to your name or IP address.</p>
          <h2>Hosting</h2>
          <p>This site is hosted by <a href="https://vercel.com/legal/privacy-policy" rel="noopener">Vercel</a>, which handles basic request data, such as IP addresses, to deliver pages and keep them secure. Fonts and images are served from this site, so simply reading a page contacts no one else.</p>
          <h2>Do Not Track</h2>
          <p>We don’t follow you across other websites or let anyone else do it here, so the site behaves the same whether or not your browser sends a Do Not Track or Global Privacy Control signal. Links to other websites, such as Instagram, lead to places with their own policies.</p>
          <h2>Changes</h2>
          <p>If this changes, we will update this page and the date below. Last updated December 25, 2026.</p>
        </div>
      </article>
      <Foot />
    </>
  );
}

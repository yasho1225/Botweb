import type { Metadata } from "next";
import Link from "next/link";
import { PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import s from "@/components/home/case.module.css";
import { Foot } from "@/components/home/foot";

export const metadata: Metadata = { title: "Terms", description: "The ground rules for using BotWeb’s website, and what to expect from us before and after we agree on a project.", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <>
      <article className={s.doc} data-tone="dark">
        <h1>The ground rules</h1>
        <div>
          <p>These terms cover this website. If we build one for you, we will agree on the details of that project with you separately.</p>
          <h2>Who we are</h2>
          <p>BotWeb is a group of student volunteers. What we write here is general information, not professional advice.</p>
          <h2>Starting a project</h2>
          <p>Sending us a message commits neither of us to anything. We take on a limited number of projects, so we can’t promise to accept every one. The timelines on this site are what we aim for, not a guarantee.</p>
          <h2>The concept projects</h2>
          <p>Elm Street Pantry, Afterlight, Form / Field, Wild Signal and Outpace are fictional. Nothing in them is for sale, no tickets exist, and any prices, opening hours, people or places are made up. Wild Signal’s notes on real animals link to their sources, but they are not expert advice.</p>
          <h2>Using what you see</h2>
          <p>The design, writing and images we made belong to BotWeb. Please don’t copy them without asking. Photographs, fonts and code from other people stay under their own licenses, listed on the <Link href="/credits">credits page</Link>.</p>
          <h2>If something here is yours</h2>
          <p>Email <a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>{PRIMARY_CONTACT_EMAIL}</a> with a link to it and tell us what you own. We will look into it promptly and take it down if you are right.</p>
          <h2>If something doesn’t work for you</h2>
          <p>We want everyone to be able to use this site, and we aim for the WCAG 2.2 AA accessibility standard. If something gets in your way, email the same address and tell us what happened. We will help you directly and work on a fix.</p>
          <h2>No warranty</h2>
          <p>We work to keep this site accurate and running, but we offer it as it is. As far as the law allows, BotWeb and its volunteers are not responsible for losses that come from using this website or the sites it links to. Nothing here removes rights that the law says you can’t give up.</p>
          <h2>Changes</h2>
          <p>If these terms change, we will update this page. Last updated December 22, 2026.</p>
        </div>
      </article>
      <Foot />
    </>
  );
}

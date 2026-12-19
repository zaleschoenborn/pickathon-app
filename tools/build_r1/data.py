#!/usr/bin/env python3
"""Build with Pickathon, round 1 (Nov 13 2026): the page's words live in data.json `buildPage`.
   Also adds a short `nx` (where it went) to each private build, taken from its own `d` line (no new facts).
   Safe to run again: it replaces buildPage and only sets nx where it is missing.
   Run: python3 tools/build_r1/data.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(os.path.dirname(os.path.dirname(D)), 'data.json')
d = json.loads(open(P, encoding='utf-8').read())

d['buildPage'] = {
  "_edit": "Build with Pickathon page (route build). Every word on the page is here; the deadline lines come from buildCopy, the builds from hoods (nx, by, pb, hr) and privateBuilds. {firms} is filled from the 2026 architecture credits; {year} from buildCopy.year.",
  "hero": {"k": "Creative Neighborhoods · Build with Pickathon", "t": "Our stages don’t get torn down. They get given away.", "x": "Through Creative Neighborhoods, our nonprofit, leading architects design them. Thousands enjoy them for a weekend. Then they go to work for schools, nonprofits and towns.", "im": "i/bhero-paddock-2025.jpg", "tour": "Tour the builds", "cta": "Build with us"},
  "join": {
    "_edit": "The one card under the hero (Zale, Dec 2): a two-way switch, optional chips, name and email. Posts to join.leads (Apps Script web app 'Build with Pickathon leads', zale@pickathon.com, Dec 6): one row per lead in the Sheet 'Build with Pickathon leads' and a summary email to sponsorship@pickathon.com. Falls back to the old Google Form (buildForm) only if leads is empty.",
    "k": "", "t": "Two ways in.", "proof": "{n} builds from the last {y} festivals went on to a second life in the community.", "proofL": "See where they went",
    "modes": [
      {"id": "need", "t": "Commission a build", "x": "It debuts here, then goes to work for you.", "door": "Wants something built", "qs": [["kind", "Who are you?", [["biz", "A business"], ["np", "A nonprofit or community group"], ["pub", "A school or public agency"]]], ["fund", "Is there a budget?", [["ready", "Yes, it’s in place"], ["time", "We can raise it over time"], ["help", "We’d need help funding it"]]]], "note": "Tell us what you have in mind", "foot": "Creative Neighborhoods is Pickathon’s nonprofit, a 501(c)(3)."},
      {"id": "part", "t": "Be part of it", "x": "Design, build, give, donate or sponsor.", "door": "Wants to be part of it", "qs": [["how", "How would you like to be involved? Pick any.", [["design", "Design or engineer"], ["build", "Build or make"], ["materials", "Give materials"], ["donate", "Donate to Creative Neighborhoods"], ["sponsor", "Sponsor a neighborhood"], ["crew", "Join a build crew"]], 1]], "note": "Tell us what you’re interested in", "foot": "Creative Neighborhoods is Pickathon’s nonprofit, a 501(c)(3)."}],
    "name": "Name", "email": "Email", "opt": "(optional)",
    "send": "Send", "need2": "Please add your name and email.", "badEmail": "Please check your email address.",
    "done": "Thank you. We’ll get back to you soon.", "doneX": "Someone from Creative Neighborhoods will write to {email}.", "leads": "https://script.google.com/macros/s/AKfycbzhALvPsg05G_0cgGRofAk6apwfZet13UVLYnmJJRpMb8w3aNb_DLfL7d4_3udUDMcOxA/exec",
    "test": "Test version: this form doesn’t send yet."},
  "cards": {"paddock": "i/bcard-paddock.jpg", "windmill": "i/bcard-windmill.jpg", "market": "i/bcard-market.jpg", "cherryhill": "i/bcard-cherryhill.jpg"},
  "went": {"k": "Where the builds went", "t": "Built for one weekend, then sent to work", "chips": [["hood", "Neighborhoods"], ["priv", "Private builds"]], "now": "Now", "more": "Read the build stories", "skip": "stays on the farm|no downstream|no physical build|^$"},
  "get": {"k": "What you get", "t": "Commission a build, get three things", "items": [
    ["Designed by leading architects", "Firms like {firms} design it for your site."],
    ["Seen by thousands first", "It debuts at Pickathon as a working stage, bar or gathering place, with your name on it."],
    ["Delivered to your site for less", "Then it moves to its permanent home. We aim to come in at least 10% under the open-market price."]]},
  "who": {"k": "Who hires us", "t": "Who we build for", "items": [
    ["Businesses and private owners", "A patio, a stage, a gathering place you already need. You bring the budget."],
    ["Nonprofits and community groups with a budget", "It works the same way: a place your people will use for years."],
    ["Not sure who pays yet", "Tell us anyway. We can help line up a sponsor or community partner."]]},
  "due": {"t": "Late proposals for {year} are open through Jan 15", "cta": "Start a project", "link": "How Creative Neighborhoods works", "page": "community"},
  "form": {
    "steps": [
      {"id": "kind", "q": "Who are you?", "o": [["biz", "A business or private owner"], ["np", "A nonprofit or community group"], ["pub", "A school or public agency"]]},
      {"id": "builds", "q": "What do you need built?", "o": [["stage", "A stage or performance space"], ["gather", "A gathering place: patio, pavilion, shade"], ["class", "A classroom or learning space"], ["play", "A play or kids’ space"], ["art", "An art piece"], ["other", "Something else"]]},
      {"id": "when", "q": "When do you need it?", "o": [["{year}", "After the {year} festival"], ["{year2}", "After the {year2} festival"]]},
      {"id": "about", "q": "Tell us about it"}],
    "opt": [
      {"id": "cost", "l": "Rough budget (optional)", "o": [["u25", "Under $25k"], ["25-75", "$25k–75k"], ["75-150", "$75k–150k"], ["150p", "$150k+"], ["unsure", "Not sure yet"]]},
      {"id": "fund", "l": "Who is paying for the build? (optional)", "o": [["own", "Our organization"], ["sponsor", "A business sponsor"], ["partner", "A community partner or grant"], ["help", "Not sure yet, we'd like help"]]}],
    "f": {"more": "Add budget and other details (optional)", "name": "Your name", "org": "Organization", "email": "Email", "what": "What do you picture?", "whatH": "What it is, who will use it, and where it will live after the festival.", "phone": "Phone (optional)", "heard": "How did you hear about this? (optional)"},
    "heard": [["email", "Pickathon email"], ["ig", "Instagram"], ["web", "The website"], ["friend", "A friend"], ["other", "Other"]],
    "of": "of", "next": "Next", "send": "Send", "need": "Still needed: ", "badEmail": "Please check your email address.",
    "done": "Got it. We reply to every one.", "doneX": "We’ll write to {email}.", "doneB": "See the builds",
    "test": "Test version: this form doesn’t send yet."}
}

NX = {"Starburst (on The Bluff)": "Its materials are being upcycled for reuse in the community",
      "Wild Horse": "Its lumber went back to Sabin-Schellenberg construction classes and to PSU’s Oak Savanna outdoor classroom",
      "HQ": "All of its lumber went to construction classes at Sabin-Schellenberg Technical Professional Center"}
for p in d.get('privateBuilds') or []:
    if p.get('n') in NX and (not p.get('nx') or p.get('n') == 'Starburst (on The Bluff)'): p['nx'] = NX[p['n']]
    if p.get('n') == 'Starburst (on The Bluff)':  # Zale, Dec 2: nothing went to the Showdown; its materials are upcycled in the community
        p['d'] = p.get('d', '').replace('Next: its materials were donated for reuse.', 'Next: its materials are being upcycled for reuse in the community.')

open(P, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
print('data.json buildPage written')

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
  "hero": {"k": "Build with Pickathon", "t": "Our stages don’t get torn down. They get given away.", "x": "Leading architects design them. Thousands live in them for one weekend. Then they go to work for schools, nonprofits and towns, for years.", "im": "i/bhero-paddock-2025.jpg", "tour": "Tour the builds", "cta": "Find your way in"},
  "doors": {"k": "Three ways in", "t": "Every neighborhood takes three kinds of people.",
    "items": [
      {"id": "need", "k": "01 · Commission", "t": "We need something built", "x": "A stage, pavilion, classroom or gathering place for your business, school or group. It debuts at Pickathon, then moves to you.", "cta": "Tell us what you need", "im": "i/bcard-paddock.jpg", "chip": "Debuts here, then moves to you", "foot": "{year} proposals due Dec 15"},
      {"id": "help", "k": "02 · Make", "t": "I want to help build", "x": "Architects, engineers, builders, makers, materials suppliers, students and volunteers. Design one, build one, or give the wood.", "cta": "Raise your hand", "im": "i/bcard-windmill.jpg", "chip": "AIA awards: Treeline Stage, Cherry Hill", "foot": "Hampton Lumber supplies the wood for every neighborhood."},
      {"id": "back", "k": "03 · Back", "t": "I want to back a build", "x": "Put your name on a neighborhood, or give to Creative Neighborhoods so the next one can be built for a school or town.", "cta": "Start the conversation", "im": "i/bcard-market.jpg", "chip": "Creative Neighborhoods is a nonprofit", "foot": "Creative Neighborhoods is a 501(c)(3) nonprofit.", "gold": 1}],
    "hello": {"t": "Not sure which door is yours?", "x": "Tell us who you are and what you are thinking. A person from Creative Neighborhoods writes back.", "cta": "Just say hello"}},
  "ask": {
    "_edit": "The one-screen sheet each door opens. Pick chips are optional; only name and email are required. Everything is sent to the Creative Neighborhoods Lead Capture Google Form (buildForm), with the door in the extra field.",
    "need": {"k": "We need something built", "q": "What would you like built?", "door": "Wants something built", "o": [["stage", "A stage"], ["gather", "A gathering place"], ["class", "A classroom"], ["play", "A play space"], ["art", "An art piece"], ["other", "Something else"]]},
    "help": {"k": "I want to help build", "q": "What do you do?", "door": "Wants to help build", "o": [["arch", "Architect or designer"], ["eng", "Engineer"], ["build", "Builder or contractor"], ["fab", "Maker or fabricator"], ["supply", "Materials supplier"], ["school", "Student or teacher"], ["vol", "Volunteer"]]},
    "back": {"k": "I want to back a build", "q": "How would you like to help?", "door": "Wants to back a build", "o": [["sponsor", "Put our name on a neighborhood"], ["give", "Give to Creative Neighborhoods"], ["talk", "Not sure yet, let’s talk"]]},
    "hello": {"k": "Just say hello", "q": "Tell us who you are.", "door": "Said hello"},
    "pick": "Pick any (optional)", "name": "Your name", "email": "Email", "org": "Business, school or group (optional)", "note": "Anything else? (optional)",
    "send": "Start the conversation", "need2": "Please add your name and email.", "badEmail": "Please check your email address.",
    "done": "Thank you. We’ll be in touch.", "doneX": "A person from Creative Neighborhoods will write to {email}.", "doneB": "See the builds",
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
  "due": {"t": "Proposals for {year} are due Dec 15", "cta": "Start a project", "link": "How Creative Neighborhoods works", "page": "community"},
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

NX = {"Starburst (on The Bluff)": "Its materials were donated for reuse",
      "Wild Horse": "Its lumber went back to Sabin-Schellenberg construction classes and to PSU’s Oak Savanna outdoor classroom",
      "HQ": "All of its lumber went to construction classes at Sabin-Schellenberg Technical Professional Center"}
for p in d.get('privateBuilds') or []:
    if not p.get('nx') and p.get('n') in NX: p['nx'] = NX[p['n']]

open(P, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
print('data.json buildPage written')

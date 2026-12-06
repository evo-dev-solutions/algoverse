# Product

AlgoVerse: an open-source website where people learn algorithms and data structures by watching the real code run, one recorded step at a time.

Facts marked _(inferred)_ come from the project brief (`GOAL.md`) and the existing code, not from an interview.

## Platform

web

## Stack

TypeScript (strict), no runtime dependencies, bundled with esbuild into a static site. Canvas 2D for the stage. Tests with `node:test` and Playwright. Hosted on GitHub Pages under `/algoverse/` of the studio site.

## Users

- Students learning their first algorithms course, often alone, on a laptop, sometimes on a phone _(inferred)_.
- People preparing for technical interviews who want to see why an algorithm costs what it costs _(inferred)_.
- Teachers who project a topic in class and step through it with the room _(inferred)_.

English and French speakers; every visible string exists in both.

## Product Purpose

Make an algorithm's behaviour visible and replayable, so that a learner can predict the next step before pressing forward.

## Positioning

Every animation is a recorded trace of the code in this repository, not a hand-made illustration. Costs describe this code honestly, including where it is slower than the textbook version.

## Operating Context

A study session: the learner reads a short lesson, presses play, pauses, steps back, changes the data, and moves on to the next topic. Sessions last minutes, not hours; progress is kept in the browser.

## Capabilities and Constraints

- 25 topics: searches, sorts, linear structures, hashing, heaps, trees and graph searches.
- Play, pause, step, timeline, speed, keyboard shortcuts, remembered progress and theme.
- No network requests at runtime, no accounts, no tracking. Content Security Policy allows only same-origin resources, so fonts are self-hosted.

## Brand Commitments

- The name AlgoVerse and the violet accent are part of the identity across the studio's products _(inferred)_.
- Plain, friendly language that explains rather than impresses.

## Evidence on Hand

The running site, its screenshots, and the test suite (99 unit tests, 16 browser tests).

## Product Principles

1. Truth over spectacle: what is drawn is what the code did.
2. The learner leads: nothing advances without their say, and every step can be undone.
3. One idea per step, written in words a beginner understands.

## Accessibility & Inclusion

- WCAG 2.2 AA contrast in both themes; keyboard access to every control; reduced motion respected.
- Typeface chosen for legibility (Atkinson Hyperlegible), so look-alike characters stay distinct.
- Every caption is announced to screen readers; the closed phone drawer is out of the focus order.

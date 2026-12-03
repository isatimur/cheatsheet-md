#!/usr/bin/env node
// Entry point for `npx cheatsheet-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/cheatsheet-md/scripts/cheatsheet-md.mjs';

main();

# Decisions

What was decided, why, and how it was checked. Newest at the bottom.

## D1: A fresh start
- **Date:** 2026-11-08.
- **What:** Almagest begins here as a clean copy of an earlier private project, with its design and code carried over and its history left behind. That project's own decision log stays with it. These docs describe the app as it stands: `README.md`, `docs/ARCHITECTURE.md`, `docs/HOW-IT-WORKS.md`, `docs/GESTURES.md` and `DESIGN.md`.
- **Carried over as settled:** the star atlas look; next-chord odds counted from Hooktheory, McGill Billboard and iRb; pads that stay on until tapped off; slides and swipes; named progressions that carry their 7ths; the pad synth and multi-model engines from Parallax; readable without color.
- **Not built yet:** the flick across the center for a tritone substitute; guided walks through progressions; MIDI out, which will send exactly what the voices do.

## D2: Only percentages from the corpora
- **Date:** 2026-11-08.
- **What:** `src/theory/corpus.json` keeps each next-chord percentage and drops the totals for each chord and table, which could be multiplied back into the source counts. Each corpus's song total stays, as a description of its size.
- **Why:** the percentages are measured facts about the corpora and contain none of their annotations. The sources' terms: McGill Billboard, CC0; the iRb corpus, CC BY 4.0; the Hooktheory dataset released with Sheet Sage, CC BY-NC-SA 3.0. All three are credited in the README, and the app is free.
- **Checked:** every percentage is identical to the previous file, and a test fails if a total comes back.

## D3: A tap takes off the color a shape added
- **Date:** 2026-11-08.
- **What:** on a chord that took its 7th or add9 from the loaded shape, tapping that pad now turns the color off for that step of the shape, and a second tap restores it. The step's name in the corner and on the circle follows. Choosing a shape, or switching Shape chords, starts over.
- **Why:** playing the Axis, the I couldn't be played without its add9. A tap went through the latch, so it took the add9 off the sounding chord and turned it on for every chord after.
- **Checked:** a unit test written to fail first, the type check, `tools/verify/layout.cjs`, `tools/verify/drive_app.cjs`, and a screenshot of the Axis after the tap.

## D4: Recorded piano and strings, and fewer wave sounds
- **Date:** 2026-11-08.
- **What:** a third group, Recorded, holds Grand Piano and Orchestral Strings. Wave Terrain and Waveshaper are gone from Multi-model.
- **Why:** the oscillator engines can't make an acoustic piano, so these are real recordings played by Almagest's own small engine. The piano never slides: a voice that moves strikes its new note, a shared note keeps ringing, and a released note keeps ringing and fading for many seconds, as with a held pedal. Close-miked notes die quickly, so `tools/samples/build.py` keeps each strike and raises what follows. The strings can slide, as a player shifts along the string. Wave Terrain and Waveshaper sounded too much like Wavetable and were the two least clear on chords in the survey.
- **Sources:** Salamander Grand Piano V3 (CC BY 3.0) and the VSCO 2 Community Edition violin and cello sections (CC0). The string sources are about 2 s long, so their loops are short.
- **Checked:** unit tests (a file for every note, the nearest recording at the right pitch, a saved sound moved to the shorter list), `tools/verify/layout.cjs`, `tools/verify/drive_app.cjs` across every sound, a browser run counting strikes on a chord change, and a listen on the phone: the piano is a keeper, and the strings are good enough to stay.
- **Settings:** the key is now v5, carrying v4's settings over.

## D5: Serif numbers, a cleaner shape corner, more progressions
- **Date:** 2026-11-08.
- **Numbers:** chosen from mockups. Figures, chord names on the pads and small captions are set in the serif, with lining numerals. The mono is kept for the small spaced capitals.
- **Shape corner:** chosen from mockups. The SHAPE and NEXT lines are gone: the numerals title themselves, and the lit arrow and chord name on the circle say what's next. "Put away" no longer runs into the rim.
- **Sounds:** Virtual Analog and 6-Op FM Bank A dropped, leaving five multi-model sounds in three rows. The settings key is v6, moving a saved choice from either earlier list to the nearest sound that remains.
- **Progressions:** a second Menu row adds Doo-wop, Canon, Blues, Ragtime and Rock. A chord a progression comes back to gets one ring carrying each step's number, and tapping off its 7th applies wherever it comes up. The Blues stops at IV7, so it loops into the next chorus's I7 instead of waiting on the chord already sounding.
- **Checked:** unit tests (each progression's numerals, placement in other keys and step-following through repeated chords), the type check, `tools/verify/layout.cjs`, `tools/verify/drive_app.cjs`, and screenshots of the Canon, Blues and Ragtime with the Menu open and closed.

## D6: 7 in key, and Sustain under the right thumb
- **Date:** 2026-11-08.
- **What:** a pad, 7 in key, gives every chord its own 7th while playing freely, and the circle names each chord as it would play. Chords outside the key take a 7th too: dominant on major chords, m7 on minor ones. It takes Sustain's cell, so the pads stay three by three. Sustain becomes a round button in the circle's lower right corner, and the function legend moves to the lower left. Both were chosen from mockups.
- **Order:** a tapped 7th or 9th pad replaces the mode's 7th and lifts back to it. The mode wins over a loaded shape's color. The pads stay unringed for a 7th the mode added, since a ring says that pad is doing it.
- **Checked:** unit tests (the seven chords in major and relative minor, outside the key, other keys, the pad order, a shape loaded, a sus pad, the saved setting), the type check, `tools/verify/layout.cjs`, `tools/verify/drive_app.cjs`, and screenshots with the mode on and off.

## D7: Parallax moved to its latest version
- **Date:** 2026-11-08.
- **What:** `vendor/parallax` now points at the version that carries Parallax's own MIT license.
- **Why the sounds weren't surveyed again:** the WebAssembly, its loader and both worklets Almagest uses are byte-for-byte the same, and the sound list didn't change. The other changes to the files Almagest reads are text and metadata for Parallax's own explainer.
- **Checked:** unit tests, the type check, a production build, `tools/verify/layout.cjs`, and `tools/verify/drive_app.cjs` playing every sound.

## D8: MIDI out
- **Date:** 2026-11-08.
- **What:** a Menu row sends what the voices do to a synth over USB MIDI on one channel, to drive a groovebox or synth from the app. A shared note sends nothing, so it holds on the far synth. A note that moves is released and struck again, slides included, because a pitch bend on one channel would bend the whole chord. Velocity is fixed. The row has Off, the device, the channel, and Sound, which silences the app's own voices.
- **Safety:** every note ends when the app is hidden, MIDI is turned off, or the channel or port changes. Unplugging brings the app's own sound back. Whether the app's sound is silenced isn't saved, so a launch with the cable out can't be silent.
- **Left out:** clock, CCs, MPE, Bluetooth, and sending to more than one device.
- **Checked:** unit tests of the notes sent and the Menu's states, the type check, `tools/verify/layout.cjs`, `tools/verify/drive_app.cjs`, `tools/verify/midi.cjs` in a browser against a stand-in for Web MIDI, and on a real groovebox over USB-C from the installed app on a phone, moving between tracks by changing channel.

## D9: Public at its own address
- **Date:** 2026-11-08.
- **What:** Almagest moves to `almagest.andrewrausch.com`, on GitHub Pages, built by a workflow on every push to `main`. It's a new origin, so it installs as a new app with settings starting fresh, under a new key with no migration from the earlier ones.
- **Checked:** a fresh public clone with its submodule builds and passes its tests.

## D10: No C♭, F♭, E♯, B♯ or double accidentals on screen
- **Date:** 2026-11-09.
- **What:** those four spellings are never shown. A chord whose root would be one takes the plain name and is spelled up from it, so in F minor the chord a tritone from F is B (♯IV) and Bm (♯iv), not C♭ and C♭m, and IV in G♭ major is B. An outside chord's numeral follows the new letter; a chord in the key keeps its numeral. A tone that would still be one of them takes its plain name too, so D♭m in F minor is D♭ E A♭.
- **Why:** strict spelling is correct but hard to read, and C♭m taught nothing a reader of Bm wouldn't already know.
- **Checked:** a test runs every chord in every key, plain and with each pad, and finds none of the four; the Tonal comparisons map Tonal's strict spellings to the plain names. Before the change 1,018 of those chords had one.
- **Extended the same day:** no double flat or double sharp is shown either, on the circle or in the voices. G♭m in F minor is G♭ A D♭, and the raised V in G♯ minor is D♯ G A♯. Strict spelling suits a melodic line in a key; around the circle it's only harder to read.

## D11: Put the star guide and collection choice on the playing surface

A returning pianist enjoyed free play and a second player recognized a cadence, but neither discovered how to trace one. The chart now offers an optional progression picker beside the stars. The first step names the chord to play. Players can change the comparison collection at the odds table, or use the existing menu controls.

The table keeps each frequency on its counted triad. An arrow shows the result of playing that cell with alterations, and movement refers to the four upper voices. Keyboard presses share the touch press/release path.

The C-to-Am regression is covered with Major latched. The browser smoke test traces the Andalusian cadence, then compares collections while a chord sustains.

## D12: Pair the left-hand modifiers and separate Auto 7ths

Four fixed rows place comparable alterations beside each other. Auto 7ths has its own switch and chord preview. A ring identifies a latch the player can release on any cell. A step-specific alteration carries a “this chord” label. Pointer-down still acts immediately; keyboard and assistive clicks can toggle the same pads.

The browser smoke test clears a Major latch on sustained C, compares 9 and add9, distinguishes a guided seventh from a latch, and checks the automatic seventh on different degrees.

## D13: The star guide and collection choice in the chart's own lines, and numerals in every row

- **Decided:** the progression picker is a framed caption in the chart's open corner that opens the app's own list of the nine. The collection stays a Menu setting, named in the table's heading: it only changes the percentages, which isn't what the surface is for. The odds table always shows the Roman numeral; what an altered cell will play is a small name after an arrow, beside the counted chord. The pads give back the height D12 took, so they no longer overlap the table.
- **Why:** the browser's own dropdowns broke the chart's look. With a pad or Auto 7ths on, the arrow had replaced the numeral in every row, and the numerals are what the table teaches.
- **Checked:** `star-guide.cjs` traces through the new picker and changes the collection to jazz in the Menu; `layout.cjs` and `drive_app.cjs` pass; a grayscale screenshot with Major latched and Auto 7ths on.
- **Also:** Auto 7ths names its chord only while that chord is what sounds, since a 7th or 9th pad replaces it.

## D14: Progressions get a cartouche, a place marker and a finish; latched is a double border

- **Decided:** the way in is a title cartouche named Progressions in the chart's open corner, and its list shows each progression's numerals. A loaded progression marks the step to play next, says "off the path" when a chord leaves it part-way and "complete" when it's finished, and its caption opens the list again to change it. The readout names a finished progression in words when the name didn't fit beside the chord. A latched pad wears a double border in place of a ring around its label. The stars stay 2.5 s after the sound ends. The odds help is one line in the Menu, the table's last column is headed "semitones", and the Menu, voicing slider, Auto 7ths and "put away" take a finger over a larger area than they draw.
- **Why:** a design review before merging. The entry was 26px tall and read as "trace with a finger"; a ringed 9 looked like step 9; nothing said where you were in a progression or that you'd left it; and a quick tap ended before the stars could be read. The cartouche and the double border come from printed star charts.
- **Checked:** unit tests for finished and off the path; `star-guide.cjs` finishes one progression, changes to another from the caption and steps off it; `layout.cjs`, `drive_app.cjs` and `alter.cjs` pass; screenshots of each state, one in grayscale. Chosen from mockups.

## D15: One meaning per mark, and fewer words

- **Decided:** a double rule means selected and nothing else, so the Progressions entry has a single frame (smaller, clear of the circle, no subtitle), Auto 7ths is a square framed word that wears the double border when on, and Sustain shows on by its second ring with no "on" or "off". The ruled caps heading over the odds is a line of italic lettering ("Likely next in modern pop"). The rule beside VOICES and the word "trail" are gone, and the line under the trail ends at the chord now. The stars and the odds table stay until the next chord, as the chord's name does. The diminished cell's light is drawn to its own lines. A tap no longer leaves the browser's focus box on a chord.
- **Why:** played on the phone. The same border was doing two jobs, three rules had three different ends, labels explained what was already plain, Auto 7ths was hard to hit (it waited for a click where the pads act on touch), and the stars outlasted the table.
- **Checked:** unit tests rewritten for stars that stay; `star-guide.cjs`, `layout.cjs`, `drive_app.cjs` and `alter.cjs` pass; screenshots at rest, after a tap and with Auto 7ths and Sustain on. The focus box needs confirming on a phone.

## D16: Two key handles replace the drag from the hub, and the resting line lists the key's chords

- **Decided:** the key is set by two handles that turn with the lit region. The one standing on the rim is for major keys and the one hanging inside the hub's rim is for minor keys, matching the two rings. Dragging either around the circle changes the key by column, and the handle grabbed sets the mode however far in or out the finger strays. A tap on the hollow handle changes the mode once the finger lifts and leaves the region where it is. The solid handle is the mode in force. The hub is no longer a control: it shows the key's name and mode, without the "KEY" caption, the pointer or the word "drag". At rest, the line under the key lists its seven chords from the tonic up ("C · Dm · Em · F · G · Am · B°") in place of a sentence.
- **Why:** chosen from mockups of three ways to pick minor. Two handles can be read off the screen without being told, and one way to set the key is better than two. The rim handle was first drawn outside the rim; built, it ran into the Progressions entry in F and the star legend in G, so it stands on the rim line, is a little narrower, and the legend moved up and right. The handles are drawn after everything in the corners so a touch reaches them.
- **Checked:** unit tests for both handles, the tap, a canceled touch and a finger that strays between rings; `head.cjs` rewritten to turn and tap the handles with a real pointer in every state, including F and D minor; `layout.cjs`, `alter.cjs`, `star-guide.cjs`, `swipe.cjs` and `longpress.cjs` pass. Screenshots in C, F, G and B♭, at rest, with a chord sounding and with a progression loaded. `arrows.cjs` ("and go when the sound ends") and `touch.cjs` ("the engine label fits its button") fail the same way without this change. Not yet played on a phone.

## D17: Seven sounds in one list

- **Decided:** the sound list goes from twelve to seven, shown as one list with no engine tabs: Grand Piano, Orchestral Strings, Soft Saw, Warm Sine, Slow Sweep, Wavetable and 6-Op FM. Dark Saw, Long Sweep, Classic + Filter, Granular Formant and Wide Saw are gone. The three engines remain underneath; picking a sound changes engine when it has to.
- **Why:** the list was broad and several sounds felt like versions of each other. Sound design proper happens on whatever MIDI out is driving, so the app only needs a few clearly different sounds to learn harmony with.
- **Checked:** the dropped names are in `DROPPED_BY_EAR`, so the test against `tools/survey/results.json` still holds without a new survey. The settings key is v2: every v1 setting carries over, and a saved sound moves to its place in the shorter list or to the nearest one kept (Long Sweep to Slow Sweep), with a test over every old position. Unit tests, the type check, and `layout.cjs`, `drive_app.cjs` (seven sounds, all audible, none clipping), `alter.cjs` and `head.cjs` pass. Not yet played on a phone.

## D18: The key handle slides with the finger

- **Decided:** while a handle is being turned it follows the finger continuously, between columns as well as on them. The key, and with it the lit region, changes only once the handle is over the next column (4° past the dividing line, so it can't flicker there). Let go, the handles settle onto the key's column over 140 ms, or at once with reduced motion.
- **Why:** asked for after playing D16, where the handle jumped a whole column at a time and so didn't feel held.
- **Checked:** unit tests for the handle's angle mid-turn, the moment the key changes, and a turn of more than half the circle; `head.cjs` reads the handle's angle mid-turn and after release in a real browser. Not yet played on a phone.

## D19: The Menu is a contents page, and "7ths" for progressions moves to their list

- **Decided:** the Menu opens on six lines, one per setting with its value: Sound, Next chords, Glide, Space, Ring and MIDI out. A short setting (Next chords, Glide, Space, Ring) opens its choices under its own line, one at a time. Sound and MIDI out turn to a page each, and the page's heading is the way back. MIDI out shows all sixteen channels to touch, where a button used to step through them one at a time. Progressions are no longer listed in the Menu, since the chart has their list, and whether they play plain or with their 7ths and add9s is the framed word "7ths" in that list's heading, ruled twice when on.
- **Why:** the old Menu showed every choice of every setting at once in 21px rows, which read as busy and was hard to hit. Chosen from mockups: a contents page over tabs or a pruned single sheet; choices opening in place over a page per setting, which left short pages half empty and added a step back; and the framed word over a two-way switch, which pushed the ninth progression off the list.
- **Checked:** unit tests for every line, each setting opened in place, both pages, the channel grid and the Menu reopening on its contents; a core test for choosing a channel directly. In a real browser, `layout.cjs` (the contents, each setting open, and both pages fit without wrapping), `midi.cjs`, `star-guide.cjs` (which now toggles "7ths" in the list), `alter.cjs` and `drive_app.cjs`; screenshots of every state. `arrows.cjs`, `touch.cjs` and the strings' level in `drive_app.cjs` fail as they did before this change. Played on a phone and approved, with one note: only Sound and MIDI out have a way back, which was confusing at first.

## D20: A trail line ends at one fixed point per chord

- **Decided:** a chord's star has the same middle whatever its size, 10 units left of the numeral, and its trail lines end exactly there. While the chord sounds, its ring stands in for the star and cuts the line off at the ring's edge.
- **Why:** a line used to aim at the middle of the cell while its chord sounded and at the star otherwise, and the star's middle moved with its size, so the lines shifted on every press and release. That was reported from play. A first fix ended the lines at a fixed point inside the star but off its middle, which read as a displaced line and was reported the same day.
- **Checked:** in a real browser, after five chords, every line end was measured against the stars: each sits on a star's middle. The ends were also read with a chord held and after release: same direction, clipped at the ring. `layout.cjs`, `drive_app.cjs` and `star-guide.cjs` pass. Not yet played on a phone.

## D21: Crowded note names sit a full line apart

- **Decided:** when voices are too close for their names to sit beside their own rows, the names spread 12 units apart, up from 9.
- **Why:** at 9, two names a tone apart touched (B3 over A3 in an open Asus2, B3 with its 9 under C4 in a close Am9).
- **Checked:** a browser script played six chords with five pads in each voicing and measured the space between every pair of names; the tightest pair's boxes overlapped by 2.7 px before and meet without overlapping now. `layout.cjs` and `drive_app.cjs` pass. Not yet played on a phone.

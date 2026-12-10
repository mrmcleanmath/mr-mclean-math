# Game maintenance instructions

These instructions record the owner's standing preferences, agreed 29 November 2026. Read them before editing this game. Carry this file forward into every subsequent working copy and complete-game ZIP.

## One game, two device experiences

- Maintain PC/Chromebook and phone together as one game. The owner does not need to repeat this request for each change.
- Apply shared gameplay, scoring, progression, dialogue, abilities, content, and bug fixes to both versions unless the owner explicitly limits the change to one device.
- Preserve the separately approved layouts and controls. Do not copy desktop layout rules onto phones or phone layout rules onto desktop.
- Adapt device-specific interface changes appropriately; do not interpret a PC-only layout change as permission to redesign the phone interface.
- Preserve keyboard/controller behavior on desktop and touch behavior on phones, including existing controller support where applicable.
- Do not identify phones solely by touch capability, coarse pointer, or a small browser window. Touchscreen Windows PCs and Chromebooks must retain the desktop experience.
- Keep the approved phone landscape/fullscreen launch flow. Fullscreen and orientation locking remain subject to browser permission and user-gesture requirements; do not claim they can be forced universally.

## Verification and delivery

- Work on a copy and keep unrelated behavior unchanged.
- Check both desktop and phone flows after changes, including navigation between the home menu, Adventure, and Practice.
- When device routing or controls change, cover regular desktop, touchscreen desktop, and phone configurations. Verify the original desktop Practice room/monitor layout and the separate phone layout.
- Distinguish browser emulation from testing on a physical phone. Report verification limits honestly.
- Deliver one complete combined game package, preserving all assets, links, and functionality. Include this AGENTS.md in the package.
- Standalone Chapter 1 or Practice phone files are optional testing exports, not the master game. Never replace full-game navigation with standalone reload behavior in the combined package.

## Current handoff

- This folder is the corrected combined working version, following Game_Demo_Device_Fixed.
- Desktop entry: index.html. play.html provides the launch wrapper for fullscreen navigation.
- Adventure: chapter1.html. Desktop Practice: orb-training.html. Phone Practice: practice-phone.html.
- Chapter 1's second Super Orb storage slot unlocks at 3,200 points. Keep configuration and player-facing dialogue consistent.
- Jessie’s Block Buster warning and visible Continue button must appear during the close-up entrance, without overlapping the Block Buster title. Do not freeze the warning's entrance animation while it is invisible.
- Chapter 2’s next capacity threshold is undecided; discuss it with the owner when Chapter 2 work resumes after the demo release.
- Explicit later instructions from the owner take precedence over this file.

## Approved wave celebrations

- Chapter 1 randomly chooses with equal probability among double-jump, toe-spin, dance (with head bob), and step-dance (with right-leg hops). All four are approved for PC and phone.
- Release movement when each animation ends; the happy arms-back run is used between waves until battle resumes. Preserve normal combat speed and movement.
- celebration-tester.html remains a preview, with automatic in-place running after each choice. Do not copy its automatic movement controller into chapter1.html.

## Chapter 1 Survival

- Survival is part of the complete game. Entry is worlds.html → survival.html → chapter1.html with survival=classic or survival=custom. Adventure without this parameter keeps the original five-wave campaign.
- Completion unlock: localStorage key cc-chapter1-complete-v1. Records: cc-survival-v1, separated by Classic/Custom and Foundation/Core. Do not ship a pre-unlocked save or QA scores.
- survival-shared.js contains encounter rules, settings normalization, and storage; survival-game.js integrates them with Chapter 1; survival-menu.js implements setup and the single-model preview.
- Classic offers only Foundation/Core multiplication using the existing question generator. Custom also offers the four existing enemy types and one shared Normal/1/2/3 HP setting.
- visualTier identifies an enemy's original model, movement role, entrance and volley. maxHp is its configured starting health. Never derive the enemy identity or attack count from customized HP.
- Endless waves keep at most four active main enemies and 32 main enemies per wave. Pressure grows through composition, count and spawn spacing; movement/projectile scaling is capped at original Chapter 1 Wave 5 values. Every fifth wave is a milestone, restricted to the selected pool.
- Survival starts with Double Throw available and Super Orb charging enabled, at one-slot capacity and zero stock. Existing charge and 3,200-point capacity rules remain. Tutorial calls are skipped; celebrations and between-wave preparation remain.
- The phone Play/fullscreen gate must freeze Survival until entered. Keep the desktop/phone input and layout differences.
- Enemy preview uses the existing renderer with only enemy assets decoded, one enemy displayed at a time, and a 30fps cap. Dispose its iframe on leaving Custom setup. Static thumbnails are renders of the actual models.
- See SURVIVAL_VERIFICATION.txt for the checks performed and remaining hardware/balance verification limits.

## Sound batch 01 — review copy
- This copy integrates seven user-supplied sounds for review. The original Game_Survival folder is unchanged. Do not treat this batch as final approval of volume/timing.
- game-audio.js shares playback across PC and phone; audio-assets.js embeds assets for local-file compatibility. audio/ contains individual clips.
- launch: Normal orb launch.wav at actual hero release; select: click4.ogg for settings; confirm: first event only from Multiple.wav for confirmation/proceed controls; speech: appear-online.ogg once per newly displayed speech message; heart: coin2.wav upon pickup; lose: Jingle_Lose_00.mp3 on Game Over; hit: Shoot_01.mp3 on enemy-shot damage.
- confirm.wav uses 0.035–0.470 seconds from Multiple.wav, with brief edge fades. Original source files were not modified.
- Future dialogue should call GameSfx.play('speech') when a message is displayed, never per typed character.
- Audio requires browser user activation. Preserve this requirement and do not promise autoplay before interaction.

## Sound batch 02 — additional user clips
- This remains a review copy. Previous seven sounds retained. Main Game_Survival and Sound_Test_01 unchanged.
- Click_Electronic_12.mp3: Major screen on/off and return-to-setup transitions (desktop and phone Practice).
- rocket_engine.001.wav: hero opening flight. Continuous voice, volume rises with flight progress and fades before landing; pause/reset/hidden-page cleanup supported.
- Menu Selection Click.wav: accepted enemy targeting, including pointer/touch, keyboard/controller cycling and chain picks.
- machinedeath_hq.wav: Super Orb release uses first 0–0.68s; contact uses 0.68s–end, with short edge fades. Contact is orb-to-enemy, not the later island landing. Normal orb release keeps its own prior clip.
- Audio is shared without changing device layouts or gameplay timing. User still needs to judge volume and feel in real gameplay.

## Sound batch 03 — music and island effects
- Review copy; previous sound-test copies and production Game_Survival are unchanged.
- Shoot_01 (hit) is now for successful damage to enemies, not enemy-shot damage to the hero. This supersedes batch 01's hit mapping.
- Falling.mp3 starts once at 50% of an island-bound Super Orb enemy flight. No falling cue on sky-only flights.
- explode.wav plays once on actual island contact.
- Lines of Code.mp3 is comic music, fading from the final comic panel through page zoom/title/flight to silence at feet contact (flight clock 6.2s).
- Juhani Junkala Level 1 begins on natural completion of Wave 1's start banner, loops throughout play, pauses with gameplay/hidden tabs, and stops on game over/completion. Reset clears the music gate.
- Long music tracks are streamed as local media files (game-music.js), avoiding decoded full-track Web Audio buffers on phones. Short effects remain embedded for local-file compatibility.
- Source music files are preserved without editing. Both music playback and initial effects remain subject to browser user-activation policy.

## Sound batch 04 — hero voice review
- Five user-provided Type 2 voice clips were processed into audio/voiceHurt.wav, voiceJump.wav, and voiceAttack1–3.wav. Originals in Downloads are unchanged.
- Treatment: +3 semitones by resampling, 140Hz high-pass to reduce low resonance, short edge fades, peak normalized to 0.78. Intended as a younger/lighter cartoon voice; perceived age is subjective and awaits user review.
- Hurt voice only after actual health loss, respecting invulnerability and existing damage guards.
- Jump voice on accepted gameplay jump, not refused/repeated presses or scripted opening flight.
- Attack voice at actual normal/Double Throw/Super Orb release, alongside the existing launch sound. Three variants randomized without immediate repetition; uses crypto randomness so it does not consume gameplay RNG.
- voice-preview.html offers direct auditions without playing a wave. Shared Adventure code serves PC and phone. Production and earlier test copies remain unchanged.

## Music fix 05
- Jessie call/notification gameplay freezes must not pause background music (command calls, held notices, Block Buster warning). Ordinary player pause, hidden tabs, and phone orientation pause still pause music.
- Intro music stays at 0.42 through all comic panels, page zoom and Chapter 1 sky title. Smooth fade begins at openingFlightClock 1.2 (forward movement starts), ends at 6.2 (feet contact).
- This supersedes the earlier final-comic-panel fade instruction.
- Automated Chromium checks confirmed the playhead advances during all three Jessie presentations, ordinary pause remains functional, and the intro fade endpoints and midpoint are correct. Prior audio/voice tests and both Practice variants passed. Physical phone listening not performed.

## Approved son attack voices — batch 06
- Only refined Attacks 1 and 3 from Hero_Son_Voice_Clarity are approved for throwing. Installed byte-for-byte as audio/voiceAttack1.wav and audio/voiceAttack3.wav and embedded into audio-assets.js.
- The prior three processed stock attack voices are replaced. voiceAttack2 is removed from playback assets and preview.
- Each throw selects one of the two with equal probability using crypto randomness. Consecutive repeats are possible; selection is randomized, not forced alternation.
- Existing normal, Double Throw, and Super Orb release hooks are unchanged and shared by PC/phone.
- Hurt/jump voices, all other sounds, music fixes, gameplay, layouts and controls remain unchanged. Production Game_Survival and earlier testers are not modified.

## Super Orb voice integration — batch 07
- Approved super-orb-animated-island.wav installed byte-for-byte as audio/super-voice.wav, embedded as superVoice at gain 1.
- Normal and Double Throw releases retain launch effects but have NO attack voice.
- During the existing Super Orb cutaway, play the phrase once, finishing 80ms before release. At release, retain one randomized refined son attack grunt (1 or 3) plus power launch effect. No gameplay/cinematic durations changed.
- Music dips from .32 to .14 over 150ms before the phrase, remains low through the phrase/release grunt, restores over 450ms. Reset clears duck state. Both PC/phone share hooks.
- This supersedes batch 06's normal-throw voice behavior. Hurt/jump, Jessie music continuity, intro fade, gameplay, and layouts unchanged. Production/earlier testers remain unchanged.

## Audio balance/timing revision 08
- Super phrase plays exactly when startFastBall displays the Super Orb illustration. Removed delayed phrase hook from fastTick. The randomized grunt remains at actual release.
- Phrase gain .8; music dip .32 -> .28 with existing smooth ramps, so the voice blends with the track rather than strongly foregrounding it.
- Restored earlier intro fade: begins in final comic panel, continues through page zoom and landing, silent at touchdown. Supersedes music fix 05's later fade.
- Rocket envelope peak increased .35 -> .65 (about +5.4dB); rise and landing fade timing unchanged.
- Shared PC/phone change in this tester only; all other gameplay, sounds and layouts unchanged.
- QA: real startFastBall call immediately displayed image and emitted phrase once; release grunt ordering retained. Earlier intro fade, gentler music dip/restore, rocket pause cleanup, Jessie continuity, manual pause and both Practice pages checked in Chromium. No physical-phone listening test.

## Battle music fidelity/loop fix 09
- Supplied adventure WAV is byte-identical to original Downloads file: stereo PCM16, 44.1kHz, 74.25414966s, with no silent padding at either boundary. Do not trim its musical ending or collapse it to mono.
- Battle music now uses one decoded stereo AudioBuffer with native loop=true and loopEnd=buffer.duration. No HTMLMediaElement restart/crossfade or timers at the boundary. Pause/resume retains the offset.
- Base battle gain raised .32 -> .65 (about +6.2dB). No EQ, filtering, compression or sample changes. Existing gentle voice dip ratio .875 preserved (.56875 during Super call).
- Intro remains streamed with previous fade. Jessie continuity, explicit pause, hidden-tab handling, reset, game-over stop retained.
- battle-music-data.js loads only on Adventure (local-file compatible), releases encoded string after decoding. One stereo decoded buffer uses about 25MiB; no accumulating loop buffers. Do not add this asset to Practice/menu pages.
- Loop QA rendered across boundary and compared all samples: maximum difference 0; seam RMS .27285, stereo 44100. Native source loop crossed without restarting. Full sound/music/PC-phone Practice browser regression checks passed. No physical-headphone/phone playback verification; user listening still determines preferred loudness.

## Super call accent — batch 10
- Added supplied You hit a tree_mp3.mp3 unchanged as audio/super-accent.mp3 and embedded superAccent.
- superCall schedules voice and effect with the exact same AudioContext start time. Existing Super image trigger and later release grunt unchanged.
- Effect is 1.959 seconds versus voice 1.216 seconds, so stretching was unnecessary. Gain .32; additional linear tail fade begins at 1.25s and reaches zero at the source end. Stereo source preserved.
- Existing music, gameplay and phone/PC layouts unchanged. Browser QA verifies identical scheduled onset and single playback for both, plus prior audio/music/Practice regression checks. No physical-device audition performed.

## Audible Super accent extension — batch 11
- Supersedes batch 10's assumption that the quiet source tail was sufficient. The strong texture is now extended using crossfaded repeats of its 0.25–0.65s body; original onset remains. Stereo preserved, peak .95.
- New super-accent-extended.wav is 2.5s long, sustained through 1.8s, then cosine fade to zero at 2.5s. Post-phrase 1.22–1.8s RMS .41659 before playback gain .32; not silent padding.
- Removed old playback fade starting at 1.25s so it cannot prematurely suppress the extension. Voice/effect exact synchronized start retained. Other sounds/music/gameplay unchanged for both PC/phone.
- Automated effects/music and PC/phone Practice checks passed. Physical device listening not performed.

## Sound batch 12 — user combined Super call and approved attacks
- User Combined Sounds Super Orb Attack (4).m4a is preserved unchanged, original speed, gain .8. Starts at Super illustration; replaces separate phrase and accent. Gentle music dip lasts 3.887s. Existing release grunt/power launch/contact retained.
- Normal throws randomly use refined R2/R4/R6/R7 at actual release. Crypto selection does not affect gameplay RNG.
- Double Throw uses shortened refined D7 (take that and that), once at first release, without regular voice overlap on second shot.
- Both PC/phone use shared Chapter 1 and audio code. Earlier testers and production unchanged.

## Sound batch 13 — approved Echo at 160%
- Super illustration call replaced with rendered Echo vocal + anime effects, approved in Hero_Super_Orb_Volume_Review at 160%. Voice gain .8*1.6, effects .65, same mixScale and compressor as preview. Stereo 48kHz PCM16. Final shared headroom trim about 0.58dB avoids render peak overshoot, preserving voice/effects ratio.
- Playback superVoice gain 1 because balance is baked in. Original 3.887s music duck and all illustration/release timing retained. No separate accent, voice or echo added.
- Regular randomized R2/R4/R6/R7, Double Throw D7, Super release grunt, power effects and all PC/phone layouts/gameplay unchanged.

## Sound batch 14
- Battle robot explosion clip at shooter energy-pop/smoke onset, once per defeated shooter. Existing island impact and Block Buster behavior retained.
- Shoot_01 replaces normal/Double Throw launch; scheduled at identical AudioContext time as attack voice/first Double phrase. Super power launch unchanged.
- Menu1A replaces confirmation sound for explicit gold proceed controls. Blue setting clicks/selects silent, including selected gold-highlighted factors; keypad and dialogue Next do not trigger confirmations.
- Slot sound follows live number-shift age (1.72s), slows quadratically with reel easing, stops at reveal/pause/reset/hidden page. Up to four concurrent streams with shared loudness scaling.

## Sound navigation fix 15
- Gold navigation confirmations await actual AudioBufferSource ended event before replaying the original navigation click, rather than the old 240ms delay. Includes decode/unlock time. Repeated clicks while waiting do not replay sound or navigate twice. Unavailable audio falls through immediately. Shared desktop/phone handler; other sounds/gameplay unchanged.

## Sound balance 16
- Slot cue now always native playbackRate 1; still stops at actual reveal, pause, reset and page hide. Gain .38 -> .95 (+8dB).
- Normal/Double launch .65 -> 1.3 and shooter pop .6 -> 1.2 (+6dB). These three louder effects share a peak-control compressor; other sound and music routing unchanged.
- New better quality super orb attack.m4a replaces the prior Super vocal, with approved Echo taps (.19/.38/.57s), voice 160%, unchanged anime effects. Rendered stereo file super-new-echo-160.wav with output peak .98. Original speed and pitch retained.
- Gold navigation completion fix, attack selection, cinematic timing and PC/phone layouts unchanged.

## Sound balance 17
- Robot explosion gain 1.2 -> 2.4 (another +6dB before existing peak control). Other gains unchanged.
- Regular orb-on-enemy hit sound disabled and removed from embedded playback assets pending replacement. Launch, Super power impact and island landing sounds retained. No gameplay/damage/visual changes. Shared PC/phone audio.

## Survival repeat-run freeze fix
- finishSurvivalRun detaches and preserves the existing restart/menu controls before replacing report markup. Previously second and later defeats deleted these buttons, threw on null.textContent, and killed the render loop.
- Preserve all sound updates through Game_Sound_Test_17. Survival remains endless; ordinary Adventure still has five waves.

## Approved regular attack selection 18
- User removed Attack 2; only refined Attacks 4, 6 and 7 remain in randomized normal throws. Attack 2 removed from playback assets and preview.
- Based on Game_Survival_Freeze_Fix, retaining repeat-run repair and all sound changes through 17. Super Orb and Double Throw unchanged. Shared PC/phone audio.

## Sound/illustration update 19
- Regular throws use only user Normal throw or Normal throw (Distant Enemy), selected at release by ground distance <=6 / >6 world units. No extra regular voice/launch layer; Double Throw and Super retained.
- Slots native speed, continue after reveal; stop looping and allow natural end, maximum 1.16s tail with last .8s faded. Pause/reset/hidden cleanup retained.
- robotPop now previous island explosion source; islandImpact now supplied 爆発2. Existing gains retained.
- Super illustration stays on through windup, removed at actual release. Throw timing and gameplay unchanged.

## Sound adjustment 20
- Restored robotPop and islandImpact byte-for-byte from tester 18 (before aggressive explosion swap). Existing gains retained.
- Close/distant regular attack recordings lowered from 1 to .85 (15%, about -1.4dB). Restored Shoot_01 launch effect at exact same scheduled time as either recording.
- Double Throw/Super, slot tails, extended illustration, Survival repair and PC/phone layouts unchanged.

## Sound and Survival update 21
- Classic wave 6 crash reproduced through actual arrivals: WaveAnnouncement rejected >5 and lacked digits 0/6/7/8/9. Added matching vector digit artwork and allowed positive safe integer waves. Bounded lettering cache to 32 entries. Test actual arrivals/banner/render, not just startWave.
- Regular close/distant voice .85 -> .65. Hurt 1/2 user recordings randomized at .5; removed old hurt voice.
- Super mix: anime starts at illustration onset; approved Echo vocal starts .62 seconds later at 160% setting. Peak-controlled stereo render, other Super timing unchanged.

## Sound update 22
- Hurt voices .5 -> .75; normal/Double launch effect 1.3 -> 1.105 (15% reduction). Regular voice gains unchanged.
- superMagic (ステータス上昇魔法1) at Super illustration onset, alongside existing anime mix; Echo vocal retains +.62s delay.
- Enemy rocket engine uses same rocket asset as hero, separate shared loop driven by visible non-Buster arrival/reinforcement thrust; fades at touchdown/pause/hide, no per-enemy accumulating loops.
- waveClear (シャキーン3 (1)) plays once when cleared banner starts, not start-of-wave or chapter-complete banners.
- PC/phone shared implementation, Survival digit/entrance fixes and other gameplay unchanged.

## Wave Cleared voice 23
- Replaced waveClear chime with user wave cleared.m4a, double-tracked at exact 0 and 0.010s starts, same pitch/speed, plus filtered echoes at .19/.38/.57s. Stereo rendered PCM48k, peak .90; tail preserved. Existing cleared-banner hook and .65 playback gain retained.
- PC/phone shared asset only; other gameplay, audio, Survival fixes and layouts unchanged.

## Sound balance 24
- Distant recording only when ground distance >12 world units (opposite sides of playable arena; previous cutoff 6). Regular otherwise.
- Close/far gains .65 -> .52 (-20%) with shared subtle .65s room reverb, wet .14. Enemy engine .55 -> .66 (+20%); hero engine unchanged.
- Regular robot pop 2.4 -> 1.8 (-25%); islandImpact unchanged.
- Restored original シャキーン3 chime alongside doubled/echo Wave Cleared vocal at exactly same start. Chime gain .95 (previous .65); voice unchanged.

## Sound balance 25
- Wave Cleared doubled/Echo vocal gain .65 -> 1.05 (+4.2dB, about 62% higher). Chime unchanged at .95.
- Battle music .65 -> .52 (-20%); same native stereo loop and gentle Super duck ratio (.875). Intro music unchanged.
- Other audio, gameplay and separate PC/phone layouts unchanged.

## Voice mapping 26
- Former close attack becomes hurtNormal for nonfatal damage at same .52 gain/reverb; distant recording removed from playback assets. Regular throws now launch effect only.
- Fatal damage retains prior randomized Hurt1/2 (.75). Decision uses remaining health immediately after decrement. Double/Super voices unchanged.
- Slot .95 -> .8075 (-15%); Wave Cleared vocal 1.05 -> 1.2285 (+17%) routed through existing peak control. Music and chime unchanged.

## Survival 3D model continuity
- All ready Light/Medium/Heavy models remain detailed, including defeated robots and Super Orb flights. Never restore the four-model draw cap: it made living robots revert to legacy cubes.
- Shared GPU assets, per-profile distant-pose caching and adaptive resolution/particle settings remain. Group model draws by visualTier to minimize mesh/texture rebinding. No gameplay counts or timings changed.

## Approved Double Throw voice — 30 November 2026
- Uses the owner-cleaned take that and that.m4a, rendered with the approved short reverb and echo from Double_Throw_Echo_Review. The processed WAV is embedded as voiceDouble and stored at audio/double-take-that.wav.
- voiceDouble gain is 1 to retain the approved preview volume, which is baked into the clip. Play once at the first Double Throw release, unchanged timing. Shared PC/phone playback.

## Double Throw release synchronization
- The approved cleaned voice is split into Take that (voiceDoubleFirst) and and that (voiceDoubleSecond). Each phrase starts on its own actual orb release, using doubleFirst, not a timer. Both retain short reverb/echo and use .8 gain (20% below the previous approved preview). No animation or projectile timing changes. Shared PC/phone code.

## Double Throw restored by owner request
- Supersedes the previous two Double Throw audio entries: restored the exact Game_Sound_Test_27 voiceDouble asset and .8 gain from before the MP3 export. The original complete phrase plays once at the first Double Throw release. No added reverb/echo or split phrases from the later experiments. Shared PC/phone. Other changes retained.

## Approved Sound Studio mix — 30 November 2026
- Applied the 24 approved entries from APPROVED_SOUND_MIX_2026-11-30.json. Unchecked sounds retain previous behavior; miniChase remains pending and is NOT installed. The approved newIsland replaces islandImpact.
- Absolute gains, 0.18 s echo with .28 feedback, and enabled/disabled effects match the saved settings. Extra echo is applied on top of baked-in effects. No new reverb was approved; removed the former live hurtNormal reverb. Echo graphs are disposed after their 1.8 s tail, or immediately on reset/hidden tab.
- Nonfatal damage randomizes hurtNormal and voiceHurt2 as requested in the notes. Fatal voice selection remains the prior voiceHurt1/voiceHurt2 pool.
- Hero rocket peak .81 retains its original arrival envelope and fade; enemy rocket peak .9. Music unchanged (.52 battle, .42 intro).
- Block Buster destruction uses the user-selected 1.14x playback rate (about 4.87 s), overriding the tester initial 0.58 s fit. Do not silently force that fit back.
- New landing, stomp/tremor, mini destruction, correct orb contact, and single-ring incoming call hooks use simulation event boundaries. They do not change game timings, rules, layouts, or controls.

## Sound follow-up 32
- Regular shooter destruction (robotPop), jump voice (voiceJump), and stomp tremor (busterTremor) are muted, with event hooks removed. Keep islandImpact, Buster destruction, mini destruction, landing effects and the main busterStomp sound unchanged.
- incomingCall also plays once when each held Jessie notification or Block Buster briefing opens; queued notifications ring when displayed, not when queued. Original cinematic incoming calls retain their existing ring.
- Buster introduction landing and its two heavy steps all use busterLanding at the existing .52, 1.59, and 2.17 second event boundaries. No animation/gameplay changes. Shared PC/phone.

## Staggered hero arrival footfalls
- Opening arrival now sounds each boot once when its rendered skinned sole reaches the arena (.003 contact tolerance), rather than one event at flight time 6.2. Uses the corrected final bone palette plus body tilt/height; no wall-clock delayed tap. Resets on a new opening and suppresses playback while paused/hidden. Sound/volume, animation and regular jump landing remain unchanged. Shared PC/phone.

## Landing/call/music follow-up 34
- First arrival foot unchanged. Second uses visible .0085 boot outline contact and skips the measured .013 s quiet sample lead-in, rather than waiting for the underlying mesh to reach .003.
- Jessie panel geometry is cached and invalidated by ResizeObserver; camera/projection share it. One positioning pass per tick; translate positioning avoids layout movement. Avoid redundant completed-dialogue text writes.
- Battle music retains the original stereo buffer and loop. Request playback latency for music only, and schedule gain automation only when the target changes; no constant-volume per-frame automation. Source start counters are diagnostic. Sound-effect latency unchanged.
## Smooth playback follow-up 35
- Keep full-detail CPU safe skinning. Normalize bounded skin normals with sqrt rather than hypot; skip skinning/uploads only when all joint-palette values and input meshes are unchanged. No animation sampling rate or graphical detail reduction.
- Music uses the device's default sample rate and requests 120 ms output buffering (verified 120 ms in Chrome), retaining decoded stereo, original loop bounds and approved gains. Effects retain their existing latency.
- Sound unlock resumes only suspended contexts. Constant rocket/slot volume updates are sent only when their values change; no per-frame playback-rate events for fixed-rate slots.
## First-call sequencing fix 36
- The first Double Throw briefing now waits for robot death, energy pop, smoke, point popup, and damage particles to expire before ringing. The previous tactical wait shifted death timestamps while freezing combat.time, leaving smoke and score effects frozen.
- While awaiting this call, advance the common visual-effects clock and particle integration, then return before enemy AI, spawning, attacks and wave timer updates. Retain the existing next-pair release in endCommandCall; no reinforcements during the wait or call.
- Desktop and Android landscape emulation tested using actual two-defeat path and live render loop: score labels expired at 1.7 s, meshes at 2.1 s, smoke at 3.2 s, then call began with no remaining defeat effects. Spawn count stayed 2 throughout wait/call and advanced to 4 after dismissal. No runtime exceptions. Audio files/player and graphics unchanged from 35. Actual-device music skipping remains subject to user listening verification.
## Audio continuity and deferred Jessie notices 37
- Music keeps its existing source during manual/visibility pause via serialized AudioContext suspend/resume. A true track/reset change still discards the source. Restore interrupted audio contexts only after user unlock and while playback is desired.
- Super Orb duck keeps the same .52 base, 87.5% floor, .15 s descent and .45 s return, but is scheduled once on the audio clock instead of writing volume from render frames. New track selection cancels old gain automation.
- Keep 120 ms music latency; a larger experimental buffer showed no benefit and was not retained. Original stereo samples, loop bounds and all sound mix levels unchanged. snapshot.playbackStats exposes browser underruns where supported.
- All held Jessie notices now queue until defeat, smoke, score and particle effects, outgoing shots and Super Orb flights complete. Queued/ready/capacity notices hold new Adventure enemy spawns and between-wave advancement. First Double Throw rule retained. Reset clears pending notices. Survival's existing suppressed-notice behavior and spawn rules retained.
- Block Buster briefing remains at his completed entrance/name reveal, following the prior wave's completion; its framing and Continue button unchanged.
## Approved Final Arena sound mix — 1 December 2026
- Applied only six approved settings in APPROVED_FINAL_ARENA_MIX_2026-12-01.json. transmission and message2 remain uninstalled.
- miniChase: supplied new file, gain 1.75, one shared seamless loop while any mini is chasing/fusing; stops when none remain, on pause/hidden/reset. 30 ms loop seam crossfade matches studio.
- message1 -> typing: gain 2.5, same loop treatment; active only during Jessie or Major typewriter text. Stop on completion, skip, dismissal or start practice. Existing static messages do not acquire a typewriter animation.
- healthNew -> heart: gain 1.18, echo .35.
- robotExplosionNew -> robotPop: gain .88, echo .31, keep first 55% (about 1.8455 s) with 20 ms fade; restored at actual 1.30 s energy-pop boundary once per defeated light/medium/heavy shooter. Island, Block Buster and mini explosions unchanged.
- superVoiceNew -> superVoice: replaces prior vocal asset; gain 1, echo .31, seeded room reverb .13, double delayed 12 ms at .65 second-layer gain, with both layers feeding echo/reverb. Existing Super Orb opening magic and release grunt timings unchanged.
- speech gain 2.5 for current dialogue/Next sound. Music assets, level and playback engine unchanged from Test 37.
- Imported source hashes checked against saved mix. Original approved recordings preserved under audio/final-*. Six settings share PC and phone paths; no gameplay/layout changes.
## Helmet hologram opening sound 39
- Added supplied Sound of Triangular  Hologram Opening .mp3 as hologramOpen, original speed, gain 1, no added echo/reverb.
- Play once when the helmet projection starts growing (camera blend reaches 1), after the existing incomingCall ring. Reset the once flag per new command call. Do not attach this sound to plain/static Jessie notices or to every Next line.
- Shared Chapter 1 PC/phone code. Existing ring, speech, typing, music and animation timings unchanged. Source stored at audio/hologram-opening.mp3.
## Home logo update 40
- Added orbs-of-justice-logo.png to index.html above existing menu, responsive to the existing frame on PC and phone. No menu, hero, animation, controls, gameplay, Practice or audio changes.
- Title follows visible supplied artwork: Orbs of Justice — The Calculator Chronicles. Only title orb refined to a pure round glossy blue sphere; hero's animated numbered orb unchanged.
- Built-in image_gen used to extract logo with transparency and simplify title orb. Reference: Orbital Justice_ Calculator Chronicles.webp. Prompt: extract only upper-left logo; preserve exact silver/red typography and cyan subtitle trim, words ORBS OF JUSTICE / THE CALCULATOR CHRONICLES; refine only small O orb into perfectly circular deep-blue glossy sphere, simple cyan rim and highlight; no atom paths, starburst, lightning or digits; exclude hero, large orb, menu and background.
- Desktop 1280×720 and Android landscape 844×390 checks passed logo loading, no overlap with menu in home/operation/difficulty states and working menu selection. No runtime errors. Phone tested by emulation.

## Home logo orb update 41
- Replaced only logo artwork in a copy of 40. O now matches the held orb with dark teal glass, cyan rim, cyan and violet crossing power rings and no numbers. All game code, audio and PC/phone layouts unchanged.
- Built-in image_gen edit using prior logo and desktop screenshot reference. Prompt: change only title sphere to held orb material with exactly two cyan/violet diagonal rings; preserve lettering, composition and transparency; no digits, hero or menus.
- Verified desktop 1280x720 and Android landscape 844x390 emulation: logo loads, menu remains unobstructed, Adventure selections work, no runtime exceptions. Screenshots visually checked.
## Menu orb animation 42
- New copy of 41; shared PC/phone menu only. Title O has slow cyan/violet orbital highlights and gentle ring movement. Hidden pages stop rendering, reduced motion respected. Held orb retains animated digits and rings.
- Built-in image_gen edits saved as orbs-of-justice-logo.png and cover-art.png. Prompts: remove baked orbital rings and vertical seams from title sphere, preserving typography/transparency; remove only two vertical seams from held orb, preserving hero and layout. Runtime title-orb-rings.js supplies animated rings.
- Desktop and Android landscape emulation passed: title rings advance continuously, menu and Adventure selections work, no overlaps or runtime errors. Screenshots visually checked. Gameplay and audio unchanged.
## Home menu hero palette 43
- Copy of 42. Only menu-polish.css restyled: crimson Adventure/confirm buttons, silver Practice, navy armor panel with silver trim and red lower edge, red selected choices with cyan rim, cyan keyboard/controller focus. Back and Graphics use matching silver/navy.
- Existing geometry, desktop/phone routing, menu events, audio, artwork and animations unchanged. No gameplay or Practice UI changes.
- Desktop 1280x720 and Android landscape 844x390 emulation: home/options screenshots checked, menu selections work, title animation advances, no overlap or runtime exceptions.
## Silent menus and Practice 44
- User is restarting non-Adventure sound design. Home, world selection, Survival setup, Practice PC/phone and Orb Forge no longer load audio assets/player; use menu-audio-silent.js compatibility API. No confirmation playback delay or button sound interception outside Adventure.
- Preserve all Sky Arena sounds/music, including Classic/Custom Survival gameplay. chapter1.html, game-audio.js, game-music.js and audio-assets.js verified byte-identical to 43. Shared assets retained for Adventure and archival sound testers.
- PC/phone menu selection and animated title verified; silent API checked on menu and Practice pages in browser emulation.

## Desktop sliding setup tester 48
- Built from Game_Menu_Silent_44, BEFORE Practice redesigns 45-47. Original Major, speech, CRT and hero framing restored. Computer-only training/slide-setup.js loads only in orb-training.html.
- Initial two-button Free Practice/Challenge bar at bottom of hero viewport. Either mode slides the setup drawer up. Done validates selections and slides it down, retaining selections; Close or Escape dismisses without starting. Start remains below original monitor. Start hides drawer; returning to setup restores collapsed bar. Existing controller/keyboard menu handlers retained; Enter activates drawer controls. Reduced motion disables slide.
- Desktop QA passed free configuration, Done, actual practice, Finish/reset, Challenge configuration/Done/start, no runtime exceptions. Phone HTML and Sky Arena/audio files byte-identical to 44. No phone layout changes.

## Desktop training choice emphasis 49
- Copy of 48. Added CHOOSE YOUR TRAINING heading and larger gold Free Practice/Challenge buttons with bright cyan panel edge, matching supplied start-menu reference. Collapsed drawer reserves 132px (116px on short displays). Existing slide/open/Done/Start behavior retained.
- Desktop QA passed Free Practice setup/Done/start/finish/reset and Challenge setup/Done/start. Phone and Adventure HTML verified unchanged from 44.

## Desktop drawer compactness and Start 50
- Copy of 49. Real Start control moved into drawer action row replacing Done. Close dismisses and retains settings; reopening allows Start. Expanded mode header/buttons are compact; collapsed gold invitation unchanged. Reduced spacing and 36px desktop options clear hero face and upper shoulders. Monitor/hero geometry unchanged.
- Desktop QA passed configuration, Close/reopen, real Free Practice, finish/reset and Challenge starts. Phone/Adventure byte-identical to 44.

## Desktop Practice tester 51
- Open drawer shows only its raised mode title; Close returns to mode selection. Removed redundant operation/table captions. Free Practice offers untimed/30/60/90 seconds with real expiry. Phone and Adventure unchanged.

## Desktop Practice tester 52
- Taller 42px controls and increased gaps in open drawer. Challenge shows instructions and Close/Start only; explicit hidden styles prevent Free Practice timer controls from leaking into Challenge. Phone and Adventure unchanged.

## Desktop Practice tester 53
- Solid bevelled drawer and joined title cap. Hero smoothly looks down at open setup controls and follows hovered/focused buttons, returning to normal animation on close/start. Desktop-only; phone and Adventure unchanged.

## Silver/gold home logo 54
- Generated silver/navy/gold winged logo with subtitle and silver/gold orb bezel, no red. Home gold buttons restored with original blue option styling. Shared home page applies to PC and phone; separate layouts retained. Animated title rings aligned with new orb. Desktop Practice tester 53 preserved; Adventure and phone Practice unchanged.

## Refined logo 55
- Preserves logo 54 design; reference red accents on outer wing tips and bottom crest. Removed all three gold ornaments from the orb bezel, leaving a continuous silver ring. Golden menu buttons and all gameplay/layouts unchanged.

## Pure logo orb 56
- Logo O restored to smooth glossy blue sphere with cyan rim and no digits, starburst or internal atomic pattern. Silver bezel and other design retained. Existing slow animated energy rings preserved. No gameplay or layout changes.

## Practice TV entrance and music 57
- Shared PC/phone staged entrance waits for hero: look right, TV turns on, Major appears, then speech. March loops from Major appearance and fades at Start. Potions loops after countdown/intro arrival. Supplied TV sound on existing on/off events. AudioContext decoded buffer loops; browser activation required. Desktop drawer preserved; phone layout preserved; Adventure unchanged. Smaller-orb logo previews were not adopted; uses approved logo56.

## Practice audio 58
- Entrance waits for audio unlock; blocked desktop autoplay shows Turn on monitor instead of silently consuming intro. Phone Play unlock supported. Supplied 22 clip for Free Practice/Challenge/Start; 44 for other Practice controls. Major uses exact Jessie typing asset and approved gain/limiter while characters appear. No Adventure changes.

## Practice countdown and static 59
- Existing timed/Challenge countdown now sounds A on 3,2,1 and B on GO!, with a 650ms GO beat before practice/clock begins. Major materializes through 650ms static/distortion into clarity; reduced-motion removes distortion. Shared PC/phone runtime. Adventure unchanged.

## Practice TV reverse entrance 60
- Original Major sprites already have alpha-transparent surroundings; preserved those exact images. Removed rectangular static overlay and portrait distortion. TV opening now reverses tv-close, expanding Major with the screen, speech afterward. Countdown A/B gains lowered 15% to .5525; other sounds unchanged. Shared PC/phone behavior.

## Practice sounds and setup 61
- A Journey Awaits replaces Potions for solving. Countdown gain reduced from .5525 to .35. Clip32 for accepted digit/backspace changes and controller digit rotation; suppress generic keypad click duplication. Initial Free Practice ignores old factors URL and selects no tables, and new configuration resets selections. Removed decorative header line from desktop drawer. PC/phone behavior shared, phone layout retained.

## Practice answer cues 62
- Journey starts one second after GO appears (untimed: one second after ready). Accepted correct submissions use confirm22; incorrect use Cancel5. Submit buttons omit generic button44 to avoid double sounds. Keyboard/controller/touch share submit hook; empty/blocked submissions silent. No gameplay timing changes.

## Home composition 63
- Matches supplied Slides reference with larger logo upper left and reduced hero/right orb composition. Hero art and animated orb use identical scaling/position. Menu headings and buttons sit on black without enclosing panels, including subsequent home steps and chapter/Survival menu panel backgrounds. No gameplay, Practice, sounds or routing changes.

## Home alignment 64
- Centered home button gap and heading on logo crest (26.5% of frame width). Hero and live orb moved down together to meet the frame bottom. Other menu steps and gameplay unchanged.

## Home menu 65
- Larger logo with top lettering aligned to held orb; common crest/menu center retained. Home menu raised slightly. All home-step headings centered; Choose Your Operation is now the sole operation prompt.

## Home alignment 66
- Logo, live title rings, and all home menu steps shifted left together by 1.5% of frame width. Sizes, vertical placement, hero and gameplay unchanged. Shared phone/desktop positioning; standalone home export synchronized.

## Menu sounds 67
- Home/chapter/Survival buttons use exact Practice confirm22 for gold and button44 for blue at gain .65 with same limiter. Navigation waits for clip completion to prevent truncation. Shared PC/phone; Practice and Adventure audio untouched.

## Direct Adventure entry 68
- Difficulty selection now includes Survival beside Start Adventure. Existing completion flag gates Survival; no new unlock. Adventure goes straight to chapter1.html with selected parameters, preserving comic. Survival back returns home. PC and phone share flow.

## Survival styling 69
- Black, panel-free Survival setup with home-style gold Start, blue choices and cyan selection/focus. Records sit directly on black. Classic/Custom rules, unlock, previews, audio and device-specific layout behavior preserved.

## Home Survival entry 70
- Survival is now the third initial path beside Adventure and Practice, using existing completion lock. Removed from Adventure difficulty screen. Three-button group retains logo center; Survival config still chooses its own difficulty. Shared PC/phone.

## Menu text 71
- Survival caption hidden in locked/unlocked states. Difficulty explanation uses slightly larger bold italic system-ui matching the heading. PC/phone and standalone preview synchronized.

## Survival command-deck redesign 72
- User reference supersedes panel-free styling for Survival only. Cyan selected mode cards, framed mathematics/record sections, wordmark and actual game-rendered Sky Arena header. Real scores/unlock/settings retained; phone responsive layout. No gameplay or other menu changes.

## Survival artwork 73
- Clean actual arena render moved to the Mathematics picture. New built-in imagegen header illustration preserves stone slab rings, grassy rim and floating rock base in moody teal painterly style. No invented technology, pillars or detached platform pieces. Shared PC/phone.

## Survival folder tabs 74
- Classic/Custom use overlapping folder tabs; selected tab rises in front and joins shared cyan-edged content sheet. Inactive tab remains behind. Mode state, control behavior, sounds and unlock unchanged; responsive PC/phone styling.

## Survival roster and enemy names 75
- Tabs retain only mode title and centered icon. Removed Mathematics heading, restyled explanatory copy. All four enemies rotate in larger roster cards using one WebGL renderer with four viewports; removed right-side preview. Block Buster larger. Final approved names: Pow, Pow Pow, Pow Pow Pow; Block Buster unchanged. Internal IDs/health/gameplay unchanged.

## Survival polish 76
- Larger roster names, centered Enemy Health and Personal Best headings. Tab icons styled as glossy blue glass orbs with centered infinity/custom sliders. CSS/vector only; no gameplay/audio changes.

## Survival interactions 77
- Custom starts with empty enemy roster; Classic retains all standard enemies. Roster models rotate at .85 radians/sec only while hovered or keyboard/touch-focused, otherwise hold position. Reduced motion respected. Removed small wordmark; existing heading moves into leftmost header position. PC/phone.

## Complete opening comic — 5 December 2026
- Copy of Game_Menu_77; main game and Chromebook testers untouched. Opening only rebuilt as 22 scenes / 51 illustrated beats; all 51 quoted dialogue/narration lines from owner's production script retained.
- story/data.js is authoritative chronological dialogue; story/reader.js and reader.css share PC/phone behavior with responsive layouts. New assets via built-in image_gen; exact prompts in story/ARTWORK_PROMPTS.txt. Six original comic art assets retained byte-for-byte for scenes 17–22.
- Manual progression by default, optional Auto, Back, Next, visible Skip Story; keyboard/controller and touch. Final page enters original arena zoom/landing; no battle/animation/scoring/audio changes. Existing intro music is retained.
- Story_Tester.html avoids loading 3D assets. A separate self-contained preview export is available outside this folder. Original Chapter 1 embedded images remain for reversible integration; future payload cleanup may remove unused duplicates after approval.
- Full combined menu baseline is Game_Menu_77, not the separate Chromebook Tester 9 optimization branch. Do not lose or overwrite that branch when merging approved story later.
- Phone checks are browser emulation, not physical hardware. No new ending-story revelations.

## Opening comic revision 79 — 5 December 2026
- This copy completes the owner's comic revisions to Game_Opening_Comic_78. The original game and separate Chromebook optimization testers are untouched; no gameplay, models, scoring, menus, Practice, Survival or audio asset changes.
- The owner approved story/classroom-approved.png as the authoritative warm medium-brown complexion reference after reviewing family photos. Match that approved cartoon reference consistently. Earlier pale and overly dark draft renditions are NOT approved skin references. Do not copy private family photographs into distributable packages.
- Hero has no circular red/pink cheek marks before armor; armored appearances retain them. The armor presentation uses armor-presented.png (not the unused top-left cell of sheet-07.png). Classroom is seated at desk; dodgeball uses red/white gym clothes.
- Block Buster does not appear anywhere in the opening. Use only Pow, Pow Pow and Pow Pow Pow; reserve Block Buster for the game surprise. Old sheet-01.png with Block Buster is removed from this copy. The distant planets have no pasted army overlays.
- 21 comic pages / 27 narration-navigation beats preserve all 51 quoted lines of the original production script. Multi-panel action, kindness, recruitment and Jessie pages. Opening has 22 story scenes, some combined on one page. No dialogue removed.
- The SAME field/background/canvas gains Problems over 3 beats (3,45,279); SAME auditorium room/chair positions decrease from 180 to150,70,20,5 people over5 beats. Rendering is deterministic, uses transparent character layers, and repaints only when page/layout/transition changes. No unnecessary continuous 3D rendering for the preview.
- Keep the leading comic canvas DOM identity stable: chapter1.html caches it for the original final arena zoom. Preserve all controller, keyboard, Back, Auto, Next and Skip functionality. Phone landscape action triptych shows all three dodgeball panels; longer pages can scroll with visible hint. Portrait stacks panels legibly.
- Full game CSS uses old #comicOpening rules. Scope reader overrides with #comicOpening.story-reader specificity; enable touch-action:pan-y while body.comic-active, restore normal game touch controls when that class is removed.
- Original final comic artwork composition is preserved, with complexion edits through built-in image_gen. This supersedes revision78's note that those art files are byte-identical. Prompts: story/REVISION_79_ARTWORK_PROMPTS.txt.
- Combined entry index.html; lightweight folder preview Story_Tester.html; separate portable preview Orbs_of_Justice_Opening_Comic_Preview_v2.html contains all art and intro music. Read-only browser QA is emulation, not physical hardware testing.

## Opening comic revision 80 — 5 December 2026
- Copy of revision79. User requested stable artwork sizes, panel reveal controls, comic speech bubbles, natural final army, Principal Stephens named, front-hexagon helmet projector, shorter post-Jessie sequence, and removal of hero eye-corner eyeliner spikes.
- 19 pages /25 page-and-narration steps. Multi-panel pages initially reveal one panel; NEXT PANEL reveals more without resizing any art. NEXT PAGE skips to next page. Back can undo reveals. Auto advances panels. Hidden panels retain layout geometry.
- Fixed artwork dimensions independent of text length. Dynamic field and auditorium keep identical canvas dimensions between narration changes. Speech bubbles use comic-style font stack, rounded outlined shapes, directional tails; narration uses caption boxes. Longer phone pages scroll.
- Earlier field stages are untouched; final field uses field-army.png composited through a scene dissolve for natural perspective, shadows, varied poses and crowd spacing.
- General now begins: Principal Stephens, Skyreach City is under threat. Jessie page removes helmet-looking-down fourth panel; old pages17/18 removed; catchphrase page follows Jessie directly. Removed redundant urgent wrist-call dialogue with those pages intentionally; other script retained.
- sheet-07.png holograms originate at FRONT forehead hexagon, not crown. Built-in image_gen edits remove outer-eye black wing extensions on hero across classroom, gym/help, office, armor/Jessie and catchphrase assets, preserving approved complexion. Prompt set: story/REVISION_80_ARTWORK_PROMPTS.txt.
- Gameplay, 3D models, audio, menus, PC/phone controls and Chromebook testers unchanged. Browser-emulation testing only; see story/VERIFICATION.json.

## Approved comic integration 82 — 5 December 2026
- Integrated approved Comic_Review_81 artwork, dialogue bubbles inside pictures, light-blue narration below, stable scene transitions and original diagonal helmet composition into an independent copy of Game_Opening_Comic_80. Shared reader serves PC and phone. No gameplay, audio, menu, Practice or Survival changes.
- The separate Chromebook optimization branch is still untouched.

## Release Candidate 1 — 5 December 2026
Approved Multi Throw Cooldown tester is the combat source. Approved Comic 82, menu and Practice are integrated, with real navigation restored. Shared audio switches persist under ooj-audio-settings-v1. Enemy display names: Pow, Bang Bang, KABOOM; IDs unchanged. Wave-cleared cannon fire fizzles, health pickups are math books, Survival may end voluntarily with saved results. Dedication precedes comic. Chromebook Tester 9 is preserved separately; no claim that its full optimization branch has been merged.

Release candidate verification: see INTEGRATION_VERIFICATION.json and START_HERE.txt. Packed scripts are the extracted, unminified embedded code/assets from the approved combat and phone Practice. Keep packed/ with the HTML files. Do not revert to celebration-tester.html or Home-Screen-Phone.html: they are historical testers and excluded from the delivery archive.

## Local launcher fix — 5 December 2026
Local file iframe origins require explicit `gamepad *` delegation in play.html. Never remove this or the shared gamepad-access.js guard. Unguarded getGamepads calls throw SecurityError and stop RAF, including the first gameplay frame after comic landing. Test play.html itself without --allow-file-access-from-files; direct chapter1.html testing misses this regression. All production controller reads use readGamepads().

## Release Candidate 2 — 5 December 2026
Work is isolated from RC1. Preserve fullscreen * and gamepad * iframe delegation. Survival operation is part of config and record keys; multiplication retains the legacy mode:level key, division/mixed add :operation. Practice music begins at .42 immediately; fade-outs remain. March is only for the training briefing, never debrief/results. Accepted Adventure digit edits reuse Practice digit MP3 at .65. Monitor question visibility follows roundComplete, ended and travel without shifting layout. Block Buster facing changes only inside Multi Throw render and is restored in finally. Super Orb edited art is super-orb-art.png, embedded in chapter1.html with unchanged cutout geometry. See RC2_ARTWORK_PROMPT.txt. External Practice and Survival scripts have matching inline phone/combat copies; keep them synchronized.

## Release Candidate 3 — 5 December 2026
Copy of RC2. Multi Throw submit has windup -> focus pixels -> arena pixels -> existing cinematic shots. Final user reference supersedes the two-handed Hadouken pose: draw back one-handed behind the shoulder with palm supporting orb. Keep phase/pose state synchronized between chapter1-23.js and chapter1-59.js. Pose changes are render-only and do not alter main arena throws. Pause/hidden documents freeze transition; cancel/reset clear it; reduced-motion skips pixels. Practice entrance suppresses both typing-loop and speech one-shot before broadcast-ready; inline practice-phone copy matches external script. Remove legacy challenge-vault, retain report-vault counts. StoryReader onPanel no longer plays speech. Other RC2 files are unchanged.

## Release Candidate 4 — 6 December 2026
The owner approved Chapter_1_Tester_6_Blue_Orb_Energy.html. Its exact shared focus renderer is now packed/chapter1-59.js: corrected right torso turn, original-hand wind-up, pose-dependent upper-arm volume correction, full-width orb cutoff fix, smaller initial orb growing to the approved final size, blue charge glow and two cyan energy trails with sparks. No purple trail or hand rings. Preserve this renderer and do not replace it with an earlier tester. Tester auto-start and review controls are excluded. Existing submit timing remains windup -> focus pixels -> arena pixels -> original throws; test both directions and desktop/phone.

## Release Candidate 5 — PC shortcuts, 6 December 2026
Next target: J or Right Shift. Previous: F or Left Shift. Cycle available attacks: Tab or R only. C calls the same Multi Throw toggle as its button, including cancellation in focus. Old T, slash/divide, B and multiply/star shortcuts removed. Existing Ready/Enter, lock/submit, Backspace, V, mouse, touch and gamepad controls retained. Approved RC4 wind-up renderer unchanged.

Jessie hologram keyboard navigation: arrows move between available Next/Close controls, Enter/Space activates the focused control, with visible gold focus. Ringing uses Answer Call only. WASD remains movement and is swallowed during the call. Existing Escape and controller behavior retained.

## Release Candidate 6 — keypad additions
Next target also accepts slash / and NumpadDivide; cycle attacks also accepts * and NumpadMultiply. Keep J/Right Shift next, F/Left Shift previous, Tab/R cycle, C Multi Throw, and Jessie keyboard navigation. Everything else unchanged from RC5.

## Release Candidate 7 — comic hints and menu navigation
Comic hints default to keyboard on PC and touch on phone, switching to controller hints only on controller use and back on keyboard/mouse input. Home Graphics/fullscreen utilities are excluded from directional navigation and tab order, retaining mouse handlers. Left/right/Escape exits a mouse-focused Graphics selector back to the main menu choices. Other gameplay and control bindings unchanged.

## Release Candidate 8 — PS4 controller and PC target cancel
L3 activates Multi Throw (not a toggle), R3 activates Super Orb (not a toggle), Circle cancels active Multi Throw first or armed Super Orb next or normal targeting. Canceling armed Super Orb retains the selected enemy/answer; a second Circle clears that target. Triangle toggles existing Auto/Close-up controls and saved preference. Cross or R2 confirms across combat, Ready/Lock/Submit, menus, Practice, comic and dialogue. L2 still cycles modes. Keyboard V/C behavior unchanged; minus/NumpadSubtract clears a normal target without throwing. Preserve all prior artwork, transition, audio and layout behavior.

## Release Candidate 9 — decorative charging digits and final hold
After Submit, the held orb digits spin for .48 seconds with ease-out and settle on a fresh non-repeating digit offset per cast (independent crypto randomness, not gameplay RNG or player answers). Existing entry-driven digit rotation stays. Preserve the .56-second arm reach; finished-pose hold is now .42 seconds instead of .12, then the existing pixelated exit and throws. Blue energy/effects, armor and orb geometry unchanged.

## Release Candidate 10
Bonus popup reads BONUS, with score unchanged. Shared fullscreen control is available on every player page and overlay; launcher owns fullscreen across navigation. Only final Multi Throw uses the existing Super Orb pose at 1x speed, with its normal hand release and recovery; previous throws and focus charge remain intact. Major LIVE label fades in 300ms before the existing TV portrait zip/sound, and fades independently on exit. Untimed Practice music begins as the practice phase starts; timed countdown/music unchanged.

## Release Candidate 11
Major march music returns on Practice debrief and continues across results/setup; starting practice switches back to solving music. Circle clicks Finish in active Practice. Final Multi Throw pitch and its projectile are 1.25x RC10 speed; earlier throws unchanged. Defeat results/actions wait for actual lose sound (including echo tail), then 1.5s of visible simulation time. Survival record cue once per run when exceeding an existing previous score; separate 18% music duck preserves other ducks. Shared answerCorrect/answerWrong are byte-identical Practice sounds: Multi Throw lock, Super submit, ordinary wrong impacts only. Paired digitize/entry magic share an audio start time; digitize repeats on next-target pan. Final Submit starts charge magic + aura; aura sustains through arena throws then fades. Cancellation/timeout uses acid6. All new user clips preserved under audio/rc11-* and embedded for local-file compatibility.

## Release Candidate 12
Entry magic 2 gain raised from .55 to .70. Survival best-score HUD uses existing mode/level/operation record bucket; new record celebration fires with the existing once-per-run cue, including when SFX is muted. Controls guide in all Options reflects existing keyboard and standard PS4 bindings; open Options owns input. Clear game progress requires in-game confirmation, deletes only an explicit allowlist of this game’s saved progress/settings, and returns home. Never use localStorage.clear(). Dedication centered on viewport. Comic/dialogue lettering is bundled Comic Neue Bold Italic (OFL), uppercase; source artwork and story/animation content unchanged.

## Release Candidate 13
Keep the original arena fullscreen button; the shared button only appears where that original is not exposed (other screens/overlays). The original uses the same launcher-aware toggle. Defeat results wait for the existing complete lose-sound promise, then only .2 seconds instead of 1.5 seconds. All RC12 content and settings retained.

## Release Candidate 14
Survival setup has Jessie’s helmet-projected briefing and six expressions, reactive to mode, operation, level, roster and health selections. The existing personal-record elements and data remain inside the hologram. Uses original incomingCall/hologramOpen/speech/typing clips and the shared SFX preference. User-supplied potions_loop.ogg is Jessie’s looping Survival briefing music at .4 gain, through the Music preference; it continues across setup and Options and fades over .3s before starting Survival or returning home. New helmet/expression artwork is based on game references; only the Survival menu changes. Original arena, combat, Practice and comic remain unchanged.

## Release Candidate 15
Survival header subtitle removed; taller folder tabs keep both orb icons fully inside their borders. Desktop has slightly more top spacing when height permits. Jessie stays stationary while expressions change. The helmet is visible for half a second after first paint before its hologram opens. All RC14 guidance, music, records and gameplay preserved.

## Release Candidate 16
Jessie’s Survival entrance waits for the ring to end, then starts the zoom sound and helmet projection together. After the .75s reveal she holds her welcome expression for 1.25s before typing. Early choices queue their guidance instead of being overwritten. Custom roster renderer loads after the current message completes; typing uses elapsed time so browser delays cannot strand partial words. No artwork, gameplay, records, sound assets or music changed.

## Release Candidate 17
Survival transmission staging: ring and forehead emitter light begin in one callback; after the ring ends, zoom sound and beam/box expansion begin together. Jessie stays hidden until the box animationend, then the existing 1.25s greeting pause precedes typing. Reduced-motion mode skips expansion while keeping the staged order. RC16 Custom typing/loading repair and everything else retained.

## Release Candidate 18
Jessie’s one welcome portrait uses the Major’s .75s CRT zip only after the hologram box finishes expanding. The same image stays fixed during the 1.25s greeting pause and initial message, including returning players with records; no automatic welcome-to-proud switch. Choice-dependent expressions remain. Other entrance timing, sounds, layout, Custom typing fix and gameplay unchanged.

## Release Candidate 19 — Jasper and Jessie
The hero is now named Jasper. Opening comic speaker labels and personal-name references updated; Jordan dedication remains unchanged. Four Adventure-only conversations: after Wave 1, after Wave 3, after the Block Buster warning, and after the first actual mini chase has ended. All four conversations use the paused side notification boxes, with no camera change or helmet hologram. Only the original Multi Throw and Super Orb introductions use helmet calls. Existing safe-effects wait, pause/resume and input controls apply. New Jasper expressions and three Jessie comedy expressions supplement the approved Survival sheet; Survival setup is unchanged. Between-wave advancement and new spawns wait for queued chats. Reset clears once-per-run conversation state. No changes to combat rules, armor, wind-up, orb effects, controls or approved layouts outside these conversations.

## Release Candidate 20
Compact content-sized side dialogue. Wave 1 line 2/6 has two deliberate beats (happy then curious), and line 3 uses enthusiastic closed-eye Jessie. Warning addresses Jasper. Adventure Wave 4 opens with only its first Block Buster, 3 HP, ten-table questions (division retains division by ten). Its two companions stay in the original wave deck and enter at the original reinforcement interval after the defeat, mini chase and chat; later enemies and Survival unchanged. Side messages ignore the first 650 ms and held confirmation inputs.

## Release Candidate 21
Wave 1 dialogue uses the owner's revised all-things-Jasper, dodgeball and mother's-nickname wording. Jasper automatically changes to his approved closed-eye happy expression at the Calculator punchline after "I've gotta say...", keeping the same line. The first Block Buster warning and the following Jasper/Jessie exchange share the original warning panel and frozen close-up; only the final Continue/Skip resumes the arrival zoom-out. All avatar name strips use blue. Jasper uses a blue portrait background; the owner explicitly retained Jessie's colored gradient but requires it to cover the full portrait column. Transparent portrait copies remove baked background rectangles without replacing Survival art. Preserve the RC20 solo 3-HP ten-table boss, spawn ordering, input protection, and all other game behavior.

## Release Candidate 22
Owner correction supersedes the RC21 gradient preference: all Adventure dialogue portraits use the original game blue/scanline styling. No rainbow or speaker-specific portrait colors. The custom dialogue CSS deliberately inherits the original .commandPortrait background, divider and name-strip styling; do not recreate or approximate them. Only dialogue CSS changed; script, portraits, timing and gameplay unchanged.

## Release Candidate 23
Owner correction: Wave 1 line 2/6 and Wave 3 line 2/5 each require Next between expressions. First segment and face hold indefinitely until Next; Next changes face and types only the remaining text, appended in the SAME paragraph with the previous words retained. No automatic expression swap. Keep the page counter unchanged between these two segments. Dialogue portraits match hero-health-portrait.png skin complexion, the authoritative reference; never lighten Jasper. Jessie art and original blue scanline/name-strip styling remain unchanged.

## Release Candidate 24
Owner revised the RC23 paragraph experiment: Next still triggers the facial-expression change, but now clears the earlier words and types only the new segment. Applies to Wave 1 line 2/6 and Wave 3 line 2/5. Preserve approved RC23 skin-tone images byte-for-byte, all blue scanline styling, and everything else.

## Release Candidate 25
First Adventure Wave 4 Block Buster entrance: Jasper turns using his planted-foot stance toward the actual spawn, camera orbits behind him, then he looks up before the delayed .95-second fall. Head follows the fall. Existing two steps, title, paused Jessie conversation and return follow. Scoped to introBuster only; later arrivals and Survival unchanged. Approved portraits and dialogue unchanged.

## Release Candidate 26
Comic adds friends/parents farewell page before armor, page 14 exact acceptance speech, auditorium motto To Protect and Solve. Parents reference has mother wearing glasses with green eyes; father dark brown eyes. Preserve Jasper skin tone. Latest delivery preference: link directly to ready-to-play files; do not make a ZIP unless requested.

## Release Candidate 27
Page 14 uses the owner’s revised call-to-duty script (four panels). Decision motto now says To solve and protect!; auditorium banner remains To Protect and Solve. Family hug intentionally hides most of both parents’ faces through natural inward-facing embrace. Preserve approved skin tones and panel-by-panel reading.

## Release Candidate 28
Speech bubbles fit their content. General school request and under-attack bubble overlap below the art to reveal important details. Catchphrase final bubble sits in sky to right of Jasper’s face. All original art retained. Takeoff narration uses owner’s new lifelong dream wording.

## Release Candidate 29
City is named Skyreach City throughout. Jasper calls Jessie during pursuit using the owner’s exact revised line. Early spreading page now shows two city-attack panels using existing three shooter robots, preserving Block Buster reveal. Narration remains underneath, panels reveal on Next.

## Release Candidate 30
Super Orb illustration starts its magic sound immediately; Jasper’s call starts after 1.5 seconds of active cinematic time. Final Adventure Wave 5 now waits for defeat effects, pans behind Jasper in his ready stance, opens a blank Jessie helmet hologram with Close, then deploys his rocket wings, looks up, moves to an overhead camera, ascends and freezes before the original report. Survival never enters this ending. Report/unlock are deferred until the freeze. Reset cleans up the finale. Do not invent ending dialogue.

## Release Candidate 30
Super Orb illustration starts its magic sound immediately; Jasper’s call starts after 1.5 seconds of active cinematic time. Final Adventure Wave 5 now waits for defeat effects, pans behind Jasper in his ready stance, opens a blank Jessie helmet hologram with Close, then deploys his rocket wings, looks up, moves to an overhead camera, ascends and freezes before the original report. Survival never enters this ending. Report/unlock are deferred until the freeze. Reset cleans up the finale. Do not invent ending dialogue.

## Release Candidate 30
Super Orb illustration starts its magic sound immediately; Jasper’s call starts after 1.5 seconds of active cinematic time. Final Adventure Wave 5 now waits for defeat effects, pans behind Jasper in his ready stance, opens a blank Jessie helmet hologram with Close, then deploys his rocket wings, looks up, moves to an overhead camera, ascends and freezes before the original report. Survival never enters this ending. Report/unlock are deferred until the freeze. Reset cleans up the finale. Do not invent ending dialogue.

## Release Candidate 30
Super Orb illustration starts its magic sound immediately; Jasper’s call starts after 1.5 seconds of active cinematic time. Final Adventure Wave 5 now waits for defeat effects, pans behind Jasper in his ready stance, opens a blank Jessie helmet hologram with Close, then deploys his rocket wings, looks up, moves to an overhead camera, ascends and freezes before the original report. Survival never enters this ending. Report/unlock are deferred until the freeze. Reset cleans up the finale. Do not invent ending dialogue.

## Release Candidate 31
Ending starts with a front-facing Jessie call in battle stance. After Close, rockets and wings deploy together, camera sweeps behind Jasper then rises to show the whole arena. Jasper looks upward, raises arms and flies toward the fixed overhead camera with an upright body. Freeze one second, then report. Supersedes RC30 camera/flight path. Preserve blank dialogue and preview save isolation.


## Release Candidate 32
Ending reuses the actual original first Jessie call DOM, light blue styles, centered panel, beam and camera helper. Jasper keeps battle stance with the original upward gaze. Ending flight wrists face inward with thumbs on top. Forehead surface overlap is corrected only for ending and restored on reset. Preserve RC31 rockets, wings, sweep, overhead flight, freeze/report timing. Blank ending dialogue remains until supplied.


## Approved Chapter 1 ending — 7 December 2026
- RC34's ending is explicitly approved. RC35 carries it into the combined PC/phone delivery.
- Preserve the original centered pale-blue Jessie helmet call, battle stance, simultaneous rockets/wings deployment, rear camera sweep, aerial reveal, upward flight, freeze and report timing.
- Preserve the fitted low pack housing and original joined face contour: the earlier raised housing intersected the upward-looking head, producing red forehead artifacts. Do not reintroduce the forward forehead offset.
- Preserve the matching dark outline on both rocket pods and wings, including outline-only smooth normals and stencil masking.
- Super Orb magic starts with the cinematic; Jasper's voice plays once at cinematic time 1.1 seconds, not immediately on activation.
- Full combined entry is play.html; Ending_Tester.html remains a save-neutral preview.

- RC37 Super Orb voice refinement: approvedMix.superVoice.gain is 0.8 (20% below RC36). Retain its existing echo/reverb and other audio settings.

## RC38 — Five-wave pacing and Block Party (December 10, 2026)
- Complete copied game: play.html. Optional quick entry: Waves_Tester.html (no Survival unlock from preview).
- Adventure counts are 6 / 9 / 10 / 12 / 5 = 42; definitions and group sizes live in packed/chapter1-23.js. Survival retains its separate decks.
- block-party.js owns group gating, wave-five chats/arrival camera, and fair stomp selection. Preserve the landscape-phone camera offset that keeps enemies clear of the dialogue.
- The first solo introBuster retains 3 HP and x10 question. Only it uses first cooldown .55 and recovery 2.8; normal stomp recovery stays 5.4 and warning .78.
- Wave-five Busters have 2 HP and kind block-party. They leave persistent debris and spawn no chasing miniature blocks. No giant boss has been added.
- Story-critical Busters do not disappear on contact with Jasper; the normal damage/invulnerability rules still apply.
- Latest Comic Complete 15 story assets/data/reader and associated layouts are integrated. No artwork was regenerated for RC38.
- chapter-finale.js now contains a short closing exchange. Preserve the approved flight, pack, face fit and outlined wings. Super Orb audio and packed/chapter1-59.js are unchanged.
- QA: automated all-42 progression through actual ending trigger, desktop/landscape-phone presentation, isolated solo/recovery/contact checks and desktop launcher/fullscreen/Practice navigation. Physical device performance pass is still pending. Do not claim a measured 12-minute duration.

## RC39 — Restore grouped reinforcements
- User approved RC38 but requested the original overlapping group arrivals instead of one enemy every 2.6–2.85 seconds.
- block-party.js batches Adventure reinforcements into available slots within the current group, with 0.12-second flight-start staggering. Preserve group boundaries, active caps, all 42 enemies, solo introductory Buster, and staged Block Party cinematic. Survival bypasses this batching.
- Original landing animations, events and sounds remain in queueReinforcement/tickReinforcements. No camera, combat, artwork or audio assets changed.
- Verified grouped arrivals in desktop and landscape-phone browser layouts, with automated all-five-wave progression to the finale.

## RC40 — 57 enemies, continuous reinforcements, stepping turns
- Supersedes RC38/39 group-clear pacing: totals are 9 / 12 / 15 / 16 / 5 = 57. Group budgets are [2,3,4], [3,4,5], [4,5,6], [1,4,5,6], [5].
- Group budgets describe the ordered enemy mix, not separate clear-and-wait rounds. Active caps progress by defeated-enemy milestones: [2,3,4], [3,4,4], [4,4,4], [1,3,4,4], [5].
- Correct defeats shorten the reinforcement wait to .25 seconds. Fill available slots in a short staggered burst; no need to clear the field. Survival bypasses these Adventure changes.
- Keep the first solo Buster and its miniature/dialogue gate. Later Wave 4 may contain only one Buster at a time. Block Party still has five staged 2-HP Busters.
- faceOpeningArrivals now accepts an optional target yaw. Block Party passes its focus yaw into this existing alternating-foot stepping routine. NEVER restore direct pyaw=focusYaw() rotation with world-planted feet.
- QA passed actual all-57 progression into the finale; replenishment while two old enemies remain; desktop and landscape-phone browser checks sampling every turn. Both feet lift and move, and both align at all five dialogue stops. No physical-device performance claims.


## RC41 Adventure intensity
Latest copy adds Adventure menu intensity step after maths level. Moderate default; URL intensity=light|moderate|aggressive. Packed chapter1-23.js selects ADVENTURE_INTENSITIES; Aggressive configuration exactly matches RC40. Light counts4/6/8/8/5, Moderate6/9/10/12/5, Aggressive9/12/15/16/5. block-party.js replacement delays1.6/.8/.25; Survival unchanged. All five-wave automated progression runs passed, desktop and phone-emulated menu checks passed. Preserve approved story, assets, controls, stepping and finale.

## RC42 comic revision
Page16 panel1 story/armor-display-rear.png; panel3 helmet-presentation-proud.png. Panel2 unchanged. reader.js bottom order Back/Next/Skip Page. Auto moved into header story-utilities beside Skip Story. Existing IDs retained for controller compatibility. Gameplay unchanged from RC41.

## RC43 — interaction and arena hero repair
Latest combined copy. chainAvailableTargets gates activation/UI with fewer than2 non-stunned enemies, active selection still cancellable. adventure-dialogue.js adds previous beat, bounded navigation, Next default plus held-direction neutral latch. Last line Next disabled; explicit Close. Existing650ms guard preserved.
Main packed engine: matching smooth cheek normals for HappyShell/FocusedFace/FocusedJoin; projector badge bind position[0,.837,.195] through final head skin matrix instead of arbitrary head-local anchor. repairHeroShoulderSurfaces rebuilds Body from original weighted geometry and removes duplicated shoulder tips from shells, smooths weights on welded topology. preserveShoulderVolume applies DQ skinning only in shoulder region; no changes to Multi Throw hero. CPU skin cache retained; measured ~0.8ms median on this host for shoulder correction only, not hardware performance guarantee.
Checks: desktop/phone-emulated interactions; complete42-enemy progression; desktop+phone-emulated ending flight/report and replay, no errors. Comic and unrelated assets unchanged.


## RC44 — measured performance pass
Copy of RC43. packed/chapter1-23.js uses rigidHeroMatrix for single-bone weight-1 head/helmet parts via ordinary uModel and original VAO, including per-part model/VAO in outer outline pass. No dynamic GPU bone indexing; original Body CPU skin + shoulder DQ retained. prepareSkinTransforms caches identical weights for other small parts. CPU safePalette cache retained. Empty legacy skyCloudCount skips redundant loadSkyCloudAsset; expansive-world cloud asset still loads.
26 assets losslessly gzipped through existing decodePackedAsset; all27 decompressed model hashes match RC43. Phone Practice src now training/hero-model.js, byte-identical duplicate packed/practice-phone-3.js removed only from this copy. packed/chapter1-59.js, dialogue, audio, comic, pacing and finale unchanged. Preserve these when editing text/art later.
Measured High-quality host hero draw CPU median5.4->2.5ms; 4x CPU-throttle26.4->11.3ms. Not physical Chromebook results. Package100.68MB smaller. Tests: all57 progression, launcher/fullscreen/Practice PC+phone-emulated, phone interaction/Survival/ending. Physical device validation remains pending. See RELEASE_NOTES_RC44.txt.

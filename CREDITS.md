# Créditos e licenças — Casa da Vida
Projeto independente, gratuito e não oficial. Geometria da arena, interface, ilustrações dos arquétipos, shaders e adaptações próprias. Não são materiais oficiais das HQs nem de um jogo comercial.
- **Three.js r165**, MIT: licença em vendor/LICENSE.
- **Noto Serif Display**, SIL Open Font License: arena/fonts/OFL-CREDITS.txt.
- **Mago e guardião de cera, Shabtis**: modelos originais de IA Tripo, adaptados/retargetados para o projeto; condições para Free Outputs em https://www.tripo3d.ai/terms (§5.2.1) e https://studio.tripo3d.ai/sitehost-legal/legal-center/. Direitos de materiais de entrada são separados. Projeto gratuito não comercial. Movimentos CC0 abaixo.
- **Mesh2Motion**, CC0-1.0, https://github.com/Mesh2Motion/mesh2motion-app/blob/342da14956893dab0d2a4687588c2ce09f423e01/LICENSE-CC0.MD. Rig e animações retargetados, incluindo golpe de chão, salto acrobático, canalização e lançamento. Licença em assets/models/casadavida-mage/LICENSE-CC0.MD. **Quaternius** via KinemIQ, CC0, movimentos dos Shabtis e guardião; licenças e URLs nos créditos das respectivas pastas.
- **CharacterZone**, Male base muscular anatomy, CC BY 4.0, https://sketchfab.com/3d-models/male-base-muscular-anatomy-0954aa04666d45aab9633009318f7b66. Corpo, traje integrado e rig adaptados; extremidades aviárias de **Leyde**, Thorus, CC BY 4.0, https://sketchfab.com/3d-models/thorus-fbcbdd7ac10e4763991caf28c2074065. Garras e pés recortados, espelhados e refinados nas articulações e proporções por edição de malha determinística, sem uso do modelo NoAI como entrada ou treino de IA. Ver licenses/thorus-leyde-claws-CC-BY-4.0.txt; licença em licenses/characterzone-avatar-CC-BY-4.0.txt. **Mint Modeler**, cabeça de falcão recortada, CC0 https://mint.gg/pt/modelos-3d-gratis/falcao.
- **Guillermo Angel**, VerticalDissolve; **Anderson Mancini**, FakeGlowMaterial, MIT. Adaptação própria Three.js; licenças em licenses/.
- **GremorySaiyan**, Leopard Animation Run, CC BY 4.0; corrida original, movimentos retargetados de **Grab3D Snow Leopard**, CC0; ver licenses/leopard-gremory-CC-BY.md.
- **restore50**, Peregrine Falcon in Flight, CC BY 4.0; adaptação de milhafre gigante; ver assets/models/sadie/KITE-LICENSE.txt.
- **Vinish.dev**, Rune Staff, Khopesh, Shadow Step, VFX Arcs/Impact, lightning & electricity, CC BY 4.0, https://vinish.dev/free-3d-models/wands-and-staffs, https://vinish.dev/free-3d-models/swords, https://vinish.dev/free-vfx/lightning-and-electricity. Escala, atlas/tempo e apresentação adaptados; fontes detalhadas no manifesto.
- **Duznot**, Skeleton On The Run, CC BY 4.0; **KayKit**, CC0, minion e movimentos; credit links no manifesto.
- **Thomas Iché**, Unity VFX fireball/explosion textures, CC0, fontes no manifesto; **OpenVFX Contributors**, Zlib, crescent, motes into tip e arcing embers, https://openvfx.ai/license.txt, licença em assets/vfx/openvfx/LICENSE.txt; atlas recortado e apresentação própria adaptada.
- **Kenney**, Particle Pack, CC0, https://kenney.nl/assets/particle-pack; partículas/atlas adaptados; licenças incluídas.
- **Poly Haven**, White Sandstone Blocks 02, CC0, https://polyhaven.com/a/white_sandstone_blocks_02; **ambientCG**, Tiles139, CC0, https://ambientcg.com/a/Tiles139; texturas redimensionadas/recoloridas.
- CC BY 4.0: https://creativecommons.org/licenses/by/4.0/ . CC0: https://creativecommons.org/publicdomain/zero/1.0/ .

Detalhes e hashes de arquivos em ASSET-CREDITS.json. Consulte também os avisos legais originais nas pastas de assets.

- Corrida dos magos: Quaternius, Universal Animation Library / KinemIQ, CC0, exatamente o ciclo sprint_loop previamente usado por Carter. Retarget de 22 juntas ao rig do mago. Ver licenses/CARTER-SPRINT-CC0.md.

- Segundo salto: derivação do Backflip de Mesh2Motion CC0 (articulação nativa retargetada, giro sagital da pelve adaptado para frente; duração mantida em 0,52s), blur temporal próprio com a mesma malha LOD1 e paletas de pose. Sem novos assets externos.
- Poeira breve de contato do salto: sprite de fumaça Kenney Particle Pack CC0 já integrado em assets/vfx/divine/smoke.webp; distribuição radial, cor e animação próprias.
- **OpenVFX Contributors**, [Energy Bolt](https://openvfx.ai/effects/projectile/bolt/) + [Block](https://openvfx.ai/effects/impact/block/), Zlib (registry JS revision 52678d7a570a67ce). Native original recipes, golden palette and small basic-attack calibration; authoritative event adapter separates true hit from interception and miss. Original source, exact per-file hashes and license in vendor/openvfx-hawi.

- Tempos de ações dos magos ajustados a 1,18× sobre os mesmos clipes CC0 retargetados, marcadores em escala correspondente; sem alterar fonte de movimento, cooldowns ou duração de campos.
- Colocação do guardião de cera: derivação local do clipe GroundCast de Mesh2Motion CC0, contato de palma original e recuperação plantada; sem nova malha externa.

- **Vinish.dev**, Parry Deflect Flash, CC BY 4.0, https://vinish.dev/free-vfx/shields-and-force-fields. N’DAH: atlas completo aplicado a superfície curva localizada, recoloração e timing adaptados. Ver licenses/ward-contact-impact.txt.

- Proporções do mago humano: malha Tripo original já creditada, ajuste geométrico determinístico local em mãos e pés de ambos os LODs; rig, skin, clips CC0, materiais e texturas originais preservados. Sem nova fonte externa.
- Relâmpago (duas palmas): derivação própria dos clipes nativos CC0 `Cast_Enter`, `Cast` e `Cast_Exit` já incluídos no mago, espelhamento anatômico do gesto de lançar. Reação elétrica: movimento aditivo curto derivado do `Hit` nativo CC0; shader próprio de inversão suave limitada à malha do mago atingido. Sem novos assets externos nem alterações ao dano ou à janela de ação.

- Reação corporal leve aprovada C (bloqueio e lançamento de projéteis): Quaternius, [Hit knockback](https://kinemiq.app/animations/hit-knockback/), CC0; apenas deltas de tronco/cabeça retargetados do banco já incluído, sem mudar movimento real ou tempo de ação. Fonte e licença em licenses/WARD-CAST-RECOIL-CC0.md.

- ParticleFX Studio, [Shooting Fireball](https://particlefx.studio/effects/shooting-fireball) and [Fire Hit](https://particlefx.studio/effects/fire-hit). Official exported animations used only in the game under the [exported-effect terms](https://particlefx.studio/terms#your-effects); commercial game use permitted, no credit required. The game contains reduced-size lossless WebP atlas derivatives, not source presets or authoring data.

- **Mesh2Motion**, Push (CC0 1.0): postura B de resistência ao vento; retarget dos 66 ossos, ciclo contínuo 3 s, apoio corrigido e camada superior na corrida, sem alterar rig ou modelo. Fonte/derivação: licenses/WIND-RESISTANCE-PUSH-CC0.md.

- **Vinish.dev**, [Lightning Beam Loop](https://vinish.dev/free-vfx/beams-and-lasers) and [Electric Overload Aura Loop](https://vinish.dev/free-vfx/lightning-and-electricity), CC BY 4.0. Original 2048px sprites preserved; scale, anchors and playback adapted. **Mesh2Motion**, Idle Shakeoff, CC0, full skeleton retargeted to the mage, adapted as an approved intensified C+ three-second shock reaction (arms spread, torso arches and alternated contractions).
- HA-DI: Mesh2Motion Death_C (CC0 1.0) retargeted and edited into a grounded backward tumble and recovery; details in licenses/HADI-KNOCKDOWN-CC0.md. Reuses existing CC0 explosion and Kenney sprites, with gold/violet burst presentation. Pre-impact convergence adapts the original OpenVFX Arcane Wands (Motes into the tip, https://openvfx.ai/effects/arcane/wands/, Zlib; original PNG/JSON and notice retained in assets/vfx/openvfx/) at the true ground impact mark, plus a pooled local spiral of CC0 Kenney sparks. The left two-finger gesture adapts the existing Casa Brooklyn Point finger-copy concept to the fitted articulated hand rig.

- Relâmpago (canalização C+): **Quaternius**, Universal Animation Library CC0, Spell Double Enter, Shoot Loop, Exit via KinemIQ. Retarget 60Hz ao mago, recuo inicial e esforço das duas palmas enquanto joelhos flexionam com pés plantados; fontes e licença em licenses/LIGHTNING-CHANNEL-CC0.md.

- Hieróglifos de conjuração: rasterização de sinais Unicode do Noto Sans Egyptian Hieroglyphs (SIL OFL 1.1, https://github.com/notofonts/egyptian-hieroglyphs). HA-DI usa O4 + I10 (Frances Foster, *Shabti Robots and Hieroglyphic Spells*); os demais sinais são emblemas temáticos, não grafias canônicas afirmadas. Atlas e efeito próprios. Ver licenses/PALM-HIEROGLYPHS.md.
- Tempestade: H / Spellcast_Summon from KayKit Skeletons CC0, restored from the exact original CasaBrooklin approved pack, retargeted to current mage and trimmed after its release apex. New native 3D cloud density, gust trails and storm fracture effects. Source details: licenses/STORM-H-APPROVED-CC0.md.
- Guardas de prontidão: **Mesh2Motion**, CC0-1.0. A = Fighting Idle (clipe BattleIdle já incluído) para mãos livres/cera. B = [Idle Sword](https://github.com/Mesh2Motion/mesh2motion-app/blob/342da14956893dab0d2a4687588c2ce09f423e01/static/assets/human/animations/idle-sword.glb) retarget completo de 66 ossos, 30Hz, para cajado/khopesh; apoio no solo e pescoço ajustados, sem nova malha.

- **Fire Prison approved C:** Unity Labs Paris / Thomas Iché, [free CC0 VFX flipbooks](https://unity.com/pt/blog/engine-platform/free-vfx-image-sequences-flipbooks), Flame03 and Flame03-hollow, original 64 frames converted losslessly to WebP. Bilateral raising gesture derived from existing CC0 approved Storm H + native SpellReady; release at 0.90 s, head stable.
- A'MAX postura B: **Mesh2Motion** [Two Hand Blast](https://github.com/Mesh2Motion/mesh2motion-app/blob/342da14956893dab0d2a4687588c2ce09f423e01/static/assets/human/animations/two-hand-blast.glb), CC0 1.0, retarget e ajuste bilateral ao cajado com centro fixo. Preserva o efeito visual aprovado, o impulso e a locomoção durante feitiço; ver licenses/AMAX-TWO-HAND-BLAST-CC0.md.

- **Prisão sombria A:** [Abyss Pool Loop and Wraith Smoke Loop](https://vinish.dev/free-vfx/dark-and-shadow) by vinish.dev, CC BY 4.0. Pool frames cropped for floor projection; smoke unchanged. Continuous articulated hands reuse original Casa da Vida fitted hand mesh (same anatomical chirality and grip), scaled to target ankle.

- Golpes descendentes dos gigantes: **Shyr**, [STAN the Golem](https://shyr.itch.io/stan-the-golem), Earthquake (CC0), e **Vinish**, [Premium Boss Monsters — Stone Golem](https://vinish.dev/free-3d-models/premium-boss-monsters), Stomp ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Animações nativas retargeted e adaptadas ao contato com o chão/escudo, sem incluir malha dos modelos doadores. Ver licenses/GIANT-GROUND-STRIKES-PREVIEW.md.

- **Prison reaction B:** [Hit Stomach](https://kinemiq.app/animations/hit-stomach/) by Quaternius, CC0; original source retargeted and upper-body subset played as two distinct efforts while feet stay anchored.

- **Clones sombrios G:** [Ghost Knight — Premium Game Enemies](https://vinish.dev/free-3d-models/premium-game-enemies), Vinish.Dev, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Original rig and Hover/Rush/Wide Sword Swing retained; removed unused textures, spectral materials and native Wide Sword Swing overlay adapted via its reversed cross-body phase and contact-fitted wrist/palm for the approved horizontal slash, with target pursuit before one pass-through strike. [Shadow Step and Wraith Smoke](https://vinish.dev/free-vfx/dark-and-shadow), Vinish.Dev, CC BY 4.0; original sprite sheets.

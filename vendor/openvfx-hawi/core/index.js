// OpenVFX core: the effect contract, the player and the helpers effect files are written with.
export * from "./runtime.js";
// Finding effects by words: the resolver over a split keyword index (findIndexed) or rows in memory (rank).
export { FIND_CALIBRATION, FIND_FORMAT, classifyOutcome, findIndexed, liveId, playCode, playOptions, rank, splitQuery } from "./find.js";
// A game's look in words: the mount code that fits it, and the last touches to a found effect's options. The words
// function is resolveGameLook here, as resolveLook above is the player's (theme, element, backdrop).
export { finishOptions, mountCode, resolveLook as resolveGameLook } from "./look.js";
// Canonical snippet generator shared by effect records, search answers, get_effect and pages.
export { CONTINUOUS_TIMINGS, DIRECTED_CATEGORIES, MATERIAL_ELEMENTS, RADIUS_PX_COMMENT, RADIUS_WORLD_COMMENT, briefHoldSeconds, buildMatchCode, buildPlayCode, handleVarName, isBriefQuery, isScoreCurrencyQuery, naturalElement, normalizeSnippetEngine, queryGivesColor, renameHandle, resolveNaturalElement, resolveSnippetText, signalCallbackCode, stopComment, timingNote, wantsSignalCallback, } from "./snippet.js";

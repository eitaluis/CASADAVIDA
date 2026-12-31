// Per-observer perception. Never reveal or mutate L'MUN's authority state.
export const hasDuatSight=profile=>profile?.classId==='divine-words';
export const canPerceive=(viewer,target,veiled)=>!veiled||viewer?.id===target?.id||hasDuatSight(viewer?.profile)&&viewer?.team!==target?.team;
export const spectralSight=(viewer,target,veiled)=>Boolean(veiled&&viewer?.id!==target?.id&&hasDuatSight(viewer?.profile)&&viewer?.team!==target?.team);

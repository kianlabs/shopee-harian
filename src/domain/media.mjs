export const hasPublicationRights = (media) =>
  media?.rights === 'owned' || (media?.rights === 'licensed' && Boolean(media.rightsEvidence));

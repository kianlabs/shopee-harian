import { z } from 'zod';
import { writeFileSync } from 'node:fs';
import {proposalSchema, siteSchema} from './muse-schema.mjs';

for (const [id, schema] of [['proposal.v1', proposalSchema], ['site.v1', siteSchema]]) {
  const shape = z.toJSONSchema(schema, {target:'draft-2020-12', reused:'ref'});
  const file = new URL('../muse/schema/' + id + '.schema.json',import.meta.url);
  writeFileSync(file, JSON.stringify({...shape,$id:'urn:harian:muse:'+id},null,2)+'\n');
}

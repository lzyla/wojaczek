import { useState } from 'react';
import { t } from '../../../../services/guide/settings';
import { SequenceProfile } from '../../research/SequenceProfile';

export function StanzaProfile({lengths}:{lengths:number[]}) {
  const [selected,setSelected]=useState(0);
  return <SequenceProfile title={t('Układ strof','Stanza structure')} unit={t('wersy','lines')}
    values={lengths} label={i=>t('Strofa','Stanza')+' '+(i+1)} selected={selected} onSelect={setSelected}/>;
}

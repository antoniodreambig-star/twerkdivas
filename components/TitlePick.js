'use client';
import { TITLE_CHOICES } from '@/lib/names';

export default function TitlePick({ value, onChange, legend = 'Are you female or male?' }) {
  return (<fieldset className="typepick titlepick"><legend>{legend}</legend>
    {TITLE_CHOICES.map(([v, label, d]) =>
      <label key={v} className={value === v ? 'on' : undefined}><input type="radio" name="title" value={v} checked={value === v} onChange={() => onChange(v)} required /><span><b>{label}</b><small>{d}</small></span></label>)}
  </fieldset>);
}

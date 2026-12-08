import React, { useState } from 'react';
import { LockKeyhole, Eye, EyeOff } from 'lucide-react';

export default function PasswordField({ placeholder, value, onChange, name }) {
  const [visible, setVisible] = useState(false);
  return <div className="input-wrap"><LockKeyhole size={17}/><input name={name} type={visible ? 'text' : 'password'} placeholder={placeholder} value={value} onChange={onChange} required minLength={8}/><button className="eye" type="button" aria-label="Toggle password visibility" onClick={() => setVisible(v => !v)}>{visible ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div>;
}

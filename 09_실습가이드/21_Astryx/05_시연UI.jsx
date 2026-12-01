// Copyright (c) Meta Platforms, Inc. and affiliates — imported Astryx components.
// HRDLecture adapter: mount actual Astryx buttons before the vanilla page controller.
import React from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {Theme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';
import {Button} from '@astryxdesign/core/Button';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';
import '../../11_시연강의/08_디자인/05_Astryx보완.css';

const roots = new Map();

/**
 * Upgrade a static button once, before native addEventListener handlers attach.
 * Astryx owns the component. The page owns native disabled/hidden/text/aria state.
 * Passing isDisabled=false deliberately leaves later native .disabled changes free
 * of a stale React click guard. The original native attributes are restored after
 * the synchronous first mount; the adapter never calls root.render again.
 * Astryx can still re-render internally, including after its tooltip module loads.
 * React can then replace the native onclick property with its own no-op handler.
 * Page click handlers must use addEventListener('click', handler), not .onclick.
 */
function upgradeButton(target) {
  const original = typeof target === 'string' ? document.getElementById(target) : target;
  if (!(original instanceof HTMLButtonElement)) return null;
  if (original.dataset.astryxEngine === '0.7.17') return original;
  const attributes = [...original.attributes].map(({name,value}) => [name,value]);
  const label = original.textContent || original.getAttribute('aria-label') || '';
  const type = original.type;
  const focused = document.activeElement === original;
  const variant = original.dataset.astryxVariant || (original.classList.contains('secondary') ? 'secondary' : 'primary');
  const host = document.createElement('span');
  host.className = 'hrd-astryx-mount';
  host.dataset.astryxHost = original.id || 'button';
  original.replaceWith(host);
  const root = createRoot(host);
  try {
    flushSync(() => root.render(
      <Theme theme={neutralTheme} mode="light">
        <Button label={label} type={type} variant={variant} isDisabled={false} size="md"/>
      </Theme>
    ));
    const button = host.querySelector('button.astryx-button');
    if (!button) throw new Error('Astryx Button did not mount');
    for (const [name,value] of attributes) {
      if (name === 'class') button.classList.add(...value.split(/\s+/).filter(Boolean));
      else if (name === 'style') button.style.cssText += ';' + value;
      else button.setAttribute(name,value);
    }
    button.dataset.astryxEngine = '0.7.17';
    button.disabled = original.disabled;
    button.hidden = original.hidden;
    roots.set(host,root);
    if (focused) button.focus({preventScroll:true});
    return button;
  } catch (error) {
    root.unmount();
    host.replaceWith(original);
    throw error;
  }
}

function upgradeButtons(targets) {
  return Array.from(targets || []).map(upgradeButton).filter(Boolean);
}

window.HRD_ASTRYX = Object.freeze({version:'0.7.17',upgradeButtons});

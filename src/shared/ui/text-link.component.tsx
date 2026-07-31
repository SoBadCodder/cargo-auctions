import { Link as MuiLink, type LinkProps as MuiLinkProps } from '@mui/material';
import { createLink } from '@tanstack/react-router';
import { forwardRef } from 'react';

const TextLinkBase = forwardRef<HTMLAnchorElement, MuiLinkProps>((props, ref) => (
  <MuiLink ref={ref} {...props} />
));
TextLinkBase.displayName = 'TextLinkBase';

const TextLink = createLink(TextLinkBase);

export default TextLink;

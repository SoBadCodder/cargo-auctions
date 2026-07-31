import { Button, type ButtonProps } from '@mui/material';
import { createLink } from '@tanstack/react-router';
import { forwardRef } from 'react';

const ButtonLinkBase = forwardRef<HTMLAnchorElement, ButtonProps<'a'>>((props, ref) => (
  <Button {...props} component="a" ref={ref} />
));
ButtonLinkBase.displayName = 'ButtonLinkBase';

const ButtonLink = createLink(ButtonLinkBase);

export default ButtonLink;

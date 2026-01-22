import React, { useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Slide,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { TransitionProps } from '@mui/material/transitions';

const SlideFromRight = React.forwardRef(function SlideFromRight(
  props: TransitionProps & { children: React.ReactElement<any, any> },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="left" ref={ref} {...props} />;
});

type ModalVariant = 'sheet' | 'center';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | false;
  disableClose?: boolean;
  variant?: ModalVariant;
  disableScroll?: boolean;
  contentSx?: object;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'md',
  disableClose = false,
  variant = 'sheet',
  disableScroll = false,
  contentSx = {},
}) => {
  const isSheet = variant === 'sheet';
  
  // Ensure focus leaves background trigger before the dialog marks siblings aria-hidden
  useEffect(() => {
    if (isOpen) {
      const active = document.activeElement as HTMLElement | null;
      if (active && typeof active.blur === 'function') {
        active.blur();
      }
    }
  }, [isOpen]);
  
  return (
    <Dialog
      open={isOpen}
      onClose={disableClose ? () => {} : onClose}
      maxWidth={maxWidth}
      fullWidth
      disableEscapeKeyDown={disableClose}
      TransitionComponent={isSheet ? SlideFromRight : undefined}
      TransitionProps={isSheet ? { timeout: 300 } : undefined}
      PaperProps={{
        tabIndex: -1,
        sx: {
          ...(isSheet
            ? {
                position: 'fixed',
                right: 0,
                top: 0,
                m: 0,
                height: '100vh',
                maxHeight: '100vh',
                width: { xs: '100vw', sm: '85vw', md: '65vw', lg: '48vw', xl: '42vw' },
                maxWidth: 'none',
                borderRadius: { xs: 0, sm: '16px 0 0 16px' },
              }
            : {
                position: 'relative',
                m: { xs: 1.5, sm: 2 },
                width: '100%',
                maxWidth: maxWidth || 'md',
                maxHeight: '90vh',
                borderRadius: 3,
              }),
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.18)',
          bgcolor: 'background.paper',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
      sx={{
        '& .MuiDialog-container': {
          alignItems: isSheet ? 'stretch' : 'center',
          justifyContent: isSheet ? 'flex-end' : 'center',
        },
      }}
      slotProps={{
        transition: {
          onEntered: (node: HTMLElement) => {
            node?.focus?.();
          },
        },
        backdrop: {
          sx: {
            backdropFilter: 'blur(3px)',
            bgcolor: 'rgba(10, 15, 25, 0.85)',
          },
        },
      }}
    >
      {title && (
        <DialogTitle 
          sx={{ 
            m: 0, 
            p: 3, 
            pb: 2,
            pr: 8,
            position: 'relative',
            fontWeight: 700,
            fontSize: '1.5rem',
            borderBottom: '1px solid',
            borderColor: 'grey.200',
          }}
        >
          {title}
          {!disableClose && (
            <IconButton
              aria-label="close"
              onClick={onClose}
              sx={{
                position: 'absolute',
                right: 16,
                top: 16,
                color: 'text.secondary',
                '&:hover': {
                  bgcolor: 'grey.100',
                  color: 'text.primary',
                },
              }}
            >
              <CloseIcon />
            </IconButton>
          )}
        </DialogTitle>
      )}
      <DialogContent
        sx={{
          p: 3,
          flexGrow: 1,
          overflowY: disableScroll ? 'hidden' : 'auto',
          overflowX: 'hidden',
          ...contentSx,
        }}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
};

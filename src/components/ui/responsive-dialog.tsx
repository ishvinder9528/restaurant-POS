'use client';

import * as React from 'react';
import {
  Dialog as DialogPrimitive,
  DialogContent as DialogPrimitiveContent,
  DialogHeader as DialogPrimitiveHeader,
  DialogFooter as DialogPrimitiveFooter,
  DialogTitle as DialogPrimitiveTitle,
  DialogDescription as DialogPrimitiveDescription,
  DialogClose,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';


interface ResponsiveDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

const ResponsiveDialog = ({ children, open, onOpenChange }: ResponsiveDialogProps) => {
  const isMobile = useIsMobile();
  
  if (isMobile === undefined) {
    return null; // or a loading skeleton
  }

  const Component = isMobile ? Drawer : DialogPrimitive;

  return (
    <Component open={open} onOpenChange={onOpenChange}>
      {children}
    </Component>
  );
};

const ResponsiveDialogTrigger = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DialogTrigger>) => {
  const isMobile = useIsMobile();
  const Component = isMobile ? DrawerTrigger : DialogTrigger;
  return (
    <Component className={className} {...props}>
      {children}
    </Component>
  );
};

const ResponsiveDialogClose = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DialogClose>) => {
  const isMobile = useIsMobile();
  const Component = isMobile ? DrawerClose : DialogClose;
  return (
    <Component className={className} {...props}>
      {children}
    </Component>
  );
};

const ResponsiveDialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitiveContent>,
  React.ComponentProps<typeof DialogPrimitiveContent>
>(({ className, children, ...props }, ref) => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <DrawerContent ref={ref} className={className} {...props}>
        {children}
      </DrawerContent>
    );
  }

  return (
    <DialogPrimitiveContent ref={ref} className={className} {...props}>
      {children}
    </DialogPrimitiveContent>
  );
});
ResponsiveDialogContent.displayName = 'ResponsiveDialogContent';


const ResponsiveDialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  const isMobile = useIsMobile();
  const Component = isMobile ? DrawerHeader : DialogPrimitiveHeader;
  return <Component className={cn("text-left", className)} {...props} />;
};
ResponsiveDialogHeader.displayName = 'ResponsiveDialogHeader';


const ResponsiveDialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  const isMobile = useIsMobile();
  const Component = isMobile ? DrawerFooter : DialogPrimitiveFooter;
  return <Component className={className} {...props} />;
};
ResponsiveDialogFooter.displayName = 'ResponsiveDialogFooter';


const ResponsiveDialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitiveTitle>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitiveTitle>
>(({ className, ...props }, ref) => {
  const isMobile = useIsMobile();
  const Component = isMobile ? DrawerTitle : DialogPrimitiveTitle;
  return <Component ref={ref} className={className} {...props} />;
})
ResponsiveDialogTitle.displayName = 'ResponsiveDialogTitle';


const ResponsiveDialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitiveDescription>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitiveDescription>
>(({ className, ...props }, ref) => {
  const isMobile = useIsMobile();
  const Component = isMobile ? DrawerDescription : DialogPrimitiveDescription;
  return <Component ref={ref} className={className} {...props} />;
})
ResponsiveDialogDescription.displayName = 'ResponsiveDialogDescription';

export {
  ResponsiveDialog,
  ResponsiveDialogTrigger,
  ResponsiveDialogClose,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
  ResponsiveDialogDescription,
};

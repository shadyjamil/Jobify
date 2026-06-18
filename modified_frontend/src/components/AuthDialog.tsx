import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import { LogIn, UserPlus } from "lucide-react";

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLogin: () => void;
  onSignup: () => void;
}

export function AuthDialog({ open, onOpenChange, onLogin, onSignup }: AuthDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <LogIn className="h-5 w-5 text-green-600" />
            Login Required
          </AlertDialogTitle>
          <AlertDialogDescription className="text-base">
            You need to login or create an account to access this feature and use all AI-powered tools on the platform.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2">
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onSignup}
            className="bg-green-600 hover:bg-green-700"
          >
            <UserPlus className="h-4 w-4 ml-2" />
            Sign Up
          </AlertDialogAction>
          <AlertDialogAction
            onClick={onLogin}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <LogIn className="h-4 w-4 ml-2" />
            Login
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

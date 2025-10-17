import { useState } from 'react';
import { Share2, Copy, Check, Mail } from 'lucide-react';
import { SiX, SiFacebook } from 'react-icons/si';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

interface ShareButtonProps {
  developmentId: string;
  petitionTitle: string;
  developmentTitle: string;
}

export function ShareButton({ developmentId, petitionTitle, developmentTitle }: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const shareUrl = `${window.location.origin}/dev/${developmentId}?tab=petition`;
  const shareText = `Sign this petition: ${petitionTitle} - ${developmentTitle}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({ title: 'Link copied to clipboard!' });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({ title: 'Failed to copy link', variant: 'destructive' });
    }
  };

  const shareOnTwitter = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(twitterUrl, '_blank');
  };

  const shareOnFacebook = () => {
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(facebookUrl, '_blank');
  };

  const shareViaEmail = () => {
    const subject = encodeURIComponent(petitionTitle);
    const body = encodeURIComponent(`${shareText}\n\n${shareUrl}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        data-testid="button-share-petition"
      >
        <Share2 className="h-4 w-4 mr-2" />
        Share
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Petition</DialogTitle>
            <DialogDescription>
              Help spread the word about this petition
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Copy Link */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Petition Link</label>
              <div className="flex gap-2">
                <Input
                  value={shareUrl}
                  readOnly
                  className="flex-1"
                  data-testid="input-share-url"
                />
                <Button
                  variant="outline"
                  onClick={copyToClipboard}
                  data-testid="button-copy-link"
                >
                  {copied ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Social Media Share */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Share on Social Media</label>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  onClick={shareOnTwitter}
                  className="flex items-center gap-2"
                  data-testid="button-share-twitter"
                >
                  <SiX className="h-4 w-4" />
                  X/Twitter
                </Button>
                <Button
                  variant="outline"
                  onClick={shareOnFacebook}
                  className="flex items-center gap-2"
                  data-testid="button-share-facebook"
                >
                  <SiFacebook className="h-4 w-4" />
                  Facebook
                </Button>
                <Button
                  variant="outline"
                  onClick={shareViaEmail}
                  className="flex items-center gap-2"
                  data-testid="button-share-email"
                >
                  <Mail className="h-4 w-4" />
                  Email
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

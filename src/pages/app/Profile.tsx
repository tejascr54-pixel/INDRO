import { useEffect, useState } from "react";
import { ArrowLeft, LogOut, Shield, Fingerprint, Bell, Download } from "lucide-react";
import { downloadProjectZip } from "@/lib/downloadZip";
import { downloadBuildZip } from "@/lib/downloadBuildZip";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const Profile = () => {
  const { user, signOut } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [twoFa, setTwoFa] = useState(false);
  const [bio, setBio] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("full_name").eq("id", user.id).single().then(({ data }) => {
      if (data) setName((data as any).full_name || "");
    });
    setTwoFa(localStorage.getItem("indro_2fa") === "1");
    setBio(localStorage.getItem("indro_bio") === "1");
  }, [user]);

  const save = async () => {
    if (!user) return;
    await supabase.from("profiles").update({ full_name: name }).eq("id", user.id);
    toast.success("Profile updated");
  };

  return (
    <div className="space-y-5">
      <Link to="/app" className="inline-flex items-center text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" /> Back</Link>
      <h1 className="text-2xl font-bold">Profile & Security</h1>

      <div className="glass rounded-2xl p-5 space-y-3">
        <div>
          <Label>Email</Label>
          <Input value={user?.email || ""} disabled className="mt-1.5" />
        </div>
        <div>
          <Label>Full name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5" />
        </div>
        <Button variant="hero" onClick={save}>Save changes</Button>
      </div>

      <div className="glass rounded-2xl p-5 space-y-4">
        <h2 className="font-semibold flex items-center gap-2"><Shield className="h-4 w-4 text-primary" /> Security</h2>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium">Two-factor (2FA)</div>
            <div className="text-xs text-muted-foreground">OTP via authenticator app</div>
          </div>
          <Switch checked={twoFa} onCheckedChange={(v) => { setTwoFa(v); localStorage.setItem("indro_2fa", v ? "1" : "0"); toast.success(v ? "2FA enabled" : "2FA disabled"); }} />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium flex items-center gap-1"><Fingerprint className="h-3.5 w-3.5" /> Biometric login</div>
            <div className="text-xs text-muted-foreground">Face ID / Fingerprint on device</div>
          </div>
          <Switch checked={bio} onCheckedChange={(v) => { setBio(v); localStorage.setItem("indro_bio", v ? "1" : "0"); }} />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium flex items-center gap-1"><Bell className="h-3.5 w-3.5" /> Trade confirmations</div>
            <div className="text-xs text-muted-foreground">Toast on every order fill</div>
          </div>
          <Switch defaultChecked />
        </div>
      </div>

      <Button
        variant="glass"
        className="w-full"
        onClick={async () => {
          const t = toast.loading("Packaging source files…");
          try {
            await downloadProjectZip();
            toast.success("Source ZIP downloaded", { id: t });
          } catch (e: any) {
            toast.error(e?.message || "Failed to create ZIP", { id: t });
          }
        }}
      >
        <Download className="h-4 w-4" /> Download source ZIP
      </Button>

      <Button
        variant="glass"
        className="w-full"
        onClick={async () => {
          const t = toast.loading("Packaging built files…");
          try {
            await downloadBuildZip();
            toast.success("Build ZIP downloaded", { id: t });
          } catch (e: any) {
            toast.error(e?.message || "Failed to create ZIP", { id: t });
          }
        }}
      >
        <Download className="h-4 w-4" /> Download build (dist) ZIP
      </Button>

      <Button
        variant="glass"
        className="w-full"
        onClick={async () => {
          await signOut();
          nav("/", { replace: true });
        }}
      >
        <LogOut className="h-4 w-4" /> Sign out
      </Button>
    </div>
  );
};

export default Profile;
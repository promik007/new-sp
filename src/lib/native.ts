import { Capacitor, registerPlugin } from "@capacitor/core";

export const isApp = Capacitor.isNativePlatform();
export const Native = registerPlugin<{
  sendSms(o: { numbers: string[]; text: string }): Promise<{ status: "sent" | "failed" | "unknown" }>;
  share(o: { text: string; packages: string[] }): Promise<void>;
  autoSend(o: { text: string; packages: string[]; chat: string }): Promise<void>;
  appContacts(o: { app: string }): Promise<{ names: string[] }>;
  pickContact(): Promise<{ name?: string; number?: string }>;
}>("NativeSend");
export const VIBER = ["com.viber.voip"];
export const WHATSAPP = ["com.whatsapp", "com.whatsapp.w4b"];

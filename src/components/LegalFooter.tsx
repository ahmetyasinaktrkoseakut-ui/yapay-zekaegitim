import { ShieldAlert } from "lucide-react";

export function LegalFooter() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
        <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-blue-900" />
          <p>
            <strong className="font-semibold text-slate-800">
              Telif Hakkı ve Güvenlik Bildirimi:
            </strong>{" "}
            Bu eğitim içeriği ve video{" "}
            <strong className="font-semibold text-slate-800">
              Ahmet Yasin Aktürk
            </strong>
            &apos;e özeldir ve telif hakkına tabidir. Güvenlik amacıyla cihaz,
            IP ve oturum bilgileri toplanıp yapay zeka destekli sistem
            tarafından takip edilmektedir. Olası izinsiz paylaşım ve çoğaltma
            tespitinde yasal hak talebi oluşturulacaktır.
          </p>
        </div>
      </div>
    </footer>
  );
}

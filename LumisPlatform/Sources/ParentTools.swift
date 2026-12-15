import Foundation
import UIKit
import UniformTypeIdentifiers

extension LumisGameViewController:UIDocumentPickerDelegate {
    func shareProgress(_ text:String,reply:@escaping (Any?,String?)->Void) {
        guard canPresentParentTools else { reply(nil,"Open sharing from Grown-ups.");return }
        do {
            let folder=FileManager.default.temporaryDirectory.appendingPathComponent("LumisExports",isDirectory:true)
            try FileManager.default.createDirectory(at:folder,withIntermediateDirectories:true)
            let date=ISO8601DateFormatter().string(from:Date()).prefix(10)
            let url=folder.appendingPathComponent("Lumis-progress-\(date).json")
            try Data(text.utf8).write(to:url,options:[.atomic,.completeFileProtectionUntilFirstUserAuthentication])
            pendingShareURL=url
            let controller=UIActivityViewController(activityItems:[url],applicationActivities:nil)
            controller.excludedActivityTypes=[.postToFacebook,.postToTwitter,.postToWeibo,.postToTencentWeibo,.assignToContact,.addToReadingList]
            if let popover=controller.popoverPresentationController {
                popover.sourceView=view
                popover.sourceRect=CGRect(x:view.bounds.midX,y:view.bounds.midY,width:1,height:1)
                popover.permittedArrowDirections=[]
            }
            controller.completionWithItemsHandler={ [weak self] _,completed,_,error in
                guard let self else { reply(nil,"Sharing closed.");return }
                if let url=self.pendingShareURL { try? FileManager.default.removeItem(at:url) }
                self.pendingShareURL=nil;self.endNativeSheet()
                reply(error == nil ? ["shared":completed] : nil,error == nil ? nil : "Sharing was unavailable. Your save is unchanged.")
            }
            beginNativeSheet();present(controller,animated:true)
        } catch { reply(nil,"Could not prepare a backup. Your saved progress is unchanged.") }
    }
    func importProgress(reply:@escaping (Any?,String?)->Void) {
        guard canPresentParentTools,pendingFileReply==nil else { reply(nil,"A file window is already open.");return }
        pendingFileReply=reply
        let picker=UIDocumentPickerViewController(forOpeningContentTypes:[.json],asCopy:true)
        picker.allowsMultipleSelection=false;picker.delegate=self
        beginNativeSheet();present(picker,animated:true)
    }
    func documentPickerWasCancelled(_ controller:UIDocumentPickerViewController) {
        let reply=pendingFileReply;pendingFileReply=nil
        endNativeSheet();reply?(["cancelled":true],nil)
    }
    func documentPicker(_ controller:UIDocumentPickerViewController,didPickDocumentsAt urls:[URL]) {
        let reply=pendingFileReply;pendingFileReply=nil
        defer { endNativeSheet() }
        guard let url=urls.first else { reply?(["cancelled":true],nil);return }
        let accessed=url.startAccessingSecurityScopedResource()
        defer { if accessed { url.stopAccessingSecurityScopedResource() } }
        do {
            let file=try FileHandle(forReadingFrom:url);defer{try? file.close()}
            let data=try file.read(upToCount:2_000_001) ?? Data()
            guard data.count<=2_000_000,let text=String(data:data,encoding:.utf8),!text.isEmpty else { reply?(nil,"This is not a supported progress backup.");return }
            // Return text to the unchanged engine validator. No native write here.
            // The parent must still confirm the restore in the game.
            reply?(["text":text],nil)
        } catch { reply?(nil,"The file could not be opened. Your save is unchanged.") }
    }
    func showConnectionSettings(reply:@escaping (Any?,String?)->Void) {
        guard canPresentParentTools,pendingSettingsReply==nil else { reply(nil,"Settings are already open.");return }
        pendingSettingsReply=reply;beginNativeSheet();presentSettingsMenu()
    }
    private func presentSettingsMenu() {
        let url=proxy.configuration.baseURL
        let message=(url.isEmpty ? "Offline play is ready. No voice server is connected." : "Voice server: \(url)") + "\n\nOnly fixed narration requests go to your server. Do not enter an ElevenLabs or Gemini API key. Gemini remains controlled by the shipped deployment configuration."
        let alert=UIAlertController(title:"Voice connection & haptics",message:message,preferredStyle:.alert)
        alert.addAction(UIAlertAction(title:"Set voice server address",style:.default) { [weak self] _ in self?.askForServer() })
        alert.addAction(UIAlertAction(title:proxy.configuration.haptics ? "Turn haptics off" : "Turn haptics on",style:.default) { [weak self] _ in
            guard let self else { return }
            do { try self.proxy.toggleHaptics();self.finishSettings() }
            catch { self.settingsError() }
        })
        if !url.isEmpty {
            alert.addAction(UIAlertAction(title:"Disconnect — play offline",style:.destructive) { [weak self] _ in
                guard let self else { return }
                do { try self.proxy.setURL("");self.finishSettings() } catch { self.settingsError() }
            })
        }
        alert.addAction(UIAlertAction(title:"Done",style:.cancel) { [weak self] _ in self?.finishSettings() })
        presentSettingsAlert(alert)
    }
    private func askForServer() {
        let alert=UIAlertController(title:"Your published voice server",message:"Use the HTTPS address of your own Complete Journey deployment, with no path, password or API key.",preferredStyle:.alert)
        alert.addTextField { field in
            field.placeholder="https://your-project.vercel.app"
            field.text=self.proxy.configuration.baseURL
            field.keyboardType = .URL;field.autocapitalizationType = .none
            field.autocorrectionType = .no;field.textContentType = .URL
            field.accessibilityLabel="Voice server HTTPS address"
        }
        alert.addAction(UIAlertAction(title:"Connect",style:.default) { [weak self,weak alert] _ in
            guard let self else { return }
            do {
                let value=alert?.textFields?.first?.text ?? ""
                guard !value.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty else { throw BackendProxy.ProxyError.invalidURL }
                try self.proxy.setURL(value);self.finishSettings()
            } catch { self.settingsError() }
        })
        alert.addAction(UIAlertAction(title:"Cancel",style:.cancel) { [weak self] _ in self?.finishSettings() })
        presentSettingsAlert(alert)
    }
    private func settingsError() {
        let alert=UIAlertController(title:"Address was not saved",message:"Use an HTTPS website address only. No API keys, query strings or extra paths. You can keep playing offline.",preferredStyle:.alert)
        alert.addAction(UIAlertAction(title:"OK",style:.default) { [weak self] _ in self?.finishSettings() })
        presentSettingsAlert(alert)
    }
    private func presentSettingsAlert(_ alert:UIAlertController) {
        // UIAlertAction callbacks can arrive while the preceding alert is dismissing.
        // Never present the next editor on top of that transition.
        if let existing=presentedViewController {
            if existing.isBeingDismissed,let transition=existing.transitionCoordinator {
                transition.animate(alongsideTransition:nil) { [weak self] _ in self?.present(alert,animated:true) }
            } else {
                existing.dismiss(animated:true) { [weak self] in self?.present(alert,animated:true) }
            }
        } else { present(alert,animated:true) }
    }
    private func finishSettings() {
        let reply=pendingSettingsReply;pendingSettingsReply=nil
        endNativeSheet();reply?(["ok":true],nil)
    }
}

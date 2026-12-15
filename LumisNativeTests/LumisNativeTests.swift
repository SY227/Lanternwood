import XCTest
@testable import Lanternwood

final class LumisNativeTests:XCTestCase {
    func testPathPolicy() {
        XCTAssertEqual(AssetRouter.normalizedPath("/"),"/index.html")
        XCTAssertEqual(AssetRouter.normalizedPath("/src/main.js?v=1"),"/src/main.js")
        for path in ["../save.json","//other/app","/../save.json","/%2e%2e/save.json","/%252e%252e/save.json","/.env","/a\\b","/%00secret"] { XCTAssertNil(AssetRouter.normalizedPath(path),path) }
    }
    func testMovieRanges() {
        XCTAssertEqual(AssetRouter.byteRange("bytes=0-1",count:100),0..<2)
        XCTAssertEqual(AssetRouter.byteRange("bytes=90-",count:100),90..<100)
        XCTAssertEqual(AssetRouter.byteRange("bytes=-20",count:100),80..<100)
        XCTAssertEqual(AssetRouter.byteRange("bytes=0-9999",count:100),0..<100)
        for r in ["bytes=101-","bytes=9-1","bytes=-0","bytes=0-1,2-3","items=0-1","bytes=x-y"] { XCTAssertNil(AssetRouter.byteRange(r,count:100),r) }
    }
    func testBackendOrigins() {
        XCTAssertEqual(BackendConfiguration.normalizedURL("https://example.vercel.app/")?.absoluteString,"https://example.vercel.app")
        for url in ["http://example.com","https://user:secret@example.com","https://example.com/key?secret=x","https://127.0.0.1","https://localhost","file:///tmp/a","https://example.com/#key"] { XCTAssertNil(BackendConfiguration.normalizedURL(url),url) }
    }
    func testDurableSaveSurvivesNewInstanceAndRejectsUnknownKeys() throws {
        let folder=FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at:folder) }
        let store=ProgressVault(directory:folder)
        let text="{\"schema\":1,\"content\":\"kingdom-journey-2\",\"settings\":{},\"history\":[]}"
        try store.save([ProgressVault.mainKey:text],sequence:1)
        XCTAssertEqual(ProgressVault(directory:folder).snapshot[ProgressVault.mainKey],text)
        XCTAssertThrowsError(try store.save(["private-token":"value"],sequence:2))
        XCTAssertEqual(store.snapshot[ProgressVault.mainKey],text)
    }
    func testEveryBundledGameFileExists() throws {
        let manifest=try XCTUnwrap(Bundle.main.url(forResource:"GameFiles",withExtension:"json"))
        let root=try XCTUnwrap(Bundle.main.url(forResource:"LumisGame",withExtension:"bundle"))
        let paths=try JSONDecoder().decode([String].self,from:Data(contentsOf:manifest))
        XCTAssertTrue(paths.contains("/ios/platform.js"))
        XCTAssertTrue(paths.contains("/src/core/engine.js"))
        XCTAssertGreaterThan(paths.count,60)
        for path in paths { XCTAssertTrue(FileManager.default.fileExists(atPath:root.appendingPathComponent(String(path.dropFirst())).path),path) }
    }
    func testNativePolicyDoesNotExposeAPIsOrProgress() throws {
        let manifest=try XCTUnwrap(Bundle.main.url(forResource:"GameFiles",withExtension:"json"))
        let root=try XCTUnwrap(Bundle.main.url(forResource:"LumisGame",withExtension:"bundle"))
        let paths=try JSONDecoder().decode([String].self,from:Data(contentsOf:manifest))
        let router=AssetRouter(root:root,allowedPaths:Set(paths))
        for path in ["/api/voice","/Progress.json","/.env.local","/../Info.plist"] {
            let request=Data("GET \(path) HTTP/1.1\r\nHost: 127.0.0.1:3333".utf8)
            XCTAssertEqual(router.response(header:request,port:3333).status,404)
        }
    }
}

// BEGIN LUMIS PICNIC PROTOTYPE TESTS
final class LumisPrototypeNativeTests:XCTestCase {
    func testPrototypeSaveIsSeparateFromLegacyProgress() throws {
        let folder=FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at:folder) }
        let old="{\"schema\":1,\"content\":\"kingdom-journey-2\",\"history\":[],\"settings\":{}}"
        let session="{\"schema\":1,\"content\":\"picnic-prototype-1\",\"runID\":\"test\",\"history\":[],\"settings\":{}}"
        let v=ProgressVault(directory:folder)
        try v.save([ProgressVault.mainKey:old,ProgressVault.prototypeKey:session],sequence:1)
        let restored=ProgressVault(directory:folder)
        XCTAssertEqual(restored.snapshot[ProgressVault.mainKey],old)
        XCTAssertEqual(restored.snapshot[ProgressVault.prototypeKey],session)
        let disk=try JSONDecoder().decode([String:String].self,from:Data(contentsOf:folder.appendingPathComponent("Progress.json")))
        XCTAssertEqual(Set(disk.keys),[ProgressVault.mainKey],"Rollback must leave the original save readable.")
    }
    func testBadPrototypeCannotOverwriteOriginalProgress() throws {
        let folder=FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at:folder) }
        let old="{\"schema\":1,\"content\":\"kingdom-journey-2\",\"history\":[],\"settings\":{}}"
        let v=ProgressVault(directory:folder)
        try v.save([ProgressVault.mainKey:old],sequence:1)
        XCTAssertThrowsError(try v.save([ProgressVault.mainKey:old,ProgressVault.prototypeKey:"not json"],sequence:2))
        XCTAssertEqual(ProgressVault(directory:folder).snapshot[ProgressVault.mainKey],old)
    }
    func testPrototypeResourcesAreActuallyBundled() throws {
        let root=try XCTUnwrap(Bundle.main.url(forResource:"LumisGame",withExtension:"bundle"))
        for file in ["session/app.js","session/model.js","session/content.js","session/session.css","session/art/lantern.webp","session/media/picnic-invitation.mp4"] {
            XCTAssertTrue(FileManager.default.fileExists(atPath:root.appendingPathComponent(file).path),file)
        }
        let manifest=try XCTUnwrap(Bundle.main.url(forResource:"GameFiles",withExtension:"json"))
        let paths=try JSONDecoder().decode([String].self,from:Data(contentsOf:manifest))
        XCTAssertTrue(paths.contains("/session/entry.js"))
        XCTAssertTrue(paths.contains("/src/core/engine.js"))
    }
}

final class LumisStoryNativeTests:XCTestCase {
    func testPrototypeDoesNotRewriteOriginalJourneyFiles() throws {
        let root=FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer {try? FileManager.default.removeItem(at:root)}
        let vault=ProgressVault(directory:root)
        let legacy="{\"schema\":1,\"content\":\"kingdom-journey-2\",\"history\":[],\"settings\":{}}"
        let session="{\"schema\":1,\"content\":\"picnic-prototype-1\",\"runID\":\"test\",\"history\":[],\"settings\":{}}"
        try vault.save([ProgressVault.mainKey:legacy,ProgressVault.prototypeKey:session],sequence:1)
        let file=root.appendingPathComponent("Progress.json")
        let marker=Date(timeIntervalSince1970:100000)
        try FileManager.default.setAttributes([.modificationDate:marker],ofItemAtPath:file.path)
        try vault.save([ProgressVault.mainKey:legacy,ProgressVault.prototypeKey:session+" "],sequence:2)
        let actual=try FileManager.default.attributesOfItem(atPath:file.path)[.modificationDate] as? Date
        XCTAssertEqual(actual,marker)
        XCTAssertEqual(ProgressVault(directory:root).snapshot[ProgressVault.mainKey],legacy)
    }
    func testStoryEditionAssetsAreInTheBuiltApp() throws {
        let root=try XCTUnwrap(Bundle.main.url(forResource:"LumisGame",withExtension:"bundle"))
        for file in ["session/motion.js","session/studio/basket.webp","session/studio/lantern-lit.webp","session/studio/lantern-sleeping.webp","session/studio/lantern-awakens.mp4"] {
            XCTAssertTrue(FileManager.default.fileExists(atPath:root.appendingPathComponent(file).path),file)
        }
    }
}


final class LumisMapNativeTests:XCTestCase {
    func testMapCheckpointRemainsNativeCompatible() throws {
        let folder=FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer{try? FileManager.default.removeItem(at:folder)}
        let text="{\"schema\":1,\"content\":\"picnic-prototype-1\",\"runID\":\"map-test\",\"history\":[],\"settings\":{},\"onMap\":true}"
        let vault=ProgressVault(directory:folder)
        try vault.save([ProgressVault.prototypeKey:text],sequence:1)
        XCTAssertEqual(ProgressVault(directory:folder).snapshot[ProgressVault.prototypeKey],text)
        XCTAssertFalse(FileManager.default.fileExists(atPath:folder.appendingPathComponent("Progress.json").path))
    }
    func testBundledMapNavigationCodeIsPresent() throws {
        let root=try XCTUnwrap(Bundle.main.url(forResource:"LumisGame",withExtension:"bundle"))
        let model=try String(contentsOf:root.appendingPathComponent("session/model.js"),encoding:.utf8)
        let view=try String(contentsOf:root.appendingPathComponent("session/view.js"),encoding:.utf8)
        XCTAssertTrue(model.contains("homeOnLaunch"))
        XCTAssertTrue(model.contains("OPEN_MAP"))
        XCTAssertTrue(view.contains("Back to picnic map"))
        XCTAssertTrue(view.contains("Resume picnic"))
    }
}

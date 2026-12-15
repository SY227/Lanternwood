import XCTest
import UIKit

final class LumisNativeUITests:XCTestCase {
    override func setUpWithError() throws { continueAfterFailure=false;XCUIDevice.shared.orientation = .landscapeLeft }
    @MainActor
    func testOfflineLaunchAutoEntersFlowerBridge() throws {
        let app=XCUIApplication();app.launchArguments=["--ui-testing-fresh","--ui-testing-legacy"];app.launch()
        let flower=app.webViews.buttons["Count blossom 1"]
        XCTAssertTrue(flower.waitForExistence(timeout:15),"Map must lead into the first mission without a Play/Next gate.")
        XCTAssertTrue(flower.isHittable)
        flower.tap()
        let options=app.webViews.buttons.matching(NSPredicate(format:"label ENDSWITH ' blossoms'"))
        XCTAssertGreaterThan(options.count,1)
    }
    @MainActor
    func testCorrectAnswerDoesNotLeaveInactiveChoicesOrNextGate() throws {
        let app=XCUIApplication();app.launchArguments=["--ui-testing-fresh","--ui-testing-legacy"];app.launch()
        XCTAssertTrue(app.webViews.buttons["Count blossom 1"].waitForExistence(timeout:15))
        let flowers=app.webViews.buttons.matching(NSPredicate(format:"label BEGINSWITH 'Count blossom '"))
        let count=flowers.count
        XCTAssertGreaterThan(count,0)
        app.webViews.buttons["\(count) blossoms"].tap()
        let stepTwo=app.webViews.otherElements["Step 2 of 4"]
        XCTAssertTrue(stepTwo.waitForExistence(timeout:8),"The checkpoint must advance, not leave the solved item on screen.")
        XCTAssertTrue(app.webViews.buttons["Count blossom 1"].isHittable,"Next learning interaction returns automatically.")
        XCTAssertFalse(app.webViews.buttons["Keep going"].exists)
        XCTAssertFalse(app.webViews.buttons["See what changed"].exists)
    }
    @MainActor
    func testPauseAndBackgroundCanResume() throws {
        let app=XCUIApplication();app.launchArguments=["--ui-testing-fresh","--ui-testing-legacy"];app.launch()
        XCTAssertTrue(app.webViews.buttons["Count blossom 1"].waitForExistence(timeout:15))
        app.webViews.buttons["Pause adventure"].tap()
        let resume=app.webViews.buttons.matching(NSPredicate(format:"label BEGINSWITH 'Back to adventure'")).firstMatch
        XCTAssertTrue(resume.waitForExistence(timeout:3));XCTAssertTrue(resume.isHittable)
        XCUIDevice.shared.press(.home);app.activate()
        XCTAssertTrue(resume.waitForExistence(timeout:5));resume.tap()
        XCTAssertTrue(app.webViews.buttons["Count blossom 1"].waitForExistence(timeout:5))
    }
}

// BEGIN LUMIS PICNIC PROTOTYPE TESTS
final class LumisPicnicUITests:XCTestCase {
    override func setUpWithError() throws {
        continueAfterFailure=false
        XCUIDevice.shared.orientation = .landscapeLeft
    }
    @MainActor private func launch() -> XCUIApplication {
        let app=XCUIApplication();app.launchArguments=["--ui-testing-fresh"];app.launch();tap(app,"Start picnic");return app
    }
    @MainActor private func tap(_ app:XCUIApplication,_ label:String,timeout:TimeInterval=20) {
        let button=app.webViews.buttons[label]
        XCTAssertTrue(button.waitForExistence(timeout:timeout),label)
        XCTAssertTrue(button.isHittable,label);button.tap()
    }
    @MainActor func testMapStartThenAutomaticLearningProgression() {
        let app=launch()
        tap(app,"Count blossom 1")
        XCTAssertTrue(app.webViews.buttons["5 blossoms"].exists)
        XCTAssertFalse(app.webViews.buttons["Keep going"].exists)
    }
    @MainActor func testMistakeTeachesThenReturnsWithoutContinue() {
        let app=launch()
        tap(app,"4 blossoms")
        let teach=app.webViews.staticTexts["Let’s look together."]
        XCTAssertTrue(teach.waitForExistence(timeout:3))
        tap(app,"3 blossoms",timeout:20)
        tap(app,"5 blossoms",timeout:10)
        XCTAssertTrue(app.webViews.buttons["3 blossoms"].waitForExistence(timeout:10),"An assisted first answer leads to the supported authored variant.")
    }
    @MainActor func testPauseSurvivesBackground() {
        let app=launch();tap(app,"Count blossom 1");tap(app,"Pause picnic")
        XCUIDevice.shared.press(.home);app.activate()
        tap(app,"Back to the picnic",timeout:10)
        XCTAssertTrue(app.webViews.buttons["5 blossoms"].isHittable)
    }
    @MainActor func testCompleteOnePrototypeSession() {
        let app=launch()
        tap(app,"5 blossoms");tap(app,"7 blossoms")
        tap(app,"Board 2, 4 equal units");tap(app,"Board 2, 3 equal units")
        tap(app,"Letter a");tap(app,"Letter u")
        for count in [3,5] {
            for i in 1...count { tap(app,"Pick apple \(i)") }
            tap(app,"Give the apples")
        }
        tap(app,"sun");tap(app,"leaf")
        XCTAssertTrue(app.webViews.buttons["Play our picnic again"].waitForExistence(timeout:20))
        XCTAssertFalse(app.webViews.buttons["Keep going"].exists)
    }
}

/// On-device smoke gates for Story Edition. Uses the app's isolated offline test sandbox.
final class LumisStoryUITests:XCTestCase {
    override func setUpWithError() throws {
        continueAfterFailure=false
        XCUIDevice.shared.orientation = .landscapeLeft
    }
    @MainActor func testHelpBeforeAnswerAndAutomaticReturn() throws {
        let app=XCUIApplication();app.launchArguments=["--ui-testing-fresh"];app.launch()
        let start=app.webViews.buttons["Start picnic"];XCTAssertTrue(start.waitForExistence(timeout:18));start.tap()
        let help=app.webViews.buttons["Help me"]
        XCTAssertTrue(help.waitForExistence(timeout:18));XCTAssertTrue(help.isHittable);help.tap()
        XCTAssertTrue(app.webViews.staticTexts["Let’s look together."].waitForExistence(timeout:4))
        let smaller=app.webViews.buttons["3 blossoms"]
        XCTAssertTrue(smaller.waitForExistence(timeout:15));smaller.tap()
        XCTAssertTrue(app.webViews.buttons["5 blossoms"].waitForExistence(timeout:8))
        XCTAssertFalse(app.webViews.buttons["Next"].exists)
    }
    @MainActor func testBothLandscapeDirectionsKeepLearningReachable() throws {
        let app=XCUIApplication();app.launchArguments=["--ui-testing-fresh"];app.launch()
        let start=app.webViews.buttons["Start picnic"];XCTAssertTrue(start.waitForExistence(timeout:18));start.tap()
        let blossom=app.webViews.buttons["Count blossom 1"]
        XCTAssertTrue(blossom.waitForExistence(timeout:18));XCTAssertTrue(blossom.isHittable)
        XCUIDevice.shared.orientation = .landscapeRight
        XCTAssertTrue(blossom.waitForExistence(timeout:5));XCTAssertTrue(blossom.isHittable)
        XCTAssertTrue(app.webViews.buttons["Help me"].isHittable)
    }
    @MainActor func testDoubleTapCannotAnswerFollowingChallenge() throws {
        let app=XCUIApplication();app.launchArguments=["--ui-testing-fresh"];app.launch()
        let start=app.webViews.buttons["Start picnic"];XCTAssertTrue(start.waitForExistence(timeout:18));start.tap()
        let answer=app.webViews.buttons["5 blossoms"]
        XCTAssertTrue(answer.waitForExistence(timeout:18));answer.doubleTap()
        let next=app.webViews.buttons["7 blossoms"]
        XCTAssertTrue(next.waitForExistence(timeout:8));XCTAssertTrue(next.isHittable)
        XCTAssertFalse(app.webViews.buttons["Keep going"].exists)
    }
}


/// Map & Resume: actual iOS UI tests, not browser mocks. The application supplies an isolated offline save sandbox.
final class LumisMapUITests:XCTestCase {
    override func setUpWithError() throws {
        continueAfterFailure=false
        XCUIDevice.shared.orientation = .landscapeLeft
    }
    @MainActor private func launch() -> XCUIApplication {
        let app=XCUIApplication()
        app.launchArguments=["--ui-testing-fresh"]
        app.launch()
        XCTAssertTrue(app.webViews.buttons["Start picnic"].waitForExistence(timeout:20))
        return app
    }
    @MainActor private func tap(_ app:XCUIApplication,_ label:String,timeout:TimeInterval=20) {
        let element=app.webViews.buttons[label]
        XCTAssertTrue(element.waitForExistence(timeout:timeout),label)
        XCTAssertTrue(element.isHittable,label)
        element.tap()
    }
    @MainActor func testColdLaunchStaysAtMapUntilStart() {
        let app=launch()
        XCTAssertFalse(app.webViews.buttons["Count blossom 1"].waitForExistence(timeout:5))
        XCTAssertTrue(app.webViews.buttons["Start picnic"].isHittable)
        tap(app,"Start picnic")
        XCTAssertTrue(app.webViews.buttons["Count blossom 1"].waitForExistence(timeout:12))
        XCTAssertTrue(app.webViews.buttons["Back to picnic map"].isHittable)
    }
    @MainActor func testMapReturnsAndResumesSelectedBlossoms() {
        let app=launch();tap(app,"Start picnic");tap(app,"Count blossom 4")
        tap(app,"Back to picnic map")
        XCTAssertTrue(app.webViews.buttons["Resume picnic"].waitForExistence(timeout:5))
        XCTAssertFalse(app.webViews.buttons["Count blossom 1"].waitForExistence(timeout:4))
        tap(app,"Resume picnic")
        XCTAssertTrue(app.webViews.staticTexts["1 counted"].waitForExistence(timeout:5))
        tap(app,"5 blossoms")
        XCTAssertTrue(app.webViews.buttons["7 blossoms"].waitForExistence(timeout:8))
    }
    @MainActor func testMapIsAvailableDuringTeaching() {
        let app=launch();tap(app,"Start picnic");tap(app,"Help me")
        XCTAssertTrue(app.webViews.staticTexts["Let’s look together."].waitForExistence(timeout:4))
        tap(app,"Back to picnic map");tap(app,"Resume picnic")
        tap(app,"3 blossoms",timeout:20)
        tap(app,"5 blossoms",timeout:10)
        XCTAssertFalse(app.webViews.buttons["Next"].exists)
    }
    @MainActor func testMapEscapesOpeningMovieWithoutLosingPlace() {
        let app=launch();tap(app,"Start picnic")
        tap(app,"Back to picnic map",timeout:4)
        XCTAssertTrue(app.webViews.buttons["Resume picnic"].isHittable)
        tap(app,"Resume picnic")
        XCTAssertTrue(app.webViews.buttons["Count blossom 1"].waitForExistence(timeout:12))
    }
    @MainActor func testPauseMapAndBackgroundStayOnMap() {
        let app=launch();tap(app,"Start picnic");tap(app,"Count blossom 1")
        tap(app,"Pause picnic");tap(app,"Back to map")
        XCUIDevice.shared.press(.home);app.activate()
        XCTAssertTrue(app.webViews.buttons["Resume picnic"].waitForExistence(timeout:10))
        XCTAssertFalse(app.webViews.buttons["Count blossom 1"].waitForExistence(timeout:4))
        tap(app,"Resume picnic")
        XCTAssertTrue(app.webViews.buttons["Count blossom 1"].isHittable)
    }
    @MainActor func testBothLandscapeDirectionsKeepMapReachable() {
        let app=launch();tap(app,"Start picnic");tap(app,"Count blossom 1")
        for direction in [UIDeviceOrientation.landscapeRight,UIDeviceOrientation.landscapeLeft] {
            XCUIDevice.shared.orientation=direction
            tap(app,"Back to picnic map")
            XCTAssertTrue(app.webViews.buttons["Resume picnic"].isHittable)
            tap(app,"Resume picnic")
        }
    }
}

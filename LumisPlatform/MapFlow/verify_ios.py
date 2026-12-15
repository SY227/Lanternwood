#!/usr/bin/env python3
"""Bounded local Xcode build/tests. A successful build or zero discovered tests is NOT a QA pass."""
from pathlib import Path
import argparse,hashlib,json,os,signal,subprocess,sys,time

def run(command,log,timeout=900):
    print('Running:', ' '.join(command),flush=True)
    print('Log:',log,flush=True)
    with log.open('w') as out:
        process=subprocess.Popen(command,stdout=out,stderr=subprocess.STDOUT,start_new_session=True)
        start=time.monotonic();next_message=start+25
        try:
            while process.poll() is None:
                now=time.monotonic()
                if now-start>timeout:
                    os.killpg(process.pid,signal.SIGTERM)
                    try:process.wait(timeout=10)
                    except subprocess.TimeoutExpired:os.killpg(process.pid,signal.SIGKILL);process.wait()
                    raise RuntimeError('Timed out. This is NOT a test pass. Logs and the partial result bundle are retained.')
                if now>=next_message:print('Still running (%ds). No result yet.' % (now-start),flush=True);next_message=now+25
                time.sleep(.5)
        except BaseException:
            if process.poll() is None:
                os.killpg(process.pid,signal.SIGTERM)
            raise
    if process.returncode:
        print('\n'.join(log.read_text(errors='replace').splitlines()[-35:]),file=sys.stderr)
        raise RuntimeError('Command failed with exit %s; inspect %s'%(process.returncode,log))

def checked_summary(summary,tree,expected):
    total=summary.get('totalTestCount');failed=summary.get('failedTests');passed=summary.get('passedTests');skipped=summary.get('skippedTests')
    if not all(isinstance(x,int) for x in (total,failed,passed,skipped)):
        raise RuntimeError('Unrecognized xcresult summary; native test success is NOT confirmed.')
    if total<len(expected) or passed!=total or failed!=0 or skipped!=0:
        raise RuntimeError('Incomplete/failed native suite: %s passed, %s failed, %s skipped, %s total; at least %s required.'%(passed,failed,skipped,total,len(expected)))
    values=json.dumps(tree)
    missing=[v for v in expected if v.split('/')[1] not in values or v.split('/')[2] not in values]
    if missing:raise RuntimeError('Expected tests not present in result tree: '+', '.join(missing))
    return total

def main():
    ap=argparse.ArgumentParser();ap.add_argument('project');ap.add_argument('--run-tests',action='store_true');ap.add_argument('--device',default='');args=ap.parse_args()
    if sys.platform!='darwin':raise RuntimeError('Xcode verification must run on your Mac; native results are not available here.')
    project=Path(args.project).expanduser().resolve();xcode=project/'Lanternwood.xcodeproj'
    if not xcode.is_dir():raise RuntimeError('Lanternwood.xcodeproj not found.')
    folder=project/'LumisBuildReports';folder.mkdir(exist_ok=True);stamp=time.strftime('%Y%m%d-%H%M%S')+'-'+str(os.getpid())
    derived=folder/'MapResumeDerivedData';here=Path(__file__).resolve().parent
    common=['xcodebuild','-project',str(xcode),'-scheme','Lanternwood','-derivedDataPath',str(derived),'CODE_SIGNING_ALLOWED=NO']
    run(common+['-destination','generic/platform=iOS Simulator','build'],folder/('map-build-'+stamp+'.log'),900)
    built=derived/'Build/Products/Debug-iphonesimulator/Lanternwood.app';bundle=built/'LumisGame.bundle'
    hashes=json.loads((here/'resource-hashes.json').read_text())
    for name,expected in hashes.items():
        f=bundle/name
        if not f.is_file() or hashlib.sha256(f.read_bytes()).hexdigest()!=expected:raise RuntimeError('Built .app resource mismatch: '+name)
    print('SIMULATOR BUILD SUCCEEDED; Map & Resume resources match the update.',flush=True)
    if not args.run_tests:
        print('Native tests have not run. Use LumisPlatform/MapFlow/VERIFY-MAP-IOS.sh to run them.');return
    inventory=json.loads(subprocess.check_output(['xcrun','simctl','list','devices','available','-j'],text=True))
    devices=[d for key,values in inventory.get('devices',{}).items() if 'iOS' in key for d in values if d.get('isAvailable') and ('iPhone' in d.get('name','') or 'iPad' in d.get('name',''))]
    if args.device:
        selected=next((d for d in devices if d['udid']==args.device),None)
    else:
        devices.sort(key=lambda d:(d.get('state')!='Booted','iPhone' not in d['name'],d['name']))
        selected=devices[0] if devices else None
    if not selected:raise RuntimeError('No matching available iPhone/iPad simulator. Install an iOS runtime or pass --device UDID.')
    device=selected['udid'];print('Native test device:',selected['name'],device,flush=True)
    run(['xcrun','simctl','bootstatus',device,'-b'],folder/('map-simulator-'+stamp+'.log'),180)
    expected=json.loads((here/'expected-native-tests.json').read_text());suites=sorted(set('/'.join(v.split('/')[:2]) for v in expected))
    result=folder/('MapResume-'+stamp+'.xcresult')
    run(common+['-destination','platform=iOS Simulator,id='+device,'-parallel-testing-enabled','NO','-maximum-concurrent-test-simulator-destinations','1','-resultBundlePath',str(result)]+['-only-testing:'+v for v in suites]+['test'],folder/('map-native-tests-'+stamp+'.log'),1800)
    summary=json.loads(subprocess.check_output(['xcrun','xcresulttool','get','test-results','summary','--path',str(result)],text=True))
    tree=json.loads(subprocess.check_output(['xcrun','xcresulttool','get','test-results','tests','--path',str(result)],text=True))
    (folder/('map-summary-'+stamp+'.json')).write_text(json.dumps(summary,indent=2));(folder/('map-tests-'+stamp+'.json')).write_text(json.dumps(tree,indent=2))
    total=checked_summary(summary,tree,expected)
    print('NATIVE TESTS PASSED: %s tests; zero failed/skipped; all required methods found.'%total,flush=True)
    print('Result bundle:',result)
    print('Repeat with an iPad or iPhone UDID to verify the other device family.')
if __name__=='__main__':
    try:main()
    except KeyboardInterrupt:print('STOP: verification cancelled; no test pass reported.',file=sys.stderr);sys.exit(130)
    except Exception as e:print('STOP:',e,file=sys.stderr);sys.exit(1)

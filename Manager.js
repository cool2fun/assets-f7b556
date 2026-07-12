
//*-------- Show Interstitial --------*//
function ShowInter(complete, failed) {
	ysdk.adv.showFullscreenAdv({
		callbacks: {
			onClose: function(wasShown) {
			// some action after close
				window.wasClosed = true;
				if(window.finishedLoading){
					window.finishedLoading = false;
					ysdk.features.LoadingAPI?.ready();
				}
				if(complete)
					complete();
			},
			onError: function(error) {
			// some action on error
				if(failed)
					failed();	
			}
		}
	});
	
}

//*-------- Show Rewarded --------*//
function ShowRewarded(success, failure) {
	ysdk.adv.showRewardedVideo({
		callbacks: {
			onOpen: () => {
				window.rewardDone = false;
			},
			onRewarded: () => {
				window.rewardDone = true;
			},
			onClose: () => {
				if(window.rewardDone)
					success();
				else if(failure)
					failure();
			},
			onError: (e) => {
				if(failure)
					failure();
				Prompt("Ads not availabe, try again later");
			}
		}
	})
}

function isAfterTime() {
	return window.adState;
}

YaGames
.init()
.then(ysdk => {
	console.log('Yandex SDK initialized');
	window.ysdk = ysdk;
	window.isRussian = ysdk.environment.i18n.lang == "ru";
	window.timeToShow = 1500;
	var gameInstance = UnityLoader.instantiate("gameContainer", "Build/RIE_0_4_2_GD4.json", {
		onProgress: UnityProgress,
		Module: {
			onRuntimeInitialized: function() {
				UnityProgress(gameInstance, "complete");
			}
		}
	});
	return ysdk.getFlags();
}).then(flags => {
	window.adState = parseInt(flags.currentState) == 1;
	window.timeToShow = parseInt(flags.timeToShow);
});

function Prompt(msg, duration = 3e3) {
	if (!this.prompt_) {
		this.prompt_ = document.createElement('div');
		this.prompt_.style.cssText = "font-family:siyuan;max-width:80%;min-width:420px;padding:10px 10px 10px 10px;min-height:40px;color: rgb(255, 255, 255);line-height: 20px;text-align:center;border-radius: 4px;position: fixed;top: 40%;left: 50%;transform: translate(-50%, -50%);z-index: 999999;background: rgba(0, 0, 0,.7);font-size: 26px;";
		document.body.appendChild(this.prompt_);
	}
	this.prompt_.innerHTML = msg;
	duration = isNaN(duration) ? 3e3 : duration;
	this.prompt_.style.display = "inline";
	this.prompt_.style.opacity = '1';
	setTimeout(function() {
		var d = 0.5;
		this.prompt_.style.webkitTransition = '-webkit-transform ' + d + 's ease-in, opacity ' + d + 's ease-in';
		this.prompt_.style.opacity = '0';
		this.prompt_.style.display = "none";
	}.bind(this), duration);
}
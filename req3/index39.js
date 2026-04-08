var script = document.createElement("script");
script.src = "https://api.map.baidu.com/api?v=1.0&type=webgl&ak=NupKXN04DtP7WbRyYzPsNl3wYH8GmeQf&callback=initBMap";
document.body.appendChild(script);
var map, myGeo;
var getPosed = false
var userCenterList = [],
    experienceStoreList = [],
    addressList = {
        userCAddressList: [],
        experienceAddressList: [],
        allAddressList: []
    }
var selectedCarType = 1,
    currentCarType = 1,
    selectedStoreType = 0;
var isMob = window.matchMedia("(max-width:767px)").matches;

if (window.location.href.indexOf('zhijie') > 0) {
    selectedCarType = 2, currentCarType = 2
    $('.select-type__list[data-list="1"] .select-type__item').removeClass("active")
    $('.select-type__list[data-list="1"] .select-type__item').eq(1).addClass("active")
    $(".type-select-tab-series").text("智界")
    $(".type-select_container > input")[0].value = ("智界     全部门店")
} else if (window.location.href.indexOf('xiangjie') > 0) {
    selectedCarType = 3, currentCarType = 3
    $('.select-type__list[data-list="1"] .select-type__item').removeClass("active")
    $('.select-type__list[data-list="1"] .select-type__item').eq(2).addClass("active")
    $(".type-select-tab-series").text("享界")
    $(".type-select_container > input")[0].value = ("享界     全部门店")
} else if (window.location.href.indexOf('zunjie') > 0) {
    selectedCarType = 4, currentCarType = 4
    $('.select-type__list[data-list="1"] .select-type__item').removeClass("active")
    $('.select-type__list[data-list="1"] .select-type__item').eq(3).addClass("active")
    $(".type-select-tab-series").text("尊界")
    $(".type-select_container > input")[0].value = ("尊界     全部门店")
}
// 初始化地图
function initBMap() {
    map = new BMapGL.Map('serviceBMap');
    map.centerAndZoom(new BMapGL.Point(104.25481851821408, 28.711999299636837), 6);
    $.getJSON("/dam/hima-site/cn/store-finder/js/custom_map_config.json", function (data) {
        map.setMapStyleV2({
            styleJson: data
        })
    })
    map.enableScrollWheelZoom(true);

    function ZoomControl() {
        this.defaultAnchor = BMAP_ANCHOR_TOP_LEFT;
        this.defaultOffset = new BMapGL.Size(40, 40)
    }
    ZoomControl.prototype = new BMapGL.Control();
    ZoomControl.prototype.initialize = function (map) {
        $(".map-zoom__in").on("click", function (e) {
            map.setZoom(map.getZoom() + 1);
        })
        $(".map-zoom__out").on("click", function (e) {
            map.setZoom(map.getZoom() - 1);
        })
    }
    var myZoomCtrl = new ZoomControl();
    map.addControl(myZoomCtrl);
    myGeo = new BMapGL.Geocoder();

    getStoreInfo()

}
// 获取门店信息
function getStoreInfo() {
    $.ajax({
        url: "https://cbg.huawei.com/isrp/lms/store-info/car-store-list/query",
        method: "post",
        xhrFields: {
            withCredentials: true
        },
        crossDomain: true,
        beforeSend: function (xhr) {
            xhr.setRequestHeader("Content-Type", "application/json; charset=utf-8");
            xhr.setRequestHeader("accept", "*/*");
        },
        data: JSON.stringify({
            brandCodes: (function () {
                if (selectedCarType == 1) {
                    return ["JK"]
                } else if (selectedCarType == 2) {
                    return ["CH"]
                } else if (selectedCarType == 3) {
                    return ["BQ"]
                } else if (selectedCarType == 4) {
                    return ["JAC"]
                }
            })()
        }),
        success: function (e) {
            experienceStoreList = [], userCenterList = []
            e.result.forEach(storeInfo => {
                storeInfo.Extendedtime = storeInfo.workingHours.includes("星夜服务") || false;
            })
            e.result.forEach(function (storeInfo) {
                if (storeInfo.gLongitude && storeInfo.gLatitude) {
                    if (storeInfo.vehicleStoreType == 1) {
                        storeInfo.dom = isMob ? setMobDom(storeInfo) : setDom(storeInfo)
                        storeInfo.bothType = false
                        experienceStoreList.push(storeInfo)
                    } else if (storeInfo.vehicleStoreType == 2) {
                        storeInfo.dom = isMob ? setMobDom(storeInfo) : setDom(storeInfo)
                        storeInfo.bothType = false
                        userCenterList.push(storeInfo)
                    }
                }
            })
            experienceStoreList.forEach(function (eStroe) {
                userCenterList.forEach(function (uCenter) {
                    if (eStroe.storeName + eStroe.cityName === uCenter.storeName + uCenter.cityName) {
                        eStroe.bothType = true
                        uCenter.bothType = true
                    }
                })
            })
            renderMapMarkers()
            setAddressList()
            renderSelectedCityStore()
            if (isMob) {
                renderAllStore()
            }
        }
    })
}

// 设置dom
function setDom(_info) {
    var _container = document.createElement("div")
    _container.classList.add("store-item")
    _container.classList.add("js-store-item")

    var _title = document.createElement("div")
    _title.classList.add("store-item__title")
    _title.innerHTML = _info.storeName
    _container.appendChild(_title)

    var _address = document.createElement("div")
    _address.classList.add("store-item__address")
    _address.innerHTML = _info.storeAddress
    _container.appendChild(_address)

    var _moreContainer = document.createElement("div")
    _moreContainer.classList.add("store-item__handle-wrap")
    _container.appendChild(_moreContainer)

    var _storeType = document.createElement("div")
    _storeType.classList.add("store-item__store-type")
    _storeType.classList.add(_info.vehicleStoreType == 1 ? "store-item__store-experience" : "store-item__store-user")
    _storeType.innerHTML = (_info.vehicleStoreType == 1 ? "体验中心" : "用户中心")
    _moreContainer.appendChild(_storeType)
    // store添加星夜服务标识
    if (_info.Extendedtime) {
        var _storeType1 = document.createElement("div")
        _storeType1.classList.add("store-item__store-type")
        _storeType1.classList.add("store-item__store-type1")
        _storeType1.innerHTML = '星夜服务'
        _moreContainer.classList.add("store-item__handle-wrap2")
        _moreContainer.appendChild(_storeType1)
    } else {
        _moreContainer.classList.remove("store-item__handle-wrap2")
    }
    if (currentCarType == 2 && _info.vehicleStoreType == 1) {
        var jumpLink = document.createElement("a")
        jumpLink.classList.add("store-item__appointment")
        jumpLink.classList.add("stop-bubbling")
        jumpLink.classList.add("button")
        jumpLink.classList.add("button-outline")
        jumpLink.href = "/test-drive?storeCode=" + _info.storeCode
        jumpLink.innerHTML = "预约试驾"
        jumpLink.addEventListener("click", function () {
            window.dataLayer.push({
                "event": "center_page_test_drive",
                "city": _info.cityName,
                "series_name": (function () {
                    if (selectedCarType == 1) {
                        return "问界"
                    } else if (selectedCarType == 2) {
                        return "智界"
                    } else if (selectedCarType == 3) {
                        return "享界"
                    } else if (selectedCarType == 4) {
                        return "尊界"
                    }
                })(),
                "sevice_type": _info.vehicleStoreType == 1 ? "体验中心" : "用户中心",
                "store_name": _info.storeName,
                "page_name": "store-finder",
                "page_category": "store-finder",
                "store_location": _info.storeAddress,
                "province": _info.province
            })
        })
        _moreContainer.appendChild(jumpLink)
    }

    return _container
}
//设置mobdom
function setMobDom(_info) {
    var _container = document.createElement("div")
    _container.classList.add("store-item")
    _container.classList.add("js-store-item")

    var _title = document.createElement("div")
    _title.classList.add("store-item__title")
    _title.innerHTML = _info.storeName
    _container.appendChild(_title)

    var _address = document.createElement("div")
    _address.classList.add("store-item__address")
    _address.classList.add("store-item__flex")
    _address.innerHTML = "<span class='item-title'>门店地址：</span>"
    var _addressText = document.createElement("span")
    _addressText.innerHTML = _info.storeAddress
    _address.appendChild(_addressText)
    _container.appendChild(_address)

    if (_info.fixedLinePhoneNumber) {
        var _tel = document.createElement("div")
        _tel.classList.add("store-item__phoneNumber")
        _tel.classList.add("store-item__flex")
        _tel.innerHTML = "<span class='item-title'>联系电话：</span>"
        var _telNum = document.createElement("a")
        _telNum.href = "tel:" + _info.fixedLinePhoneNumber
        _telNum.classList.add("store-alink")
        _telNum.innerHTML = _info.fixedLinePhoneNumber
        _tel.appendChild(_telNum)
        _container.appendChild(_tel)
    }

    if (_info.workingHours) {
        var _worktime = document.createElement("div")
        _worktime.classList.add("store-item__hours")
        _worktime.classList.add("store-item__flex")
        _worktime.innerHTML = "<span class='item-title'>营业时间：</span>"
        var _worktimeText = document.createElement("span")
        _worktimeText.innerHTML = _info.workingHours
        _worktime.appendChild(_worktimeText)
        _container.appendChild(_worktime)
    }

    var _storeType = document.createElement("div")
    _storeType.classList.add("store-item__store-type")
    _storeType.classList.add(_info.vehicleStoreType == 1 ? "store-item__store-experience" : "store-item__store-user")
    _storeType.innerHTML = (_info.vehicleStoreType == 1 ? "体验中心" : "用户中心")
    _container.appendChild(_storeType)
    // store添加星夜服务标识Mob
    if (_info.Extendedtime) {
        var _storeType1 = document.createElement("div")
        _storeType1.classList.add("store-item__store-type")
        _storeType1.classList.add("store-item__store-type1")
        _storeType1.innerHTML = '星夜服务'
        _container.appendChild(_storeType1)
    }
    var _moreContainer = document.createElement("div")
    _moreContainer.classList.add("store-item__handle-wrap")
    _container.appendChild(_moreContainer)

    var toMap = document.createElement("a")
    toMap.classList.add("store-item__tomap")
    toMap.href = "//api.map.baidu.com/marker?location=" + _info.gLatitude + "," + _info.gLongitude + "&title=" + _info.storeName + "&content=" + _info.storeAddress + "&output=html"
    toMap.innerHTML = "一键导航"
    toMap.addEventListener("click", function () {
        window.dataLayer.push({
            "event": "one_click_navigation",
            "city": _info.cityName,
            "series_name": (function () {
                if (selectedCarType == 1) {
                    return "问界"
                } else if (selectedCarType == 2) {
                    return "智界"
                } else if (selectedCarType == 3) {
                    return "享界"
                } else if (selectedCarType == 4) {
                    return "尊界"
                }
            })(),
            "sevice_type": _info.vehicleStoreType == 1 ? "体验中心" : "用户中心",
            "store_name": _info.storeName,
            "page_name": "store-finder",
            "page_category": "store-finder",
            "store_location": _info.storeAddress,
            "province": _info.province
        })
    })

    _moreContainer.appendChild(toMap)

    if (currentCarType == 2 && _info.vehicleStoreType == 1) {
        var jumpLink = document.createElement("a")
        jumpLink.classList.add("store-item__appointment")
        jumpLink.classList.add("stop-bubbling")
        jumpLink.classList.add("button")
        jumpLink.classList.add("button-outline")
        jumpLink.href = "/test-drive?storeCode=" + _info.storeCode
        jumpLink.innerHTML = "预约试驾"
        jumpLink.addEventListener("click", function () {
            window.dataLayer.push({
                "event": "center_page_test_drive",
                "city": _info.cityName,
                "series_name": (function () {
                    if (selectedCarType == 1) {
                        return "问界"
                    } else if (selectedCarType == 2) {
                        return "智界"
                    } else if (selectedCarType == 3) {
                        return "享界"
                    } else if (selectedCarType == 4) {
                        return "尊界"
                    }
                })(),
                "sevice_type": _info.vehicleStoreType == 1 ? "体验中心" : "用户中心",
                "store_name": _info.storeName,
                "page_name": "store-finder",
                "page_category": "store-finder",
                "store_location": _info.storeAddress,
                "province": _info.province
            })
        })
        _moreContainer.appendChild(jumpLink)
    }

    return _container
}

/**
 * 根据门店信息生成地址列表，并根据用户选择的门店类型渲染省份列表和获取当前位置
 * 根据 experienceStoreList 和 userCenterList 中的门店信息，生成地址列表。
 * 根据 experienceStoreList 和 userCenterList 中的门店信息，生成地址列表。
 */
function setAddressList() {
    addressList = {
        userCAddressList: [],
        experienceAddressList: [],
        allAddressList: []
    }

    experienceStoreList.forEach(function (storeInfo) {
        let pMatched = -1,
            cMatched = false
        if (storeInfo.province && storeInfo.cityName) {
            addressList.experienceAddressList.forEach(function (address, addressIndex) {
                if (address.province == storeInfo.province) {
                    pMatched = addressIndex
                    address.cityList.forEach(function (city) {
                        if (city.cityName == storeInfo.cityName) {
                            cMatched = true
                        }
                    })
                }
            })
            if (pMatched == -1) {
                addressList.experienceAddressList.push({
                    province: storeInfo.province,
                    cityList: [{
                        cityName: storeInfo.cityName
                    }]
                })
            } else if (!cMatched) {
                addressList.experienceAddressList[pMatched].cityList.push({
                    cityName: storeInfo.cityName
                })
            }
        }
    })

    userCenterList.forEach(function (storeInfo) {
        let pMatched = -1,
            cMatched = false
        if (storeInfo.province && storeInfo.cityName) {
            addressList.userCAddressList.forEach(function (address, addressIndex) {
                if (address.province == storeInfo.province) {
                    pMatched = addressIndex
                    address.cityList.forEach(function (city) {
                        if (city.cityName == storeInfo.cityName) {
                            cMatched = true
                        }
                    })
                }
            })
            if (pMatched == -1) {
                addressList.userCAddressList.push({
                    province: storeInfo.province,
                    cityList: [{
                        cityName: storeInfo.cityName
                    }]
                })
            } else if (!cMatched) {
                addressList.userCAddressList[pMatched].cityList.push({
                    cityName: storeInfo.cityName
                })
            }
        }
    })



    addressList.experienceAddressList.forEach(function (address) {
        address.provincePinyin = chineseToPinYin(address.province).toUpperCase()
        address.cityList.forEach(function (city) {
            city.cityNamePinyin = chineseToPinYin(city.cityName).toUpperCase()
        })
    })

    addressList.userCAddressList.forEach(function (address) {
        address.provincePinyin = chineseToPinYin(address.province).toUpperCase()
        address.cityList.forEach(function (city) {
            city.cityNamePinyin = chineseToPinYin(city.cityName).toUpperCase()
        })
    })



    sortAddress(addressList.experienceAddressList)
    sortAddress(addressList.userCAddressList)

    addressList.allAddressList = JSON.parse(JSON.stringify(addressList.experienceAddressList))
    addressList.userCAddressList.forEach(function (userCaddress) {
        var isMatched = false
        addressList.allAddressList.forEach(function (_address) {
            if (_address.province == userCaddress.province) {
                isMatched = true
                userCaddress.cityList.forEach(function (uCity) {
                    var cityMatched = false
                    _address.cityList.forEach(function (_city) {
                        if (_city.cityName == uCity.cityName) {
                            cityMatched = true
                        }
                    })
                    if (!cityMatched) {
                        _address.cityList.push(uCity)
                    }
                })
            }
        })
        if (!isMatched) {
            addressList.allAddressList.push(userCaddress)
        }
    })
    sortAddress(addressList.allAddressList)

    if (selectedStoreType == 0) {
        renderProvinceList(addressList.allAddressList)
        getCurrentPos(addressList.allAddressList)
    } else if (selectedStoreType == 1) {
        renderProvinceList(addressList.experienceAddressList)
        getCurrentPos(addressList.experienceAddressList)
    } else if (selectedStoreType == 2) {
        renderProvinceList(addressList.userCAddressList)
        getCurrentPos(addressList.userCAddressList)
    }

}
//拼音以便排序
function sortAddress(_addressList) {
    for (var i = _addressList.length - 1; i > 0; i--) {
        for (var j = 0; j < i; j++) {
            var _tmp
            if (_addressList[j].provincePinyin > _addressList[j + 1].provincePinyin) {
                _tmp = _addressList[j]
                _addressList[j] = _addressList[j + 1]
                _addressList[j + 1] = _tmp
            }
        }
    }

    _addressList.forEach(function (_cityList) {
        for (var i = _cityList.cityList.length - 1; i > 0; i--) {
            for (var j = 0; j < i; j++) {
                var _tmp
                if (_cityList.cityList[j].cityNamePinyin > _cityList.cityList[j + 1].cityNamePinyin) {
                    _tmp = _cityList.cityList[j]
                    _cityList.cityList[j] = _cityList.cityList[j + 1]
                    _cityList.cityList[j + 1] = _tmp
                }
            }
        }
    })
}
/**
 * 清除地图上已有的所有标记。
根据用户选择的门店类型（selectedStoreType），在地图上渲染对应的门店标记
 */
function renderMapMarkers() {
    map.clearOverlays();
    // 获取当前筛选条件
    const selectedService = document.querySelector('.server-select__input').value;
    const filterFn = store => {
        const serviceMatch = selectedService === '全部类型' ||
            (selectedService === '星夜服务' && store.Extendedtime);
        return serviceMatch;
    };
    // if (selectedStoreType != 1) {
    //     userCenterList.forEach(function (storeInfo) {
    //         addStoreMarker(storeInfo)
    //     })
    // }
    // if (selectedStoreType != 2) {
    //     experienceStoreList.forEach(function (storeInfo) {
    //         addStoreMarker(storeInfo)
    //     })
    // }
    if (selectedStoreType != 1) {
        userCenterList.filter(filterFn).forEach(addStoreMarker)
    }
    if (selectedStoreType != 2) {
        experienceStoreList.filter(filterFn).forEach(addStoreMarker)
    }
}

function addStoreMarker(storeInfo) {
    var markerImg = ""
    if (storeInfo.vehicleStoreType == 1) {
        markerImg = window.location.origin + "/dam/hima-site/cn/store-finder/img/icon1-v3.png";
    } else if (storeInfo.vehicleStoreType == 2) {
        markerImg = window.location.origin + "/dam/hima-site/cn/store-finder/img/icon2-v3.png";
    }
    var _offset = 0
    if (storeInfo.bothType && storeInfo.vehicleStoreType == 2) {
        _offset = 12
    }
    var newMarker = new BMapGL.Marker(new BMapGL.Point(storeInfo.gLongitude, storeInfo.gLatitude), {
        icon: new BMapGL.Icon(markerImg, new BMapGL.Size(36, 36), {
            anchor: new BMapGL.Size(18, 18 + _offset),
        })
    });
    newMarker.setZIndex(storeInfo.vehicleStoreType == 1 ? 101 : 100)
    map.addOverlay(newMarker)
    storeInfo.marker = newMarker
    storeInfo.isFoucsing = false
    storeInfo.dom.addEventListener("click", function (e) {
        map.centerAndZoom(new BMapGL.Point(storeInfo.gLongitude, storeInfo.gLatitude), 16);
        if (!isMob) {
            showStoreDetail(storeInfo)
        }
    })
    newMarker.addEventListener("click", function (e) {
        if (foucsStore) {
            scaleMarkerNormal(foucsStore)
        }
        currentProvince = storeInfo.province
        currentCity = storeInfo.cityName
        document.querySelector(".js-select-input").value = storeInfo.cityName
        renderStoreList()
        storeClicked(storeInfo)
    })
    newMarker.addEventListener("mouseover", function (e) {
        scaleMarkerBig(storeInfo)
    });
    newMarker.addEventListener("mouseout", function (e) {
        if (!storeInfo.isFoucsing) {
            scaleMarkerNormal(storeInfo)
        }
    });
}

function scaleMarkerBig(storeInfo) {
    var markerImg
    if (storeInfo.vehicleStoreType == 1) {
        markerImg = window.location.origin + "/dam/hima-site/cn/store-finder/img/icon1-v3.png";
    } else if (storeInfo.vehicleStoreType == 2) {
        markerImg = window.location.origin + "/dam/hima-site/cn/store-finder/img/icon2-v3.png";
    }
    storeInfo.marker.setZIndex(102)
    var _offset = 0
    if (storeInfo.bothType && storeInfo.vehicleStoreType == 2) {
        _offset = 12
    }
    storeInfo.marker.setIcon(new BMapGL.Icon(markerImg, new BMapGL.Size(54, 54), {
        anchor: new BMapGL.Size(27, 27 + _offset),
    }))
}

function scaleMarkerNormal(storeInfo) {
    var markerImg
    if (storeInfo.vehicleStoreType == 1) {
        markerImg = window.location.origin + "/dam/hima-site/cn/store-finder/img/icon1-v3.png";
    } else if (storeInfo.vehicleStoreType == 2) {
        markerImg = window.location.origin + "/dam/hima-site/cn/store-finder/img/icon2-v3.png";
    }
    storeInfo.marker.setZIndex(storeInfo.vehicleStoreType == 1 ? 101 : 100)
    var _offset = 0
    if (storeInfo.bothType && storeInfo.vehicleStoreType == 2) {
        _offset = 12
    }
    storeInfo.marker.setIcon(new BMapGL.Icon(markerImg, new BMapGL.Size(36, 36), {
        anchor: new BMapGL.Size(18, 18 + _offset),
    }))
}

function storeClicked(storeInfo) {
    map.centerAndZoom(new BMapGL.Point(storeInfo.gLongitude, storeInfo.gLatitude), 16);
    showStoreDetail(storeInfo)
}

var foucsStore;

function showStoreDetail(storeInfo) {
    window.dataLayer.push({
        "event": "navigate_to_center",
        "city": storeInfo.cityName,
        "series_name": (function () {
            if (selectedCarType == 1) {
                return "问界"
            } else if (selectedCarType == 2) {
                return "智界"
            } else if (selectedCarType == 3) {
                return "享界"
            } else if (selectedCarType == 4) {
                return "尊界"
            }
        })(),
        "sevice_type": storeInfo.vehicleStoreTypeCn,
        "store_name": storeInfo.storeName,
        "page_name": "store-finder",
        "page_category": "store-finder",
        "store_location": storeInfo.storeAddress,
        "province": storeInfo.province
    })

    $(".store-list").hide()
    if (foucsStore) {
        scaleMarkerNormal(foucsStore)
    }
    foucsStore = storeInfo;
    storeInfo.isFoucsing = true

    scaleMarkerBig(storeInfo)


    var detailEle = $(".store-info__wrap")
    detailEle.find(".store-info__title").text(storeInfo.storeName)
    if (storeInfo.vehicleStoreType == 1) {
        detailEle.find(".store-info-experience__tag").show()
        detailEle.find(".store-info-user__tag").hide()
        if (storeInfo.Extendedtime) {
            detailEle.find(".store-info__tag_timelate").show()
        } else {
            detailEle.find(".store-info__tag_timelate").hide()

        }
    }
    if (storeInfo.vehicleStoreType == 2) {
        detailEle.find(".store-info-experience__tag").hide()
        detailEle.find(".store-info-user__tag").show()
        if (storeInfo.Extendedtime) {
            detailEle.find(".store-info__tag_timelate").show()
        } else {
            detailEle.find(".store-info__tag_timelate").hide()

        }
    }
    detailEle.find(".store-info__address").text(storeInfo.storeAddress)
    if (storeInfo.fixedLinePhoneNumber) {
        detailEle.find(".store-alink").text(storeInfo.fixedLinePhoneNumber)
        detailEle.find(".store-alink").attr("href", "tel:" + storeInfo.fixedLinePhoneNumber)
        detailEle.find(".store-info__phoneNumber").show()
    } else {
        detailEle.find(".store-info__phoneNumber").hide()
    }
    detailEle.find(".store-item__hours").text(storeInfo.workingHours)

    if (currentCarType == 2 && storeInfo.vehicleStoreType == 1) {
        detailEle.find(".store-info__appointment").show()
        detailEle.find(".store-info__appointment").attr("href", "https://hima.auto/test-drive?storeCode=" + storeInfo.storeCode)
    } else {
        detailEle.find(".store-info__appointment").hide()
    }


    detailEle.addClass("active")
}

$(".store-info__return").on("click", function () {
    hideStoreDetail()
})
$(".store-info__appointment").on("click", function () {
    window.dataLayer.push({
        "event": "center_page_test_drive",
        "city": foucsStore.cityName,
        "series_name": (function () {
            if (selectedCarType == 1) {
                return "问界"
            } else if (selectedCarType == 2) {
                return "智界"
            } else if (selectedCarType == 3) {
                return "享界"
            } else if (selectedCarType == 4) {
                return "尊界"
            }
        })(),
        "sevice_type": foucsStore.vehicleStoreType == 1 ? "体验中心" : "用户中心",
        "store_name": foucsStore.storeName,
        "page_name": "store-finder",
        "page_category": "store-finder",
        "store_location": foucsStore.storeAddress,
        "province": foucsStore.province
    })
})

function hideStoreDetail() {
    $(".store-list").show()
    $(".store-info__wrap").removeClass("active")
    if (foucsStore && foucsStore.isFoucsing) {
        foucsStore.isFoucsing = false
        scaleMarkerNormal(foucsStore)
        if (currentCity) {
            myGeo.getPoint(currentCity, function (point) {
                if (point) {
                    map.centerAndZoom(point, 12);
                }
            }, '中国')
        } else {
            map.centerAndZoom(new BMapGL.Point(104.25481851821408, 28.711999299636837), 6);
        }
    }
}

function getCurrentPos(addressList) {
    if (!getPosed) {
        getPosed = true
        var geolocation = new BMapGL.Geolocation({
            maximumAge: 10
        });

        geolocation.getCurrentPosition(function (r) {
            if (this.getStatus() == BMAP_STATUS_SUCCESS) {
                addressList.forEach(function (address) {
                    if (address.province == r.address.province) {
                        address.cityList.forEach(function (city) {
                            if (city.cityName == r.address.city) {
                                currentProvince = r.address.province
                                currentCity = r.address.city
                                document.querySelector(".js-select-input").value = r.address.city
                                renderStoreList()
                                myGeo.getPoint(currentCity, function (point) {
                                    if (point) {
                                        map.centerAndZoom(point, 12);
                                    }
                                }, '中国')
                            }
                        })
                    }
                })
                window.dataLayer.push({
                    "event": "store_location_consent",
                    "city": r.address.city,
                    "page_name": "store-finder",
                    "page_category": "store-finder",
                })
            } else {

            }
        });
    }

}


$(".js-search-province").on("click", ".search-list__item", function (e) {
    currentProvince = $(this).text()
})
$(".js-search-city").on("click", ".search-list__item", function (e) {
    currentCity = $(this).text()
    var _index = $(this).attr("data-id")
    var _list
    if (selectedStoreType == 0) {
        _list = addressList.allAddressList
    } else if (selectedStoreType == 1) {
        _list = addressList.experienceAddressList
    } else if (selectedStoreType == 2) {
        _list = addressList.userCAddressList
    }
    currentProvince = _list[_index].province
    renderCityList(_list[_index].cityList)
})

var currentCity = "",
    currentProvince = ""
document.querySelector(".js-select-input").addEventListener("click", function (e) {
    e = e || window.event;
    e.stopPropagation();
    $(".type-select_container").removeClass("active")
    $(".server-select_container").removeClass("active")
    if (document.querySelector(".city-select__container").className.indexOf("active") > -1) {
        closeCitySelect()
    } else {
        // 打开城市列表
        document.querySelector(".store-map").classList.add("open-select");
        document.querySelector(".city-select__container").classList.add("active");
        if (currentCity) {
            document.querySelector(".js-all-province").style.display = "none";
            document.querySelector(".js-tab-province").innerText = currentProvince;
            document.querySelector(".js-tab-province").classList.remove("active");
            document.querySelector(".js-tab-city").classList.add("active");
            document.querySelector(".js-tab-city").innerText = currentCity;
            //绘制城市列表
            var _list
            if (selectedStoreType == 0) {
                _list = addressList.allAddressList
            } else if (selectedStoreType == 1) {
                _list = addressList.experienceAddressList
            } else if (selectedStoreType == 2) {
                _list = addressList.userCAddressList
            }
            _list.forEach(function (_province) {
                if (_province.province == currentProvince) {
                    renderCityList(_province.cityList)
                }
            })
        }
    }
});
document.querySelector(".js-tab-province").onclick = function () {
    document.querySelector(".js-tab-city").innerText = "选择城市";
    document.querySelector(".js-all-province").style.display = "block";
    document.querySelector(".js-tab-city").classList.remove("active");
    document.querySelector(".js-tab-province").classList.add("active");
    if (selectedStoreType == 0) {
        renderProvinceList(addressList.allAddressList)
    } else if (selectedStoreType == 1) {
        renderProvinceList(addressList.experienceAddressList)
    } else if (selectedStoreType == 2) {
        renderProvinceList(addressList.userCAddressList)
    }
};
document.querySelector(".store-map").onclick = function (e) {
    e = window.event || e;
    if (!document.querySelector(".city-select__container").contains(e.target)) {
        closeCitySelect()
    }
    // 事件委托到 点击城市列表中的一项
    if (e.target.className && e.target.className.indexOf("js-select-item") > -1) {
        var selectActive = document.querySelector(".js-select-item.active");
        if (selectActive) selectActive.classList.remove("active");
        e.target.classList.add("active");
        var _text = e.target.querySelector("span").innerText
        // 判断点击的是省份还是城市
        if (!(e.target.className.indexOf("typeCity") > -1) && _text.replace(/\s/g, "") !== "全部省份") {
            // 点击对应省份
            document.querySelector(".js-tab-province").innerText = _text;
            document.querySelector(".js-tab-province").classList.remove("active");
            document.querySelector(".js-tab-city").classList.add("active");
            document.querySelector(".js-all-province").style.display = "none";
            if (selectedStoreType == 0) {
                renderCityList(addressList.allAddressList[e.target.getAttribute("data-id")].cityList)
            } else if (selectedStoreType == 1) {
                renderCityList(addressList.experienceAddressList[e.target.getAttribute("data-id")].cityList)
            } else if (selectedStoreType == 2) {
                renderCityList(addressList.userCAddressList[e.target.getAttribute("data-id")].cityList)
            }
            currentProvince = _text;

            // 点击搜索结果中的省份列表时 渲染城市列表 清除搜索列表状态
            document.querySelector(".js-tab-city").innerText = "选择城市";
            document.querySelector(".js-search-input").value = "";
            document.querySelector(".search-list__wrap").classList.remove("active");
            document.querySelector(".select-list__container").classList.add("active");
            document.querySelector(".search-list__city").classList.remove("active");
            document.querySelector(".search-list__province").classList.remove("active");
            document.querySelector(".search-list__none").classList.remove("active");
            document.querySelector(".js-input-clear").classList.remove("active");
        } else if (_text.replace(/\s/g, "") !== "全部省份") {
            // 点击对应城市
            closeCitySelect()

            document.querySelector(".js-tab-city").innerText = _text;
            currentCity = _text
            document.querySelector(".js-select-input").value = _text
            renderStoreList()

            myGeo.getPoint(currentCity, function (point) {
                if (point) {
                    map.centerAndZoom(point, 12);
                }
            }, '中国')

            // 点击搜索结果中的城市列表时 清除搜索列表状态
            document.querySelector(".js-search-input").value = "";
            document.querySelector(".select-list__container").classList.add("active");
            document.querySelector(".search-list__wrap").classList.remove("active");
            document.querySelector(".search-list__city").classList.remove("active");
            document.querySelector(".search-list__province").classList.remove("active");
            document.querySelector(".search-list__none").classList.remove("active");
            document.querySelector(".js-input-clear").classList.remove("active");
        } else {
            // 点击全部省份
            document.querySelector(".js-tab-province").innerText = "全部省份";
            closeCitySelect()
            document.querySelector(".js-tab-city").innerText = "";
            currentCity = ""
            map.centerAndZoom(new BMapGL.Point(104.25481851821408, 28.711999299636837), 6);
            document.querySelector(".js-select-input").value = "全部省份"
            renderStoreList()
        }
        // }
    }
};

function renderProvinceList(dataList) {
    var provinceEleStr = "";
    var provinceLabels = [];
    for (var city in dataList) {
        var labelStr = '<div class="select-city__item-label"></div>',
            labelCode = dataList[city].provincePinyin[0],
            labelMatched = false;
        provinceLabels.forEach(function (_label) {
            if (_label == labelCode) {
                labelMatched = true
            }
        })
        if (!labelMatched) {
            provinceLabels.push(labelCode)
            labelStr = '<div class="select-city__item-label" data-id="' + labelCode + '">' + labelCode + '</div>'
        }
        provinceEleStr +=
            '<li class="select-city__item js-select-item ' +
            (currentProvince == dataList[city].province ? "active" : "") +
            '" data-id="' + city + '">' + labelStr + '<span>' +
            dataList[city].province +
            "</span></li>";
    }
    if (provinceLabels.length > 0) {
        provinceLabels.unshift('#')
    }
    if (!currentProvince) {
        document.querySelector(".js-all-province").classList.add("active");
    } else {
        document.querySelector(".js-all-province").classList.remove("active");
    }
    var labelIndexStr = ''
    provinceLabels.forEach(function (_label) {
        if (_label == "#") {
            labelIndexStr += '<div class="select-list-label-index-item active">' + _label + '</div>'
        } else {
            labelIndexStr += '<div class="select-list-label-index-item">' + _label + '</div>'
        }

    })
    document.querySelector(".select-city__list").innerHTML = provinceEleStr;
    document.querySelector(".select-list-label-index").innerHTML = labelIndexStr;
}

function renderCityList(dataList) {
    var provinceEleStr = "";
    var cityLabels = [];
    for (var i = 0; i < dataList.length; i++) {
        var labelStr = '<div class="select-city__item-label"></div>',
            labelCode = dataList[i].cityNamePinyin[0],
            labelMatched = false;
        cityLabels.forEach(function (_label) {
            if (_label == labelCode) {
                labelMatched = true
            }
        })
        if (!labelMatched) {
            cityLabels.push(labelCode)
            labelStr = '<div class="select-city__item-label" data-id="' + labelCode + '">' + labelCode + '</div>'
        }
        provinceEleStr +=
            '<li class="select-city__item js-select-item typeCity ' +
            (currentCity == dataList[i].cityName ? "active" : "") +
            '">' + labelStr + '<span>' +
            dataList[i].cityName +
            "</span></li>";
    }
    if (cityLabels.length > 0) {
        cityLabels.unshift('#')
    }
    var labelIndexStr = ''
    cityLabels.forEach(function (_label) {
        if (_label == "#") {
            labelIndexStr += '<div class="select-list-label-index-item active">' + _label + '</div>'
        } else {
            labelIndexStr += '<div class="select-list-label-index-item">' + _label + '</div>'
        }

    })
    document.querySelector(".select-city__list").innerHTML = provinceEleStr;
    document.querySelector(".select-list-label-index").innerHTML = labelIndexStr;
}

function closeCitySelect() {
    document.querySelector(".city-select__container").classList.remove("active");
    document.querySelector(".store-map").classList.remove("open-select");
}

document.querySelector(".js-input-clear").addEventListener("click", function (e) {
    e = e || window.event;
    e.stopPropagation();
    document.querySelector(".js-search-input").value = "";
    document.querySelector(".select-list__container").classList.add("active");
    document.querySelector(".search-list__wrap").classList.remove("active");
    document.querySelector(".search-list__city").classList.remove("active");
    document.querySelector(".search-list__province").classList.remove("active");
    document.querySelector(".search-list__none").classList.remove("active");
    this.classList.remove("active");
});
document.querySelector(".js-search-input").addEventListener("input", function (e) {
    e = e || window.event;
    e.stopPropagation();
    searchCity(this.value);
});

function searchCity(value) {
    if (value) {
        // 关闭城市选择列表 打开城市搜索列表
        document.querySelector(".select-list__container").classList.remove("active");
        document.querySelector(".search-list__wrap").classList.add("active");

        document.querySelector(".js-input-clear").classList.add("active");

        var cityEleStr = "";
        var provinceEleStr = "";
        var currentAddrList = []
        if (selectedStoreType == 0) {
            currentAddrList = addressList.allAddressList
        } else if (selectedStoreType == 1) {
            currentAddrList = addressList.experienceAddressList
        } else if (selectedStoreType == 2) {
            currentAddrList = addressList.userCAddressList
        }
        currentAddrList.forEach(function (province, provinceIndex) {
            var provinceStr = province.provincePinyin;
            var provinceStr2 = provinceStr.match(/[A-Z]/g).join("");
            var reg = new RegExp("^" + value, "gi");

            if (reg.test(provinceStr) || reg.test(provinceStr2) || reg.test(province.province)) {
                provinceEleStr +=
                    '<li class="search-list__item js-select-item ' +
                    (currentProvince === province.province ? "active" : "") +
                    '" data-id="' + provinceIndex + '"><span>' +
                    province.province +
                    "</span></li>";
            }
            for (var i = 0; i < province.cityList.length; i++) {
                var cityStr = province.cityList[i].cityNamePinyin;
                if (province.cityList[i].cityName === "深圳市") {
                    cityStr = "ShenZhenShi";
                }
                var cityStr2 = cityStr.match(/[A-Z]/g).join("");
                if (reg.test(cityStr) || reg.test(cityStr2) || reg.test(province.cityList[i].cityName)) {
                    cityEleStr +=
                        '<li class="search-list__item js-select-item typeCity ' +
                        (currentCity === province.cityList[i].cityName ? "active" : "") +
                        '" data-id="' + provinceIndex + '"><span>' +
                        province.cityList[i].cityName +
                        "</span></li>";
                }
            }
        })

        // 省份中结果
        if (provinceEleStr) {
            document.querySelector(".search-list__province").classList.add("active");
            document.querySelector(".search-list__none").classList.remove("active");
            document.querySelector(".js-search-province").innerHTML = provinceEleStr;
        } else {
            document.querySelector(".search-list__province").classList.remove("active");
        }
        // 城市中结果
        if (cityEleStr) {
            document.querySelector(".search-list__city").classList.add("active");
            document.querySelector(".search-list__none").classList.remove("active");
            document.querySelector(".js-search-city").innerHTML = cityEleStr;
        } else {
            document.querySelector(".search-list__city").classList.remove("active");
        }
        // 没有结果
        if (!provinceEleStr && !cityEleStr) {
            document.querySelector(".search-list__none").classList.add("active");
        }
    } else {
        // 搜索框中没有值
        document.querySelector(".select-list__container").classList.add("active");
        document.querySelector(".search-list__wrap").classList.remove("active");
        document.querySelector(".js-input-clear").classList.remove("active");
        document.querySelector(".search-list__city").classList.remove("active");
        document.querySelector(".search-list__province").classList.remove("active");
        document.querySelector(".search-list__none").classList.remove("active");
    }
}

function renderStoreList() {
    hideStoreDetail()
    $(".store-list > div").remove()
    // 新增筛选条件获取
    const selectedService = document.querySelector('.server-select__input').value;
    if (currentCity) {
        var _eStoreList = [],
            _uCenterList = []
        const filterCondition = store => {
            const serviceMatch = selectedService === '全部类型' ||
                (selectedService === '星夜服务' && store.Extendedtime);
            return (!currentCity || store.cityName === currentCity) && serviceMatch;
        };
        // if (selectedStoreType != 2) {
        //     experienceStoreList.forEach(function (eStore) {
        //         if (eStore.cityName == currentCity) {
        //             _eStoreList.push(eStore)
        //         }
        //     })
        // }
        if (selectedStoreType != 2) {
            experienceStoreList.forEach(eStore => {
                if (filterCondition(eStore)) _eStoreList.push(eStore)
            })
        }
        // if (selectedStoreType != 1) {
        //     userCenterList.forEach(function (uCenter) {
        //         if (uCenter.cityName == currentCity) {
        //             _uCenterList.push(uCenter)
        //         }
        //     })
        // }
        if (selectedStoreType != 1) {
            userCenterList.forEach(eStore => {
                if (filterCondition(eStore)) _uCenterList.push(eStore)
            })
        }
        if (_eStoreList != [] || _uCenterList != []) {
            var _selectedStore = document.createDocumentFragment()
            if (_eStoreList.length > 0) {
                var eStoreTab = document.createElement("div")
                eStoreTab.classList.add("store-tab__wrap")
                eStoreTab.classList.add("store-sticky")
                eStoreTab.classList.add("store-tab__experience")
                eStoreTab.innerHTML = '<img src="/dam/hima-site/cn/store-finder/img/icon-experience.svg" class="store-tab__icon icon-car" alt=""><div class="store-tab__title"><span class="store-tab-title__wrap">体验中心</span><div class="store-tab-tips__wrap"><img src="/dam/hima-site/cn/store-finder/img/icon-info.png" class="store-tab__info"><div class="store-filter__tips">提供服务: 试驾, 汽车及相关产品销售</div></div></div>'

                _selectedStore.append(eStoreTab)
                _eStoreList.forEach(function (_eStore) {
                    _selectedStore.append(_eStore.dom)
                })
            }
            if (_uCenterList.length > 0) {
                var uCenterTab = document.createElement("div")
                uCenterTab.classList.add("store-tab__wrap")
                uCenterTab.classList.add("store-sticky")
                uCenterTab.classList.add("store-tab__user")
                uCenterTab.innerHTML = '<img src="/dam/hima-site/cn/store-finder/img/icon-user.svg" class="store-tab__icon icon-car" alt=""><div class="store-tab__title"><span class="store-tab-title__wrap">用户中心</span><div class="store-tab-tips__wrap"><img src="/dam/hima-site/cn/store-finder/img/icon-info.png" class="store-tab__info"><div class="store-filter__tips">提供服务：试驾、汽车及相关产品销售、新车交付、保养维修</div></div></div>'

                _selectedStore.append(uCenterTab)
                _uCenterList.forEach(function (_uCenter) {
                    _selectedStore.append(_uCenter.dom)
                })
            }
            document.querySelector(".store-list").append(_selectedStore);
            // experienceStoreList = _eStoreList;
            // userCenterList = _uCenterList;
        }
    } else if (isMob) {
        renderAllStore()
    }
}
function renderAllStore() {
    $(".store-list > div").remove();

    var _selectedStore = document.createDocumentFragment();
    // 增加筛选条件
    const selectedService = document.querySelector('.server-select__input').value;
    function createStoreTab(className, iconSrc, title, tips) {
        var tab = document.createElement("div");
        tab.classList.add("store-tab__wrap", "store-sticky", className);
        tab.innerHTML = `
            <img src="${iconSrc}" class="store-tab__icon icon-car" alt="">
            <div class="store-tab__title">
                <span class="store-tab-title__wrap">${title}</span>
                <div class="store-tab-tips__wrap">
                    <img src="/dam/hima-site/cn/store-finder/img/icon-info.png" class="store-tab__info">
                    <div class="store-filter__tips">${tips}</div>
                </div>
            </div>`;
        return tab;
    }

    // function appendStores(storeList, currentCity) {
    //     storeList.forEach(function (store) {
    //         if (!currentCity || store.cityName === currentCity) {
    //             _selectedStore.append(store.dom);
    //         }
    //     });
    // }
    function appendStores(storeList) {
        storeList.forEach(store => {
            const serviceMatch = selectedService === '全部类型' ||
                (selectedService === '星夜服务' && store.Extendedtime);
            if (serviceMatch) _selectedStore.append(store.dom);
        });
    }

    if (selectedStoreType !== 2) {
        var eStoreTab = createStoreTab(
            "store-tab__experience",
            "/dam/hima-site/cn/store-finder/img/icon-experience.svg",
            "体验中心",
            "提供服务: 试驾, 汽车及相关产品销售"
        );
        _selectedStore.append(eStoreTab);
        appendStores(experienceStoreList, currentCity);
    }

    if (selectedStoreType !== 1) {
        var uCenterTab = createStoreTab(
            "store-tab__user",
            "/dam/hima-site/cn/store-finder/img/icon-user.svg",
            "用户中心",
            "提供服务：试驾、汽车及相关产品销售、新车交付、保养维修"
        );
        _selectedStore.append(uCenterTab);
        appendStores(userCenterList, currentCity);
    }

    document.querySelector(".store-list").append(_selectedStore);
}
/**
 * 隐藏门店详情信息。
清除已有的门店列表。
根据当前选择的城市和门店类型，动态渲染体验中心和用户中心的门店列表。
 */
function renderSelectedCityStore() {
    if (currentProvince && currentCity) {
        var _list
        if (selectedStoreType == 0) {
            _list = addressList.allAddressList
        } else if (selectedStoreType == 1) {
            _list = addressList.experienceAddressList
        } else if (selectedStoreType == 2) {
            _list = addressList.userCAddressList
        }

        var isMatched = false
        _list.forEach(function (_province) {
            if (_province.province == currentProvince) {
                _province.cityList.forEach(function (_city) {
                    if (_city.cityName == currentCity) {
                        isMatched = true
                    }
                })
            }
        })
        if (isMatched) {
            renderStoreList()
        } else {
            currentProvince = ""
            currentCity = ""
            $(".select-tab-province").addClass("active")
            $(".select-tab-province").text("全部省份")
            $(".js-select-input")[0].value = "全部省份"
            $(".select-tab-city").removeClass("active")
            $(".js-all-province").show()
            if (isMob) {
                renderAllStore()
            } else {
                $(".store-list > div").remove()
            }
            map.centerAndZoom(new BMapGL.Point(104.25481851821408, 28.711999299636837), 6);
        }
    } else {
        $(".select-tab-province").addClass("active")
        $(".select-tab-province").text("全部省份")
        $(".js-select-input")[0].value = "全部省份"
        $(".select-tab-city").removeClass("active")
        $(".js-all-province").show()
        if (isMob) {
            renderAllStore()
        } else {
            $(".store-list > div").remove()
        }
        map.centerAndZoom(new BMapGL.Point(104.25481851821408, 28.711999299636837), 6);
    }
}

$(".type-select_container > input").on("click", function () {
    // var _type = $(".type-list__container").attr("data-type"),
    //     _store = $(".type-list__container").attr("data-store");

    //     $(".select-type__list .select-type__item.active").removeClass("active")

    //     $(".select-type__list").eq(0).find('.select-type__item[data-type="'+ _type +'"]').addClass("active")
    //     $(".select-type__list").eq(1).find('.select-type__item[data-type="'+ _store +'"]').addClass("active")

    $(".type-select_container").toggleClass("active")
    $(".server-select_container").removeClass("active")
    closeCitySelect()
})

$('.select-type__list[data-list="1"] .select-type__item').on("click", function () {
    $(".type-select-tab-series").text($(this).text())
    $(".type-select-tab-series").removeClass("active")
    $(".type-select-tab-store").text("选择门店")
    $(".type-select-tab-store").addClass("active")
    $('.select-type__list[data-list="1"] .select-type__item.active').removeClass("active")
    $(this).addClass("active")

    $(".select-type__list").eq(0).removeClass("active")
    $(".select-type__list").eq(1).addClass("active")
    selectedCarType = $(this).attr("data-id")
})
$('.select-type__list[data-list="2"] .select-type__item').on("click", function () {
    $(".type-select-tab-store").text($(this).text())
    $('.select-type__list[data-list="2"] .select-type__item.active').removeClass("active")
    $(this).addClass("active")
    $(".type-select_container").removeClass("active")

    $(".type-select_container > input")[0].value = ($(".type-select-tab-series").text().trim() + "     " + $(this).text().trim())
    selectedStoreType = $(this).attr("data-id")

    hideStoreDetail()
    if (currentCarType == selectedCarType) {
        renderMapMarkers()
        if (selectedStoreType == 0) {
            renderProvinceList(addressList.allAddressList)
        } else if (selectedStoreType == 1) {
            renderProvinceList(addressList.experienceAddressList)
        } else if (selectedStoreType == 2) {
            renderProvinceList(addressList.userCAddressList)
        }
        renderSelectedCityStore()
    } else {
        currentCarType = selectedCarType
        //请求数据
        getStoreInfo()
    }
})

$(".type-select-tab-series").on("click", function () {
    $(".type-select-tab-series").addClass("active")
    $(".type-select-tab-series").text("选择心仪车款")
    $(".type-select-tab-store").removeClass("active")

    $(".select-type__list").eq(1).removeClass("active")
    $(".select-type__list").eq(0).addClass("active")
    $('.select-type__list[data-list="2"] .select-type__item.active').removeClass("active")
})

$(".store-info__gps").on("click", function (e) {
    if (foucsStore) {
        window.dataLayer.push({
            "event": "one_click_navigation",
            "city": foucsStore.cityName,
            "series_name": (function () {
                if (selectedCarType == 1) {
                    return "问界"
                } else if (selectedCarType == 2) {
                    return "智界"
                } else if (selectedCarType == 3) {
                    return "享界"
                } else if (selectedCarType == 4) {
                    return "尊界"
                }
            })(),
            "sevice_type": foucsStore.vehicleStoreType == 1 ? "体验中心" : "用户中心",
            "store_name": foucsStore.storeName,
            "page_name": "store-finder",
            "page_category": "store-finder",
            "store_location": foucsStore.storeAddress,
            "province": foucsStore.province
        })
        window.open("//api.map.baidu.com/marker?location=" + foucsStore.gLatitude + "," + foucsStore.gLongitude + "&title=" + foucsStore.storeName + "&content=" + foucsStore.storeAddress + "&output=html")
    }
})

$(".select-list-label-index").on("click", ".select-list-label-index-item", function () {
    $(".select-list-label-index-item.active").removeClass("active")
    $(this).addClass("active")
    var _code = $(this).text()
    if (_code == "#") {
        $(".select-city__list-wrap").animate({
            scrollTop: 0
        }, 300)
    } else {
        var containerTop = $(".select-city__list-wrap").offset().top
        var _top = $('.select-city__item-label[data-id="' + _code + '"]').parent()[0].offsetTop
        $(".select-city__list-wrap").animate({
            scrollTop: _top + 68
        }, 300)
    }
})

$(".js-close").on("click", function (e) {
    e.stopPropagation();
    closeCitySelect()
});
$(".type-js-close").on("click", function (e) {
    e.stopPropagation();
    $(".type-select_container").removeClass("active")
});

$(document).on("click", function (e) {
    if ($(e.target).closest($(".type-select_container")).length == 0) {
        $(".type-select_container").removeClass("active")
    }
})
// 服务选择框
const typeselectcontainer = document.querySelector('.server-select_container')
typeselectcontainer.addEventListener('click', (e) => {
    $(".type-select_container").removeClass("active")
    $(".city-select__container").removeClass("active")
    typeselectcontainer.classList.toggle("active")

    if (e.target.nodeName === "LI") {
        document.querySelector('.server-select__input').value = e.target.innerHTML
        typeselectcontainer.classList.remove("active")
        typeselectcontainer.querySelectorAll('.select-server__item').forEach((item) => {
            item.classList.remove('active')
        })
        typeselectcontainer.querySelector('input').value = e.target.innerHTML
        e.target.classList.add('active')
        renderStoreList()
        renderMapMarkers();
    }

})
import requests
import json

# 请求参数
url = "https://cbg.huawei.com/isrp/lms/store-info/car-store-list/query"             # 前端代码index39.js的ajax那里来的
headers = {
    "Content-Type": "application/json; charset=utf-8",
    "accept": "*/*"
}
payload = {"brandCodes": ["CH"]}  # selectedCarType=2 对应 CH
cookies_ = {"agreed-hima-cookiepolicy": "1", "HWWAFSESTIME": "1749444519616", "HWWAFSESID": "b27c3730753f142452"}
# 发送 POST 请求（注意：需要有效会话 Cookie）
try:
    # 使用会话保持 Cookie（需替换实际登录凭证）
    with requests.Session() as s:
        # 此处需添加实际登录逻辑获取有效 Cookie
        # 示例：s.post(login_url, data=credentials)
        
        response = s.post(
            url,
            json=payload,
            headers=headers,
            timeout=10,
            cookies=cookies_
        )
        
    if response.status_code == 200:
        result_data = response.json()
        json_ = json.dumps(result_data, ensure_ascii=False)
        with open('./34567.json', 'w', encoding='utf-8') as f:        # 暂存到json中
            f.write(json_)
        print("成功获取数据，包含", len(result_data.get("result", [])), "条门店记录")
        # 此处添加数据处理逻辑...
    else:
        print(f"请求失败，状态码: {response.status_code}")

except requests.exceptions.RequestException as e:
    print(f"请求异常: {str(e)}")

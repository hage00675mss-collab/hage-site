# Attribution / 出典
MIT License applies to code. Retain this notice with the data.
国土交通省「国土数値情報（鉄道データ）」2025年度版を加工して作成。
https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html
MLIT N02-25, as of 2025-12-31. Creative Commons Attribution 4.0 International
https://creativecommons.org/licenses/by/4.0/
N02-25_GML.zip SHA-256 aaf76af133b2e771e538fabc4646d2e443dc1d5a67b221382a28d744e706cc9f
This is an independent derivative. It does not imply endorsement.

RailroadSection LineStrings encoded as delta pairs at 1e-5 degrees. Swapped the reversed operator and line attributes for えちぜん鉄道 / 三国芦原線. Features can represent tunnels, viaducts or multiple tracks with one line.


## 訪問マップ用の加工

上記の路線を [jp-rail-map](https://github.com/takumi-dev/jp-rail-map) から抽出。駅の位置・名称は [antfu/mlit-json](https://github.com/antfu/mlit-json) が加工した国土交通省「[国土数値情報（鉄道データ）2024](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2024.html)」を使用。近接する同名駅は代表点にまとめた。

出典：「令和2年国勢調査 小地域（町丁・字等別）境界データ」（総務省統計局、政府統計の総合窓口 [e-Stat](https://www.e-stat.go.jp/)）。[Geolonia](https://github.com/geolonia/e-stat-boundary-2020) が市区町村ごとに分割、簡略化したデータを加工した。町丁・字と水面調査区を区分し、地名の表示用に区域内の代表点を使用した。境界線は道路を示すものではない。

上記を訪問先の周辺に絞り、メルカトル図法に変換して座標を丸め、地域別に収録。データの利用条件は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。

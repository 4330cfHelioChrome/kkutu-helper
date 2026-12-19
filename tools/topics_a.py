# Topic word data, part A. Format: name -> (aliases, korean words, english words)
T = {}
T['자연'] = (['자연', '자연환경', '지형', '지리'],
 """산맥 봉우리 언덕 들판 평야 고원 분지 화산 빙하 온천 샘물 시냇물 개울 냇가 바위 자갈 모래 갯벌 해변 해안 섬 반도 호수 폭포 계곡 절벽 동굴 사막 초원 숲 늪 정글 툰드라 오아시스 협곡 해협 암초 산호초 용암 마그마 간헐천 빙산 극지방 대륙 대양 하늘 구름 노을 무지개 안개 이슬 서리 번개 천둥 우박 장마 가뭄 홍수 지진 해일 태풍 폭풍 산불 봄 여름 가을 겨울 햇빛 달빛 별빛 은하수 파도 물결 해류 밀물 썰물 지평선 수평선 강물 바닷물 빗물 눈보라 소나기 이슬비 보슬비 가랑비 폭우 안개비 흙 진흙 황토 모래언덕 삼각주 하구 상류 하류 지류 폭포수 약수 석회동굴 용암동굴 분화구 칼데라 화강암 현무암 산등성이 산기슭 산마루 골짜기 오솔길 들꽃 풀밭 갈대밭 억새 개펄 염전 습지 해저 해구 해령 대륙붕 환초""",
 """mountain river ocean sea lake waterfall valley cliff cave desert forest swamp jungle island peninsula volcano glacier hill plain field meadow beach coast shore canyon rain snow wind storm thunder lightning cloud fog mist dew frost rainbow sunrise sunset moon star sky earth stone rock sand soil mud wave tide current pond stream spring creek harbor bay reef""")
T['동물'] = (['동물', '짐승', '포유류'],
 """강아지 고양이 호랑이 사자 표범 치타 늑대 여우 곰 판다 코끼리 기린 얼룩말 하마 코뿔소 낙타 사슴 노루 고라니 멧돼지 돼지 소 말 양 염소 토끼 다람쥐 청설모 햄스터 쥐 박쥐 고슴도치 두더지 너구리 족제비 수달 오소리 담비 원숭이 침팬지 고릴라 오랑우탄 캥거루 코알라 늑대개 하이에나 재규어 퓨마 스라소니 살쾡이 라마 알파카 당나귀 노새 들소 물소 순록 무스 곰팡이 고래 돌고래 물개 바다표범 바다사자 해마 북극곰 흑곰 반달가슴곰 맥 아르마딜로 개미핥기 나무늘보 미어캣 몽구스 오랑 하마새끼 새끼양 송아지 망아지 강아지풀 길고양이 삵 장수하늘소""",
 """dog cat tiger lion leopard cheetah wolf fox bear panda elephant giraffe zebra hippo rhino camel deer pig cow horse sheep goat rabbit squirrel hamster mouse rat bat hedgehog mole raccoon otter badger monkey chimpanzee gorilla kangaroo koala hyena jaguar cougar llama donkey buffalo reindeer whale dolphin seal walrus""")
T['곤충'] = (['곤충', '벌레'],
 """개미 벌 꿀벌 말벌 나비 나방 잠자리 매미 메뚜기 귀뚜라미 사마귀 풍뎅이 장수풍뎅이 사슴벌레 무당벌레 반딧불이 하루살이 파리 모기 바퀴벌레 지네 거미 전갈 진드기 빈대 이 벼룩 쇠똥구리 하늘소 방아깨비 여치 베짱이 땅강아지 물방개 소금쟁이 노린재 진딧물 애벌레 번데기 나비나방 호랑나비 배추흰나비 부전나비 개똥벌레 쌍살벌 호박벌 장구벌레 송장벌레 길앞잡이 콩벌레 공벌레 달팽이 지렁이 거머리""",
 """ant bee wasp butterfly moth dragonfly cicada grasshopper cricket mantis beetle ladybug firefly mosquito fly cockroach centipede spider scorpion tick flea caterpillar cocoon termite aphid""")
T['조류'] = (['조류', '새', '날짐승'],
 """참새 까치 까마귀 비둘기 제비 종달새 꾀꼬리 뻐꾸기 딱따구리 부엉이 올빼미 독수리 매 수리 솔개 갈매기 펠리컨 두루미 학 백조 오리 기러기 거위 닭 꿩 메추라기 칠면조 공작 앵무새 카나리아 타조 펭귄 에뮤 키위 벌새 물총새 왜가리 해오라기 황새 따오기 원앙 청둥오리 직박구리 어치 할미새 휘파람새 지빠귀 박새 동고비 도요새 물떼새 쇠기러기 재두루미 흰꼬리수리 검독수리 새매 조롱이""",
 """sparrow magpie crow pigeon swallow lark nightingale cuckoo woodpecker owl eagle hawk falcon seagull pelican crane swan duck goose chicken pheasant quail turkey peacock parrot canary ostrich penguin emu kiwi hummingbird kingfisher heron stork""")
T['어류'] = (['어류', '물고기', '생선', '수산', '바다생물'],
 """붕어 잉어 메기 미꾸라지 송사리 피라미 쏘가리 장어 뱀장어 연어 송어 은어 고등어 꽁치 정어리 멸치 갈치 삼치 참치 광어 도다리 가자미 넙치 우럭 농어 도미 돔 대구 명태 조기 민어 병어 쥐치 복어 아귀 오징어 낙지 문어 쭈꾸미 한치 새우 꽃게 대게 가재 바닷가재 조개 전복 소라 굴 홍합 가리비 바지락 꼬막 해삼 멍게 불가사리 성게 해파리 상어 고래상어 가오리 홍어 해마 날치 청어 학꼬치 볼락 노래미 쥐노래미 임연수어 열빙어 빙어 금붕어 열대어 피라냐 가물치 향어 베스 블루길""",
 """fish carp catfish eel salmon trout mackerel sardine anchovy tuna flounder bass cod pollock squid octopus shrimp crab lobster clam oyster mussel scallop shark ray seahorse goldfish piranha herring""")
T['식물'] = (['식물', '풀', '초목'],
 """풀 나무 꽃 잎 줄기 뿌리 열매 씨앗 씨 싹 새싹 꽃잎 꽃술 꽃받침 수술 암술 꽃가루 이파리 가지 껍질 나이테 덩굴 이끼 고사리 양치식물 선인장 수초 해초 미역 다시마 김 파래 톳 클로버 민들레 쑥 냉이 달래 씀바귀 질경이 억새 갈대 대나무 죽순 잔디 벼 보리 밀 옥수수 콩 팥 수수 조 귀리 호밀 감자 고구마 토란 마 도라지 더덕 인삼 칡 박 호박 수세미 담쟁이 등나무 포도나무 넝쿨 광합성 엽록소 기공 관다발 종자식물""",
 """plant tree flower leaf stem root fruit seed sprout petal bud branch bark vine moss fern cactus seaweed clover dandelion grass bamboo rice wheat barley corn bean potato""")
T['꽃'] = (['꽃', '화초', '꽃말'],
 """장미 튤립 백합 국화 코스모스 해바라기 민들레 진달래 철쭉 개나리 벚꽃 매화 동백 목련 무궁화 연꽃 수련 나팔꽃 봉선화 채송화 맨드라미 달맞이꽃 제비꽃 할미꽃 원추리 붓꽃 난초 카네이션 프리지아 수선화 히아신스 패랭이 라일락 아카시아 라벤더 안개꽃 접시꽃 금잔화 팬지 데이지 아네모네 수국 모란 작약 능소화 부용 해당화 영산홍 산수유 복사꽃 살구꽃 배꽃 자귀꽃 도라지꽃 구절초 쑥부쟁이 억새꽃 동자꽃 노루귀 복수초""",
 """rose tulip lily chrysanthemum sunflower dandelion azalea cherry blossom plum camellia magnolia lotus morning glory orchid carnation daffodil hyacinth lilac lavender daisy pansy peony violet iris jasmine""")
T['나무'] = (['나무', '수목', '수종'],
 """소나무 잣나무 전나무 가문비나무 향나무 측백나무 삼나무 편백나무 참나무 떡갈나무 신갈나무 상수리나무 밤나무 느티나무 은행나무 단풍나무 자작나무 플라타너스 버드나무 미루나무 포플러 오동나무 대추나무 감나무 배나무 사과나무 복숭아나무 살구나무 매실나무 앵두나무 석류나무 무화과나무 뽕나무 호두나무 아카시아나무 벚나무 목련나무 동백나무 개나리나무 사철나무 회양목 주목 이팝나무 층층나무 물푸레나무 팽나무 느릅나무 오리나무 박달나무 옻나무 닥나무 대나무 야자나무 종려나무 바오바브 삼나무숲 고무나무 월계수 올리브나무 유칼립투스""",
 """pine oak maple birch willow elm ash cedar cypress fir spruce poplar walnut chestnut apple pear peach cherry palm bamboo olive""")
T['과일'] = (['과일', '과실', '열매'],
 """사과 배 복숭아 자두 살구 앵두 포도 딸기 수박 참외 멜론 감 홍시 곶감 귤 오렌지 레몬 라임 자몽 유자 한라봉 천혜향 레드향 감귤 바나나 파인애플 망고 파파야 키위 체리 블루베리 라즈베리 블랙베리 크랜베리 석류 무화과 대추 밤 호두 잣 은행 매실 오디 산딸기 보리수 모과 아보카도 코코넛 리치 망고스틴 두리안 용과 패션프루트 구아바 아로니아 오미자 토마토 방울토마토 건포도 곶감""",
 """apple pear peach plum apricot grape strawberry watermelon melon persimmon tangerine orange lemon lime grapefruit banana pineapple mango papaya kiwi cherry blueberry raspberry blackberry cranberry pomegranate fig date chestnut walnut avocado coconut lychee durian guava""")
T['채소'] = (['채소', '야채', '푸성귀', '채식'],
 """배추 양배추 상추 깻잎 시금치 쑥갓 부추 파 대파 쪽파 양파 마늘 생강 무 당근 우엉 연근 감자 고구마 토란 콩나물 숙주 고사리 도라지 더덕 두릅 취나물 곰취 냉이 달래 미나리 셀러리 브로콜리 콜리플라워 아스파라거스 오이 호박 애호박 단호박 가지 고추 피망 파프리카 토마토 옥수수 완두콩 강낭콩 풋콩 청경채 케일 아욱 근대 열무 얼갈이 갓 쑥 비트 래디시 순무 마 죽순 버섯 표고버섯 느타리버섯 팽이버섯 송이버섯 새송이""",
 """cabbage lettuce spinach onion garlic ginger radish carrot burdock potato sweet potato cucumber pumpkin zucchini eggplant pepper tomato corn pea broccoli cauliflower celery asparagus mushroom beet turnip""")
T['음식'] = (['음식', '요리', '식품', '먹거리', '한식'],
 """김치 된장찌개 김치찌개 순두부찌개 부대찌개 비빔밥 불고기 갈비 삼겹살 냉면 칼국수 수제비 떡볶이 순대 튀김 김밥 라면 우동 짜장면 짬뽕 탕수육 볶음밥 만두 군만두 찐만두 해장국 설렁탕 곰탕 갈비탕 삼계탕 육개장 감자탕 순댓국 매운탕 조림 장조림 제육볶음 잡채 전 부침개 파전 김치전 빈대떡 보쌈 족발 닭갈비 찜닭 치킨 피자 햄버거 스테이크 파스타 스파게티 샐러드 샌드위치 토스트 오믈렛 카레 초밥 회 사시미 돈가스 오므라이스 떡국 송편 약과 한과 호떡 붕어빵 팥빙수 식혜 수정과 미숫가루 막걸리 두부 계란찜 달걀말이 멸치볶음 시금치나물 콩나물국 미역국 북엇국 된장국 김칫국""",
 """kimchi rice noodle soup stew bread cheese butter pizza hamburger steak pasta spaghetti salad sandwich toast omelet curry sushi cake cookie cracker candy chocolate pancake waffle sausage bacon""")

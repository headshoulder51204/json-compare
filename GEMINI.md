# Development Guidelines

## 🛡️ 가상환경 설정 (Mandatory)
개발 시작 시 항상 다음 단계를 수행하여 가상환경을 활성화하십시오.

1. **가상환경 생성 (최초 1회):**
   ```powershell
   python -m venv venv
   ```

2. **가상환경 활성화 (매 세션 시작 시):**
   - **Windows (PowerShell):** `.\venv\Scripts\activate`
   - **Windows (CMD):** `.\venv\Scripts\activate.bat`

3. **의존성 설치:**
   - 개발에 필요한 패키지는 반드시 활성 상태의 venv 내에 설치하십시오.
   ```powershell
   pip install -r requirements.txt
   ```

## 🚀 실행 안내
앱을 실행할 때는 항상 활성화된 가상환경 상태에서 `python main.py`를 실행하십시오.

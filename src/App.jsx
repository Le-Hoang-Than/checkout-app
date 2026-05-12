import { useEffect, useRef, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import { Camera, Upload } from 'lucide-react'

export default function App() {

  const [name, setName] = useState('')
  const [shift, setShift] = useState('')
  const [job, setJob] = useState('')
  const [image, setImage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [currentDay, setCurrentDay] = useState('')
  const [list, setList] = useState([])
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)

  useEffect(() => {

    const today = new Date()

    const days = [
      'Chủ Nhật',
      'Thứ Hai',
      'Thứ Ba',
      'Thứ Tư',
      'Thứ Năm',
      'Thứ Sáu',
      'Thứ Bảy'
    ]

    setCurrentDay(days[today.getDay()])

    fetch('https://script.google.com/macros/s/AKfycby5ZRBgjYRnN7kf-JLdK6CEuRZS2mUCImibcVXPCWJtGTVOldHC0bMSxIIWreUt3sfi7A/exec')
      .then(res => res.json())
      .then(data => {

        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(today.getDate() - 7)

        const filtered = data.filter(item => {
          return new Date(item.time) >= sevenDaysAgo
        })

        setList(filtered.reverse())
      })

  }, [])
  function resetVideo() {
    if (videoRef.current) {
      videoRef.current.pause()
      videoRef.current.srcObject = null
      videoRef.current.load() // 👈 quan trọng nhất
    }
  }
  const [cameraOn, setCameraOn] = useState(false)
  async function startCamera() {
    try {
      resetVideo()
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: {
            ideal: 'environment'
          }
        },
        audio: false
      })

      videoRef.current.srcObject = streamRef.current

      await videoRef.current.play()

      setCameraOn(true)

      toast.success('Camera đã mở')
    } catch (err) {
      toast.error(err.message)
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }

    if (videoRef.current) {
      videoRef.current.pause()
      videoRef.current.srcObject = null
      videoRef.current.load()
    }
    resetVideo()

    setCameraOn(false)

    toast.success('Đã tắt camera')
  }

  function capture() {
    if (!cameraOn || !videoRef.current) {
      toast.error('Bạn chưa mở camera')
      return
    }

    const video = videoRef.current
    const canvas = canvasRef.current

    const size = Math.min(video.videoWidth, video.videoHeight)

    canvas.width = size
    canvas.height = size

    const ctx = canvas.getContext('2d')

    const offsetX = (video.videoWidth - size) / 2
    const offsetY = (video.videoHeight - size) / 2

    ctx.drawImage(
      video,
      offsetX,
      offsetY,
      size,
      size,
      0,
      0,
      size,
      size
    )

    const img = canvas.toDataURL('image/png')

    setImage(img)

    stopCamera()

    toast.success('Đã chụp ảnh')
  }

  function dataURLtoBlob(dataurl) {
    const arr = dataurl.split(',')
    const mime = arr[0].match(/:(.*?);/)[1]
    const bstr = atob(arr[1])
    let n = bstr.length
    const u8arr = new Uint8Array(n)

    while (n--) {
      u8arr[n] = bstr.charCodeAt(n)
    }

    return new Blob([u8arr], { type: mime })
  }
  async function uploadData() {
    if (!name || !shift || !job || !image) {
      toast.error('Thiếu dữ liệu')
      return
    }

    try {
      setLoading(true)

      const data = new FormData()
      const blob = dataURLtoBlob(image)

      data.append('file', blob, 'checkout.png')
      data.append('upload_preset', 'checkout-app')

      const uploadRes = await fetch(
        'https://api.cloudinary.com/v1_1/dmrxksm0f/image/upload',
        {
          method: 'POST',
          body: data
        }
      )

      const uploadJson = await uploadRes.json()

      if (!uploadJson.secure_url) {
        throw new Error('Upload ảnh thất bại')
      }

      await fetch(
        'https://script.google.com/macros/s/AKfycby5ZRBgjYRnN7kf-JLdK6CEuRZS2mUCImibcVXPCWJtGTVOldHC0bMSxIIWreUt3sfi7A/exec',
        {
          method: 'POST',
          mode: "no-cors",
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name,
            shift: `${currentDay} - ${shift}`,
            job,
            image: uploadJson.secure_url
          })
        }
      )

      toast.success('Checkout thành công 🎉')

      setName('')
      setShift('')
      setJob('')
      setImage(null)

    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
      stopCamera()
    }
  }
  const [page, setPage] = useState('checkout')
  const thStyle = {
    border: '1px solid #333',
    padding: 12,
    textAlign: 'left'
  }

  const tdStyle = {
    border: '1px solid #333',
    padding: 12
  }
  return (



    <div className="container">
      <Toaster />



      <div className="card">
        <div
          style={{
            display: 'flex',
            gap: 8,
            marginBottom: 20
          }}
        >
          <button
            className="button"
            onClick={() => setPage('checkout')}
            style={{
              opacity: page === 'checkout' ? 1 : 0.5
            }}
          >
            Checkout
          </button>

          <button
            className="button"
            onClick={() => setPage('list')}
            style={{
              opacity: page === 'list' ? 1 : 0.5
            }}
          >
            Danh sách
          </button>
        </div>
        {page === 'checkout' && (
          <>
            <h1 className="title">Checkout Phòng 104</h1>

            <p className="subtitle">
              Hệ thống checkout trực vệ sinh
            </p>

            <div className="job">
              Hôm nay: {currentDay}
            </div>

            <input
              className="input"
              placeholder="Họ và tên"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <select
              className="select"
              value={shift}
              onChange={(e) => setShift(e.target.value)}
            >
              <option value="">-- Chọn ca trực --</option>
              <option value="Ca sáng">Ca sáng</option>
              <option value="Ca chiều">Ca chiều</option>
            </select>

            <div className="job">
              <label>
                <input
                  type="radio"
                  name="job"
                  value="Quét nhà, lau sàn"
                  onChange={(e) => setJob(e.target.value)}
                />
                {' '}Quét nhà, lau sàn
              </label>
            </div>

            <div className="job">
              <label>
                <input
                  type="radio"
                  name="job"
                  value="Lau kính, lavabo, đổ rác"
                  onChange={(e) => setJob(e.target.value)}
                />
                {' '}Lau kính, lavabo, đổ rác
              </label>
            </div>

            {/* <button className="button" onClick={startCamera}>
          <Camera size={18} /> Mở Camera
        </button> */}

            {/* <button className="button" onClick={stopCamera}>
          Tắt Camera
        </button> */}
            <div
              style={{
                width: '100%',
                aspectRatio: '1 / 1',
                marginTop: 16,
                borderRadius: 16,
                overflow: 'hidden',
                background: '#000'
              }}
            >
              {!image ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
              ) : (
                <img
                  src={image}
                  alt="preview"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
              )}
            </div>
            {/* <button
          className="button"
          onClick={capture}
          disabled={!cameraOn || !videoRef.current?.srcObject}
        >
          Chụp ảnh
        </button> */}
            {/* {image && (
          <button className="button" onClick={() => {
            setImage(null)
            stopCamera()
            startCamera()
          }}>
            Chụp lại
          </button>
        )} */}
            {/* {image && (
          <img
            src={image}
            alt="preview"
            className="preview"
          />
        )} */}
            {!image ? (
              !cameraOn ? (
                <button className="button" onClick={startCamera}>
                  📷 Mở camera
                </button>
              ) : (
                <button className="button" onClick={capture}>
                  📸 Chụp ảnh
                </button>
              )
            ) : (
              <button
                className="button"
                onClick={() => {
                  setImage(null)
                  startCamera()
                }}
              >
                🔄 Chụp lại
              </button>
            )}
            <button className="button" onClick={stopCamera}>
              Tắt Camera
            </button>
            <canvas
              ref={canvasRef}
              style={{ display: 'none' }}
            />

            <button
              className="button"
              onClick={uploadData}
              disabled={loading}
            >
              <Upload size={18} />
              {loading ? ' Đang gửi...' : ' Gửi Checkout'}
            </button>
          </>
        )}
        {page === 'list' && (
          <div style={{ marginTop: 20 }}>

            <h2>Danh sách checkout</h2>

            <div
              style={{
                overflowX: 'auto'
              }}
            >

              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  marginTop: 16
                }}
              >

                <thead>
                  <tr style={{ background: '#222' }}>
                    <th style={thStyle}>Ảnh</th>
                    <th style={thStyle}>Tên</th>
                    <th style={thStyle}>Ca</th>
                    <th style={thStyle}>Công việc</th>
                    <th style={thStyle}>Thời gian</th>
                  </tr>
                </thead>

                <tbody>
                  {list.map((item, index) => (
                    <tr key={index}>

                      <td style={tdStyle}>
                        <img
                          src={item.image}
                          alt=""
                          style={{
                            width: 60,
                            height: 60,
                            borderRadius: 8,
                            objectFit: 'cover'
                          }}
                        />
                      </td>

                      <td style={tdStyle}>
                        {item.name}
                      </td>

                      <td style={tdStyle}>
                        {item.shift}
                      </td>

                      <td style={tdStyle}>
                        {item.job}
                      </td>

                      <td style={tdStyle}>
                        {new Date(item.time).toLocaleString('vi-VN')}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>

          </div>
        )}
      </div>
    </div>
  )
}